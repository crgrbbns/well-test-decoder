# Well Test Decoder (prototype)
Static site, no dependencies. **Not deployed anywhere.**

- Rebuild HTML from data: `python3 src/build.py` (set `SITE_URL=...` or edit `site.config.json` to change canonical URLs/sitemap/robots)
- Preview: `python3 -m http.server 8765` in this folder, then open http://localhost:8765
- Smoke test (headless Chromium via Playwright): `node tests/smoke.cjs`
- Data: `data/contaminants.json` (EPA/CDC/USGS/VT-sourced limits, treatments, sources), `data/state-labs.json` (56 jurisdictions from EPA Aug 2025 PDF)
- Edit data → rebuild → test. Deploy = copy the folder (excluding src/, tests/, data/ optional) to any static host.
