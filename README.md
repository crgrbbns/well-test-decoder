# Well Test Decoder
Static site, no dependencies. Live: https://crgrbbns.github.io/well-test-decoder/ (GitHub Pages, legacy build from `main` root).

- Rebuild HTML from data: `python3 src/build.py` (set `SITE_URL=...` or edit `site.config.json` to change canonical URLs/sitemap/robots)
- Preview: `python3 -m http.server 8765` in this folder, then open http://localhost:8765
- Smoke test (headless Chromium via Playwright): `node tests/smoke.cjs`
- Data: `data/contaminants.json` (EPA/CDC/USGS/VT-sourced limits, treatments, sources), `data/state-labs.json` (56 jurisdictions from EPA Aug 2025 PDF)
- Edit data → rebuild → test. Deploy = copy the folder (excluding src/, tests/, data/ optional) to any static host.

## Revenue / trust config
- **Partner links:** `data/partners.json` is the ONLY place vendor URLs live. To activate an affiliate: paste the tracking URL, set `affiliate: true` and `approved_on`, rebuild, push. Disclosures and `rel="sponsored"` switch automatically.
- **Analytics:** `site.config.json` → `analytics.goatcounter_code` / `analytics.cf_beacon_token` (null = off). `assets/track.js` sends event names only (`decoder_run`, `decoder_example`, `decoder_share_copy`, `softener_run`, `lab_state_select`, `outbound_click_<partner>`). Never values.
- **Contact email:** set `contact_email` in `site.config.json` once forwarding is verified (until then the contact page shows it as pending).
- Tests: `node tests/smoke.cjs` and `node tests/revenue.cjs` (BASE=... for live).

## Migrating to Cloudflare Pages (keeps GitHub as source of truth)
1. Cloudflare dash → Workers & Pages → Create → Pages → *Connect to Git* → pick `crgrbbns/well-test-decoder`.
2. Production branch `main`; Framework preset *None*; Build command: *(empty)* (HTML is committed); Build output directory: `/`.
3. Custom domains → add `welltestdecoder.com` and `www` (domain must be on Cloudflare DNS).
4. Set `site_url` to `https://welltestdecoder.com` in `site.config.json`, `python3 src/build.py`, push. Root `robots.txt` + sitemap then sit at the domain root.
5. Enable Web Analytics for the Pages project (automatic beacon) or paste the token into `analytics.cf_beacon_token`.
6. Turn off GitHub Pages (repo Settings → Pages) or leave it; canonical tags point to the custom domain either way. `_headers` is used only by Cloudflare.
