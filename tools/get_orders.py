"""Download new KidVerse orders from the private Cloudflare R2 bucket to this PC.

Reads secrets.txt (same folder). Never prints or sends your keys anywhere except to Cloudflare R2.
Each order lands in  orders/<order-id>/  with photo.jpg/png/webp and order.json.
Already downloaded orders are skipped (listed in downloaded.txt).

NEW (Dec 2026): each Kids order is also set up for the comic maker, by itself:
  KidVerse\\orders\\<date>_<Name>\\photo.jpg + order.txt   (same as copying _TEMPLATE by hand)
So after this you can double-click 2_MAKE_PREVIEW.bat straight away (it uses the newest order folder).
The photo copy in orders_tool\\orders\\<id> is deleted once the comic folder has it, so only one copy stays on the PC.
"""
import json
import os
import re
import sys
from datetime import date
from pathlib import Path

HERE = Path(__file__).resolve().parent
SECRETS = HERE / "secrets.txt"
DONE = HERE / "downloaded.txt"
OUT = HERE / "orders"
COMIC_ORDERS = HERE.parent / "orders"  # KidVerse\\orders, where 2_MAKE_PREVIEW.bat looks

# Website choices -> the names the comic maker uses (STORY_GUIDE.txt, section 3)
POWERS = {
    "Lightning Speed & Thunder Bolt": "Captain Volt",
    "Cosmic Flight & Star Shield": "Nova Star",
    "Tech Armor & Gadget Drone": "Cyber Kid",
    "Elemental Fire & Ice Control": "Blaze Frost",
}
GENRES = {
    "City Defender": "Metro City Defender",
    "Galactic Space": "Galactic Space Quest",
    "Dino & Jungle": "Dino & Jungle Adventure",
    "Magic Academy": "Magic & Mythic Powers",
}
HEROES = {"Boy": "Boy Superhero", "Girl": "Girl Superhero"}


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


def comic_values(info):
    """order.json from the website -> the lines of order.txt."""
    ages = re.findall(r"\d+", info.get("age", ""))
    return {
        "name": info.get("name", "").strip() or "Hero",
        # the site asks for a range like 5-6; the older number keeps 3-6 gentle and 7+ action
        "age": ages[-1] if ages else "",
        "hero": HEROES.get(info.get("hero", ""), info.get("hero", "")),
        "power": POWERS.get(info.get("power", ""), info.get("power", "")),
        "villain": info.get("villain", ""),
        "genre": GENRES.get(info.get("genre", ""), info.get("genre", "")),
        "email": info.get("parentEmail", ""),
    }


def make_comic_folder(oid, folder, info):
    """Copy the order into KidVerse\\orders the way START_HERE.txt step 1 does it. Returns the new folder or None."""
    if info.get("edition", "kids") != "kids":
        return None
    photos = [p for p in folder.glob("photo.*")]
    if not photos:
        print("   (no photo in this order, comic folder not made)")
        return None
    vals = comic_values(info)
    safe_name = re.sub(r"[^A-Za-z0-9]+", "", vals["name"])[:20] or "Hero"
    target = COMIC_ORDERS / f"{date.today().isoformat()}_{safe_name}"
    if target.exists():
        target = COMIC_ORDERS / f"{date.today().isoformat()}_{safe_name}_{oid[-8:]}"
    target.mkdir(parents=True)

    # photo.jpg (the comic maker wants a jpg)
    src = photos[0]
    try:
        from PIL import Image, ImageOps

        img = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
        img.save(target / "photo.jpg", quality=95)
    except Exception as e:
        if src.suffix.lower() in (".jpg", ".jpeg"):
            (target / "photo.jpg").write_bytes(src.read_bytes())
        else:
            print(f"   Could not turn {src.name} into photo.jpg ({e}). Open it in Paint and Save as JPG named photo.jpg in {target}")
            (target / src.name).write_bytes(src.read_bytes())

    # order.txt: fill in the _TEMPLATE if it is there, so its notes and extra lines stay
    template = COMIC_ORDERS / "_TEMPLATE" / "order.txt"
    lines = template.read_text(encoding="utf-8").splitlines() if template.exists() else []
    done = set()
    out = []
    for line in lines:
        key = line.split("=", 1)[0].strip()
        if "=" in line and not line.lstrip().startswith("#") and key in vals:
            out.append(f"{key}={vals[key]}")
            done.add(key)
        else:
            out.append(line)
    for key, val in vals.items():
        if key not in done:
            out.append(f"{key}={val}")
    out.append(f"# website order {oid}")
    (target / "order.txt").write_text("\n".join(out) + "\n", encoding="utf-8")

    # keep only one copy of the child's photo on this PC
    if (target / "photo.jpg").exists():
        for p in photos:
            try:
                p.unlink()
            except OSError:
                pass
    return target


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
            continue
        try:
            made = make_comic_folder(oid, folder, info)
            if made:
                print(f"   READY FOR THE COMIC MAKER: {made}")
                print("   Next: double-click 2_MAKE_PREVIEW.bat in the KidVerse folder.")
        except Exception as e:
            print(f"   (could not make the comic folder: {e}. Make it by hand from _TEMPLATE.)")
    print("\nDone. Photos stay in your bucket for 3 days, then Cloudflare deletes them.")


if __name__ == "__main__":
    main()
