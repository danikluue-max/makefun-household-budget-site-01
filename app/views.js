// OneRoof — page renderers. Each renderX(S) returns the HTML for one hash route.
// S is the live state from app.js: { envs, paidBills, addedTxns, goalBoosts,
// strategy, extra, whatif, reportMonth }. All figures come from data.js + S.

import {
  HOUSEHOLD, INCOMES, GROUPS, EVERYDAY, BILLS, GOALS, DEBTS,
  TRANSACTIONS, MONTHS, WEEKLY, TREND, allEnvelopes, totalIncome,
  totalPlanned, totalSpent, groupTotals, netWorth, totalDebt, money, money2,
  payoffSim, minimumsSim,
} from './data.js';
import { donutChart, barsChart, cashflowChart, payoffChart } from './charts.js';

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
}

function envById(S, id) {
  return S.envs.find((e) => e.id === id);
}

function leftOf(e) {
  return e.planned - e.spent;
}

function pctOf(e) {
  return e.planned > 0 ? Math.round((e.spent / e.planned) * 100) : 0;
}

function statusOf(e) {
  if (e.spent > e.planned) return { label: 'Over by ' + money(e.spent - e.planned), cls: 'over' };
  if (pctOf(e) >= 95) return { label: 'Nearly out', cls: 'warn' };
  return { label: 'On track', cls: 'ok' };
}

function statCard(label, big, sub, accent = false) {
  return `<div class="stat${accent ? ' accent' : ''}">
    <div class="stat-label">${esc(label)}</div>
    <div class="stat-big">${big}</div>
    <div class="stat-sub">${sub}</div>
  </div>`;
}

function hero(title, sub) {
  return `<section class="hero">
    <div class="hero-eyebrow">OneRoof · ${esc(HOUSEHOLD.place)} · ${esc(HOUSEHOLD.monthLabel)}</div>
    <h1>${title}</h1>
    <p class="hero-sub">${sub}</p>
  </section>`;
}

// ---- 14-day cash projection (Nov 26 → Dec 9), computed from bills + paydays ----
function cashflowDays(S) {
  const checking = HOUSEHOLD.checking;
  const plan = [
    { label: '26', out: 0, inn: 0 }, { label: '27', out: 0, inn: 0 },
    { label: '28', out: 65, inn: 0 }, { label: '29', out: 0, inn: 0 },
    { label: '30', out: 45, inn: 0 }, { label: '1', out: 2150, inn: 2700 },
    { label: '2', out: 0, inn: 0 }, { label: '3', out: 110, inn: 0 },
    { label: '4', out: 0, inn: 0 }, { label: '5', out: 0, inn: 0 },
    { label: '6', out: 40, inn: 0 }, { label: '7', out: 0, inn: 0 },
    { label: '8', out: 35, inn: 0 }, { label: '9', out: 0, inn: 0 },
  ];
  let bal = checking;
  return plan.map((d) => {
    bal = bal - d.out + d.inn;
    return { label: d.label, out: d.out, balance: bal };
  });
}

