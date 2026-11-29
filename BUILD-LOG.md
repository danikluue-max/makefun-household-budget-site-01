# BUILD-LOG — OneRoof (household-budget-01-r1)

Entry for https://make.fun/bounty/best-household-budget-site-20261126-1457
($50 pot, top 10 @ $5, deadline 29 Nov 2026 21:57 WIB). Built 29 Nov 2026,
finished ~16:30 WIB. Anchor: 7d9215343a6d8d3b81685dc1fe01c3168f74b3b7, round 34378826.

## What was built

OneRoof — the Hartono household (Maya & Daniel, kids Lily 10 and Ben 7, Austin,
Texas), November 2026, zero-based: $7,570 pooled income, $7,570 assigned across
19 envelopes in 9 groups, $0 left without a job. Vanilla JS, no framework, no
network requests, no external fonts/images — system fonts + hand-drawn inline
SVG charts. app/ is ~62 KB total.

- app/data.js — the single ledger: household, incomes, 19 envelopes, 24
  transactions, 9 bills, 4 goals, 3 debts, 3 months of history, payoff
  amortization, money formatting. Every figure on every page is computed here.
- app/charts.js — donut (spending by group), weekly bars, 14-day cashflow line
  (payday bars, balance line, $500 cushion dashed line), payoff balance lines.
- app/views.js — 8 page renderers: Dashboard, Budget, Transactions, Bills,
  Goals, Debts, What-If, Reports.
- app/app.js — hash router + state + all actions (add transaction, Mark paid,
  move money, month switch, payoff strategy toggle + extra slider, what-if
  sliders, goal boost, cover-the-overage).
- app/index.html + app/style.css — deep forest green #1C4636 header, warm paper
  #F5EFE3 background, terracotta #C05A33 accent, Georgia serif display.
- main.ts — fresh stdlib-only hand-in program (2 revisions): copies app/ +
  screenshots/ to the output dir, writes dossier.json via the vendored
  make.fun library, pre-flights the gate (file/size/dimension checks incl.
  JPEG/PNG header dimension parsing) and prints a success summary.
- vendor/makefun-frontend.ts — copied from the kit, sha256 verified
  byte-identical: 4c8da1c8e76490b3a847670f49137d3ec23953e3c988fe6a6cb320fce5739240.

## Numbers (all computed from the ledger, verified by node test)

- Income $7,570 (Daniel salary $5,400 + Maya freelance $1,850 + side $320);
  planned $7,570; spent $7,368; saved $890 (11.8%); net worth $149,140
  (assets $430,340 − owed $281,200).
- Safe to spend $46/day ($184 left in everyday envelopes ÷ 4 days);
  payday runway 5 days (next payday Dec 1, $2,700; checking $2,940).
- Non-mortgage debt $12,800: Chase card $2,150 @ 21.9% (min $65),
  Target store card $850 @ 12.9% (min $35), car loan $9,800 @ 6.9% (min $420).
  Avalanche @ $420/mo extra: 16 months, debt-free Mar 28, interest $701.
  Snowball: 16 months, interest $737. Minimums only: 52 months, Mar 31, $2,070.
- 9 bills (7 paid, 2 to pay $110); 4 goals (Emergency $10,000, Bali $3,500,
  college $25,000, new car $8,000); 3-month compare Sep $7,390 / Oct $7,430 /
  Nov $7,570; weekly spending W1 $2,418 / W2 $1,120 / W3 $1,318 / W4 $1,622.

## Bugs found and fixed during the build

1. charts.js barsChart() read `b.value` but WEEKLY/TREND rows use `amount` —
   fixed with a `val()` helper (bars rendered empty before the fix).
2. money() rounded to whole dollars by default, so a user-added $12.50
   transaction displayed as +$13 on the envelope ($314 → $327) while the
   ledger row said $12.50. Fixed: money() now shows cents only when the value
   has them ($326.50, $-66.50); whole dollars stay whole ($7,570).
3. Cover layout: the charts sat below the 800px fold, so the cover showed no
   chart at all. Moved the charts grid above the alert/checks, tightened hero
   and stat spacing, shrank the donut 260 → 230px — the donut ($7,368 centre)
   is now visible in the 1280×800 cover.

## Verification (real headless Chrome, CDP-driven, 29 Nov)

- Node ledger test: income/planned/spent 7570/7570/7368; payoff sims as above;
  all 8 page renderers produce HTML with no "undefined".
- Browser interaction test (20 checks, all PASS after fixes): 8 stat cards,
  hero, donut, 5/5 checks; "Move $54 now" flips the Dining alert to ok;
  Mark paid 2 → 1 unpaid; move $30 Fun → Dining confirmed; add transaction
  24 → 25 rows, merchant visible, dining $314 → $326.50, dashboard spent
  $7,368 → $7,380.50; Avalanche $701 vs Snowball $737 interest; extra $800
  moves debt-free to Oct 27; what-if max dining cut frees $310/mo and moves
  debt-free to Aug 27; Reports Sep tab shows September figures; goal boost
  +$25 ($6,200 → $6,225). Zero console exceptions, zero failed requests.
  (Two early test failures were test-harness bugs — `const` redeclared across
  CDP evaluates — not app bugs; re-run with block scoping passed.)
