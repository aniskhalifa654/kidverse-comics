"""Download new KidVerse orders from the private Cloudflare R2 bucket to this PC.

Reads secrets.txt (same folder). Never prints or sends your keys anywhere except to Cloudflare R2.
Each order lands in  orders/<order-id>/  with photo.jpg/png/webp and order.json.
Already downloaded orders are skipped (listed in downloaded.txt).
"""
import json
import os
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
SECRETS = HERE / "secrets.txt"
DONE = HERE / "downloaded.txt"
OUT = HERE / "orders"


def read_secrets():
    if not SECRETS.exists():
        sys.exit("secrets.txt is missing. Copy secrets_EXAMPLE.txt to secrets.txt and fill it in.")
    data = {}
    for line in SECRETS.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        data[k.strip()] = v.strip().strip('"')
    for need in ("ACCOUNT_ID", "ACCESS_KEY_ID", "SECRET_ACCESS_KEY", "BUCKET"):
        if not data.get(need) or "PASTE" in data[need]:
            sys.exit(f"secrets.txt: please fill in {need}")
    return data


def safe_part(s: str) -> bool:
    return bool(s) and s not in (".", "..") and all(c.isalnum() or c in "-_." for c in s)


def main():
    import boto3

    s = read_secrets()
    s3 = boto3.client(
        "s3",
        endpoint_url=f"https://{s['ACCOUNT_ID']}.r2.cloudflarestorage.com",
        aws_access_key_id=s["ACCESS_KEY_ID"],
        aws_secret_access_key=s["SECRET_ACCESS_KEY"],
        region_name="auto",
    )
    done = set(DONE.read_text(encoding="utf-8").split()) if DONE.exists() else set()

    orders = {}
    for page in s3.get_paginator("list_objects_v2").paginate(Bucket=s["BUCKET"], Prefix="orders/"):
        for obj in page.get("Contents", []):
            parts = obj["Key"].split("/")
            if len(parts) == 3 and safe_part(parts[1]) and safe_part(parts[2]):
                orders.setdefault(parts[1], []).append(obj["Key"])

    new = [oid for oid in sorted(orders) if oid not in done]
    if not new:
        print("No new orders.")
        return
    OUT.mkdir(exist_ok=True)
    for oid in new:
        keys = orders[oid]
        if not any(k.endswith("/order.json") for k in keys):
            continue  # upload still in progress, try again next time
        folder = OUT / oid
        folder.mkdir(exist_ok=True)
        for key in keys:
            s3.download_file(s["BUCKET"], key, str(folder / key.split("/")[2]))
        with DONE.open("a", encoding="utf-8") as f:
            f.write(oid + "\n")
        print("\nNEW ORDER", oid, "->", folder)
        try:
            info = json.loads((folder / "order.json").read_text(encoding="utf-8"))
            for k, v in info.items():
                print(f"   {k}: {v}")
        except Exception:
            print("   (could not read order.json)")
    print("\nDone. Photos stay in your bucket for 3 days, then Cloudflare deletes them.")


if __name__ == "__main__":
    main()
