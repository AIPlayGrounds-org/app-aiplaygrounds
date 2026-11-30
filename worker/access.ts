import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from 'jose';

const issuer = 'https://rapid-boat-4149.cloudflareaccess.com';
const keys = createRemoteJWKSet(new URL(`${issuer}/cdn-cgi/access/certs`));

export async function hasAccess(
  token: string | null,
  audience: string | undefined,
  getKey: JWTVerifyGetKey = keys,
): Promise<boolean> {
  if (!token || !audience) return false;
  try {
    await jwtVerify(token, getKey, {
      algorithms: ['RS256'],
      audience,
      issuer,
      requiredClaims: ['exp', 'iss', 'aud'],
    });
    return true;
  } catch {
    return false;
  }
}

export function isDesignSystemPath(pathname: string): boolean {
  try {
    const parts: string[] = [];
    for (const segment of decodeURIComponent(pathname).split(/[/\\]/)) {
      if (segment === '..') parts.pop();
      else if (segment && segment !== '.') parts.push(segment);
    }
    return /^(?:design-system|design-system\.html)$/i.test(parts[0] ?? '');
  } catch {
    return true;
  }
}
