# oem-analysis

GeM dashboard: open bids by district, results with L1/L2 prices, sellers. Public GeM data only.
Read [PLAN.md](PLAN.md) first. No client data, passwords or keys in this repo.

## Now (2026-12-21)
A mockup with GeM data read once on 2026-12-19 (`src/gemData.js`). No daily reading yet.

## Run
```bash
npm install
npm run dev
```

## Publish
Every push to `main` builds the site and puts it on GitHub Pages
(`.github/workflows/deploy.yml`): https://sadaf953.github.io/OEM-ANAYLSIS/

One-time setup: repo Settings → Pages → Build and deployment → Source: **GitHub Actions**.
The repo is public, so the page is public too (search engines are asked not to list it).
For a login-only page, see PLAN.md (private repo + Cloudflare Pages + Cloudflare Access).
