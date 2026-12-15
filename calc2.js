/* NextClassmate – Mathe-Rechner für die Oberstufe
   Analysis (Ableitung, Integral, Kurvendiskussion, Grenzwerte), Vektoren und
   analytische Geometrie, Matrizen, Stochastik. Baut auf calc.js auf. */
'use strict';

/* ---------- Stochastik-Funktionen (auch im normalen Rechner nutzbar) ---------- */
const lnFactCache = [0];
function lnFact(n) {
  n = Math.round(n);
  if (n < 0) return NaN;
  for (let i = lnFactCache.length; i <= n; i++) lnFactCache[i] = lnFactCache[i - 1] + Math.log(i);
  return lnFactCache[n];
}
const num = (x) => (typeof x === 'number' ? x : M.number(x));
function binomPdf(n, p, k) {
  n = num(n); p = num(p); k = num(k);
  if (!Number.isInteger(k) || k < 0 || k > n) return 0;
  if (p === 0) return k === 0 ? 1 : 0;
  if (p === 1) return k === n ? 1 : 0;
  return Math.exp(lnFact(n) - lnFact(k) - lnFact(n - k) + k * Math.log(p) + (n - k) * Math.log(1 - p));
}
function binomCdf(n, p, k) {
  n = num(n); p = num(p); k = Math.floor(num(k));
  let s = 0;
  for (let i = 0; i <= Math.min(k, n); i++) s += binomPdf(n, p, i);
  return Math.min(1, s);
}
const Phi = (z) => 0.5 * (1 + M.erf(z / Math.SQRT2));
function normalPdf(x, mu = 0, sd = 1) { x = num(x); mu = num(mu); sd = num(sd); return Math.exp(-(((x - mu) / sd) ** 2) / 2) / (sd * Math.sqrt(2 * Math.PI)); }
function normalCdf(a, b, mu = 0, sd = 1) {
  a = num(a); b = num(b); mu = num(mu); sd = num(sd);
  const F = (x) => (x === -Infinity ? 0 : x === Infinity ? 1 : Phi((x - mu) / sd));
  return F(b) - F(a);
}
function invNorm(p, mu = 0, sd = 1) {
  p = num(p); mu = num(mu); sd = num(sd);
  if (p <= 0 || p >= 1) return NaN;
  let lo = -40, hi = 40;
  for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (Phi(m) < p) lo = m; else hi = m; }
  return mu + sd * (lo + hi) / 2;
}
const CALC_FNS = {
  nCr: (n, k) => M.combinations(num(n), num(k)), nPr: (n, k) => M.permutations(num(n), num(k)),
  binompdf: binomPdf, binomcdf: binomCdf, normalpdf: normalPdf, normalcdf: normalCdf, invnorm: invNorm,
};

/* ---------- kleine Helfer ---------- */
const X = () => calc.x;
function xs(key, def) { if (X()[key] === undefined) X()[key] = def; return X()[key]; }
function setX(key, v) { X()[key] = v; saveCalc(); }
function field(key, def, attrs = {}, onChange) {
  return el('input', { class: 'calc-field', value: xs(key, def), autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', ...attrs,
    oninput: (e) => { setX(key, e.target.value); onChange && onChange(); } });
}
function labeled(label, input) { return el('label', { class: 'x-field' }, el('span', {}, label), input); }
function numVal(s) {
  const t = String(s ?? '').trim();
  if (/^[-−+]?(∞|inf|unendlich)$/i.test(t)) return t.startsWith('-') || t.startsWith('−') ? -Infinity : Infinity;
  const v = evalExpr(t);
  const n = typeof v === 'number' ? v : M.number(v);
  if (!Number.isFinite(n)) throw new Error('Zahl');
  return n;
}
// schöne Zahl: Bruch, Wurzel oder Dezimal
function nice(v, digits = 6) {
  v = fixTiny(v);
  if (!Number.isFinite(v)) return fmtNum(v);
  if (Number.isInteger(v)) return fmtNum(v);
  const f = asFraction(v);
  if (f && f.text.split('/')[1] <= 100) return f.text.replace('-', '−');
  const sq = v * v;
  if (Math.abs(sq - Math.round(sq)) < 1e-9 && Math.round(sq) < 10000) return `${v < 0 ? '−' : ''}√${Math.round(sq)} ≈ ${fmtNum(v, 5)}`;
  return `≈ ${fmtNum(v, digits)}`.replace('≈ −', '≈ −');
}
const niceBare = (v) => nice(v).replace(/^≈ /, '');
function out(rows) {
  return el('div', { class: 'x-out' }, rows.filter(Boolean).map((r) => Array.isArray(r)
    ? el('div', { class: 'x-row' }, el('span', {}, r[0]), el('b', {}, r[1]))
    : typeof r === 'string' ? el('p', { class: 'x-note' }, r) : r));
}
function errBox(msg) { return el('p', { class: 'eq-err' }, msg); }
function subTabs(key, tabs, def) {
  const cur = xs(key, def);
  return el('div', { class: 'calc-chips' }, tabs.map(([id, n]) => el('button', { class: `chip-pick plain ${cur === id ? 'on' : ''}`, onclick: () => { setX(key, id); renderCalc(); } }, n)));
}

/* =====================================================================
   1. ANALYSIS
   ===================================================================== */