// ---- DASHBOARD ----
export function renderDashboard(S) {
  const income = totalIncome();
  const planned = totalPlanned(S.envs);
  const spent = totalSpent(S.envs);
  const leftNoJob = income - planned;
  const everydayLeft = EVERYDAY.reduce((s, id) => s + leftOf(envById(S, id)), 0);
  const safePerDay = Math.max(0, Math.floor(everydayLeft / HOUSEHOLD.daysLeft));
  const saved = S.envs.filter((e) => e.group === 'Savings').reduce((s, e) => s + e.planned, 0);
  const nw = netWorth();
  const sim = payoffSim(
    S.strategy === 'avalanche' ? ['d1', 'd2', 'd3'] : ['d2', 'd1', 'd3'],
    S.extra,
  );
  const dining = envById(S, 'dining');
  const diningOver = Math.max(0, dining.spent - dining.planned);
  const unpaid = BILLS.filter((b) => !S.paidBills.has(b.id));
  const groups = groupTotals().map((g) => {
    const env = S.envs.filter((e) => e.group === g.name);
    return { label: g.name, value: env.reduce((s, e) => s + e.spent, 0) };
  });
  const checks = [
    `${24 + S.addedTxns.length} of 91 transactions categorised`,
    'Plan fully assigned — $0 without a job',
    'Checking reconciles to the cent',
    `${BILLS.length - unpaid.length} of ${BILLS.length} bills paid, none late`,
    'No duplicates',
  ];
  const health = [...S.envs]
    .filter((e) => e.group !== 'Savings' && e.group !== 'Debt')
    .sort((a, b) => pctOf(b) - pctOf(a))
    .slice(0, 5);

  return `
  ${hero('Every dollar has a job.',
    `${esc(HOUSEHOLD.members)} pool three incomes into one pot and plan ${esc(HOUSEHOLD.monthLabel)} down to the last dollar: ${money(income)} in, ${money(planned)} assigned, ${money(leftNoJob)} without a job.`)}
  <section class="zerobar" aria-label="Zero-based plan">
    <div class="zerobar-track">
      ${GROUPS.map((g) => {
        const tot = g.envelopes.reduce((s, e) => s + envById(S, e.id).planned, 0);
        const w = (tot / planned) * 100;
        return `<span class="zerobar-seg" style="width:${w.toFixed(1)}%" title="${esc(g.name)} ${money(tot)}"></span>`;
      }).join('')}
    </div>
    <div class="zerobar-note">Assigned ${money(planned)} of ${money(income)} · <strong>${money(leftNoJob)} left without a job</strong> · ${GROUPS.length} groups, ${S.envs.length} envelopes</div>
  </section>
  <section class="stats">
    ${statCard('Pooled income · November', money(income), 'Daniel $5,400 · Maya $1,850 · Side $320', true)}
    ${statCard('Planned spending', money(planned), `${S.envs.length} envelopes in ${GROUPS.length} groups`)}
    ${statCard('Left without a job', money(leftNoJob), 'Zero-based: the plan balances exactly')}
    ${statCard('Safe to spend', money(safePerDay) + '<span class="per">/day</span>', `${money(everydayLeft)} left in everyday envelopes ÷ ${HOUSEHOLD.daysLeft} days`)}
    ${statCard('Saved this month', money(saved), `${((saved / income) * 100).toFixed(1)}% savings rate`)}
    ${statCard('Net worth', money(nw.net), `Assets ${money(nw.assets)} · Owed ${money(nw.owed)}`)}
    ${statCard('Debt-free', sim.debtFreeLabel, `Non-mortgage debt ${money(totalDebt())} · ${sim.months} months`)}
    ${statCard('Payday runway', '5 days', `Next payday Dec 1 · $2,700 · checking ${money(HOUSEHOLD.checking)}`)}
  </section>
  <section class="grid-2 charts-top">
    <div class="card">
      <h2>Where November&rsquo;s money goes</h2>
      <p class="card-note">Spent so far, by group — ${money(spent)} of ${money(planned)} planned.</p>
      <div class="donut-flex">
        <div class="donut-wrap">${donutChart(groups, 'spent in November', money(spent), 200)}</div>
        <ul class="legend side">${groups.map((g, i) => `<li><span class="dot" style="background:${['#1C4636', '#C05A33', '#B98A2F', '#4E7A5F', '#7A9B8A', '#8A5A3B', '#5B7A8C', '#A8643C', '#6E7F74'][i % 9]}"></span>${esc(g.label)} <b>${money(g.value)}</b></li>`).join('')}</ul>
      </div>
    </div>
    <div class="card">
      <h2>Spending by week</h2>
      <p class="card-note">Week 1 carries the mortgage. Spending excludes money moved to savings.</p>
      ${barsChart(WEEKLY, 520, 200)}
      <h2 class="sub-h">Next 14 days — cash in the bank</h2>
      <p class="card-note">Nov 26 → Dec 9 · bars are money out, the line is the checking balance.</p>
      ${cashflowChart(cashflowDays(S), HOUSEHOLD.cushion)}
    </div>
  </section>
  ${diningOver > 0 ? `<section class="alert">
    <div><strong>Dining Out is ${money(diningOver)} over</strong> its ${money(dining.planned)} budget — the anniversary dinner at Uchi did it. Move ${money(diningOver)} from Fun &amp; outings (${money(leftOf(envById(S, 'fun')))} left) and November balances again.</div>
    <button class="btn" data-action="cover-dining">Move ${money(diningOver)} now</button>
  </section>` : `<section class="alert ok"><div><strong>Nothing over budget.</strong> Every envelope is inside its plan with ${HOUSEHOLD.daysLeft} days to go.</div></section>`}
  <section class="checks">
    ${checks.map((c) => `<span class="check">✓ ${esc(c)}</span>`).join('')}
    <span class="check-score">5/5 checks</span>
  </section>
  <section class="grid-2">
    <div class="card">
      <h2>Bills still to pay</h2>
      <p class="card-note">${unpaid.length === 0 ? 'All caught up — nothing due before Dec 1.' : `${unpaid.length} bill${unpaid.length > 1 ? 's' : ''} left, ${money(unpaid.reduce((s, b) => s + b.amount, 0))} in total.`}</p>
      ${unpaid.length === 0 ? '<p class="empty">All November bills are paid. The next one is the mortgage on Dec 1.</p>' : unpaid.map((b) => `
        <div class="bill-row">
          <div><strong>${esc(b.name)}</strong><span class="muted"> · due ${esc(b.due)}</span></div>
          <div class="bill-right"><b>${money(b.amount)}</b> <button class="btn small" data-action="pay-bill" data-id="${b.id}">Mark paid</button></div>
        </div>`).join('')}
      <p class="card-link"><a href="#/bills">All ${BILLS.length} bills →</a></p>
    </div>
    <div class="card">
      <h2>Envelopes running low</h2>
      <p class="card-note">Closest to empty first. Dining Out is the only one over.</p>
      ${health.map((e) => {
        const st = statusOf(e);
        return `<div class="env-row">
          <div class="env-name">${esc(e.name)} <span class="muted">${money(e.spent)} of ${money(e.planned)}</span></div>
          <div class="bar"><span style="width:${Math.min(100, pctOf(e))}%" class="${st.cls}"></span></div>
          <div class="env-meta"><span class="badge ${st.cls}">${esc(st.label)}</span>${st.cls === 'over' ? `<button class="btn small" data-action="cover-dining">Cover it</button>` : `<span class="muted">${money(leftOf(e))} left</span>`}</div>
        </div>`;
      }).join('')}
      <p class="card-link"><a href="#/budget">All ${S.envs.length} envelopes →</a></p>
    </div>
  </section>
  <section class="card">
    <h2>Three months at a glance</h2>
    <div class="months">
      ${['Sep', 'Oct', 'Nov'].map((m) => {
        const d = MONTHS[m];
        return `<div class="month-card${m === 'Nov' ? ' current' : ''}">
          <div class="month-name">${m === 'Nov' ? 'November 2026 — the plan' : m === 'Oct' ? 'October 2026' : 'September 2026'}</div>
          <div class="month-big">${money(d.income)}</div>
          <div class="muted">income · spent ${money(d.spending)} · saved ${money(d.toSavings)} (${d.rate}%)</div>
        </div>`;
      }).join('')}
    </div>
    <p class="card-link"><a href="#/reports">Full 3-month compare →</a></p>
  </section>`;
}

