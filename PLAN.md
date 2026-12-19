# OEM analysis: free setup and what can go wrong

Started 2026-12-19. A GeM dashboard (open bids by district, results with L1/L2 prices, sellers) hosted from a GitHub repo called `oem-analysis`, updated automatically, for ₹0.
This folder is **not** the sales folder. The sales folder never goes on GitHub; this one may, because it holds only code and **public** GeM data. No client data, no passwords, no keys in this repo.
First districts: Patan, Banaskantha, Mahesana, Sabarkantha, Gandhinagar (Gujarat).

## 1. The free setup (₹0 a month)

| Part | Free service | Why |
|---|---|---|
| Code + data | **GitHub private repo** `oem-analysis` | Data is saved as JSON files in the repo. No database, so no key to leak and nothing to pay for. |
| Daily reading | **GitHub Actions** on a timer | 8:00 am and 6:00 pm IST (02:30 and 12:30 UTC). About 2-4 min a run, about 250 min a month. Private repos get 2,000 free min a month. |
| Website | **Cloudflare Pages** (free) | Deploys from a private repo, so the code and data stay private. GitHub Pages is only free for **public** repos. |
| Login | **Cloudflare Access** (free up to 50 people) | Only emails you allow can open the site, so the data is not open to everyone. |
| Backup reader | **Your Android phone** (Termux) | Used only if GeM blocks GitHub's servers. It writes the same JSON into the same repo, so the website does not change. |

Decision needed: private repo + Cloudflare (recommended), or public repo + GitHub Pages (simpler, but code, data and site are open to anyone, including competitors).

## 2. How one run works
1. Open GeM's public search page, take the fresh security token (it changes every visit).
2. For each district and each spelling GeM uses (BANASKANTHA + BANAS KANTHA, SABARKANTHA + SABAR KANTHA, GANDHINAGAR + GANDHI NAGAR), read the open bids page by page, about 2 seconds apart.
3. Read results: bids that ended in the last 60 days and have no saved result yet get checked again, a few per run, until GeM publishes the price table.
4. Check the data makes sense (section 4). Only if it passes, save the new JSON and the "last updated" time, and commit.
5. If anything fails, keep yesterday's data, save "last run failed at <time>, reason", and GitHub emails you.

## 3. If GeM blocks the IP address (or slows us down)
- **We never get around a block.** No proxies, no changing IP addresses, no faking a browser, no solving captchas. A block means stop. (Rule for every agent; it is also GeM's site.)
- **Why a block might happen:** GitHub's servers are abroad and in data centres; reading too fast; too many pages in one run; GeM's bot protection changes.
- **What we do to avoid it:** read slowly (about 2 s between pages), only twice a day, only new pages where possible (stop paging when we reach bids we already have), a clear client name, no parallel requests.
- **What happens when blocked:** the run stops at the first "blocked" sign (HTTP 403 / 429, a captcha page, or the page without the token), keeps the old data, and marks the site "GeM not reachable since <time>". Next run tries once more. After 3 failed runs in a row: switch to the phone reader.
- **If the phone is also blocked:** that is GeM saying no to automated reading. Then stop and talk to the client; options are a paid feed (Apify, about ₹1,650 a month) or manual export. (uncertain whether GeM's terms of use allow automated reading of public pages; read them before going live.)

## 4. Other things that can go wrong (and what we do)

| Case | What we do |
|---|---|
| GeM is down or in maintenance (often nights, weekends) | Retry once 30 min later; otherwise keep old data and show the time. |
| GeM changes its page or field names | Checks fail (no token, zero bids where there were 60, fields missing): don't overwrite, mark failed, email. Fix the reader. |
| A district suddenly shows 0 bids | Treat as an error, not "no bids", unless it happens 3 runs in a row. |
| More than 10 pages for a district (Gandhinagar had 400+) | Page through all of it, or split by end date, so it is not cut at 100 or 200. |
| Same bid under two district spellings, or found twice | One row per bid number. |
| Bid end date extended | Update the date; show "extended". |
| Bid cancelled, or moved to reverse auction (RA) | Keep the bid, change its status; RA gets its own number linked to the bid. |
| Bid ends while it is on the site | Move it from Open to "waiting for result". |
| Results published days or weeks later | Re-check ended bids for 60 days; then give up and mark "no result published". |
| Result page types differ (one packet, two packets, schedule-wise) | Use the right page for each type; skip and note if unknown. |
| No price table yet (only technical stage) | Save "technical stage"; check again later. |
| Two or more sellers tied at L1 | Keep all of them as L1. |
| Seller names with "(MSE …)" or "Under PMA", prices with ₹ signs or commas | Clean them before saving. |
| Officer names, emails and phone numbers on result pages | Never saved (DPDP). Keep only department, city and PIN. |
| Brand / OEM | Only in each result's technical sheet: one more page per result. Add later, slowly, a few per run. |
| GitHub runs late (5-30 min) or skips a run when busy | Fine for twice a day. The site always shows the real "last updated" time. |
| GitHub turns off the timer after 60 days with no commits | Every run commits the data, so it never goes quiet. If a run has nothing new, commit the "last checked" time. |
| Free minutes run out | Each run is capped at 10 minutes; at 2 runs a day that is far under 2,000 min. |
| Repo grows too big | Keep current data plus one small daily snapshot; prune snapshots older than 1 year. |
| Times look wrong | GitHub timer is UTC; GeM is IST. Store IST, show IST. |
| Phone reader and GitHub both write at once | Only one is switched on at a time. |
| Someone shares the link | Cloudflare Access asks for an allowed email. |
| More districts or all Gujarat | One list in a settings file; more districts means longer runs, so read slower and split across the two runs. |
| Reselling to other clients | Same data, separate allowed-email lists, or one site per client. |

## 5. Next step (free, no build)
Test whether GeM answers GitHub's servers: a private repo with one workflow (`.github/workflows/gem-test.yml`) that reads **one** page of open Patan bids, run once by hand. Prepared in this folder; run it from the Actions tab.
Already known: from a Mac in India, a plain script with no browser read the Patan open bids (2026-12-19, 70 bids).
