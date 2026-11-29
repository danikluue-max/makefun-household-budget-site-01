// OneRoof — the Hartono household ledger (November 2026).
// Single source of truth: every figure on every page is computed from this file.
// Money is in US dollars. "Today" inside the site is Thursday, November 26, 2026
// (4 days left in the month). The plan is zero-based: income == assigned == $7,570.

export const HOUSEHOLD = {
  name: 'The Hartono Household',
  members: 'Maya & Daniel Hartono — Lily (10) and Ben (7)',
  place: 'Austin, Texas',
  monthLabel: 'November 2026',
  asOf: 'Thursday, November 26, 2026',
  daysLeft: 4,
  daysInMonth: 30,
  cushion: 500,
  checking: 2940,
  savings: 18400,
  homeValue: 385000,
  carValue: 24000,
  mortgageOwed: 268400,
};

export const INCOMES = [
  { source: 'Daniel — salary', amount: 5400, note: '2 paychecks of $2,700' },
  { source: 'Maya — freelance', amount: 1850, note: '3 invoices, all paid in' },
  { source: 'Side income — tutoring', amount: 320, note: '2 students' },
];

// Envelopes: planned and spent as of Nov 26. Groups keep the budget readable.
export const GROUPS = [
  {
    name: 'Housing',
    envelopes: [
      { id: 'mortgage', name: 'Mortgage', planned: 2150, spent: 2150 },
      { id: 'utilities', name: 'Utilities', planned: 280, spent: 262 },
      { id: 'homeins', name: 'Home insurance', planned: 160, spent: 160 },
    ],
  },
  {
    name: 'Food',
    envelopes: [
      { id: 'groceries', name: 'Groceries', planned: 780, spent: 742 },
      { id: 'dining', name: 'Dining out', planned: 260, spent: 314 },
    ],
  },
  {
    name: 'Transport',
    envelopes: [
      { id: 'carpay', name: 'Car payment', planned: 420, spent: 420 },
      { id: 'gas', name: 'Gas', planned: 200, spent: 168 },
      { id: 'carins', name: 'Car insurance', planned: 145, spent: 145 },
    ],
  },
  {
    name: 'Family',
    envelopes: [
      { id: 'childcare', name: 'Childcare', planned: 780, spent: 780 },
      { id: 'kids', name: 'Kids activities', planned: 140, spent: 96 },
    ],
  },
  {
    name: 'Personal',
    envelopes: [
      { id: 'clothing', name: 'Clothing', planned: 180, spent: 142 },
      { id: 'fun', name: 'Fun & outings', planned: 200, spent: 128 },
    ],
  },
  {
    name: 'Health',
    envelopes: [
      { id: 'healthins', name: 'Health insurance', planned: 340, spent: 340 },
      { id: 'pharmacy', name: 'Pharmacy', planned: 75, spent: 61 },
    ],
  },
  {
    name: 'Savings',
    envelopes: [
      { id: 'emergency', name: 'Emergency fund', planned: 450, spent: 450 },
      { id: 'vacation', name: 'Vacation fund', planned: 250, spent: 250 },
      { id: 'college', name: 'Kids college', planned: 190, spent: 190 },
    ],
  },
  {
    name: 'Debt',
    envelopes: [
      { id: 'extradebt', name: 'Extra debt payment', planned: 420, spent: 420 },
    ],
  },
  {
    name: 'Giving',
    envelopes: [
      { id: 'giving', name: 'Giving', planned: 150, spent: 150 },
    ],
  },
];

export const EVERYDAY = ['groceries', 'dining', 'gas', 'kids', 'clothing', 'fun', 'pharmacy'];

export const BILLS = [
  { id: 'b1', name: 'Mortgage — Wells Fargo', amount: 2150, due: 'Nov 1', paid: true },
  { id: 'b2', name: 'Electric — Austin Energy', amount: 186, due: 'Nov 12', paid: true },
  { id: 'b3', name: 'Water — City of Austin', amount: 94, due: 'Nov 15', paid: true },
  { id: 'b4', name: 'Internet — Spectrum', amount: 89, due: 'Nov 18', paid: true },
  { id: 'b5', name: 'Car insurance — Geico', amount: 145, due: 'Nov 20', paid: true },
  { id: 'b6', name: 'Phone — T-Mobile', amount: 120, due: 'Nov 22', paid: true },
  { id: 'b7', name: 'Childcare — Little Acorns', amount: 780, due: 'Nov 25', paid: true },
  { id: 'b8', name: 'Credit card minimum — Chase', amount: 65, due: 'Nov 28', paid: false },
  { id: 'b9', name: 'Gym — YMCA', amount: 45, due: 'Nov 30', paid: false },
];

