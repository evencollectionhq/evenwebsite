# EVEN Next.js (Hybrid)

Next.js App Router rebuild of the EVEN website. Original DC/HTML files in the parent folder are **unchanged**.

## Run

```bash
cd even-next
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Routes

| Path | Source |
|------|--------|
| `/` | Home |
| `/winter`, `/summer` | Season catalogues (DS `CategoryPage`) |
| `/winter|summer/stay|hotel|experience|move/...` | Detail pages (DS) |
| `/concierge-services` | Concierge |
| `/membership` | Membership |
| `/magazine`, `/magazine/[slug]` | Journal |
| `/about` | About + world map |
| `/contact`, `/faqs`, `/apply` | Contact / FAQ / Apply |
| `/privacy`, `/terms` | Legal |
| `/destinations/courchevel` | Courchevel destination |

## Notes

- Design-system bundle: `public/ds/_ds_bundle.js` + CSS
- Catalog data: `lib/catalog.ts` (from `data/catalog.js`)
- Assets: `public/assets/`