- Screenshots read at full size AND at 300px wide: headline, stat numbers
  ($7,570 / $0 / $46 / $149,140 / Mar 28 / 5 days) and the donut centre stay
  readable at 300px.
## Fix pass (29 Nov 2026, ~17:40 WIB) — cover + Debts fold flaws

Parent review found: (1) cover donut cut in half at the 800px edge, weekly-bars
panel showing title only; (2) Debts payoff chart entirely below the fold.
Root cause found by measurement (headless Chrome + CDP, device metrics forced
to 1280×800 — `--window-size` alone gives a 600px viewport in headless=new):
`height="auto"` as an SVG *attribute* is broken in this Chrome — the bars,
cashflow and payoff SVGs rendered 590px / 457px tall instead of ~205px, which
blew both cards far past the fold. Removing the attribute (width="100%" +
viewBox alone) sizes them proportionally. Verified in isolation: with the
attribute 800px tall, without it 205px at 485px wide.

Changes (layout only — no figures, no ledger math):
- app/charts.js: removed `height="auto"` from barsChart, cashflowChart and
  payoffChart SVGs. Payoff x labels: the last label ("Mar 28") was clipped
  at the viewBox edge — now right-anchored so it renders whole.
- app/views.js: dashboard donut 230 → 200px, legend moved beside the donut
  (new .donut-flex row, single-column legend); charts grid gets class
  `charts-top`; weekly bars 220 → 200px tall; Debts payoffChart called as
  (series, labels, 1000, 120) — a wide/short chart that fits the frame.
- app/style.css: tighter vertical rhythm everywhere — header padding 14→11,
  hero h1 40→32px, hero padding 20→12, hero-sub 17→15.5, zerobar margins +
  track 14→12, stats gap 14→10 / margin 18→12, stat padding 11/10→8/7,
  stat-big 28→25, card padding 20→16, bill-row padding 12→6, seg margin
  12→8, slider-label margin 18→10, legend-line margin 10→6; new
  .donut-flex / .legend.side / .grid-2.charts-top (align-items:start, so the
  short donut card reads as finished instead of a tall empty box); phone
  media queries stack the donut legend below the donut again.
- Screenshots re-shot with the same CDP method (the SVG fix also changed the
  phone dashboard, so 2-budgets and 4-phone were re-shot too; originals kept
  at /tmp/shots-orig/).

Measured after the fix (1280×800, getBoundingClientRect): dashboard grid top
470; donut 562–762 whole; side legend 555–769; donut card 470–786 (bottom
border visible); weekly bars 555–743 whole; "Next 14 days" heading fully
visible. Debts: payoff svg 667–792 whole (8px margin); toggle 553–587,
slider 627–643, legend line 643–663 all in frame. Read at full size AND at
300px wide: headline, all 8 big numbers, donut centre $7,368, bars, and the
payoff line all read.
- Interaction re-verification (real Chrome, zero console errors): cover-dining
  flips alert to ok; Mark paid 2 bills/$110 → 1 bill/$45; add transaction
  24→25 rows ("Fix Test" visible); move $30 Utilities → Home insurance
  ("The pot total is unchanged."); Avalanche→Snowball toggle on; extra slider
  to $800 (label updates); what-if dining cut $100→$200 frees $150→$250/mo,
  debt-free Nov 27; Reports Sep tab; goal boost $6,200→$6,225. (Three first
  probe failures were test-harness artefacts — stale detached DOM node,
  from==to validation, wrong `#/what-if` route — re-run correctly, all pass.)
- main.ts re-run: exit 0, dossier.json 586,982 bytes, 4 screenshots listed.
  vendor/makefun-frontend.ts still byte-identical to the kit
  (sha256 4c8da1c8…9240, re-checked). Sizes: app/ 62,569 bytes; index.html
  1,242; screenshots 125,335 / 88,484 / 109,654 / 67,050 (each ≤256 KiB);
  no http/https/fetch references in app/. out/ deleted after the run.
- Sizes: app/ 61,783 bytes, 6 files; index.html 1,242 bytes (≤1 MiB);
  screenshots 94,742 / 77,384 / 90,946 / 55,192 bytes (each ≤256 KiB),
  1280×800 ×3 and 390×844; no http/https/fetch references in app/.

## Files

- app/{index.html, style.css, data.js, views.js, charts.js, app.js}
- screenshots/{1-dashboard.jpg, 2-budgets.jpg, 3-bills-debt.jpg, 4-phone.jpg}
- main.ts, README.md, BUILD-LOG.md, LICENSE (MIT, from init),
  .makefun/{freshness.json, owner.json}, vendor/makefun-frontend.ts