export const GOALS = [
  { id: 'g1', name: 'Emergency fund', target: 10000, have: 6200, monthly: 450, note: '6 months of essentials' },
  { id: 'g2', name: 'Family trip to Bali', target: 3500, have: 1850, monthly: 250, note: 'Flights + 10 nights, July 2027' },
  { id: 'g3', name: 'Kids college', target: 25000, have: 4300, monthly: 190, note: '529 plans for Lily and Ben' },
  { id: 'g4', name: 'New car fund', target: 8000, have: 2100, monthly: 150, note: 'Replace the 2016 Civic' },
];

// Debts in the payoff simulator (mortgage excluded — 30-year note, not a payoff target).
export const DEBTS = [
  { id: 'd1', name: 'Credit card — Chase Sapphire', balance: 2150, apr: 21.9, min: 65 },
  { id: 'd2', name: 'Store card — Target', balance: 850, apr: 12.9, min: 35 },
  { id: 'd3', name: 'Car loan — 2021 RAV4', balance: 9800, apr: 6.9, min: 420 },
];

export const TRANSACTIONS = [
  { date: 'Nov 26', merchant: 'H-E-B Grocery', category: 'groceries', amount: 86.40 },
  { date: 'Nov 25', merchant: 'Little Acorns Childcare', category: 'childcare', amount: 780.00 },
  { date: 'Nov 24', merchant: 'Torchy’s Tacos', category: 'dining', amount: 42.15 },
  { date: 'Nov 23', merchant: 'Shell — Burnet Rd', category: 'gas', amount: 38.20 },
  { date: 'Nov 22', merchant: 'T-Mobile', category: 'utilities', amount: 120.00 },
  { date: 'Nov 22', merchant: 'AMC — family movie night', category: 'fun', amount: 54.00 },
  { date: 'Nov 21', merchant: 'Costco', category: 'groceries', amount: 148.90 },
  { date: 'Nov 20', merchant: 'Geico', category: 'carins', amount: 145.00 },
  { date: 'Nov 19', merchant: 'Uchi — anniversary dinner', category: 'dining', amount: 96.50 },
  { date: 'Nov 18', merchant: 'Spectrum', category: 'utilities', amount: 89.00 },
  { date: 'Nov 17', merchant: 'Target — kids shoes', category: 'clothing', amount: 64.30 },
  { date: 'Nov 16', merchant: 'H-E-B Grocery', category: 'groceries', amount: 112.75 },
  { date: 'Nov 15', merchant: 'City of Austin — water', category: 'utilities', amount: 94.00 },
  { date: 'Nov 14', merchant: 'CVS Pharmacy', category: 'pharmacy', amount: 28.40 },
  { date: 'Nov 13', merchant: 'Chipotle', category: 'dining', amount: 31.80 },
  { date: 'Nov 12', merchant: 'Austin Energy', category: 'utilities', amount: 186.00 },
  { date: 'Nov 11', merchant: 'Soccer fees — Lily', category: 'kids', amount: 65.00 },
  { date: 'Nov 10', merchant: 'Whole Foods', category: 'groceries', amount: 94.60 },
  { date: 'Nov 9', merchant: 'Netflix', category: 'fun', amount: 15.49 },
  { date: 'Nov 8', merchant: 'Shell — Burnet Rd', category: 'gas', amount: 41.10 },
  { date: 'Nov 7', merchant: 'Franklin Barbecue', category: 'dining', amount: 58.25 },
  { date: 'Nov 5', merchant: 'H-E-B Grocery', category: 'groceries', amount: 121.30 },
  { date: 'Nov 3', merchant: 'Old Navy — Ben jacket', category: 'clothing', amount: 48.90 },
  { date: 'Nov 1', merchant: 'Wells Fargo — mortgage', category: 'mortgage', amount: 2150.00 },
];

// Three-month compare (income, spending excl. savings moves, moved to savings, left in envelopes).
export const MONTHS = {
  Sep: { income: 7390, spending: 6350, toSavings: 640, left: 400, rate: 8.7 },
  Oct: { income: 7430, spending: 6412, toSavings: 720, left: 298, rate: 9.7 },
  Nov: { income: 7570, spending: 6478, toSavings: 890, left: 202, rate: 11.8 },
};

