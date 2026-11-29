// OneRoof — router, state and actions. The shell (index.html) owns the header and
// nav; this file owns the page. Every action re-renders from the same state, so no
// page can ever disagree with another.

import { BILLS, allEnvelopes } from './data.js';
import {
  renderDashboard, renderBudget, renderTransactions, renderBills,
  renderGoals, renderDebts, renderWhatIf, renderReports,
} from './views.js';

const NAV = [
  ['dashboard', 'Dashboard'],
  ['budget', 'Budget'],
  ['transactions', 'Transactions'],
  ['bills', 'Bills'],
  ['goals', 'Goals'],
  ['debts', 'Debts'],
  ['whatif', 'What-If'],
  ['reports', 'Reports'],
];

const ROUTES = {
  dashboard: renderDashboard,
  budget: renderBudget,
  transactions: renderTransactions,
  bills: renderBills,
  goals: renderGoals,
  debts: renderDebts,
  whatif: renderWhatIf,
  reports: renderReports,
};

// Live state: a copy of the ledger the user can change. Nothing here is fetched.
const S = {
  route: 'dashboard',
  envs: allEnvelopes(),
  paidBills: new Set(BILLS.filter((b) => b.paid).map((b) => b.id)),
  addedTxns: [],
  goalBoosts: {},
  strategy: 'avalanche',
  extra: 420,
  whatif: { dining: 100, fun: 50, extra: 0 },
  reportMonth: 'Nov',
};

const app = document.getElementById('app');
const nav = document.getElementById('nav');

function renderNav() {
  nav.innerHTML = NAV.map(([key, label]) =>
    `<a href="#/${key}" class="${S.route === key ? 'on' : ''}">${label}</a>`,
  ).join('');
}

function render() {
  renderNav();
  const fn = ROUTES[S.route] || renderDashboard;
  app.innerHTML = fn(S);
  window.scrollTo(0, 0);
}

function routeFromHash() {
  const key = (location.hash || '#/dashboard').replace('#/', '').split('?')[0];
  S.route = ROUTES[key] ? key : 'dashboard';
}

function findEnv(id) {
  return S.envs.find((e) => e.id === id);
}

// ---- actions (all delegated from #app, so re-renders never lose the handlers) ----
app.addEventListener('click', (ev) => {
  const btn = ev.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;
  const id = btn.dataset.id;

  if (action === 'pay-bill') {
    S.paidBills.add(id);
    render();
  }
  if (action === 'cover-dining') {
    const dining = findEnv('dining');
    const fun = findEnv('fun');
    const over = Math.max(0, dining.spent - dining.planned);
    if (over > 0 && fun.planned - fun.spent >= over) {
      fun.planned -= over;
      dining.planned += over;
      const note = document.getElementById('move-note');
      render();
      const n2 = document.getElementById('move-note');
      if (n2) n2.textContent = `Covered: $${over} moved from Fun & outings to Dining Out. Dining Out is back inside its plan.`;
    }
  }
  if (action === 'boost-goal') {
    const fun = findEnv('fun');
    if (fun.planned - fun.spent >= 25) {
      fun.spent += 25;
      S.goalBoosts[id] = (S.goalBoosts[id] || 0) + 25;
      render();
    }
  }
  if (action === 'strategy') {
    S.strategy = id;
    render();
  }
  if (action === 'report-month') {
    S.reportMonth = id;
    render();
  }
});

app.addEventListener('input', (ev) => {
  const el = ev.target;
  const action = el.dataset.action;
  if (!action) return;
  const v = Number(el.value);
  if (action === 'extra-slider') {
    S.extra = v;
    const label = el.closest('label');
    if (label) label.querySelector('b').textContent = '$' + v.toLocaleString('en-US');
    // Re-render on change end only (keeps the slider smooth while dragging).
    clearTimeout(el._t);
    el._t = setTimeout(render, 350);
  }
  if (action === 'whatif-dining') { S.whatif.dining = v; const b = el.closest('label').querySelector('b'); if (b) b.textContent = '$' + v.toLocaleString('en-US') + '/mo'; clearTimeout(el._t); el._t = setTimeout(render, 350); }
  if (action === 'whatif-fun') { S.whatif.fun = v; const b = el.closest('label').querySelector('b'); if (b) b.textContent = '$' + v.toLocaleString('en-US') + '/mo'; clearTimeout(el._t); el._t = setTimeout(render, 350); }
  if (action === 'whatif-extra') { S.whatif.extra = v; const b = el.closest('label').querySelector('b'); if (b) b.textContent = '$' + v.toLocaleString('en-US') + '/mo'; clearTimeout(el._t); el._t = setTimeout(render, 350); }
});

app.addEventListener('submit', (ev) => {
  ev.preventDefault();
  const form = ev.target;
  const data = new FormData(form);
  if (form.dataset.form === 'txn') {
    const category = String(data.get('category'));
    const amount = Math.round(Number(data.get('amount')) * 100) / 100;
    const env = findEnv(category);
    if (!env || !(amount > 0)) return;
    env.spent = Math.round((env.spent + amount) * 100) / 100;
    S.addedTxns.unshift({
      date: String(data.get('date') || 'Nov 26'),
      merchant: String(data.get('merchant') || 'Added purchase'),
      category,
      amount,
    });
    S.route = 'transactions';
    render();
  }
  if (form.dataset.form === 'move') {
    const from = findEnv(String(data.get('from')));
    const to = findEnv(String(data.get('to')));
    const amount = Math.round(Number(data.get('amount')));
    const note = document.getElementById('move-note');
    if (!from || !to || from.id === to.id || !(amount > 0)) {
      if (note) note.textContent = 'Pick two different envelopes and an amount above $0.';
      return;
    }
    if (from.planned - amount < 0) {
      if (note) note.textContent = `${from.name} only has $${from.planned} planned — move less.`;
      return;
    }
    from.planned -= amount;
    to.planned += amount;
    render();
    const n2 = document.getElementById('move-note');
    if (n2) n2.textContent = `Moved $${amount} from ${from.name} to ${to.name}. The pot total is unchanged.`;
  }
});

window.addEventListener('hashchange', () => {
  routeFromHash();
  render();
});

routeFromHash();
render();
