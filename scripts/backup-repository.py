#!/usr/bin/env python3
"""Back up remote branches and tags to an application-owned Drive folder."""
import datetime
import hashlib
import json
import os
import subprocess
import tempfile
import urllib.parse
import urllib.request
import uuid
from pathlib import Path

API = "https://www.googleapis.com/drive/v3/files"
UPLOAD = "https://www.googleapis.com/upload/drive/v3/files"
OWNER = "aiplaygrounds-website-bundle-v1"


def call(url, token, *, data=None, method=None, content_type=None):
    headers = {"Authorization": "Bearer " + token}
    if content_type:
        headers["Content-Type"] = content_type
    request = urllib.request.Request(url, data=data, headers=headers, method=method)
    return urllib.request.urlopen(request, timeout=180)


def git(path, *args):
    return subprocess.check_output(["git", "-C", str(path), *args])


def backups(folder, token):
    query = (
        "'" + folder.replace("'", "\\'") + "' in parents and trashed = false "
        "and appProperties has { key='backupOwner' and value='" + OWNER + "' }"
    )
    found, page = [], None
    while True:
        params = {
            "q": query,
            "fields": "nextPageToken,files(id,name,createdTime,md5Checksum,size,appProperties)",
            "page_size": 100,
        }
        if page:
            params["pageToken"] = page
        with call(API + "?" + urllib.parse.urlencode(params), token) as response:
            result = json.load(response)
        found.extend(result.get("files", []))
        page = result.get("nextPageToken")
        if not page:
            return found


def verified_backups(items):
    return sorted(
        (item for item in items
         if item.get("appProperties", {}).get("backupOwner") == OWNER
         and item.get("appProperties", {}).get("verified") == "true"),
        key=lambda item: (item["createdTime"], item["id"]), reverse=True
    )


def main():
    credentials = json.loads(os.environ["BACKUP_GOOGLE_OAUTH"])
    folder = os.environ["BACKUP_DRIVE_FOLDER_ID"]
    body = urllib.parse.urlencode({**credentials, "grant_type": "refresh_token"}).encode()
    with urllib.request.urlopen(
        urllib.request.Request("https://oauth2.googleapis.com/token", data=body), timeout=60
    ) as response:
        token = json.load(response)["access_token"]

    with tempfile.TemporaryDirectory(prefix="website-backup-") as tmp:
        repo = Path(tmp) / "mirror.git"
        subprocess.run(["git", "init", "--bare", str(repo)], check=True, stdout=subprocess.DEVNULL)
        git(repo, "fetch", "--force", "--no-tags", os.environ["BACKUP_REPOSITORY_URL"],
            "+refs/heads/*:refs/heads/*", "+refs/tags/*:refs/tags/*")
        refs = b"\n".join(sorted(git(repo, "show-ref").splitlines())) + b"\n"
        digest = hashlib.sha256(refs).hexdigest()
        existing = verified_backups(backups(folder, token))
        if existing and existing[0]["appProperties"].get("refsSha256") == digest:
            print("Las referencias no cambiaron; no se genera otra copia.")
            return

        date = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d")
        name = f"website-{date}-{uuid.uuid4().hex[:8]}.bundle"
        bundle = Path(tmp) / name
        git(repo, "bundle", "create", str(bundle), "--all")
        git(repo, "bundle", "verify", str(bundle))
        local = bundle.read_bytes()
        md5 = hashlib.md5(local, usedforsecurity=False).hexdigest()
        sha = hashlib.sha256(local).digest()
        metadata = {
            "name": name, "parents": [folder],
            "appProperties": {"backupOwner": OWNER, "refsSha256": digest, "verified": "false"},
        }
        boundary = "backup-" + uuid.uuid4().hex
        payload = (
            f"--{boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n".encode()
            + json.dumps(metadata).encode()
            + f"\r\n--{boundary}\r\nContent-Type: application/octet-stream\r\n\r\n".encode()
            + local + f"\r\n--{boundary}--\r\n".encode()
        )
        with call(UPLOAD + "?uploadType=multipart&fields=id,name,md5Checksum,size",
                  token, data=payload, content_type="multipart/related; boundary=" + boundary) as response:
            uploaded = json.load(response)
        if uploaded.get("md5Checksum") != md5 or int(uploaded.get("size", -1)) != len(local):
            raise RuntimeError("La suma o el tamaño del archivo de Drive no coincide.")
        with call(API + "/" + uploaded["id"] + "?alt=media", token) as response:
            downloaded_hash = hashlib.sha256()
            while chunk := response.read(1024 * 1024):
                downloaded_hash.update(chunk)
        if downloaded_hash.digest() != sha:
            raise RuntimeError("La descarga de verificación no coincide.")
        update = json.dumps({"appProperties": {
            "backupOwner": OWNER, "refsSha256": digest, "verified": "true"
        }}).encode()
        with call(API + "/" + uploaded["id"], token, data=update, method="PATCH",
                  content_type="application/json") as response:
            json.load(response)

        verified = verified_backups(backups(folder, token))
        if not any(item["id"] == uploaded["id"] for item in verified):
            raise RuntimeError("No se pudo confirmar el backup antes de retener.")
        for item in verified[3:]:
            with call(API + "/" + item["id"], token, method="DELETE"):
                pass
        print("Copia verificada en Drive:", name)


if __name__ == "__main__":
    main()
