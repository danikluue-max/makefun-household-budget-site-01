# makefun-household-budget-site-01

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/danikluue-max/makefun-household-budget-site-01/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/danikluue-max/makefun-household-budget-site-01/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

OneRoof — the Hartono household's budget, planned down to the last dollar. Maya & Daniel Hartono (kids Lily, 10, and Ben, 7) pool three incomes into one pot — $7,570 in November 2026 — and assign every dollar to one of 19 envelopes in 9 groups, so $0 is left without a job. Eight pages that all run off a single ledger: a dashboard with safe-to-spend per day, a 14-day cashflow line and a 5/5 reconciliation strip; envelope budgeting with move-money; a 24-row transaction ledger you can add to; bills with Mark paid; four savings goals; a debt payoff planner (Avalanche vs Snowball, extra-payment slider, projected balances); a what-if simulator; and a three-month compare. No framework, no network, ~62 KB total — serve `app/` and open it.

## Run it

```sh
python3 -m http.server --directory app 8000
```

Then open http://localhost:8000/ — desktop or phone. Everything works offline: add a transaction, mark a bill paid, move money between envelopes, switch months, flip the payoff strategy, drag the sliders, and every figure on every page updates from the same ledger.

## Build the submission

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22+, standard library only) copies `app/` and `screenshots/` into the output directory and writes `dossier.json` via the vendored make.fun library. It also pre-flights the entry against the gate: app/ ≤ 993 files / 16 MiB, index.html ≤ 1 MiB, exactly 4 screenshots ≤ 256 KiB each, long side ≤ 1280, short side ≥ 360.

Bounty: https://make.fun/bounty/best-household-budget-site-20261126-1457
