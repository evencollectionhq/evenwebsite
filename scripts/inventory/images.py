"""Copy hotel + transfer photos from the WeTransfer zip into public/inventory as resized WebP.

usage: images.py <zip> <inventory.json> <public dir> <manifest out>
"""
import sys, json, re, io, os, zipfile, unicodedata
from PIL import Image, ImageOps, features

sys.stdout.reconfigure(encoding="utf-8")
zip_path, inv_path, public_dir, manifest_path = sys.argv[1:5]
inv = json.load(open(inv_path, encoding="utf-8"))
zf = zipfile.ZipFile(zip_path)
EXTS = (".jpg", ".jpeg", ".png", ".webp", ".avif")
MAX_W = 1600
print("avif support:", features.check("avif"))


def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]+", " ", s).strip()


def slugify(s):
    return norm(s).replace(" ", "-")


def natural(s):
    return [int(t) if t.isdigit() else t for t in re.split(r"(\d+)", s.lower())]


STOP = {"hotel", "the", "a", "de", "la", "le", "les", "st", "s", "courchevel", "gstaad", "moritz", "val", "d", "isere"}


def tokens(s):
    return {t for t in norm(s).split() if t not in STOP}


files = [n for n in zf.namelist() if n.lower().endswith(EXTS) and "/__MACOSX/" not in n]
HOTEL_ROOT = "Business Inventory/Seasonal Content Photos/Winter/Accommodation/Hotels/"
hotel_dirs = {}
for n in files:
    if n.startswith(HOTEL_ROOT):
        parts = [p.strip() for p in n[len(HOTEL_ROOT):].split("/")]
        hotel_dirs.setdefault((parts[0], parts[1]), []).append(n)


def save(member, dest_rel):
    dest = os.path.join(public_dir, dest_rel)
    if not os.path.exists(dest):
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        try:
            im = Image.open(io.BytesIO(zf.read(member)))
            im = ImageOps.exif_transpose(im).convert("RGB")
            if im.width > MAX_W:
                im = im.resize((MAX_W, round(im.height * MAX_W / im.width)), Image.LANCZOS)
            im.save(dest, "WEBP", quality=78, method=5)
        except Exception as e:  # unreadable/unsupported image: skip it
            print("  skip", member, e)
            return None
    return "/" + dest_rel.replace(os.sep, "/")


manifest = {"hotels": {}, "transfers": {}}
for h in inv["hotels"]["winter"]:
    want = tokens(h["title"])
    best, score = None, 0
    for (resort, folder), members in hotel_dirs.items():
        if norm(resort).split()[0] not in norm(h["region"]) and norm(h["region"]).split()[0] not in norm(resort):
            continue
        s = len(want & tokens(folder))
        if s > score:
            best, score = (resort, folder), s
    slug = slugify(h["title"])
    if not best:
        print("NO PHOTOS:", h["title"]); continue
    members = sorted(hotel_dirs[best], key=natural)
    rel = lambda m: m[len(HOTEL_ROOT):]
    rooms = [m for m in members if "/rooms/" in rel(m).lower()]
    general = [m for m in members if m not in rooms]
    gallery = []
    for i, m in enumerate((general or members)[:8]):
        p = save(m, f"inventory/hotels/{slug}/{i + 1:02d}.webp")
        if p: gallery.append(p)
    suite_imgs = {}
    for si, suite in enumerate(h["suites"]):
        st = tokens(suite["name"])
        cands = [m for m in rooms if st and st <= tokens(rel(m))] or \
                [m for m in rooms if len(st & tokens(rel(m))) >= max(1, len(st) - 1)]
        if cands:
            p = save(sorted(cands, key=natural)[0], f"inventory/hotels/{slug}/room-{slugify(suite['name'])}.webp")
            if p: suite_imgs[suite["name"]] = p
    # rooms with no named photo borrow unused room shots, so the cards never repeat the hero
    spare = [m for m in rooms if not any(slugify(k) in m for k in suite_imgs)]
    for suite in h["suites"]:
        if suite["name"] not in suite_imgs and spare:
            p = save(spare.pop(0), f"inventory/hotels/{slug}/room-{slugify(suite['name'])}.webp")
            if p: suite_imgs[suite["name"]] = p
    manifest["hotels"][slug] = {"gallery": gallery, "rooms": suite_imgs, "folder": "/".join(best)}
    print(f"{h['title']:<40} <- {'/'.join(best):<45} gallery {len(gallery)} rooms {len(suite_imgs)}/{len(h['suites'])}")

TR_ROOT = "Business Inventory/Seasonal Content Photos/"
for n in files:
    m = re.match(re.escape(TR_ROOT) + r"(Winter|Summer)/Transfers/(Cars|Helicopters|Jets)/([^/]+)/", n)
    if not m:
        continue
    kind = {"Cars": "car", "Helicopters": "helicopter", "Jets": "jet"}[m.group(2)]
    model = m.group(3).strip()
    bucket = manifest["transfers"].setdefault(kind, {}).setdefault(model, [])
    if any(os.path.basename(n) in b for b in bucket):
        continue
    p = save(n, f"inventory/transfers/{kind}/{slugify(model)}-{len(bucket) + 1}.webp")
    if p: bucket.append(p)
for kind, models in manifest["transfers"].items():
    print(kind, {k: len(v) for k, v in models.items()})
json.dump(manifest, open(manifest_path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
