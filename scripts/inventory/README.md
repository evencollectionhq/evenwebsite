# Inventory import

Rebuilds `lib/inventory.ts` and `public/inventory/` from the Google Drive "Business Inventory"
export (`google drive data/wetransfer_even-luxury_*.zip`). Requires Python 3 with Pillow.

```bash
ZIP="google drive data/wetransfer_even-luxury_2026-05-30_1957 (2).zip"
python scripts/inventory/extract.py "$ZIP" tmp/raw.json            # docx -> paragraphs
python scripts/inventory/parse.py tmp/raw.json tmp/inventory.json  # paragraphs -> records
python scripts/inventory/images.py "$ZIP" tmp/inventory.json public tmp/manifest.json  # photos -> webp
python scripts/inventory/build_ts.py tmp/inventory.json tmp/manifest.json lib/inventory.ts
```