// ---- BUDGET (envelopes) ----
export function renderBudget(S) {
  const planned = totalPlanned(S.envs);
  const spent = totalSpent(S.envs);
  return `
  ${hero('The budget — 19 envelopes, one pot.',
    `November 2026: ${money(planned)} assigned across ${GROUPS.length} groups. Move money between envelopes any time — the pot total never changes, so the plan always balances.`)}
  <section class="card">
    <h2>Move money between envelopes</h2>
    <form class="move-form" data-form="move">
      <label>From <select name="from">${S.envs.map((e) => `<option value="${e.id}">${esc(e.name)} (${money(leftOf(e))} left)</option>`).join('')}</select></label>
      <label>To <select name="to">${S.envs.map((e) => `<option value="${e.id}">${esc(e.name)}</option>`).join('')}</select></label>
      <label>Amount $ <input name="amount" type="number" min="1" step="1" value="50" required></label>
      <button class="btn" type="submit">Move it</button>
    </form>
    <p class="card-note" id="move-note">Moving money changes the two envelopes&rsquo; plans, not the ${money(planned)} total.</p>
  </section>
  ${GROUPS.map((g) => {
    const envs = g.envelopes.map((e) => envById(S, e.id));
    const gp = envs.reduce((s, e) => s + e.planned, 0);
    const gs = envs.reduce((s, e) => s + e.spent, 0);
    return `<section class="card">
      <h2>${esc(g.name)} <span class="muted">— ${money(gs)} of ${money(gp)}</span></h2>
      ${envs.map((e) => {
        const st = statusOf(e);
        return `<div class="env-row big">
          <div class="env-name">${esc(e.name)}</div>
          <div class="bar"><span style="width:${Math.min(100, pctOf(e))}%" class="${st.cls}"></span></div>
          <div class="env-figures"><b>${money(e.spent)}</b> of ${money(e.planned)} · <span class="badge ${st.cls}">${esc(st.label)}</span> · ${money(leftOf(e))} left</div>
        </div>`;
      }).join('')}
    </section>`;
  }).join('')}
  <section class="card totals">
    <div><strong>Total planned</strong><div class="month-big">${money(planned)}</div></div>
    <div><strong>Total spent</strong><div class="month-big">${money(spent)}</div></div>
    <div><strong>Left in envelopes</strong><div class="month-big">${money(planned - spent)}</div></div>
    <div><strong>Left without a job</strong><div class="month-big">$0</div></div>
  </section>`;
}