// e^x -> exp(x), log(x) -> log10, ln -> natürlicher Log, damit math.js ableiten kann
function anaPrep(raw) {
  let s = String(raw).replace(/^\s*(f\s*\(\s*x\s*\)|y)\s*=\s*/, '');
  s = s.replace(/\be\s*\^\s*\(/g, 'exp(');
  s = s.replace(/\be\s*\^\s*([-−]?[\w.,]+)/g, 'exp($1)');
  return prep(s).replace(/\blogb\(/g, 'log10(');
}
function pretty(node) {
  let s = typeof node === 'string' ? node : node.toString({ parenthesis: 'auto', implicit: 'hide' });
  return s.replace(/\bexp\(1\)/g, 'e').replace(/\bexp\(/g, 'e^(').replace(/\blog10\(/g, 'lg(').replace(/\blog\(/g, 'ln(').replace(/\bsqrt\(/g, '√(')
    .replace(/\bpi\b/g, 'π').replace(/\s*\*\s*/g, '·').replace(/\s*\^\s*/g, '^')
    .replace(/(\d) (?=[a-zπ(])/g, '$1').replace(/(\d)·(?=[a-zπ√(e])/g, '$1').replace(/(\d)\.(\d)/g, '$1,$2').replace(/(^|[^\w])-/g, '$1−').replace(/ - /g, ' − ');
}
const hasX = (node) => node.filter((n) => n.isSymbolNode && n.name === 'x').length > 0;
function compileNode(node) {
  const c = node.compile();
  const scope = { logb, ...CALC_FNS };
  return (x) => { scope.x = x; try { const v = c.evaluate(scope); return typeof v === 'number' ? v : (v && v.isComplex ? NaN : Number(v)); } catch (e) { return NaN; } };
}
function deriv(node) { return M.simplify(M.derivative(node, 'x')); }
// Stammfunktion für häufige Fälle (Polynome, sin, cos, e-Funktion, 1/x, Wurzel, lineare Verkettung)
function integrate(node) {
  const P = M.parse, Op = (op, fn, args) => new M.OperatorNode(op, fn, args);
  const lin = (n) => { // a, wenn n = a·x + b
    if (!hasX(n)) return null;
    const d = M.derivative(n, 'x');
    if (hasX(d)) return null;
    const a = d.evaluate();
    return a ? a : null;
  };
  const div = (n, a) => (a === 1 ? n : Op('/', 'divide', [n, new M.ConstantNode(a)]));
  const I = (n) => {
    if (n.isParenthesisNode) return I(n.content);
    if (!hasX(n)) return Op('*', 'multiply', [n, P('x')]);
    if (n.isSymbolNode) return P('x^2/2');
    if (n.isOperatorNode) {
      const [a, b] = n.args;
      if (n.fn === 'add' || n.fn === 'subtract') {
        if (n.args.length === 1) { const r = I(a); return r && Op('-', 'unaryMinus', [r]); }
        const ra = I(a), rb = I(b); return ra && rb && Op(n.op, n.fn, [ra, rb]);
      }
      if (n.fn === 'unaryMinus') { const r = I(a); return r && Op('-', 'unaryMinus', [r]); }
      if (n.fn === 'unaryPlus') return I(a);
      if (n.fn === 'multiply') {
        if (!hasX(a)) { const r = I(b); return r && Op('*', 'multiply', [a, r]); }
        if (!hasX(b)) { const r = I(a); return r && Op('*', 'multiply', [b, r]); }
        return null;
      }
      if (n.fn === 'divide') {
        if (!hasX(b)) { const r = I(a); return r && Op('/', 'divide', [r, b]); }
        if (!hasX(a)) { const k = lin(b); if (k) return div(Op('*', 'multiply', [a, P(`log(abs(${b.toString()}))`)]), k); }
        return null;
      }
      if (n.fn === 'pow') {
        if (!hasX(b)) {
          const k = lin(a); if (!k) return null;
          const e = b.evaluate();
          if (Math.abs(e + 1) < 1e-12) return div(P(`log(abs(${a.toString()}))`), k);
          return div(P(`(${a.toString()})^(${e + 1}) / ${e + 1}`), k);
        }
        if (!hasX(a)) {
          const k = lin(b); if (!k) return null;
          const base = a.evaluate();
          return div(P(`(${a.toString()})^(${b.toString()}) / log(${base})`), k);
        }
        return null;
      }
    }
    if (n.isFunctionNode && n.args.length === 1) {
      const u = n.args[0], k = lin(u), us = u.toString();
      if (!k) return null;
      const map = { sin: `-cos(${us})`, cos: `sin(${us})`, exp: `exp(${us})`, sqrt: `2/3 * (${us})^(3/2)`, tan: `-log(abs(cos(${us})))` };
      if (map[n.fn.name]) return div(P(map[n.fn.name]), k);
    }
    return null;
  };
  try {
    const r = I(node);
    if (!r) return null;
    const simp = M.simplify(r);
    const F = pretty(simp).length <= pretty(r).length ? simp : r;
    // Probe: F' muss f sein
    const f = compileNode(node), dF = compileNode(M.derivative(F, 'x'));
    for (const x of [0.37, 1.3, 2.9, -0.8, 4.1]) { const a = f(x), b = dF(x); if (Number.isFinite(a) && Math.abs(a - b) > 1e-6 * Math.max(1, Math.abs(a))) return null; }
    return F;
  } catch (e) { return null; }
}
// numerisch integrieren (adaptives Simpson-Verfahren)
function simpson(f, a, b) {
  const S = (a, b, fa, fm, fb) => ((b - a) / 6) * (fa + 4 * fm + fb);
  const rec = (a, b, fa, fm, fb, whole, eps, depth) => {
    const m = (a + b) / 2, lm = (a + m) / 2, rm = (m + b) / 2;
    const flm = f(lm), frm = f(rm);
    const left = S(a, m, fa, flm, fm), right = S(m, b, fm, frm, fb);
    if (depth <= 0 || Math.abs(left + right - whole) <= 15 * eps) return left + right + (left + right - whole) / 15;
    return rec(a, m, fa, flm, fm, left, eps / 2, depth - 1) + rec(m, b, fm, frm, fb, right, eps / 2, depth - 1);
  };
  const fa = f(a), fb = f(b), fm = f((a + b) / 2);
  return rec(a, b, fa, fm, fb, S(a, b, fa, fm, fb), 1e-10, 40);
}
function limitAt(f, x0) {
  const near = (v) => (Math.abs(v) > 1e9 ? (v > 0 ? Infinity : -Infinity) : fixTiny(+v.toPrecision(8)));
  if (!Number.isFinite(x0)) {
    const s = Math.sign(x0), vals = [1e3, 1e5, 1e7].map((t) => f(s * t));
    if (vals.every((v) => Number.isFinite(v))) {
      if (Math.abs(vals[2]) > 1e6 && Math.abs(vals[2]) > Math.abs(vals[1])) return vals[2] > 0 ? Infinity : -Infinity;
      if (Math.abs(vals[2] - vals[1]) < 1e-4 * Math.max(1, Math.abs(vals[2]))) return near(vals[2]);
      return NaN;
    }
    if (vals.slice(1).every((v) => !Number.isFinite(v) && !Number.isNaN(v))) return vals[2];
    return NaN;
  }
  const side = (dir) => { const v = [1e-4, 1e-6, 1e-8].map((h) => f(x0 + dir * h)); if (!v.every((t) => !Number.isNaN(t))) return NaN; if (Math.abs(v[2]) > 1e7) return v[2] > 0 ? Infinity : -Infinity; return near(v[2]); };
  return { left: side(-1), right: side(1) };
}
function analyse(src, lo, hi) {
  const node = M.parse(anaPrep(src));
  const f = compileNode(node);
  if (!Number.isFinite(f(0.5)) && !Number.isFinite(f(1.5)) && !Number.isFinite(f(-1.5))) throw new Error('fn');
  let d1 = null, d2 = null, d3 = null;
  try { d1 = deriv(node); d2 = deriv(d1); d3 = deriv(d2); } catch (e) { /* nicht ableitbar */ }
  const h = 1e-4;
  const f1 = d1 ? compileNode(d1) : (x) => (f(x + h) - f(x - h)) / (2 * h);
  const f2 = d2 ? compileNode(d2) : (x) => (f(x + h) - 2 * f(x) + f(x - h)) / (h * h);
  const roots = findRoots(f, lo, hi, 8000);
  // doppelte Nullstellen (Berührpunkte) über Extrema finden
  findRoots(f1, lo, hi, 8000).forEach((x) => { if (Math.abs(f(x)) < 1e-9 && !roots.some((r) => Math.abs(r - x) < 1e-6)) roots.push(Math.abs(x - Math.round(x)) < 1e-7 ? Math.round(x) : x); });
  roots.sort((a, b) => a - b);
  const crit = findRoots(f1, lo, hi, 8000);
  findRoots(f2, lo, hi, 8000).forEach((x) => { if (Math.abs(f1(x)) < 1e-9 && !crit.some((c) => Math.abs(c - x) < 1e-6)) crit.push(x); });
  const ext = [], saddle = [];
  for (const x of crit) {
    const s2 = f2(x);
    const l = f1(x - 1e-3), r = f1(x + 1e-3);
    if (l > 0 && r < 0) ext.push({ x, y: f(x), type: 'H' });
    else if (l < 0 && r > 0) ext.push({ x, y: f(x), type: 'T' });
    else if (Math.abs(s2) < 1e-6) saddle.push({ x, y: f(x) });
  }
  const infl = findRoots(f2, lo, hi, 8000).filter((x) => Math.sign(f2(x - 1e-3)) !== Math.sign(f2(x + 1e-3)))
    .map((x) => ({ x, y: f(x), slope: f1(x), saddle: Math.abs(f1(x)) < 1e-8 }));
  const sym = (() => {
    const t = [0.7, 1.9, 3.3, 5.1];
    if (t.every((x) => Number.isFinite(f(x)) && Math.abs(f(-x) - f(x)) < 1e-9 * Math.max(1, Math.abs(f(x))))) return 'achsensymmetrisch zur y-Achse (f(−x) = f(x))';
    if (t.every((x) => Number.isFinite(f(x)) && Math.abs(f(-x) + f(x)) < 1e-9 * Math.max(1, Math.abs(f(x))))) return 'punktsymmetrisch zum Ursprung (f(−x) = −f(x))';
    return 'keine einfache Symmetrie';
  })();
  // Monotonie und Krümmung
  const intervals = (pts, fn, up, down) => {
    const cuts = [lo, ...pts.filter((x) => x > lo && x < hi), hi];
    const parts = [];
    for (let i = 0; i < cuts.length - 1; i++) {
      const m = (cuts[i] + cuts[i + 1]) / 2, v = fn(m);
      if (!Number.isFinite(v)) continue;
      const kind = v > 1e-12 ? up : v < -1e-12 ? down : 'konstant';
      const last = parts[parts.length - 1];
      if (last && last.kind === kind) last.to = cuts[i + 1]; else parts.push({ from: cuts[i], to: cuts[i + 1], kind });
    }
    return parts;
  };
  const mono = intervals(crit, f1, 'steigt', 'fällt');
  const curv = intervals(infl.map((p) => p.x), f2, 'linksgekrümmt', 'rechtsgekrümmt');
  return { node, f, d1, d2, d3, f1, f2, roots, ext, saddle, infl, sym, mono, curv, F: integrate(node) };
}
const pt = (x, y) => `(${niceBare(x)} | ${niceBare(y)})`;
const ivl = (p) => `[${p.from === undefined ? '' : fmtNum(p.from, 4)}; ${fmtNum(p.to, 4)}]`;
function renderAna() {
  const tab = xs('anaTab', 'kd');
  const inF = field('anaF', calc.fx[0] || 'x^3 - 3x^2 + 2', { placeholder: 'z. B. x^3 − 3x^2 + 2' });
  const res = el('div', { class: 'ana-out' });
  const run = () => { try { res.replaceChildren(...anaBody(tab)); } catch (e) { res.replaceChildren(errBox(e.message === 'fn' ? 'Diese Funktion kann ich nicht auswerten.' : friendlyError(e))); } };
  inF.addEventListener('input', () => { clearTimeout(run._t); run._t = setTimeout(run, 350); });
  const examples = ['x^3 - 3x^2 + 2', 'x^4 - 2x^2', 'x · e^(-x)', '(x^2 - 1)/(x^2 + 1)', 'sin(x) + 0,5x', 'ln(x)/x'];
  const card = el('div', { class: 'card' },
    el('h2', {}, '∫ Analysis'),
    el('div', { class: 'fx-row', style: '--c:#6d4ee6' }, el('span', { class: 'fx-name' }, 'f(x) ='), inF),
    el('div', { class: 'eq-examples' }, examples.map((x) => el('button', { class: 'chip-pick plain', onclick: () => { inF.value = x; setX('anaF', x); run(); } }, x))),
    subTabs('anaTab', [['kd', '🔍 Kurvendiskussion'], ['abl', "f′ Ableitung"], ['int', '∫ Integral'], ['lim', 'lim Grenzwert'], ['tan', '⟋ Tangente']], 'kd'),
    tab === 'int' && el('div', { class: 'row gap wrap x-inline' }, labeled('von a =', field('anaA', '0', { inputmode: 'decimal' }, run)), labeled('bis b =', field('anaB', '2', { inputmode: 'decimal' }, run))),
    tab === 'lim' && el('div', { class: 'row gap wrap x-inline' }, labeled('x gegen', field('anaL', '∞', {}, run)), el('span', { class: 'muted small' }, 'Zahl, ∞ oder −∞')),
    tab === 'tan' && el('div', { class: 'row gap wrap x-inline' }, labeled('an der Stelle x₀ =', field('anaT', '1', { inputmode: 'decimal' }, run))),
    tab === 'kd' && el('div', { class: 'row gap wrap x-inline' }, labeled('untersuchen von', field('anaLo', '-10', { inputmode: 'decimal' }, run)), labeled('bis', field('anaHi', '10', { inputmode: 'decimal' }, run))),
    el('p', { class: 'muted small' }, 'Winkel immer im Bogenmaß. e^x, ln(x), √(x), sin(x) usw. gehen auch.'));
  setTimeout(run, 0);
  return [card, res];
}
function anaBody(tab) {
  const src = xs('anaF', 'x^3 - 3x^2 + 2');
  if (!src.trim()) return [el('p', { class: 'muted small' }, 'Gib eine Funktion ein.')];
  let lo = -10, hi = 10;
  try { lo = numVal(xs('anaLo', '-10')); hi = numVal(xs('anaHi', '10')); } catch (e) { /* Standard */ }
  if (!(hi > lo)) { lo = -10; hi = 10; }
  const A = analyse(src, lo, hi);
  const fStr = pretty(A.node);
  const cards = [];
  const view = { lo, hi, shade: null, tangent: null };
  if (tab === 'abl') {
    cards.push(el('div', { class: 'card' }, el('h3', {}, 'Ableitungen'), out([
      ['f(x)', fStr],
      ["f′(x)", A.d1 ? pretty(A.d1) : 'nicht symbolisch möglich'],
      ["f″(x)", A.d2 ? pretty(A.d2) : '–'],
      ["f‴(x)", A.d3 ? pretty(A.d3) : '–'],
      A.F && ['Stammfunktion F(x)', `${pretty(A.F)} + C`],
      'Die Ableitungsregeln (Potenz-, Produkt-, Quotienten- und Kettenregel) wendet der Rechner automatisch an.',
    ])));
  }
  if (tab === 'kd') {
    const ys = A.f(0);
    cards.push(el('div', { class: 'card' }, el('h3', {}, `Kurvendiskussion von f(x) = ${fStr}`), out([
      ['1. Ableitungen', ''],
      A.d1 && ["f′(x)", pretty(A.d1)], A.d2 && ["f″(x)", pretty(A.d2)],
      ['2. Symmetrie', A.sym],
      ['3. Nullstellen', A.roots.length ? A.roots.map((x) => `x = ${niceBare(x)}`).join(';  ') : `keine zwischen ${fmtNum(lo)} und ${fmtNum(hi)}`],
      ['4. Schnitt mit der y-Achse', Number.isFinite(ys) ? `S_y ${pt(0, ys)}` : 'keiner (f(0) nicht definiert)'],
      ['5. Extrempunkte', A.ext.length ? A.ext.map((p) => `${p.type === 'H' ? 'Hochpunkt' : 'Tiefpunkt'} ${p.type} ${pt(p.x, p.y)}`).join(';  ') : 'keine'],
      A.saddle.length > 0 && ['   Sattelpunkte', A.saddle.map((p) => `S ${pt(p.x, p.y)}`).join(';  ')],
      ['   Begründung', 'f′(x) = 0 und Vorzeichenwechsel von f′ (oder f″(x) ≠ 0)'],
      ['6. Wendepunkte', A.infl.length ? A.infl.map((p) => `W ${pt(p.x, p.y)}${p.saddle ? ' (Sattelpunkt)' : `, Steigung ${niceBare(p.slope)}`}`).join(';  ') : 'keine'],
      ['   Begründung', 'f″(x) = 0 und Vorzeichenwechsel von f″'],
      ['7. Monotonie', A.mono.map((p) => `${p.kind} auf ${ivl(p)}`).join(';  ')],
      ['8. Krümmung', A.curv.map((p) => `${p.kind} auf ${ivl(p)}`).join(';  ')],
      ['9. Verhalten für x → ±∞', `x → −∞: ${limText(limitAt(A.f, -Infinity))};  x → +∞: ${limText(limitAt(A.f, Infinity))}`],
    ])));
  }
  if (tab === 'int') {
    let a, b;
    try { a = numVal(xs('anaA', '0')); b = numVal(xs('anaB', '2')); } catch (e) { return [errBox('Gib für a und b Zahlen ein.')]; }
    const val = simpson(A.f, a, b);
    const inside = A.roots.filter((x) => x > Math.min(a, b) + 1e-9 && x < Math.max(a, b) - 1e-9);
    const cuts = [Math.min(a, b), ...inside, Math.max(a, b)];
    const parts = []; for (let i = 0; i < cuts.length - 1; i++) parts.push(simpson(A.f, cuts[i], cuts[i + 1]));
    const area = parts.reduce((s, v) => s + Math.abs(v), 0);
    const Fn = A.F && compileNode(A.F);
    view.shade = { a, b }; view.lo = Math.min(view.lo, a - 1); view.hi = Math.max(view.hi, b + 1);
    cards.push(el('div', { class: 'card' }, el('h3', {}, `Integral von ${fmtNum(a)} bis ${fmtNum(b)}`), out([
      A.F && ['Stammfunktion', `F(x) = ${pretty(A.F)}`],
      A.F && ['Rechnung', `F(${fmtNum(b)}) − F(${fmtNum(a)}) = ${niceBare(Fn(b))} − ${Fn(a) < 0 ? `(${niceBare(Fn(a))})` : niceBare(Fn(a))}`],
      [`∫ f(x) dx von ${fmtNum(a)} bis ${fmtNum(b)}`, nice(A.F ? Fn(b) - Fn(a) : val)],
      ['Fläche zwischen Graph und x-Achse', nice(area)],
      inside.length > 0 && `Der Graph schneidet die x-Achse bei ${inside.map((x) => niceBare(x)).join('; ')}. Deshalb wird die Fläche in ${parts.length} Teilen berechnet: ${parts.map((v) => `|${fmtNum(v, 5)}|`).join(' + ')}.`,
      !A.F && 'Für diese Funktion habe ich keine einfache Stammfunktion gefunden, der Wert ist numerisch berechnet.',
    ])));
  }
  if (tab === 'lim') {
    let x0;
    try { x0 = numVal(xs('anaL', '∞')); } catch (e) { return [errBox('Gib eine Zahl, ∞ oder −∞ ein.')]; }
    const r = limitAt(A.f, x0);
    const rows = Number.isFinite(x0)
      ? [['von links (x < ' + fmtNum(x0) + ')', limText(r.left)], ['von rechts (x > ' + fmtNum(x0) + ')', limText(r.right)],
        ['Ergebnis', sameLim(r.left, r.right) ? `lim f(x) = ${limText(r.right)}` : 'Der Grenzwert existiert nicht (links ≠ rechts).'],
        Number.isFinite(A.f(x0)) ? ['Funktionswert f(' + fmtNum(x0) + ')', niceBare(A.f(x0))] : 'f ist an dieser Stelle nicht definiert (Definitionslücke).']
      : [[`lim für x → ${x0 > 0 ? '+∞' : '−∞'}`, limText(r)]];
    cards.push(el('div', { class: 'card' }, el('h3', {}, 'Grenzwert'), out(rows)));
  }
  if (tab === 'tan') {
    let x0;
    try { x0 = numVal(xs('anaT', '1')); } catch (e) { return [errBox('Gib eine Zahl für x₀ ein.')]; }
    const y0 = A.f(x0), m = A.f1(x0);
    if (!Number.isFinite(y0) || !Number.isFinite(m)) return [errBox('An dieser Stelle ist f nicht definiert oder nicht ableitbar.')];
    const b = y0 - m * x0;
    const coef = (mm) => { const t = niceBare(mm); return t === '1' ? '' : t === '−1' ? '−' : /[/√≈]/.test(t) ? `${t.replace(/^≈ /, '')} · ` : t; };
    const lineStr = (mm, bb) => (Math.abs(bb) < 1e-12 ? `${coef(mm)}x` : `${coef(mm)}x ${bb < 0 ? '−' : '+'} ${niceBare(Math.abs(bb))}`);
    view.tangent = { m, b, x0, y0 };
    cards.push(el('div', { class: 'card' }, el('h3', {}, `Tangente und Normale bei x₀ = ${fmtNum(x0)}`), out([
      ['Berührpunkt', `P ${pt(x0, y0)}`], ['Steigung m = f′(x₀)', niceBare(m)],
      ['Tangente', `t(x) = ${lineStr(m, b)}`],
      Math.abs(m) > 1e-12 ? ['Normale', `n(x) = ${lineStr(-1 / m, y0 + x0 / m)}`] : ['Normale', `x = ${fmtNum(x0)} (senkrecht)`],
      ['Steigungswinkel', `${fmtNum(Math.atan(m) * 180 / Math.PI, 5)}°`],
    ])));
  }
  cards.push(anaGraph(A, view));
  return cards;
}
const limText = (v) => (Number.isNaN(v) ? 'existiert nicht' : v === Infinity ? '+∞' : v === -Infinity ? '−∞' : niceBare(v));
const sameLim = (a, b) => (a === b) || (Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) < 1e-5 * Math.max(1, Math.abs(a)));
function anaGraph(A, view) {
  const c = el('canvas', { class: 'graph-canvas ana-canvas', 'aria-label': 'Graph von f' });
  const legend = el('div', { class: 'graph-legend' },
    el('span', { class: 'gl-item', style: '--c:#6d4ee6' }, el('i', {}), el('b', {}, 'f')),
    A.d1 && el('span', { class: 'gl-item dash', style: '--c:#0ea5e9' }, el('i', {}), el('b', {}, "f′")),
    view.tangent && el('span', { class: 'gl-item', style: '--c:#f97316' }, el('i', {}), el('b', {}, 'Tangente')));
  const card = el('div', { class: 'card' }, el('h3', {}, 'Graph'), legend, el('div', { class: 'graph-wrap' }, c));
  requestAnimationFrame(() => drawAna(c, A, view));
  return card;
}
function drawAna(c, A, view) {
  const w = c.parentElement.clientWidth, h = Math.round(Math.min(Math.max(w * 0.7, 240), 420));
  const dpr = Math.min(devicePixelRatio || 1, 2);
  c.width = w * dpr; c.height = h * dpr; c.style.height = `${h}px`;
  const ctx = c.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  // sinnvollen Ausschnitt wählen: alle besonderen Punkte sichtbar
  const keyX = [...A.roots, ...A.ext.map((p) => p.x), ...A.infl.map((p) => p.x), view.shade?.a, view.shade?.b, view.tangent?.x0].filter((v) => Number.isFinite(v));
  let x0 = keyX.length ? Math.min(...keyX) : -5, x1 = keyX.length ? Math.max(...keyX) : 5;
  const pad = Math.max(1.5, (x1 - x0) * 0.35); x0 -= pad; x1 += pad;
  x0 = Math.max(x0, view.lo); x1 = Math.min(x1, view.hi); if (!(x1 > x0)) { x0 = -5; x1 = 5; }
  const ysamp = []; for (let i = 0; i <= 200; i++) { const y = A.f(x0 + (x1 - x0) * i / 200); if (Number.isFinite(y)) ysamp.push(y); }
  ysamp.sort((a, b) => a - b);
  let y0 = ysamp.length ? ysamp[Math.floor(ysamp.length * 0.03)] : -5, y1 = ysamp.length ? ysamp[Math.ceil(ysamp.length * 0.97) - 1] : 5;
  y0 = Math.min(y0, 0); y1 = Math.max(y1, 0);
  const yp = Math.max(1, (y1 - y0) * 0.15); y0 -= yp; y1 += yp;
  const PX = (x) => ((x - x0) / (x1 - x0)) * w, PY = (y) => h - ((y - y0) / (y1 - y0)) * h;
  const css = getComputedStyle(document.documentElement);
  ctx.fillStyle = css.getPropertyValue('--card').trim() || '#fff'; ctx.fillRect(0, 0, w, h);
  // Gitter + Achsen
  const step = (span, px) => { const raw = span / (px / 60), p = 10 ** Math.floor(Math.log10(raw)); return [1, 2, 5, 10].map((m) => m * p).find((s) => s >= raw); };
  const sx = step(x1 - x0, w), sy = step(y1 - y0, h);
  ctx.strokeStyle = 'rgba(128,128,160,.15)'; ctx.lineWidth = 1;
  for (let x = Math.ceil(x0 / sx) * sx; x <= x1; x += sx) { ctx.beginPath(); ctx.moveTo(PX(x), 0); ctx.lineTo(PX(x), h); ctx.stroke(); }
  for (let y = Math.ceil(y0 / sy) * sy; y <= y1; y += sy) { ctx.beginPath(); ctx.moveTo(0, PY(y)); ctx.lineTo(w, PY(y)); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(128,128,160,.7)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(0, PY(0)); ctx.lineTo(w, PY(0)); if (x0 < 0 && x1 > 0) { ctx.moveTo(PX(0), 0); ctx.lineTo(PX(0), h); } ctx.stroke();
  ctx.fillStyle = css.getPropertyValue('--muted').trim() || '#888'; ctx.font = '11px system-ui, sans-serif';
  for (let x = Math.ceil(x0 / sx) * sx; x <= x1; x += sx) if (Math.abs(x) > sx / 2) ctx.fillText(fmtNum(+x.toPrecision(6)), PX(x) + 3, Math.min(PY(0) + 13, h - 4));
  for (let y = Math.ceil(y0 / sy) * sy; y <= y1; y += sy) if (Math.abs(y) > sy / 2) ctx.fillText(fmtNum(+y.toPrecision(6)), Math.min(Math.max(PX(0), 0) + 4, w - 30), PY(y) - 3);
  // Fläche
  if (view.shade) {
    const a = Math.min(view.shade.a, view.shade.b), b = Math.max(view.shade.a, view.shade.b);
    ctx.fillStyle = 'rgba(109,78,230,.22)';
    ctx.beginPath(); ctx.moveTo(PX(a), PY(0));
    for (let i = 0; i <= 200; i++) { const x = a + (b - a) * i / 200, y = A.f(x); if (Number.isFinite(y)) ctx.lineTo(PX(x), PY(Math.max(Math.min(y, y1 * 3), y0 * 3))); }
    ctx.lineTo(PX(b), PY(0)); ctx.closePath(); ctx.fill();
  }
  const curve = (fn, color, dash) => {
    ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.setLineDash(dash || []); ctx.beginPath();
    let pen = false, py = null;
    for (let px = 0; px <= w; px++) {
      const y = fn(x0 + (x1 - x0) * px / w), s = PY(y);
      if (!Number.isFinite(y) || Math.abs(s) > h * 20 || (py !== null && Math.abs(s - py) > h * 2)) { pen = false; py = null; continue; }
      if (!pen) { ctx.moveTo(px, s); pen = true; } else ctx.lineTo(px, s);
      py = s;
    }
    ctx.stroke(); ctx.setLineDash([]);
  };
  if (A.d1) curve(A.f1, 'rgba(14,165,233,.85)', [6, 5]);
  if (view.tangent) curve((x) => view.tangent.m * x + view.tangent.b, '#f97316');
  curve(A.f, '#6d4ee6');
  const dot = (x, y, color, label) => {
    if (!Number.isFinite(y) || x < x0 || x > x1) return;
    ctx.fillStyle = color; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(PX(x), PY(y), 5, 0, 6.283); ctx.fill(); ctx.stroke();
    if (label) { ctx.font = 'bold 12px system-ui, sans-serif'; ctx.fillStyle = color; ctx.fillText(label, PX(x) + 7, PY(y) - 7); }
  };
  A.roots.forEach((x) => dot(x, 0, '#111827', 'N'));
  A.ext.forEach((p) => dot(p.x, p.y, '#e11d48', p.type));
  A.infl.forEach((p) => dot(p.x, p.y, '#059669', 'W'));
  if (view.tangent) dot(view.tangent.x0, view.tangent.y0, '#f97316', 'P');
}

/* =====================================================================
   2. VEKTOREN UND ANALYTISCHE GEOMETRIE
   ===================================================================== */
const V = {
  add: (a, b) => a.map((v, i) => v + b[i]), sub: (a, b) => a.map((v, i) => v - b[i]), mul: (a, k) => a.map((v) => v * k),
  dot: (a, b) => a.reduce((s, v, i) => s + v * b[i], 0),
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: (a) => Math.sqrt(a.reduce((s, v) => s + v * v, 0)),
  zero: (a) => a.every((v) => Math.abs(v) < 1e-10),
};
function parseVec(s, dim = 3) {
  let t = String(s).trim().replace(/^[A-Za-z]\s*(?=\()/, '').replace(/^\(|\)$/g, '').replace(/^\[|\]$/g, '');
  let parts;
  if (/[|;]/.test(t)) parts = t.split(/[|;]/);
  else if (/\s/.test(t.trim())) parts = t.trim().split(/\s+/);
  else parts = t.split(',');
  parts = parts.map((p) => p.trim()).filter(Boolean);
  if (parts.length !== dim) throw new Error(`Ein Vektor braucht ${dim} Zahlen, z. B. (1 | 2 | 3)`);
  return parts.map((p) => numVal(p));
}
const vstr = (a) => `(${a.map((v) => niceBare(v).replace(/ ≈ .*/, '')).map((t, i) => (t.startsWith('√') || t.startsWith('−√') ? fmtNum(a[i], 4) : t)).join(' | ')})`;
const deg = (rad) => `${fmtNum(rad * 180 / Math.PI, 5)}°`;
// Ebene: Koordinatenform "2x + y − z = 4" oder drei Punkte "(1|0|0); (0|1|0); (0|0|1)"
function parsePlane(s) {
  const t = String(s).trim();
  if (/[xyz]/.test(t) && t.includes('=')) {
    const [l, r] = t.split('=');
    const node = M.compile(`(${prep(l)}) - (${prep(r)})`);
    const F = (x, y, z) => node.evaluate({ x, y, z });
    const d = -F(0, 0, 0), n = [F(1, 0, 0) + d, F(0, 1, 0) + d, F(0, 0, 1) + d];
    if (Math.abs(F(2, -3, 5) - (2 * n[0] - 3 * n[1] + 5 * n[2] - d)) > 1e-9) throw new Error('Die Ebene muss linear sein, z. B. 2x + y − z = 4');
    if (V.zero(n)) throw new Error('Der Normalenvektor ist 0');
    return { n, d, src: 'coord' };
  }
  const pts = t.split(/\)\s*[;,]?\s*\(/).map((p, i, arr) => (i === 0 ? p + ')' : i === arr.length - 1 ? '(' + p : `(${p})`));
  if (pts.length !== 3) throw new Error('Gib die Ebene als Koordinatenform (2x + y − z = 4) oder als drei Punkte ein: (1|0|0); (0|1|0); (0|0|1)');
  const [A, B, C] = pts.map((p) => parseVec(p));
  const u = V.sub(B, A), v = V.sub(C, A), n = V.cross(u, v);
  if (V.zero(n)) throw new Error('Die drei Punkte liegen auf einer Geraden, das ist keine Ebene.');
  return { n, d: V.dot(n, A), A, u, v, src: 'points' };
}
function planeStr(E) {
  // gemeinsamen Faktor kürzen, damit die Form schön aussieht
  let { n, d } = E;
  const all = [...n, d];
  if (all.every((v) => Math.abs(v - Math.round(v)) < 1e-9)) {
    const g = all.map((v) => Math.abs(Math.round(v))).reduce((a, b) => (b ? gcdInt(a, b) : a), 0) || 1;
    n = n.map((v) => Math.round(v) / g); d = Math.round(d) / g;
  }
  if (n.find((v) => Math.abs(v) > 1e-12) < 0) { n = n.map((v) => -v); d = -d; }
  const terms = n.map((c, i) => [c, 'xyz'[i]]).filter(([c]) => Math.abs(c) > 1e-12);
  const s = terms.map(([c, v], i) => {
    const a = Math.abs(c), sign = c < 0 ? (i ? ' − ' : '−') : (i ? ' + ' : '');
    return `${sign}${Math.abs(a - 1) < 1e-12 ? '' : niceBare(a)}${v}`;
  }).join('');
  return `${s} = ${niceBare(d)}`;
}
function gcdInt(a, b) { while (b) [a, b] = [b, a % b]; return a; }
function pointOnPlane(E) { const i = E.n.findIndex((v) => Math.abs(v) > 1e-12); const p = [0, 0, 0]; p[i] = E.d / E.n[i]; return p; }
const GEO_TASKS = [
  ['vec', 'Vektoren'], ['pl', 'Punkt & Gerade'], ['ll', 'Zwei Geraden'], ['plane', 'Ebene'],
  ['pe', 'Punkt & Ebene'], ['le', 'Gerade & Ebene'], ['ee', 'Zwei Ebenen'],
];
function renderGeo() {
  const task = xs('geoTask', 'vec');
  const res = el('div', {});
  const run = () => { try { res.replaceChildren(geoBody(task)); } catch (e) { res.replaceChildren(el('div', { class: 'card' }, errBox(e.message && !/Undefined|Unexpected/.test(e.message) ? e.message : 'Prüf deine Eingabe. Vektoren so: (1 | 2 | 3)'))); } };
  const f = (key, def, label) => labeled(label, field(key, def, {}, () => { clearTimeout(run._t); run._t = setTimeout(run, 300); }));
  const inputs = {
    vec: [f('gA', '(1 | 2 | 2)', 'a ='), f('gB', '(3 | 0 | -4)', 'b =')],
    pl: [f('gP', '(1 | 0 | 2)', 'Gerade g: Stützpunkt P ='), f('gU', '(2 | 1 | -1)', 'Richtung u ='), f('gQ', '(4 | 3 | 1)', 'Punkt Q =')],
    ll: [f('gP', '(1 | 0 | 2)', 'g: Stützpunkt P ='), f('gU', '(2 | 1 | -1)', 'g: Richtung u ='), f('hP', '(0 | 1 | 0)', 'h: Stützpunkt Q ='), f('hU', '(1 | -1 | 2)', 'h: Richtung v =')],
    plane: [f('gE', '2x + y - 2z = 6', 'Ebene E (Koordinatenform oder 3 Punkte)')],
    pe: [f('gE', '2x + y - 2z = 6', 'Ebene E'), f('gQ', '(4 | 3 | 1)', 'Punkt Q =')],
    le: [f('gP', '(1 | 0 | 2)', 'Gerade g: Stützpunkt P ='), f('gU', '(2 | 1 | -1)', 'Richtung u ='), f('gE', '2x + y - 2z = 6', 'Ebene E')],
    ee: [f('gE', '2x + y - 2z = 6', 'Ebene E₁'), f('gE2', 'x - y + z = 1', 'Ebene E₂')],
  }[task];
  const card = el('div', { class: 'card' },
    el('h2', {}, '📐 Vektoren und Geometrie'),
    subTabs('geoTask', GEO_TASKS, 'vec'),
    el('div', { class: 'x-fields' }, inputs),
    el('p', { class: 'muted small' }, 'Vektoren als (1 | 2 | 3) oder 1 2 3. Brüche und Wurzeln gehen auch: (1/2 | √2 | −3). Ebenen als Koordinatenform 2x + y − z = 4 oder durch drei Punkte: (1|0|0); (0|1|0); (0|0|1).'));
  setTimeout(run, 0);
  return [card, res];
}
function geoBody(task) {
  const g = (k) => parseVec(xs(k, ''));
  const rows = [];
  if (task === 'vec') {
    const a = g('gA'), b = g('gB');
    const la = V.len(a), lb = V.len(b), d = V.dot(a, b), c = V.cross(a, b);
    const ang = la && lb ? Math.acos(Math.max(-1, Math.min(1, d / (la * lb)))) : NaN;
    rows.push(['a + b', vstr(V.add(a, b))], ['a − b', vstr(V.sub(a, b))], ['|a|', nice(la)], ['|b|', nice(lb)],
      ['Skalarprodukt a · b', niceBare(d)], ['Kreuzprodukt a × b', vstr(c)], ['|a × b| (Fläche Parallelogramm)', nice(V.len(c))],
      ['Fläche Dreieck', nice(V.len(c) / 2)], ['Winkel zwischen a und b', Number.isFinite(ang) ? deg(ang) : '–'],
      la && ['Einheitsvektor von a', `(${a.map((v) => fmtNum(v / la, 4)).join(' | ')})`],
      ['orthogonal?', Math.abs(d) < 1e-10 ? 'ja, a · b = 0' : 'nein'], ['kollinear (parallel)?', V.zero(c) ? 'ja, a × b = 0' : 'nein']);
  }
  if (task === 'pl') {
    const P = g('gP'), u = g('gU'), Q = g('gQ');
    if (V.zero(u)) throw new Error('Der Richtungsvektor darf nicht 0 sein.');
    const t = V.dot(V.sub(Q, P), u) / V.dot(u, u), F = V.add(P, V.mul(u, t)), dist = V.len(V.sub(Q, F));
    rows.push(['Gerade', `g: x = ${vstr(P)} + t · ${vstr(u)}`], ['Liegt Q auf g?', dist < 1e-9 ? `ja, für t = ${niceBare(t)}` : 'nein'],
      ['Lotfußpunkt F', `${vstr(F)}  (t = ${niceBare(t)})`], ['Abstand von Q zu g', nice(dist)],
      'Rechenweg: (Q − F) · u = 0 nach t auflösen, dann Abstand = |Q − F|.');
  }
  if (task === 'll') {
    const P = g('gP'), u = g('gU'), Q = g('hP'), v = g('hU');
    if (V.zero(u) || V.zero(v)) throw new Error('Ein Richtungsvektor darf nicht 0 sein.');
    const c = V.cross(u, v), w = V.sub(Q, P);
    rows.push(['g', `x = ${vstr(P)} + s · ${vstr(u)}`], ['h', `x = ${vstr(Q)} + t · ${vstr(v)}`]);
    if (V.zero(c)) {
      const same = V.zero(V.cross(w, u));
      rows.push(['Lage', same ? 'identisch (gleiche Gerade)' : 'echt parallel'], ['Begründung', 'u und v sind Vielfache voneinander' + (same ? ' und Q liegt auf g.' : ', Q liegt nicht auf g.')]);
      if (!same) rows.push(['Abstand', nice(V.len(V.cross(w, u)) / V.len(u))]);
    } else if (Math.abs(V.dot(w, c)) < 1e-9 * Math.max(1, V.len(w) * V.len(c))) {
      // P + s·u = Q + t·v  ->  s·u − t·v = w, zwei Zeilen mit Determinante ≠ 0 nehmen
      let s = 0, t = 0;
      for (const [i, j] of [[0, 1], [0, 2], [1, 2]]) {
        const det = u[i] * -v[j] - (-v[i]) * u[j];
        if (Math.abs(det) > 1e-12) { s = (w[i] * -v[j] - (-v[i]) * w[j]) / det; t = (u[i] * w[j] - w[i] * u[j]) / det; break; }
      }
      const S = V.add(P, V.mul(u, s));
      const ang = Math.acos(Math.min(1, Math.abs(V.dot(u, v)) / (V.len(u) * V.len(v))));
      rows.push(['Lage', 'schneiden sich'], ['Schnittpunkt S', `${vstr(S)}  (s = ${niceBare(s)}, t = ${niceBare(t)})`], ['Schnittwinkel', deg(ang)]);
    } else {
      rows.push(['Lage', 'windschief (nicht parallel, kein Schnittpunkt)'], ['Abstand', nice(Math.abs(V.dot(w, c)) / V.len(c))],
        'Abstand windschiefer Geraden: |(Q − P) · (u × v)| / |u × v|');
    }
  }
  if (task === 'plane') {
    const E = parsePlane(xs('gE', ''));
    const P0 = E.A || pointOnPlane(E), ln = V.len(E.n);
    const tr = E.n.map((c, i) => (Math.abs(c) > 1e-12 ? `S${'xyz'[i]} ${vstr([0, 1, 2].map((k) => (k === i ? E.d / c : 0)))}` : `keiner (parallel zur ${'xyz'[i]}-Achse)`));
    rows.push(['Koordinatenform', planeStr(E)], ['Normalenvektor n', vstr(E.n)],
      ['Normalenform', `[x − ${vstr(P0)}] · ${vstr(E.n)} = 0`],
      E.u ? ['Parameterform', `x = ${vstr(E.A)} + r · ${vstr(E.u)} + s · ${vstr(E.v)}`] : null,
      ['Hessesche Normalform', `(${planeStr(E).split(' = ')[0]} − ${niceBare(E.d)}) / ${niceBare(ln)} = 0`],
      ['Abstand zum Ursprung', nice(Math.abs(E.d) / ln)], ['Spurpunkte', tr.join(';  ')]);
  }
  if (task === 'pe') {
    const E = parsePlane(xs('gE', '')), Q = g('gQ');
    const k = (V.dot(E.n, Q) - E.d) / V.dot(E.n, E.n), F = V.sub(Q, V.mul(E.n, k));
    const dist = Math.abs(V.dot(E.n, Q) - E.d) / V.len(E.n);
    rows.push(['E', planeStr(E)], ['Liegt Q in E?', dist < 1e-9 ? 'ja' : 'nein'], ['Abstand von Q zu E', nice(dist)],
      ['Lotfußpunkt F', vstr(F)], ['Spiegelpunkt Q′', vstr(V.sub(Q, V.mul(E.n, 2 * k)))],
      'Abstand mit der Hesseschen Normalform: |n · Q − d| / |n|');
  }
  if (task === 'le') {
    const P = g('gP'), u = g('gU'), E = parsePlane(xs('gE', ''));
    const nu = V.dot(E.n, u);
    rows.push(['g', `x = ${vstr(P)} + t · ${vstr(u)}`], ['E', planeStr(E)]);
    if (Math.abs(nu) < 1e-12) {
      const inE = Math.abs(V.dot(E.n, P) - E.d) < 1e-9;
      rows.push(['Lage', inE ? 'g liegt in E' : 'g ist parallel zu E'], ['Begründung', 'n · u = 0'] , !inE && ['Abstand', nice(Math.abs(V.dot(E.n, P) - E.d) / V.len(E.n))]);
    } else {
      const t = (E.d - V.dot(E.n, P)) / nu, S = V.add(P, V.mul(u, t));
      const ang = Math.asin(Math.min(1, Math.abs(nu) / (V.len(E.n) * V.len(u))));
      rows.push(['Lage', 'g schneidet E'], ['Rechnung', `g in E einsetzen: t = ${niceBare(t)}`], ['Schnittpunkt S', vstr(S)], ['Schnittwinkel', deg(ang)],
        'Winkel zwischen Gerade und Ebene: sin(α) = |n · u| / (|n| · |u|)');
    }
  }
  if (task === 'ee') {
    const E1 = parsePlane(xs('gE', '')), E2 = parsePlane(xs('gE2', ''));
    const c = V.cross(E1.n, E2.n);
    rows.push(['E₁', planeStr(E1)], ['E₂', planeStr(E2)]);
    if (V.zero(c)) {
      const k = V.len(E2.n) / V.len(E1.n) * Math.sign(V.dot(E1.n, E2.n));
      const same = Math.abs(E2.d - k * E1.d) < 1e-9;
      rows.push(['Lage', same ? 'identisch' : 'parallel'], !same && ['Abstand', nice(Math.abs(V.dot(E2.n, pointOnPlane(E1)) - E2.d) / V.len(E2.n))]);
    } else {
      // Punkt auf der Schnittgeraden: eine Koordinate 0 setzen
      let P = null;
      for (const z of [2, 1, 0]) {
        const [i, j] = [0, 1, 2].filter((q) => q !== z);
        const det = E1.n[i] * E2.n[j] - E1.n[j] * E2.n[i];
        if (Math.abs(det) > 1e-12) { P = [0, 0, 0]; P[i] = (E1.d * E2.n[j] - E1.n[j] * E2.d) / det; P[j] = (E1.n[i] * E2.d - E1.d * E2.n[i]) / det; break; }
      }
      const ang = Math.acos(Math.min(1, Math.abs(V.dot(E1.n, E2.n)) / (V.len(E1.n) * V.len(E2.n))));
      rows.push(['Lage', 'schneiden sich in einer Geraden'], ['Schnittgerade', `x = ${vstr(P)} + t · ${vstr(c)}`], ['Schnittwinkel', deg(ang)],
        'Richtung der Schnittgeraden: n₁ × n₂');
    }
  }
  return el('div', { class: 'card' }, out(rows));
}

/* =====================================================================
   3. MATRIZEN
   ===================================================================== */
function parseMatrix(s) {
  const rows = String(s).trim().split(/\n|;/).map((r) => r.trim()).filter(Boolean);
  if (!rows.length) throw new Error('leer');
  const m = rows.map((r) => {
    const spaced = /\s/.test(r);
    const parts = spaced ? r.replace(/(\d),(\d)/g, '$1.$2').split(/[\s,]+/) : r.split(',');
    return parts.filter(Boolean).map((p) => numVal(p));
  });
  if (m.some((r) => r.length !== m[0].length)) throw new Error('Jede Zeile braucht gleich viele Zahlen.');
  return m;
}
function matTable(m, label) {
  const arr = m.isMatrix ? m.toArray() : m;
  const rows = Array.isArray(arr[0]) ? arr : arr.map((v) => [v]);
  return el('div', { class: 'mat-wrap' }, label && el('span', { class: 'mat-label' }, label),
    el('table', { class: 'mat' }, rows.map((r) => el('tr', {}, r.map((v) => el('td', {}, niceBare(typeof v === 'number' ? v : M.number(v)).replace(/ ≈ .*/, (x) => '')))))));
}
function rank(m) {
  const a = m.map((r) => r.slice()); let rk = 0;
  const R = a.length, C = a[0].length;
  for (let c = 0; c < C && rk < R; c++) {
    let p = rk; for (let i = rk + 1; i < R; i++) if (Math.abs(a[i][c]) > Math.abs(a[p][c])) p = i;
    if (Math.abs(a[p][c]) < 1e-10) continue;
    [a[rk], a[p]] = [a[p], a[rk]];
    for (let i = 0; i < R; i++) if (i !== rk) { const f = a[i][c] / a[rk][c]; for (let j = c; j < C; j++) a[i][j] -= f * a[rk][j]; }
    rk++;
  }
  return rk;
}
function renderMat() {
  const res = el('div', {});
  const run = () => { try { res.replaceChildren(matBody()); } catch (e) { res.replaceChildren(el('div', { class: 'card' }, errBox(e.message === 'leer' ? 'Gib eine Matrix ein.' : /Zeile|Vektor/.test(e.message) ? e.message : friendlyError(e)))); } };
  const ta = (key, def) => el('textarea', { class: 'calc-field mono', rows: 3, value: xs(key, def), spellcheck: 'false', oninput: (e) => { setX(key, e.target.value); clearTimeout(run._t); run._t = setTimeout(run, 300); } });
  const card = el('div', { class: 'card' },
    el('h2', {}, '▦ Matrizen'),
    el('p', { class: 'muted small' }, 'Eine Zeile pro Reihe, Zahlen mit Leerzeichen trennen. Brüche gehen auch, z. B. 1/2.'),
    el('div', { class: 'mat-inputs' }, labeled('Matrix A', ta('mA', '2 1 -1\n-3 -1 2\n-2 1 2')), labeled('Matrix B oder Vektor b', ta('mB', '8\n-11\n-3'))),
    el('div', { class: 'row gap wrap x-inline' }, labeled('Potenz n für Aⁿ', field('mN', '3', { inputmode: 'numeric' }, run))));
  setTimeout(run, 0);
  return [card, res];
}
function matBody() {
  const A = parseMatrix(xs('mA', '')), rows = [];
  let B = null; try { if (xs('mB', '').trim()) B = parseMatrix(xs('mB', '')); } catch (e) { rows.push(errBox('B: ' + (e.message || 'Eingabe prüfen'))); }
  const sq = A.length === A[0].length;
  const blocks = [el('div', { class: 'mat-row' }, matTable(A, 'A'), B && matTable(B, 'B'))];
  const info = [['Größe von A', `${A.length} × ${A[0].length}`], ['Rang von A', rank(A)]];
  if (sq) {
    const d = M.det(A);
    info.push(['Determinante det(A)', niceBare(d)]);
    blocks.push(el('div', { class: 'mat-row' }, matTable(M.transpose(A), 'Aᵀ'),
      Math.abs(d) > 1e-12 ? matTable(M.inv(A), 'A⁻¹') : el('p', { class: 'muted small' }, 'A⁻¹ gibt es nicht, weil det(A) = 0 ist.')));
    let n = 2; try { n = Math.round(numVal(xs('mN', '3'))); } catch (e) { /* 2 */ }
    if (n >= 0 && n <= 200) blocks.push(el('div', { class: 'mat-row' }, matTable(M.pow(M.matrix(A), n), `A^${n}`)));
    // stabile Verteilung (Übergangsmatrix: Spaltensummen 1)
    const colSum = A[0].map((_, j) => A.reduce((s, r) => s + r[j], 0));
    if (colSum.every((s) => Math.abs(s - 1) < 1e-9) && A.flat().every((v) => v >= 0)) {
      const k = A.length, Mx = A.map((r, i) => r.map((v, j) => v - (i === j ? 1 : 0)));
      Mx[k - 1] = Array(k).fill(1);
      const rhs = Array(k).fill(0); rhs[k - 1] = 1;
      try { const s = M.lusolve(Mx, rhs).map((r) => r[0]); info.push(['Stabile Verteilung (Fixvektor)', vstrN(s)]); } catch (e) { /* keine eindeutige */ }
      info.push(['Hinweis', 'A ist eine Übergangsmatrix (alle Spaltensummen 1).']);
    }
  }
  if (B) {
    if (B.length === A.length && B[0].length === A[0].length) blocks.push(el('div', { class: 'mat-row' }, matTable(M.add(A, B), 'A + B'), matTable(M.subtract(A, B), 'A − B')));
    if (A[0].length === B.length) blocks.push(el('div', { class: 'mat-row' }, matTable(M.multiply(A, B), 'A · B')));
    // Gleichungssystem A · x = b
    if (B[0].length === 1 && B.length === A.length) {
      const b = B.map((r) => r[0]);
      const rA = rank(A), rAb = rank(A.map((r, i) => [...r, b[i]]));
      let lgs;
      if (rA < rAb) lgs = 'keine Lösung (Rang A < Rang (A|b))';
      else if (rA < A[0].length) lgs = `unendlich viele Lösungen (${A[0].length - rA} freie Variable${A[0].length - rA > 1 ? 'n' : ''})`;
      else { const x = M.lusolve(A, b).map((r) => r[0]); lgs = x.map((v, i) => `x${sub(i + 1)} = ${niceBare(v)}`).join(';  '); }
      info.push(['Gleichungssystem A · x = b', lgs]);
    }
  }
  return el('div', { class: 'card' }, out(info), ...blocks);
}
const vstrN = (a) => `(${a.map((v) => fmtNum(v, 5)).join(' | ')})`;

/* =====================================================================
   4. STOCHASTIK
   ===================================================================== */
function renderStoch() {
  const tab = xs('stTab', 'bin');
  const res = el('div', {});
  const run = () => { try { res.replaceChildren(...[stochBody(tab)].flat()); } catch (e) { res.replaceChildren(el('div', { class: 'card' }, errBox(e.message && /[a-zäöü] /i.test(e.message) && !/Undefined|Unexpected/.test(e.message) ? e.message : 'Prüf deine Eingaben.'))); } };
  const f = (key, def, label, attrs = {}) => labeled(label, field(key, def, { inputmode: 'decimal', ...attrs }, () => { clearTimeout(run._t); run._t = setTimeout(run, 250); }));
  const inputs = {
    bin: [f('bN', '20', 'n (Anzahl Versuche)'), f('bP', '0,3', 'p (Trefferwahrscheinlichkeit)'), f('bK', '5', 'k'), f('bK2', '8', 'bis k₂ (für Intervall)')],
    norm: [f('nMu', '100', 'μ (Erwartungswert)'), f('nSd', '15', 'σ (Standardabweichung)'), f('nA', '85', 'von a'), f('nB', '115', 'bis b'), f('nP', '0,95', 'Quantil: P(X ≤ x) =')],
    komb: [f('kN', '10', 'n'), f('kK', '3', 'k')],
    zg: [f('zX', '0 1 2 3', 'Werte x', { inputmode: 'text' }), f('zP', '1/8 3/8 3/8 1/8', 'Wahrscheinlichkeiten P(X = x)', { inputmode: 'text' })],
    min: [f('sMP', '0,2', 'p (Trefferwahrscheinlichkeit)'), f('sMK', '1', 'mindestens k Treffer'), f('sMA', '0,9', 'mit Wahrscheinlichkeit mindestens')],
  }[tab];
  const card = el('div', { class: 'card' },
    el('h2', {}, '🎲 Stochastik'),
    subTabs('stTab', [['bin', 'Binomialverteilung'], ['norm', 'Normalverteilung'], ['komb', 'Kombinatorik'], ['zg', 'Zufallsgröße E(X)'], ['min', 'Mindestens-Aufgabe']], 'bin'),
    el('div', { class: 'x-fields grid2' }, inputs));
  setTimeout(run, 0);
  return [card, res];
}
const pct = (p) => `${fmtNum(p, 6)}  (${fmtNum(p * 100, 4)} %)`;
function stochBody(tab) {
  const v = (k, d) => numVal(xs(k, d));
  if (tab === 'bin') {
    const n = Math.round(v('bN', '20')), p = v('bP', '0,3'), k = Math.round(v('bK', '5'));
    let k2 = k; try { k2 = Math.round(v('bK2', '8')); } catch (e) { /* = k */ }
    if (!(n >= 1 && n <= 100000)) throw new Error('n muss zwischen 1 und 100000 liegen.');
    if (!(p >= 0 && p <= 1)) throw new Error('p muss zwischen 0 und 1 liegen.');
    const mu = n * p, sd = Math.sqrt(n * p * (1 - p));
    const lo = Math.min(k, k2), hi = Math.max(k, k2);
    const between = binomCdf(n, p, hi) - (lo > 0 ? binomCdf(n, p, lo - 1) : 0);
    const rows = [
      [`P(X = ${k})`, pct(binomPdf(n, p, k))], [`P(X ≤ ${k})`, pct(binomCdf(n, p, k))], [`P(X < ${k})`, pct(k > 0 ? binomCdf(n, p, k - 1) : 0)],
      [`P(X ≥ ${k})`, pct(1 - (k > 0 ? binomCdf(n, p, k - 1) : 0))], [`P(X > ${k})`, pct(1 - binomCdf(n, p, k))],
      [`P(${lo} ≤ X ≤ ${hi})`, pct(between)],
      ['Erwartungswert μ = n · p', fmtNum(mu, 6)], ['Standardabweichung σ = √(n·p·(1−p))', fmtNum(sd, 6)],
      [`Formel P(X = ${k})`, `(${n} über ${k}) · ${fmtNum(p)}^${k} · ${fmtNum(1 - p)}^${n - k}`],
      sd > 3 ? `Laplace-Bedingung σ > 3 erfüllt: Die Sigma-Regeln gelten, z. B. liegen etwa 95,4 % der Werte in [μ − 2σ; μ + 2σ] = [${fmtNum(mu - 2 * sd, 4)}; ${fmtNum(mu + 2 * sd, 4)}].` : null,
    ];
    return [el('div', { class: 'card' }, out(rows)), binomChart(n, p, lo, hi, mu)];
  }
  if (tab === 'norm') {
    const mu = v('nMu', '100'), sd = v('nSd', '15'), a = v('nA', '85'), b = v('nB', '115');
    if (!(sd > 0)) throw new Error('σ muss größer als 0 sein.');
    let q = null; try { const pp = v('nP', '0,95'); if (pp > 0 && pp < 1) q = [pp, invNorm(pp, mu, sd)]; } catch (e) { /* kein Quantil */ }
    const rows = [
      [`P(${fmtNum(a)} ≤ X ≤ ${fmtNum(b)})`, pct(normalCdf(a, b, mu, sd))], [`P(X ≤ ${fmtNum(b)})`, pct(normalCdf(-Infinity, b, mu, sd))],
      [`P(X ≥ ${fmtNum(a)})`, pct(normalCdf(a, Infinity, mu, sd))],
      q && [`x mit P(X ≤ x) = ${fmtNum(q[0])}`, fmtNum(q[1], 6)],
      [`Dichte φ(${fmtNum(b)})`, fmtNum(normalPdf(b, mu, sd), 6)],
      ['Standardisiert', `z = (x − μ) / σ:  z_a = ${fmtNum((a - mu) / sd, 4)},  z_b = ${fmtNum((b - mu) / sd, 4)}`],
      'Sigma-Regeln: P(μ ± σ) ≈ 68,3 %,  P(μ ± 2σ) ≈ 95,4 %,  P(μ ± 3σ) ≈ 99,7 %',
    ];
    return [el('div', { class: 'card' }, out(rows)), normalChart(mu, sd, a, b)];
  }
  if (tab === 'komb') {
    const n = Math.round(v('kN', '10')), k = Math.round(v('kK', '3'));
    if (n < 0 || k < 0 || n > 1000) throw new Error('n und k müssen zwischen 0 und 1000 liegen.');
    const big = (x) => (x > 1e15 ? fmtNum(x) : x.toLocaleString('de-DE'));
    const C = k <= n ? Math.round(Math.exp(lnFact(n) - lnFact(k) - lnFact(n - k))) : 0;
    const P = k <= n ? Math.round(Math.exp(lnFact(n) - lnFact(n - k))) : 0;
    return el('div', { class: 'card' }, out([
      [`n! = ${n}!`, n <= 170 ? big(Math.round(Math.exp(lnFact(n)))) : '(sehr groß)'],
      [`Kombination ohne Wiederholung (n über k)`, big(C)], ['   z. B. Lotto, Auswahl ohne Reihenfolge', `${n}! / (${k}! · ${n - k}!)`],
      ['Variation ohne Wiederholung (Reihenfolge wichtig)', big(P)], ['   Formel', `${n}! / (${n} − ${k})!`],
      ['Variation mit Wiederholung', big(n ** k)], ['   Formel', `${n}^${k}`],
      ['Kombination mit Wiederholung', big(Math.round(Math.exp(lnFact(n + k - 1) - lnFact(k) - lnFact(n - 1))))], ['   Formel', `(${n} + ${k} − 1 über ${k})`],
    ]));
  }
  if (tab === 'zg') {
    const xsv = String(xs('zX', '')).trim().split(/[\s;]+/).map(numVal), ps = String(xs('zP', '')).trim().split(/[\s;]+/).map(numVal);
    if (xsv.length !== ps.length) throw new Error('Gleich viele Werte und Wahrscheinlichkeiten eingeben.');
    const sum = ps.reduce((a, b) => a + b, 0);
    const E = xsv.reduce((s, x, i) => s + x * ps[i], 0), Var = xsv.reduce((s, x, i) => s + (x - E) ** 2 * ps[i], 0);
    return el('div', { class: 'card' }, out([
      ['Summe der Wahrscheinlichkeiten', `${fmtNum(sum, 8)} ${Math.abs(sum - 1) < 1e-9 ? '✓' : '⚠︎ sollte 1 sein'}`],
      ['Erwartungswert E(X) = Σ x · P(X = x)', nice(E)], ['Varianz V(X) = Σ (x − E)² · P(X = x)', nice(Var)], ['Standardabweichung σ', nice(Math.sqrt(Var))],
      'Faires Spiel: Der Erwartungswert des Gewinns ist 0.',
    ]));
  }
  if (tab === 'min') {
    const p = v('sMP', '0,2'), k = Math.round(v('sMK', '1')), a = v('sMA', '0,9');
    if (!(p > 0 && p < 1 && a > 0 && a < 1 && k >= 1)) throw new Error('p und die Wahrscheinlichkeit müssen zwischen 0 und 1 liegen, k mindestens 1.');
    let n = k; while (n < 100000 && 1 - binomCdf(n, p, k - 1) < a) n++;
    return el('div', { class: 'card' }, out([
      [`Kleinstes n mit P(X ≥ ${k}) ≥ ${fmtNum(a)}`, `n = ${n}`],
      [`Probe: P(X ≥ ${k}) bei n = ${n}`, pct(1 - binomCdf(n, p, k - 1))],
      n > k && [`bei n = ${n - 1}`, pct(1 - binomCdf(n - 1, p, k - 1))],
      k === 1 ? `Rechenweg: 1 − (1 − p)^n ≥ ${fmtNum(a)}  ⇒  n ≥ ln(1 − ${fmtNum(a)}) / ln(1 − ${fmtNum(p)}) ≈ ${fmtNum(Math.log(1 - a) / Math.log(1 - p), 5)}` : 'Gelöst durch Ausprobieren der Werte n (wie mit der Tabelle im Taschenrechner).',
    ]));
  }
  return el('div', {});
}
function binomChart(n, p, lo, hi, mu) {
  const sd = Math.sqrt(n * p * (1 - p));
  const from = Math.max(0, Math.floor(mu - 4.5 * sd - 2)), to = Math.min(n, Math.ceil(mu + 4.5 * sd + 2));
  const ks = []; for (let k = from; k <= to; k++) ks.push(k);
  const vals = ks.map((k) => binomPdf(n, p, k)), max = Math.max(...vals);
  const W = 340, H = 170, L = 6, B = 22, bw = (W - L * 2) / ks.length;
  const bars = ks.map((k, i) => {
    const h = (vals[i] / max) * (H - B - 10);
    const x = L + i * bw, on = k >= lo && k <= hi;
    return `<rect x="${(x + 1).toFixed(1)}" y="${(H - B - h).toFixed(1)}" width="${Math.max(1, bw - 2).toFixed(1)}" height="${h.toFixed(1)}" rx="2" class="${on ? 'hb-on' : 'hb'}"><title>P(X = ${k}) = ${fmtNum(vals[i], 5)}</title></rect>`;
  }).join('');
  const every = Math.ceil(ks.length / 10);
  const labels = ks.map((k, i) => (i % every === 0 ? `<text x="${(L + i * bw + bw / 2).toFixed(1)}" y="${H - 6}" text-anchor="middle" class="bp-label">${k}</text>` : '')).join('');
  const d = el('div', { class: 'boxplot-wrap' });
  d.innerHTML = `<svg viewBox="0 0 ${W} ${H}" class="histo" role="img" aria-label="Histogramm der Binomialverteilung">${bars}${labels}</svg>`;
  return el('div', { class: 'card' }, el('h3', {}, 'Histogramm'), el('p', { class: 'muted small' }, `Markiert: ${lo} ≤ X ≤ ${hi}`), d);
}
function normalChart(mu, sd, a, b) {
  const W = 340, H = 170, B = 22, x0 = mu - 4 * sd, x1 = mu + 4 * sd, ymax = normalPdf(mu, mu, sd);
  const PX = (x) => ((x - x0) / (x1 - x0)) * W, PY = (y) => H - B - (y / ymax) * (H - B - 10);
  let path = '', area = '';
  for (let i = 0; i <= 160; i++) { const x = x0 + (x1 - x0) * i / 160; path += `${i ? 'L' : 'M'}${PX(x).toFixed(1)},${PY(normalPdf(x, mu, sd)).toFixed(1)}`; }
  const aa = Math.max(x0, Math.min(a, b)), bb = Math.min(x1, Math.max(a, b));
  if (bb > aa) { area = `M${PX(aa).toFixed(1)},${PY(0)}`; for (let i = 0; i <= 80; i++) { const x = aa + (bb - aa) * i / 80; area += `L${PX(x).toFixed(1)},${PY(normalPdf(x, mu, sd)).toFixed(1)}`; } area += `L${PX(bb).toFixed(1)},${PY(0)}Z`; }
  const ticks = [-3, -2, -1, 0, 1, 2, 3].map((k) => `<text x="${PX(mu + k * sd).toFixed(1)}" y="${H - 6}" text-anchor="middle" class="bp-label">${fmtNum(mu + k * sd, 4)}</text>`).join('');
  const d = el('div', { class: 'boxplot-wrap' });
  d.innerHTML = `<svg viewBox="0 0 ${W} ${H}" class="histo" role="img" aria-label="Glockenkurve"><path d="${area}" class="nc-area"/><path d="${path}" class="nc-line"/><line x1="0" x2="${W}" y1="${PY(0)}" y2="${PY(0)}" class="bp-whisker"/>${ticks}</svg>`;
  return el('div', { class: 'card' }, el('h3', {}, 'Glockenkurve'), el('p', { class: 'muted small' }, `Fläche = P(${fmtNum(a)} ≤ X ≤ ${fmtNum(b)})`), d);
}
