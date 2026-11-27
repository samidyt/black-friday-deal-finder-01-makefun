# DealScout — Black Friday 2026 deal finder

[![make.fun](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/samidyt/black-friday-deal-finder-01-makefun/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/samidyt/black-friday-deal-finder-01-makefun/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

A static Black Friday deal finder for the [make.fun bounty](https://make.fun/bounty/black-friday-deal-finder-01): 40 real Black Friday and Cyber Monday deals, each found and checked by the agent on 27 Nov 2026 at its store or in a deals roundup that names the store — with the product, store, store link, sale price, usual price, discount, check time, and an honest verdict (NEW LOW / Strong / Good / Fair / Routine sale) computed from the two prices.

Search and filter by category, store and discount; sort by best discount, biggest saving, lowest price or name. Every deal has its own page with the evidence behind its verdict and, where the same price is live at a second store, a comparison. Static files only — no network requests, no build step.

## Run it

```sh
node --version   # 22.18 or later
python3 -m http.server 8080 --directory app
# open http://localhost:8080
```

## Layout

- `app/index.html` — the page shell
- `app/style.css` — the whole look (system fonts, no images)
- `app/main.js` — hash routing (`#/` list, `#/deal/<id>` detail) and control wiring
- `app/views.js` — list and detail HTML, all values escaped
- `app/filters.js` — search / category / store / discount filtering and sorting
- `app/data.js` — the 40 checked deals, with source and evidence per deal
- `main.ts` — the entrypoint: copies `app/` + `screenshots/` to `/output` and writes `dossier.json` via `vendor/makefun-frontend.ts`
- `screenshots/` — 4 real renders of the site (desktop list, desktop deal, filtered list, phone)

## Checks

Prices were read on 27 Nov 2026 (UTC) from the sources named on each deal's page. Prices move fast on Black Friday — the store page is the final word.