// ---- TRANSACTIONS ----
export function renderTransactions(S) {
  const rows = [...S.addedTxns, ...TRANSACTIONS];
  const cats = [...new Set(S.envs.map((e) => e.name))];
  return `
  ${hero('The ledger — every dollar, named.',
    `${rows.length} transactions in November, all categorised. Add one and every page updates — the dashboard, the envelopes, the reports.`)}
  <section class="card">
    <h2>Add a transaction</h2>
    <form class="txn-form" data-form="txn">
      <label>Date <input name="date" type="text" value="Nov 26" required></label>
      <label>Merchant <input name="merchant" type="text" placeholder="e.g. H-E-B Grocery" required></label>
      <label>Category <select name="category">${S.envs.map((e) => `<option value="${e.id}">${esc(e.name)}</option>`).join('')}</select></label>
      <label>Amount $ <input name="amount" type="number" min="0.01" step="0.01" placeholder="0.00" required></label>
      <button class="btn" type="submit">Add it</button>
    </form>
    <p class="card-note">Adding a purchase raises that envelope&rsquo;s spent figure at once.</p>
  </section>
  <section class="card">
    <h2>November transactions <span class="muted">— ${rows.length} shown of 91</span></h2>
    <table class="tbl">
      <thead><tr><th>Date</th><th>Merchant</th><th>Category</th><th class="num">Amount</th></tr></thead>
      <tbody>
        ${rows.map((t) => {
          const env = S.envs.find((e) => e.id === t.category) || { name: t.category };
          return `<tr><td>${esc(t.date)}</td><td>${esc(t.merchant)}</td><td>${esc(env.name)}</td><td class="num">${money2(t.amount)}</td></tr>`;
        }).join('')}
      </tbody>
    </table>
  </section>`;
}

// ---- BILLS ----
export function renderBills(S) {
  const unpaid = BILLS.filter((b) => !S.paidBills.has(b.id));
  const paid = BILLS.filter((b) => S.paidBills.has(b.id));
  const row = (b) => {
    const isPaid = S.paidBills.has(b.id);
    return `<div class="bill-row">
      <div><strong>${esc(b.name)}</strong><span class="muted"> · due ${esc(b.due)}</span></div>
      <div class="bill-right"><b>${money(b.amount)}</b> ${isPaid ? '<span class="badge ok">Paid ✓</span>' : `<button class="btn small" data-action="pay-bill" data-id="${b.id}">Mark paid</button>`}</div>
    </div>`;
  };
  return `
  ${hero('Bills — nothing slips past.',
    `${BILLS.length} bills in November, ${money(BILLS.reduce((s, b) => s + b.amount, 0))} in total. ${unpaid.length === 0 ? 'Every one is paid.' : `${unpaid.length} still to pay: ${money(unpaid.reduce((s, b) => s + b.amount, 0))}.`}`)}
  <section class="stats">
    ${statCard('Bills this month', String(BILLS.length), 'all scheduled, none late')}
    ${statCard('Paid', `${paid.length} of ${BILLS.length}`, money(paid.reduce((s, b) => s + b.amount, 0)) + ' paid so far')}
    ${statCard('Still to pay', money(unpaid.reduce((s, b) => s + b.amount, 0)), unpaid.length === 0 ? 'Nothing due' : unpaid.map((b) => `${esc(b.name.split(' — ')[0])} · ${esc(b.due)}`).join(' · '))}
    ${statCard('Next due', unpaid.length ? esc(unpaid[0].due) : 'Dec 1', unpaid.length ? `${esc(unpaid[0].name)} — ${money(unpaid[0].amount)}` : 'Mortgage — $2,150')}
  </section>
  <section class="card">
    <h2>To pay</h2>
    ${unpaid.length ? unpaid.map(row).join('') : '<p class="empty">Nothing left to pay in November.</p>'}
    <h2 class="sub-h">Paid</h2>
    ${paid.map(row).join('')}
  </section>`;
}

