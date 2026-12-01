"""Import EVEN Magazine articles from the editorial .docx files.

    python scripts/import-magazine.py "<Even Magazine folder>"

Reads every "<category folder>/<NN>. <title>.docx" (paragraph styles: ArticleTitle,
EditorialLabel/Value, EditorialNote, ArticleHeading, EditorialLink, SEOLabel/Value),
writes lib/magazine-articles.json and the embedded images to public/magazine/.
Re-running overwrites both, so the Word files stay the source of truth.
"""
import html
import json
import re
import sys
import zipfile
from io import BytesIO
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT_JSON = ROOT / "lib" / "magazine-articles.json"
OUT_IMG = ROOT / "public" / "magazine"
MAX_W = 1920

P_RE = re.compile(r"<w:p[ >].*?</w:p>", re.S)
T_RE = re.compile(r"<w:t[^>]*>(.*?)</w:t>", re.S)
STYLE_RE = re.compile(r'<w:pStyle w:val="([^"]+)"')
EMBED_RE = re.compile(r'r:embed="(rId\d+)"')
HLINK_RE = re.compile(r'<w:hyperlink[^>]*?r:id="(rId\d+)"')
FIELD_RE = re.compile(r'HYPERLINK\s+"([^"]+)"')
LINK_RE = re.compile(r"\[INTERNAL LINK\s*-(?:>|&gt;)\s*(.+?)\]")


def norm(s: str) -> str:
    return re.sub(r"[^a-z0-9]+", "", s.lower().replace("’", "'"))


def save_image(data: bytes, dest: Path) -> tuple[int, int]:
    img = Image.open(BytesIO(data))
    img.load()
    if img.mode not in ("RGB", "L"):
        bg = Image.new("RGB", img.size, "white")
        bg.paste(img, mask=img.convert("RGBA").split()[-1])
        img = bg
    if img.width > MAX_W:
        img = img.resize((MAX_W, round(img.height * MAX_W / img.width)), Image.LANCZOS)
    img.convert("RGB").save(dest, "JPEG", quality=82, optimize=True, progressive=True)
    return img.width, img.height


def load_fallback(images_dir: Path, alt: str) -> bytes:
    """Word embeds some photos as EMF (unrenderable); use the matching file from Images/."""
    words = set(re.findall(r"[a-z]+", alt.lower()))
    best = max(
        (f for f in images_dir.iterdir() if f.suffix.lower() in (".jpg", ".jpeg", ".png", ".webp", ".pdf")),
        key=lambda f: len(words & set(f.stem.lower().split("-"))),
    )
    print(f"    EMF -> {best.name}")
    if best.suffix.lower() != ".pdf":
        return best.read_bytes()
    from pypdf import PdfReader
    imgs = [i for page in PdfReader(best).pages for i in page.images]
    return max(imgs, key=lambda i: len(i.data)).data


