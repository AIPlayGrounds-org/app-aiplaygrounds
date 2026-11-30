const tokenUrl = 'https://oauth2.googleapis.com/token';
const encode = new TextEncoder();
const base64url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

interface GoogleConfig {
  serviceAccount: string;
  privateKey: string;
  spreadsheet: string;
}

// Only completed credentials are shared across requests, never an in-flight fetch.
let cached:
  { account: string; key: string; token: string; expires: number } | undefined;

async function accessToken(
  config: GoogleConfig,
  send: typeof fetch,
  rejected?: string,
) {
  if (
    cached?.account === config.serviceAccount &&
    cached.key === config.privateKey &&
    cached.token !== rejected &&
    cached.expires > Date.now()
  )
    return cached.token;

  const privateKey = config.privateKey.replace(/\\n/g, '\n');
  const der = privateKey.replace(/-{5}(?:BEGIN|END) PRIVATE KEY-{5}|\s/g, '');
  const key = await crypto.subtle.importKey(
    'pkcs8',
    Uint8Array.from(atob(der), (char) => char.charCodeAt(0)),
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const iat = Math.floor(Date.now() / 1000);
  const header = base64url(
    encode.encode(JSON.stringify({ alg: 'RS256', typ: 'JWT' })),
  );
  const claims = base64url(
    encode.encode(
      JSON.stringify({
        iss: config.serviceAccount,
        scope: 'https://www.googleapis.com/auth/spreadsheets',
        aud: tokenUrl,
        iat,
        exp: iat + 3600,
      }),
    ),
  );
  const input = `${header}.${claims}`;
  const signature = await crypto.subtle.sign(
    'RSASSA-PKCS1-v1_5',
    key,
    encode.encode(input),
  );
  const response = await send(tokenUrl, {
    method: 'POST',
    redirect: 'manual',
    signal: AbortSignal.timeout(5000),
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${input}.${base64url(new Uint8Array(signature))}`,
    }),
  });
  if (!response.ok) throw new Error('google_oauth');
  const { access_token: token, expires_in: ttl } = await response.json<{
    access_token?: string;
    expires_in?: number;
  }>();
  if (!token || typeof ttl !== 'number' || !Number.isFinite(ttl) || ttl <= 0)
    throw new Error('google_oauth');
  cached = {
    account: config.serviceAccount,
    key: config.privateKey,
    token,
    expires: Math.min(iat * 1000 + 3600_000, iat * 1000 + ttl * 1000) - 60_000,
  };
  return token;
}

export function googleSheets(
  config: GoogleConfig,
  sheet: string,
  send: typeof fetch,
) {
  const base = `https://sheets.googleapis.com/v4/spreadsheets/${config.spreadsheet}/values/`;
  const range = (cells: string) =>
    encodeURIComponent(`'${sheet.replaceAll("'", "''")}'!${cells}`);
  async function call(path: string, method = 'GET', values?: string[][]) {
    const request = (token: string) =>
      send(base + path, {
        method,
        redirect: 'manual',
        signal: AbortSignal.timeout(5000),
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: values && JSON.stringify({ values }),
      });
    const token = await accessToken(config, send);
    let response = await request(token);
    // On 401 Google rejected authentication before applying any mutation.
    if (response.status === 401) {
      await response.body?.cancel();
      response = await request(await accessToken(config, send, token));
    }
    if (!response.ok) throw new Error(`sheets_${response.status}`);
    return response;
  }

  async function read(cells: string) {
    const { values } = await (
      await call(`${range(cells)}?valueRenderOption=UNFORMATTED_VALUE`)
    ).json<{ values?: string[][] }>();
    return values ?? [];
  }

  async function locate(id: string) {
    const ids = await read('A2:A');
    const index = ids.findIndex((row) => row[0] === id);
    if (index !== -1 && ids.slice(index + 1).some((row) => row[0] === id))
      throw new Error('duplicate_row');
    return index === -1 ? undefined : index + 2;
  }

  async function append(lastColumn: string, values: string[]) {
    const response = await call(
      `${range(`A:${lastColumn}`)}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
      'POST',
      [values],
    );
    const { updates } = await response.json<{
      updates?: { updatedRange?: string; updatedRows?: number };
    }>();
    const match = /!A(\d+):[A-Z]+\d+$/.exec(updates?.updatedRange ?? '');
    if (updates?.updatedRows !== 1 || !match)
      throw new Error('append_unconfirmed');
    return Number(match[1]);
  }

  async function update(
    id: string,
    row: number,
    first: string,
    last: string,
    values: string[],
  ) {
    const matches = async (number: number) =>
      (await read(`A${number}`))[0]?.[0] === id;
    if (!(await matches(row))) {
      const moved = await locate(id);
      if (!moved || !(await matches(moved))) throw new Error('row_moved');
      row = moved;
    }
    const response = await call(
      `${range(`${first}${row}:${last}${row}`)}?valueInputOption=RAW`,
      'PUT',
      [values],
    );
    await response.body?.cancel();
  }

  return { read, locate, append, update };
}