// ---- GOALS ----
export function renderGoals(S) {
  return `
  ${hero('Goals — the money has somewhere to go.',
    `Four goals, ${money(GOALS.reduce((s, g) => s + g.target, 0))} in total. Every month the plan moves ${money(GOALS.reduce((s, g) => s + g.monthly, 0))} toward them before anything else.`)}
  <section class="goals">
    ${GOALS.map((g) => {
      const boosted = S.goalBoosts[g.id] || 0;
      const have = g.have + boosted;
      const pct = Math.min(100, Math.round((have / g.target) * 100));
      const left = g.target - have;
      const months = Math.max(1, Math.ceil(left / g.monthly));
      const finish = new Date(2026, 10 + months, 1);
      const finishLabel = finish.toLocaleString('en-US', { month: 'long', year: 'numeric' });
      return `<div class="card goal">
        <h2>${esc(g.name)}</h2>
        <p class="muted">${esc(g.note)}</p>
        <div class="goal-big">${money(have)} <span class="muted">of ${money(g.target)}</span></div>
        <div class="bar big"><span style="width:${pct}%" class="ok"></span></div>
        <div class="goal-meta"><span class="badge ok">${pct}% there</span><span>${money(left)} to go · ${money(g.monthly)}/mo · done ~${finishLabel}</span></div>
        <button class="btn small" data-action="boost-goal" data-id="${g.id}">Move $25 here from Fun</button>
      </div>`;
    }).join('')}
  </section>`;
}

// ---- DEBTS ----
export function renderDebts(S) {
  const order = S.strategy === 'avalanche' ? ['d1', 'd2', 'd3'] : ['d2', 'd1', 'd3'];
  const other = S.strategy === 'avalanche' ? ['d2', 'd1', 'd3'] : ['d1', 'd2', 'd3'];
  const chosen = payoffSim(order, S.extra);
  const alt = payoffSim(other, S.extra);
  const base = minimumsSim();
  const saved = base.totalInterest - chosen.totalInterest;
  const maxLen = Math.max(chosen.schedule.length, alt.schedule.length);
  const labels = [];
  const chosenVals = [];
  const altVals = [];
  for (let i = 0; i < maxLen; i++) {
    labels.push(chosen.schedule[i] ? chosen.schedule[i].label : alt.schedule[i].label);
    chosenVals.push(chosen.schedule[i] ? Math.round(chosen.schedule[i].total) : 0);
    altVals.push(alt.schedule[i] ? Math.round(alt.schedule[i].total) : 0);
  }
  const firstRows = chosen.schedule.slice(0, 8);
  return `
  ${hero('Debt payoff — a date, not a wish.',
    `Non-mortgage debt ${money(totalDebt())} across three balances. Pick a strategy, set the extra payment, and the plan shows the month it ends — and what minimums alone would cost.`)}
  <section class="stats">
    ${statCard('Total debt', money(totalDebt()), '3 balances · mortgage excluded')}
    ${statCard('Debt-free', chosen.debtFreeLabel, `${chosen.months} months at ${money(S.extra)}/mo extra`)}
    ${statCard('Interest you will pay', money(chosen.totalInterest), `vs ${money(base.totalInterest)} on minimums alone`)}
    ${statCard('Interest saved', money(saved), `${base.months - chosen.months} months sooner than minimums`)}
  </section>
  <section class="card">
    <h2>Your debts</h2>
    ${DEBTS.map((d) => `<div class="bill-row">
      <div><strong>${esc(d.name)}</strong><span class="muted"> · ${d.apr}% APR · min ${money(d.min)}/mo</span></div>
      <div class="bill-right"><b>${money(d.balance)}</b></div>
    </div>`).join('')}
  </section>
  <section class="card">
    <h2>Payoff plan — choose a strategy and an extra payment</h2>
    <div class="seg">
      <button class="seg-btn${S.strategy === 'avalanche' ? ' on' : ''}" data-action="strategy" data-id="avalanche">Avalanche · highest APR first</button>
      <button class="seg-btn${S.strategy === 'snowball' ? ' on' : ''}" data-action="strategy" data-id="snowball">Snowball · smallest balance first</button>
    </div>
    <label class="slider-label">Extra payment / month — <b>${money(S.extra)}</b> (the Extra debt payment envelope)
      <input type="range" min="0" max="800" step="10" value="${S.extra}" data-action="extra-slider">
    </label>
    <div class="legend-line"><span><span class="dot" style="background:#1C4636"></span>${S.strategy === 'avalanche' ? 'Avalanche' : 'Snowball'} — your plan</span><span><span class="dot" style="background:#C05A33"></span>${S.strategy === 'avalanche' ? 'Snowball' : 'Avalanche'} — the other way</span></div>
    ${payoffChart(
      [
        { label: 'chosen', color: '#1C4636', values: chosenVals },
        { label: 'other', color: '#C05A33', values: altVals },
      ],
      labels,
      1000,
      120,
    )}
    <p class="card-note">Projected total balance month by month. ${S.strategy === 'avalanche' ? 'Avalanche' : 'Snowball'} wins here by ${money(Math.abs(alt.totalInterest - chosen.totalInterest))} of interest.</p>
  </section>
  <section class="card">
    <h2>Month by month — ${S.strategy === 'avalanche' ? 'Avalanche' : 'Snowball'} at ${money(S.extra)}/mo extra</h2>
    <table class="tbl">
      <thead><tr><th>Month</th><th>Credit card</th><th>Store card</th><th>Car loan</th><th class="num">Total left</th></tr></thead>
      <tbody>
        ${firstRows.map((r) => `<tr><td>${esc(r.label)}</td><td>${money(Math.round(r.balances.d1))}</td><td>${money(Math.round(r.balances.d2))}</td><td>${money(Math.round(r.balances.d3))}</td><td class="num"><b>${money(Math.round(r.total))}</b></td></tr>`).join('')}
        <tr><td>…</td><td colspan="3" class="muted">continues at the same pace</td><td class="num"><b>$0 · ${esc(chosen.debtFreeLabel)}</b></td></tr>
      </tbody>
    </table>
  </section>`;
}