export const WEEKLY = [
  { label: 'Nov 1–7', amount: 2418 },
  { label: 'Nov 8–14', amount: 1120 },
  { label: 'Nov 15–21', amount: 1318 },
  { label: 'Nov 22–26', amount: 1622 },
];

export const TREND = [
  { label: 'Jun', amount: 6120 },
  { label: 'Jul', amount: 6480 },
  { label: 'Aug', amount: 6310 },
  { label: 'Sep', amount: 6350 },
  { label: 'Oct', amount: 6412 },
  { label: 'Nov', amount: 6478 },
];

// ---- computed helpers (all pages use these, so figures never drift) ----

export function allEnvelopes() {
  return GROUPS.flatMap((g) => g.envelopes.map((e) => ({ ...e, group: g.name })));
}

export function totalIncome() {
  return INCOMES.reduce((s, i) => s + i.amount, 0);
}

export function totalPlanned(envs = allEnvelopes()) {
  return envs.reduce((s, e) => s + e.planned, 0);
}

export function totalSpent(envs = allEnvelopes()) {
  return envs.reduce((s, e) => s + e.spent, 0);
}

export function groupTotals() {
  return GROUPS.map((g) => ({
    name: g.name,
    planned: g.envelopes.reduce((s, e) => s + e.planned, 0),
    spent: g.envelopes.reduce((s, e) => s + e.spent, 0),
  }));
}

export function netWorth() {
  const assets = HOUSEHOLD.homeValue + HOUSEHOLD.carValue + HOUSEHOLD.savings + HOUSEHOLD.checking;
  const owed = HOUSEHOLD.mortgageOwed + DEBTS.reduce((s, d) => s + d.balance, 0);
  return { assets, owed, net: assets - owed };
}

export function totalDebt() {
  return DEBTS.reduce((s, d) => s + d.balance, 0);
}

export function money(n, decimals) {
  // Whole dollars stay whole ($7,570); cents show only when the value has them
  // ($326.50) — so a user-added $12.50 purchase never displays as $13.
  const v = Math.round(n * 100) / 100;
  const d = decimals === undefined ? (v % 1 === 0 ? 0 : 2) : decimals;
  return '$' + v.toLocaleString('en-US', {
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  });
}

export function money2(n) {
  return money(n, 2);
}

// Monthly amortization for the payoff simulator. `order` is an array of debt ids in
// payoff priority; `extra` is the extra payment per month on top of minimums.
// Returns { months, debtFreeLabel, totalInterest, schedule } where schedule is one
// row per month: { month, balances: {id: balance}, paid }.
export function payoffSim(order, extra) {
  const debts = order.map((id) => {
    const d = DEBTS.find((x) => x.id === id);
    return { ...d, balance: d.balance };
  });
  const schedule = [];
  let totalInterest = 0;
  let month = 0;
  const startYear = 2026;
  const startMonth = 11; // December 2026 is month 1
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  while (debts.some((d) => d.balance > 0.005) && month < 120) {
    month += 1;
    let pool = extra;
    const row = { balances: {} };
    // interest first, then minimums
    for (const d of debts) {
      if (d.balance <= 0) { row.balances[d.id] = 0; continue; }
      const interest = (d.balance * d.apr) / 100 / 12;
      totalInterest += interest;
      d.balance += interest;
      const pay = Math.min(d.min, d.balance);
      d.balance -= pay;
      row.balances[d.id] = Math.max(0, d.balance);
    }
    // extra payment goes to the first debt in the priority order that still has a balance
    for (const d of debts) {
      if (pool <= 0) break;
      if (d.balance <= 0) continue;
      const pay = Math.min(pool, d.balance);
      d.balance -= pay;
      pool -= pay;
      row.balances[d.id] = Math.max(0, d.balance);
    }
    const idx = (startMonth + month - 1) % 12;
    const year = startYear + Math.floor((startMonth + month - 1) / 12);
    row.label = `${monthNames[idx]} ${String(year).slice(2)}`;
    row.total = debts.reduce((s, d) => s + d.balance, 0);
    schedule.push(row);
  }
  const last = schedule[schedule.length - 1];
  return {
    months: month,
    debtFreeLabel: last ? last.label : '—',
    totalInterest: Math.round(totalInterest),
    schedule,
  };
}

// Minimums-only payoff (the baseline the simulator compares against).
export function minimumsSim() {
  return payoffSim(DEBTS.map((d) => d.id), 0);
}
