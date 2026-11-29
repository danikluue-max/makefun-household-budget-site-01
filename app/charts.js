// OneRoof — charts drawn as inline SVG from the ledger (no libraries, no images).
// Every chart is a pure function of data: same numbers in, same picture out.

const PALETTE = [
  '#1C4636', '#C05A33', '#B98A2F', '#4E7A5F', '#7A9B8A',
  '#8A5A3B', '#5B7A8C', '#A8643C', '#6E7F74',
];

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
}

// Donut: slices = [{label, value, color?}]. Center shows the total.
export function donutChart(slices, totalLabel, totalValue, size = 260) {
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 28;
  const thick = 34;
  const total = slices.reduce((s, x) => s + x.value, 0);
  let acc = 0;
  const parts = slices.map((s, i) => {
    const frac = s.value / total;
    const start = acc * Math.PI * 2 - Math.PI / 2;
    acc += frac;
    const end = acc * Math.PI * 2 - Math.PI / 2;
    const large = frac > 0.5 ? 1 : 0;
    const x1 = cx + r * Math.cos(start);
    const y1 = cy + r * Math.sin(start);
    const x2 = cx + r * Math.cos(end);
    const y2 = cy + r * Math.sin(end);
    const color = s.color || PALETTE[i % PALETTE.length];
    return `<path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="${color}" stroke-width="${thick}" />`;
  });
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="${esc(totalLabel)}">
    ${parts.join('')}
    <text x="${cx}" y="${cy - 8}" text-anchor="middle" font-size="26" font-weight="700" fill="#22312B" font-family="Georgia, 'Times New Roman', serif">${esc(totalValue)}</text>
    <text x="${cx}" y="${cy + 16}" text-anchor="middle" font-size="12" fill="#6E7F74">${esc(totalLabel)}</text>
  </svg>`;
}

// Vertical bars: bars = [{label, value}]. Highlights the max bar in terracotta.
export function barsChart(bars, width = 520, height = 220, fmt = (v) => '$' + v.toLocaleString('en-US')) {
  const val = (b) => (b.value ?? b.amount);
  const max = Math.max(...bars.map(val));
  const padL = 8;
  const padB = 26;
  const padT = 26;
  const slot = (width - padL * 2) / bars.length;
  const bw = Math.min(64, slot * 0.55);
  const inner = bars.map((b, i) => {
    const value = val(b);
    const h = Math.max(4, ((height - padB - padT) * value) / max);
    const x = padL + slot * i + (slot - bw) / 2;
    const y = height - padB - h;
    const isMax = value === max;
    const color = isMax ? '#C05A33' : '#1C4636';
    return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="3" fill="${color}" />
      <text x="${(x + bw / 2).toFixed(1)}" y="${(y - 6).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="700" fill="#22312B">${esc(fmt(value))}</text>
      <text x="${(x + bw / 2).toFixed(1)}" y="${height - 8}" text-anchor="middle" font-size="12" fill="#6E7F74">${esc(b.label)}</text>`;
  });
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img">${inner.join('')}</svg>`;
}

// Cashflow: daily bars (money out) + balance line + dashed cushion line.
// days = [{label, out, balance}], cushion = number.
export function cashflowChart(days, cushion, width = 520, height = 230) {
  const maxOut = Math.max(...days.map((d) => d.out));
  const maxBal = Math.max(...days.map((d) => d.balance));
  const minBal = Math.min(...days.map((d) => d.balance));
  const padL = 10;
  const padR = 10;
  const padB = 24;
  const padT = 24;
  const slot = (width - padL - padR) / days.length;
  const barH = (height - padB - padT) * 0.42;
  const lineTop = padT + barH + 14;
  const lineH = height - padB - lineTop;
  const yBal = (v) => lineTop + lineH - ((v - Math.min(minBal, cushion) + 200) / (maxBal - Math.min(minBal, cushion) + 200)) * lineH;
  const bars = days.map((d, i) => {
    const h = maxOut > 0 ? (d.out / maxOut) * barH : 0;
    const x = padL + slot * i + slot * 0.15;
    const w = slot * 0.5;
    return `<rect x="${x.toFixed(1)}" y="${(padT + barH - h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="2" fill="#4E7A5F" />
      <text x="${(x + w / 2).toFixed(1)}" y="${height - 8}" text-anchor="middle" font-size="11" fill="#6E7F74">${esc(d.label)}</text>`;
  });
  const pts = days.map((d, i) => `${(padL + slot * i + slot * 0.4).toFixed(1)},${yBal(d.balance).toFixed(1)}`).join(' ');
  const cushY = yBal(cushion);
  const low = days.reduce((m, d) => (d.balance < m.balance ? d : m), days[0]);
  const lowX = padL + slot * days.indexOf(low) + slot * 0.4;
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img">
    ${bars.join('')}
    <line x1="${padL}" y1="${cushY.toFixed(1)}" x2="${width - padR}" y2="${cushY.toFixed(1)}" stroke="#C05A33" stroke-width="1.5" stroke-dasharray="5 4" />
    <text x="${width - padR}" y="${(cushY - 5).toFixed(1)}" text-anchor="end" font-size="11" fill="#C05A33">cushion $${cushion}</text>
    <polyline points="${pts}" fill="none" stroke="#1C4636" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" />
    ${days.map((d, i) => `<circle cx="${(padL + slot * i + slot * 0.4).toFixed(1)}" cy="${yBal(d.balance).toFixed(1)}" r="3.5" fill="#1C4636" />`).join('')}
    <text x="${lowX.toFixed(1)}" y="${(yBal(low.balance) + 18).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" fill="#C05A33">lowest $${low.balance.toLocaleString('en-US')} · ${esc(low.label)}</text>
  </svg>`;
}

// Payoff projection: two balance lines (strategy A vs B) over months.
// series = [{label, color, values: [balances per month]}], maxY computed from data.
export function payoffChart(series, months, width = 520, height = 230) {
  const maxV = Math.max(...series.flatMap((s) => s.values), 1000);
  const padL = 46;
  const padR = 12;
  const padB = 26;
  const padT = 18;
  const x = (i) => padL + ((width - padL - padR) * i) / Math.max(1, months.length - 1);
  const y = (v) => padT + (height - padB - padT) * (1 - v / maxV);
  const grid = [0, 0.5, 1].map((f) => {
    const v = maxV * f;
    return `<line x1="${padL}" y1="${y(v).toFixed(1)}" x2="${width - padR}" y2="${y(v).toFixed(1)}" stroke="#E3DCCB" stroke-width="1" />
      <text x="${padL - 6}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end" font-size="11" fill="#6E7F74">$${Math.round(v / 1000)}k</text>`;
  });
  const lines = series.map((s) => {
    const pts = s.values.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
    return `<polyline points="${pts}" fill="none" stroke="${s.color}" stroke-width="2.5" stroke-linejoin="round" />`;
  });
  const labels = months.filter((_, i) => i % 3 === 0 || i === months.length - 1).map((m, k, arr) => {
    const i = months.indexOf(m);
    const isLast = i === months.length - 1;
    return `<text x="${(isLast ? width - padR : x(i)).toFixed(1)}" y="${height - 8}" text-anchor="${isLast ? 'end' : 'middle'}" font-size="11" fill="#6E7F74">${esc(m)}</text>`;
  });
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img">
    ${grid.join('')}${lines.join('')}${labels.join('')}
  </svg>`;
}