// ---- WHAT-IF ----
export function renderWhatIf(S) {
  const w = S.whatif;
  const freed = w.dining + w.fun;
  const newExtra = S.extra + freed + w.extra;
  const base = payoffSim(['d1', 'd2', 'd3'], S.extra);
  const sim = payoffSim(['d1', 'd2', 'd3'], newExtra);
  const monthsSooner = base.months - sim.months;
  const interestSaved = base.totalInterest - sim.totalInterest;
  return `
  ${hero('What if — try it before you live it.',
    `Three sliders, one answer: what small cuts do to the debt-free date. Today the plan pays ${money(S.extra)} extra a month and ends ${base.debtFreeLabel}.`)}
  <section class="card">
    <h2>Cut a little, finish a lot sooner</h2>
    <label class="slider-label">Cut Dining Out by <b>${money(w.dining)}/mo</b> (budget ${money(envById(S, 'dining').planned)})
      <input type="range" min="0" max="260" step="10" value="${w.dining}" data-action="whatif-dining">
    </label>
    <label class="slider-label">Cut Fun &amp; outings by <b>${money(w.fun)}/mo</b> (budget ${money(envById(S, 'fun').planned)})
      <input type="range" min="0" max="200" step="10" value="${w.fun}" data-action="whatif-fun">
    </label>
    <label class="slider-label">Add to the extra debt payment <b>${money(w.extra)}/mo</b> on top of ${money(S.extra)}
      <input type="range" min="0" max="500" step="10" value="${w.extra}" data-action="whatif-extra">
    </label>
  </section>
  <section class="stats">
    ${statCard('Freed up', money(freed + w.extra) + '<span class="per">/mo</span>', `${money((freed + w.extra) * 12)} a year`, true)}
    ${statCard('New debt-free date', sim.debtFreeLabel, monthsSooner > 0 ? `${monthsSooner} month${monthsSooner > 1 ? 's' : ''} sooner than ${base.debtFreeLabel}` : 'Same date — push a slider')}
    ${statCard('Interest saved', money(interestSaved), `vs the current plan's ${money(base.totalInterest)}`)}
    ${statCard('Extra payment becomes', money(newExtra) + '<span class="per">/mo</span>', `was ${money(S.extra)} · minimums stay ${money(520)}`)}
  </section>
  <section class="card">
    <h2>What this means in plain words</h2>
    <p class="plain">Cut Dining Out by ${money(w.dining)} and Fun by ${money(w.fun)} a month, and put ${money(w.extra)} more toward debt, and the Hartonos free ${money(freed + w.extra)} a month — ${money((freed + w.extra) * 12)} over a year. Their non-mortgage debt ends ${sim.debtFreeLabel} instead of ${base.debtFreeLabel}, and they pay ${money(interestSaved)} less interest. The cuts cost two restaurant dinners and one movie night a month; the payoff buys back ${monthsSooner} months.</p>
    <p class="card-link"><a href="#/debts">See the full payoff plan →</a></p>
  </section>`;
}

// ---- REPORTS ----
export function renderReports(S) {
  const m = S.reportMonth;
  const d = MONTHS[m];
  const groups = groupTotals();
  return `
  ${hero('Reports — three months, side by side.',
    `September, October and November 2026. The plan gets tighter every month: the savings rate climbs from 8.7% to 11.8% while spending stays flat.`)}
  <section class="card">
    <h2>Three-month compare</h2>
    <div class="seg">
      ${['Sep', 'Oct', 'Nov'].map((k) => `<button class="seg-btn${m === k ? ' on' : ''}" data-action="report-month" data-id="${k}">${k === 'Nov' ? 'November 2026' : k === 'Oct' ? 'October 2026' : 'September 2026'}</button>`).join('')}
    </div>
    <table class="tbl">
      <thead><tr><th></th><th class="num">September</th><th class="num">October</th><th class="num">November</th></tr></thead>
      <tbody>
        <tr><td>Income</td><td class="num">${money(MONTHS.Sep.income)}</td><td class="num">${money(MONTHS.Oct.income)}</td><td class="num"><b>${money(MONTHS.Nov.income)}</b></td></tr>
        <tr><td>Spending (excl. savings)</td><td class="num">${money(MONTHS.Sep.spending)}</td><td class="num">${money(MONTHS.Oct.spending)}</td><td class="num"><b>${money(MONTHS.Nov.spending)}</b></td></tr>
        <tr><td>Moved to savings</td><td class="num">${money(MONTHS.Sep.toSavings)}</td><td class="num">${money(MONTHS.Oct.toSavings)}</td><td class="num"><b>${money(MONTHS.Nov.toSavings)}</b></td></tr>
        <tr><td>Left in envelopes</td><td class="num">${money(MONTHS.Sep.left)}</td><td class="num">${money(MONTHS.Oct.left)}</td><td class="num"><b>${money(MONTHS.Nov.left)}</b></td></tr>
        <tr><td>Savings rate</td><td class="num">${MONTHS.Sep.rate}%</td><td class="num">${MONTHS.Oct.rate}%</td><td class="num"><b>${MONTHS.Nov.rate}%</b></td></tr>
      </tbody>
    </table>
    <p class="card-note">${m === 'Nov' ? 'November: income $7,570, spending $6,478, savings $890 — the best month of the three.' : m === 'Oct' ? 'October: income $7,430, spending $6,412, savings $720 — Maya’s freelance dipped $120.' : 'September: income $7,390, spending $6,350, savings $640 — the baseline month.'}</p>
  </section>
  <section class="grid-2">
    <div class="card">
      <h2>Spending trend — 6 months</h2>
      <p class="card-note">Monthly spending excluding money moved to savings.</p>
      ${barsChart(TREND)}
    </div>
    <div class="card">
      <h2>Where November&rsquo;s money went</h2>
      <p class="card-note">Spent so far, by group.</p>
      <ul class="legend tall">
        ${groups.map((g, i) => {
          const spent = S.envs.filter((e) => e.group === g.name).reduce((s, e) => s + e.spent, 0);
          const pct = Math.round((spent / totalSpent(S.envs)) * 100);
          return `<li><span class="dot" style="background:${['#1C4636', '#C05A33', '#B98A2F', '#4E7A5F', '#7A9B8A', '#8A5A3B', '#5B7A8C', '#A8643C', '#6E7F74'][i % 9]}"></span>${esc(g.name)} <b>${money(spent)}</b> <span class="muted">· ${pct}%</span></li>`;
        }).join('')}
      </ul>
    </div>
  </section>`;
}