def parse(path: Path) -> dict:
    z = zipfile.ZipFile(path)
    xml = z.read("word/document.xml").decode("utf8")
    rels = dict(
        re.findall(r'Id="(rId\d+)"[^>]*Target="([^"]+)"',
                   z.read("word/_rels/document.xml.rels").decode("utf8"))
    )
    art: dict = {"id": int(path.name.split(".")[0]), "body": [], "_images": [], "imageAlts": []}
    label = None
    for p in P_RE.findall(xml[xml.index("<w:body>"):]):
        m = STYLE_RE.search(p)
        style = m.group(1) if m else ""
        text = html.unescape("".join(T_RE.findall(p))).strip()
        embeds = [rels[r] for r in EMBED_RE.findall(p) if r in rels]

        for target in embeds:
            art["_images"].append(target)
            art["body"].append({"type": "image", "ref": len(art["_images"]) - 1})

        if style in ("EditorialLabel", "SEOLabel"):
            label = text.rstrip(":").upper()
            continue
        if not text:
            continue
        if style == "ArticleTitle":
            art["title"] = text
        elif style == "EditorialValue" or style == "SEOValue":
            if label == "IMAGE ALT TEXTS":
                art["imageAlts"].append(re.sub(r"^IMG\s*\d+:\s*", "", text))
            elif label:
                art[label] = text
        elif style == "ArticleHeading":
            art["body"].append({"type": "heading", "text": text})
        elif style == "EditorialLink":
            lm = LINK_RE.search(html.escape(text, quote=False)) or LINK_RE.search(text)
            if lm:
                art["body"].append({"type": "link", "title": lm.group(1).strip()})
        elif style == "EditorialNote":
            if text.lower().startswith("photo by"):
                url = None
                hm = HLINK_RE.search(p)
                if hm and rels.get(hm.group(1), "").startswith("http"):
                    url = rels[hm.group(1)]
                fm = FIELD_RE.search(p)
                if not url and fm:
                    url = fm.group(1)
                for b in reversed(art["body"]):
                    if b["type"] == "image":
                        b["credit"] = text
                        if url:
                            b["creditUrl"] = url
                        break
            # other notes are editor briefs ([HERO IMAGE Idea/Purpose]) — not published
        elif style in ("", "Normal", "NormalWeb"):
            art["body"].append({"type": "paragraph", "text": text})

    art["_zip"] = z
    return art


def main() -> None:
    src = Path(sys.argv[1]) if len(sys.argv) > 1 else None
    if not src or not src.is_dir():
        sys.exit(__doc__)
    files = sorted(
        (f for f in src.glob("*/*.docx") if re.match(r"\d+\.", f.name) and not f.name.startswith("~$")),
        key=lambda f: int(f.name.split(".")[0]),
    )
    arts = [parse(f) for f in files]
    by_title = {norm(a["title"]): a for a in arts}

    OUT_IMG.mkdir(parents=True, exist_ok=True)
    for old in OUT_IMG.glob("*.jpg"):
        old.unlink()

    out = []
    for a in arts:
        slug = a["SLUG"]
        images = []
        for i, target in enumerate(a["_images"]):
            name = f"{slug}-{i + 1}.jpg"
            alt = a["imageAlts"][i] if i < len(a["imageAlts"]) else a["title"]
            data = (
                load_fallback(src / "Images", alt)
                if target.lower().endswith((".emf", ".wmf"))
                else a["_zip"].read("word/" + target)
            )
            w, h = save_image(data, OUT_IMG / name)
            images.append({"src": f"/magazine/{name}", "alt": alt, "width": w, "height": h})

        body = []
        for b in a["body"]:
            if b["type"] == "image":
                img = dict(images[b["ref"]])
                if "credit" in b:
                    img["credit"] = b["credit"]
                if "creditUrl" in b:
                    img["creditUrl"] = b["creditUrl"]
                body.append({"type": "image", **img})
            elif b["type"] == "link":
                target = by_title.get(norm(b["title"]))
                if not target:
                    print(f"  ! {slug}: unresolved internal link '{b['title']}'")
                    continue
                body.append({"type": "link", "slug": target["SLUG"], "title": target["title"]})
            else:
                body.append(b)

        # first image is the hero; it is rendered in the header, not the body
        hero = body.pop(next(i for i, b in enumerate(body) if b["type"] == "image"))
        out.append({
            "id": a["id"],
            "slug": slug,
            "category": a["PILLAR/CATEGORY"],
            "title": a.get("H1", a["title"]),
            "excerpt": a["DESCRIPTION"],
            "readTime": a["READ TIME"],
            "location": a.get("LOCATION", ""),
            "intent": a.get("INTENT", ""),
            "seoTitle": a.get("SEO TITLE", a["title"]),
            "metaDescription": a.get("META DESCRIPTION", a["DESCRIPTION"]),
            "hero": {k: v for k, v in hero.items() if k != "type"},
            "body": body,
        })
        print(f"  {a['id']:>2} {slug} ({len(images)} images, {len(body)} blocks)")

    OUT_JSON.write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf8")
    print(f"wrote {len(out)} articles -> {OUT_JSON.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
