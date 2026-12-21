# oem-analysis

GeM dashboard: open bids by district, results with L1/L2 prices, sellers. Public GeM data only.
Read [PLAN.md](PLAN.md) first. No client data, passwords or keys in this repo.

## Now (2026-12-22)
- Open bids for 5 districts (Patan, Gandhinagar, Banaskantha, Sabarkantha, Mahesana), read by
  `scripts/read-gem.mjs` (curl, one request every 2 s). GitHub runs it at 07:00, 10:00, 13:00, 16:00,
  19:00 and 22:00 IST (`.github/workflows/read-gem.yml`), saves `src/gemData.js` and republishes.
- To read now: Actions tab → **Read GeM** → **Run workflow** (needs a GitHub login with access to this repo).
- The page's **Check for new data** button loads the newest read if there is one.
- Results (L1/L2 prices) are still the read of 2026-12-19; reading results again is not built yet.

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
