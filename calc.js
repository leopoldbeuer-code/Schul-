/* NextClassmate – Mathe-Rechner (Rechner, Gleichungen, Graph, Statistik)
   Rechnet mit math.js (lokal unter vendor/mathjs, funktioniert offline). */
'use strict';

const CALC_KEY = 'schulplaner.calc';
const CALC_HISTORY_MAX = 10;
let M = null;            // math.js, wird erst beim Öffnen geladen
let mathLoading = null;
const calc = (() => {
  let s = {};
  try { s = JSON.parse(localStorage.getItem(CALC_KEY)) || {}; } catch (e) { s = {}; }
  return {
    mode: s.mode || 'calc', angle: s.angle || 'deg', frac: !!s.frac, sci: !!s.sci,
    expr: '', ans: s.ans ?? 0, history: Array.isArray(s.history) ? s.history.slice(0, CALC_HISTORY_MAX) : [],
    eq: s.eq || 'x^2 - 5x + 6 = 0', sys: s.sys || ['2x + 3y = 12', 'x - y = 1', ''],
    fx: s.fx || ['x^2 - 4', '', ''], view: null, stats: s.stats || '', x: s.x && typeof s.x === 'object' ? s.x : {},
    shift: false, kbd: false,
  };
})();
function saveCalc() {
  const { mode, angle, frac, sci, ans, history, eq, sys, fx, stats, x } = calc;
  localStorage.setItem(CALC_KEY, JSON.stringify({ mode, angle, frac, sci, ans, history, eq, sys, fx, stats, x }));
}
function loadMath() {
  if (M) return Promise.resolve(M);
  if (!mathLoading) {
    mathLoading = new Promise((res, rej) => {
      const sc = document.createElement('script');
      sc.src = 'vendor/mathjs/math.min.js?v=15.3.0';
      sc.onload = () => { M = window.math; res(M); };
      sc.onerror = () => { mathLoading = null; rej(new Error('math')); };
      document.head.append(sc);
    });
  }
  return mathLoading;
}

/* ---------- Eingabe vorbereiten und Ergebnis formatieren ---------- */
const DEG = Math.PI / 180;
function angleScope(extra = {}, mode = calc.angle) {
  if (mode !== 'deg') return { ...extra };
  const num = (x) => (typeof x === 'number' ? x : M.number(x));
  return {
    sin: (x) => fixTiny(Math.sin(num(x) * DEG)), cos: (x) => fixTiny(Math.cos(num(x) * DEG)), tan: (x) => {
      const d = ((num(x) % 180) + 180) % 180; if (Math.abs(d - 90) < 1e-12) return Infinity; return fixTiny(Math.tan(num(x) * DEG));
    },
    asin: (x) => Math.asin(num(x)) / DEG, acos: (x) => Math.acos(num(x)) / DEG, atan: (x) => Math.atan(num(x)) / DEG,
    ...extra,
  };
}
const fixTiny = (v) => (Math.abs(v) < 1e-13 ? 0 : Math.abs(v - Math.round(v)) < 1e-11 * Math.max(1, Math.abs(v)) ? Math.round(v) : v);
// Matrizen und Vektoren: [1 2; 3 4] oder [1,2;3,4] (ohne Leerzeichen: Komma trennt)
function prepBrackets(e) {
  return e.replace(/\[([^\[\]]*)\]/g, (m, inner) => {
    const spaced = /\d\s+[\d−\-(.]/.test(inner) || /,\s/.test(inner);
    const rows = inner.split(';').map((r) => {
      let t = r.trim();
      if (spaced) t = t.replace(/(\d),(\d)/g, '$1.$2').replace(/,\s*/g, ' ').trim().split(/\s+/).join('__C__');
      else t = t.replace(/,/g, '__C__');
      return t;
    });
    return `[${rows.join('__R__')}]`;
  });
}
function prep(raw) {
  let e = prepBrackets(String(raw));
  e = e.replace(/×|·/g, '*').replace(/÷|:/g, '/').replace(/−/g, '-').replace(/π/g, 'pi')
    .replace(/²/g, '^2').replace(/³/g, '^3').replace(/√\(/g, 'sqrt(').replace(/∛\(/g, 'cbrt(').replace(/√(\d+(?:[.,]\d+)?)/g, 'sqrt($1)')
    .replace(/(\d),(\d)/g, '$1.$2')            // 2,5 -> 2.5 (Komma als Dezimalzeichen)
    .replace(/;/g, ',')                         // log(8; 2) -> Trennzeichen
    .replace(/\bAns\b|\bans\b/g, `(${calc.ans})`)
    .replace(/\bln\(/g, '__LN__(').replace(/\blg\(/g, 'log10(').replace(/\blog\(/g, '__LOG__(')
    .replace(/__LN__\(/g, 'log(').replace(/(\d)e\^/g, '$1*e^').replace(/\be\^/g, 'exp(1)^')
    .replace(/\|([^|]+)\|/g, 'abs($1)');         // |x| -> Betrag
  // log(x) = Zehnerlogarithmus, log(x; b) = Logarithmus zur Basis b
  e = e.replace(/__LOG__\(/g, 'logb(').replace(/__C__/g, ',').replace(/__R__/g, ';');
  // fehlende schließende Klammern ergänzen (wie viele Taschenrechner)
  const open = (e.match(/\(/g) || []).length - (e.match(/\)/g) || []).length;
  if (open > 0 && open < 6) e += ')'.repeat(open);
  return e;
}
function logb(x, b) { return b === undefined ? Math.log10(M.number(x)) : Math.log(M.number(x)) / Math.log(M.number(b)); }
function evalExpr(raw, extra) {
  const scope = angleScope({ logb, ...(typeof CALC_FNS !== 'undefined' ? CALC_FNS : {}), ...extra });
  return M.evaluate(prep(raw), scope);
}
function fmtNum(v, digits = 10) {
  if (typeof v !== 'number') return null;
  if (Number.isNaN(v)) return 'nicht definiert';
  if (!Number.isFinite(v)) return v > 0 ? '∞' : '−∞';
  v = fixTiny(v);
  const a = Math.abs(v);
  if (a !== 0 && (a >= 1e12 || a < 1e-7)) {
    const [m, ex] = v.toExponential(digits - 3).split('e');
    return `${trimZeros(m).replace('.', ',')} · 10^${Number(ex)}`;
  }
  return trimZeros(String(Number(v.toPrecision(digits)))).replace('.', ',').replace('-', '−');
}
const trimZeros = (s) => (s.includes('.') && !s.includes('e') ? s.replace(/\.?0+$/, '') : s);
function fmtResult(r) {
  if (typeof r === 'number') return fmtNum(r);
  if (typeof r === 'boolean') return r ? 'wahr' : 'falsch';
  if (r && r.isComplex) {
    const re = fixTiny(r.re), im = fixTiny(r.im);
    return `${re ? fmtNum(re) + ' ' : ''}${im < 0 ? '− ' : re ? '+ ' : ''}${fmtNum(Math.abs(im)) === '1' ? '' : fmtNum(Math.abs(im))}i`;
  }
  if (r && r.isFraction) return M.format(r, { fraction: 'ratio' });
  if (r && r.isUnit) return M.format(r, { precision: 10 }).replace(/(\d)\.(\d)/g, '$1,$2');
  if (r && (r.isMatrix || Array.isArray(r))) {
    const a = r.isMatrix ? r.toArray() : r;
    const f = (v) => (typeof v === 'number' ? fmtNum(v, 8) : fmtResult(v));
    return Array.isArray(a[0]) ? `[${a.map((row) => row.map(f).join('  ')).join(' ; ')}]` : `(${a.map(f).join(' | ')})`;
  }
  if (r && r.isResultSet) return fmtResult(r.entries[r.entries.length - 1]);
  if (typeof r === 'function') return 'Funktion';
  return M.format(r, { precision: 10 });
}
// Als Bruch darstellbar? (kleiner Nenner)
function asFraction(v) {
  if (typeof v !== 'number' || !Number.isFinite(v) || Number.isInteger(v)) return null;
  try {
    const f = M.fraction(v);
    const n = Number(f.n), d = Number(f.d);
    if (d > 1000 || Math.abs(Number(f.s) * n / d - v) > 1e-10) return null;
    const sign = Number(f.s) < 0 ? '−' : '';
    if (n > d) { const whole = Math.floor(n / d), rest = n % d; return { text: `${sign}${n}/${d}`, mixed: `${sign}${whole} ${rest}/${d}` }; }
    return { text: `${sign}${n}/${d}` };
  } catch (e) { return null; }
}
function friendlyError(e, raw) {
  const m = String(e.message || e);
  if (/Parenthesis|\)/.test(m)) return 'Da fehlt eine Klammer';
  if (/Undefined symbol (\w+)/.test(m)) return `Unbekannt: ${m.match(/Undefined symbol (\w+)/)[1]}`;
  if (/Unexpected end/.test(m)) return 'Die Rechnung ist noch nicht fertig';
  if (/Unexpected operator|Value expected/.test(m)) return 'Da stimmt ein Rechenzeichen nicht';
  if (/Units do not match/.test(m)) return 'Die Einheiten passen nicht zusammen';
  return 'Das kann ich so nicht rechnen';
}

/* ---------- Ansicht ---------- */
function renderCalc() {
  const box = $('#calc-main');
  if (!box) return;
  if (!M) {
    box.replaceChildren(el('div', { class: 'card center muted' }, 'Rechner wird geladen …'));
    loadMath().then(() => renderCalc()).catch(() => box.replaceChildren(el('div', { class: 'card' }, 'Der Rechner konnte nicht geladen werden. Bist du offline? Öffne ihn einmal mit Internet.')));
    return;
  }
  const modes = [['sprint', '⚡ Kopfrechnen'], ['calc', '🧮 Rechner'], ['eq', '＝ Gleichung'], ['graph', '📈 Graph'], ['ana', '∫ Analysis'], ['geo', '📐 Vektoren'], ['mat', '▦ Matrix'], ['stoch', '🎲 Stochastik'], ['stats', '📊 Statistik']];
  const tabs = el('div', { class: 'segmented calc-tabs' }, modes.map(([id, n]) => el('button', {
    class: calc.mode === id ? 'active' : '', onclick: () => { calc.mode = id; saveCalc(); renderCalc(); },
  }, n)));
  const extra = { sprint: typeof renderSprint === 'function' && renderSprint, ana: typeof renderAna === 'function' && renderAna, geo: typeof renderGeo === 'function' && renderGeo, mat: typeof renderMat === 'function' && renderMat, stoch: typeof renderStoch === 'function' && renderStoch };
  const body = calc.mode === 'eq' ? renderEq() : calc.mode === 'graph' ? renderGraph() : calc.mode === 'stats' ? renderStats() : extra[calc.mode] ? extra[calc.mode]() : renderBasic();
  const musicLink = el('button', { class: 'chip-pick plain music-link', onclick: () => showView('music') }, '🎹 Musik: Klavier und Noten ›');
  const HELP = { sprint: 'Kopfrechnen gegen die Uhr: 60 Sekunden, so viele Aufgaben wie möglich.', calc: 'Ganz normal rechnen, auch mit Brüchen (3/4 + 1/6), Prozent und Wurzeln. Das Ergebnis siehst du schon beim Tippen.',
    eq: 'Gleichungen lösen, z. B. 2x + 3 = 11. Mit Rechenweg.', graph: 'Funktionen zeichnen, z. B. x² − 2. Tipp auf die Kurve für Werte.', ana: 'Kurvendiskussion: Ableitung, Nullstellen, Extrempunkte, Integral.',
    geo: 'Vektoren: Länge, Skalarprodukt, Winkel.', mat: 'Matrizen rechnen.', stoch: 'Wahrscheinlichkeit: Binomialverteilung und mehr.', stats: 'Zahlenreihen auswerten: Mittelwert, Median, Spannweite.' };
  const help = HELP[calc.mode] ? el('p', { class: 'calc-help muted small' }, HELP[calc.mode]) : null;
  box.replaceChildren(tabs, help, ...[body].flat().filter(Boolean), musicLink);
  if (calc.mode === 'graph') requestAnimationFrame(drawGraph);
  if (calc.mode === 'calc') updatePreview();
}

/* --- 1. Rechner --- */
// Mehr Tasten (Wissenschaft) – nur sichtbar, wenn man sie einschaltet
const KEYS_SCI = [
  [['sin', 'sin('], ['cos', 'cos('], ['tan', 'tan('], ['π', 'π'], ['e', 'e']],
  [['xʸ', '^'], ['ⁿ√', 'nthRoot('], ['x⁻¹', '^(-1)'], ['ln', 'ln('], ['log', 'log(']],
];
const KEYS = [
  [['(', '('], [')', ')'], ['x²', '²'], ['√', '√('], ['a/b', '/', 'frac']],
  [['7'], ['8'], ['9'], ['÷', '÷', 'op'], ['⌫', 'DEL', 'fn']],
  [['4'], ['5'], ['6'], ['×', '×', 'op'], ['AC', 'AC', 'fn']],
  [['1'], ['2'], ['3'], ['−', '−', 'op'], ['Ans', 'Ans']],
  [['0'], [',', ','], ['%', '%'], ['+', '+', 'op'], ['=', '=', 'eq']],
];
const SHIFT = { 'sin(': ['sin⁻¹', 'asin('], 'cos(': ['cos⁻¹', 'acos('], 'tan(': ['tan⁻¹', 'atan('], '²': ['x³', '³'], '√(': ['∛', '∛('], 'ln(': ['eˣ', 'e^'], 'log(': ['10ˣ', '10^'], '!': ['|x|', 'abs('], '%': ['mod', ' mod '], '^(-1)': ['a/b', '/'] };
function renderBasic() {
  const input = el('input', {
    id: 'calc-input', class: 'calc-input', value: calc.expr, autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false',
    inputmode: calc.kbd ? 'text' : 'none', placeholder: '0', 'aria-label': 'Rechnung',
    oninput: (e) => { calc.expr = e.target.value; updatePreview(); },
    onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); commitCalc(); } },
  });
  const display = el('div', { class: 'calc-display card' },
    el('div', { class: 'calc-bar' },
      el('button', { class: `calc-chip ${calc.angle === 'deg' ? 'on' : ''}`, onclick: () => { calc.angle = calc.angle === 'deg' ? 'rad' : 'deg'; saveCalc(); renderCalc(); }, title: 'Winkel in Grad oder Bogenmaß' }, calc.angle === 'deg' ? 'DEG' : 'RAD'),
      el('button', { class: `calc-chip ${calc.frac ? 'on' : ''}`, onclick: () => { calc.frac = !calc.frac; saveCalc(); updatePreview(); renderCalc(); }, title: 'Ergebnis als Bruch' }, 'a/b'),
      el('span', { class: 'spacer' }),
      el('button', { class: `calc-chip ${calc.kbd ? 'on' : ''}`, title: 'Tastatur', onclick: () => { calc.kbd = !calc.kbd; renderCalc(); setTimeout(() => $('#calc-input')?.focus(), 30); } }, '⌨︎')),
    input,
    el('div', { class: 'calc-preview', id: 'calc-preview', 'aria-live': 'polite' }));
  const keys = calc.sci ? [...KEYS_SCI, ...KEYS] : KEYS;
  const pad = el('div', { class: `calc-pad ${calc.sci ? 'sci' : 'simple'}` }, keys.flat().map(([label, ins = label, kind = '']) => {
    const sh = calc.shift && SHIFT[ins];
    const l = sh ? sh[0] : label, v = sh ? sh[1] : ins;
    return el('button', { class: `ck ${kind} ${sh ? 'sh' : ''} ${/^\d$/.test(label) ? 'num' : ''}`, onclick: () => calcKey(v) }, l);
  }));
  const shiftBtn = el('button', { class: `ck shift ${calc.shift ? 'on' : ''}`, onclick: () => { calc.shift = !calc.shift; renderCalc(); } }, '2nd (Umkehrfunktionen)');
  const sciBtn = el('button', { class: `ck shift sci-toggle ${calc.sci ? 'on' : ''}`, 'aria-pressed': calc.sci ? 'true' : 'false', onclick: () => { calc.sci = !calc.sci; calc.shift = false; saveCalc(); renderCalc(); } }, calc.sci ? '− Weniger Tasten' : '＋ Mehr Tasten (sin, cos, log …)');
  if (calc.sci) pad.prepend(shiftBtn);
  pad.prepend(sciBtn);
  // Beispiele zum Antippen: zeigen, wie man etwas eintippt
  const examples = el('div', { class: 'calc-examples' }, el('span', { class: 'muted small' }, 'Beispiele:'),
    [['3/4 + 1/6', 'Brüche'], ['80 · 15 %', 'Prozent'], ['√(144)', 'Wurzel'], ['2^10', 'Potenz'], ['(5 + 3) · 2', 'Klammern']].map(([ex, n]) => el('button', { class: 'chip-pick plain', title: n, onclick: () => { calc.expr = ex; renderCalc(); } }, ex)));
  const hist = el('div', { class: 'card calc-history' },
    el('div', { class: 'row gap' }, el('h2', { class: 'grow' }, `Verlauf`), el('span', { class: 'muted small' }, `letzte ${CALC_HISTORY_MAX}`),
      calc.history.length > 0 && el('button', { class: 'btn small-btn', onclick: () => { calc.history = []; saveCalc(); renderCalc(); } }, 'Leeren')),
    calc.history.length
      ? el('ul', { class: 'calc-hist' }, calc.history.map((h) => el('li', {},
        el('button', { class: 'ch-expr', title: 'Rechnung übernehmen', onclick: () => { calc.expr = h.expr; renderCalc(); } }, h.expr),
        el('button', { class: 'ch-res', title: 'Ergebnis übernehmen', onclick: () => { calc.expr += h.res.replace(/\s/g, '').replace('−', '-'); renderCalc(); } }, `= ${h.res}`))))
      : el('p', { class: 'muted small' }, 'Hier erscheinen deine letzten 10 Rechnungen. Tippe darauf, um sie wieder zu benutzen.'));
  const tips = el('details', { class: 'card calc-tips' }, el('summary', {}, '💡 Was der Rechner alles kann'),
    el('ul', {},
      el('li', {}, 'Brüche: 3/4 + 1/6 und mit „a/b“ als Bruch anzeigen'),
      el('li', {}, 'Prozent: 200 · 15 %   oder   80 + 19 %'),
      el('li', {}, 'Wurzeln: √(2), ∛(27), nthRoot(16; 4)'),
      el('li', {}, 'Logarithmus: log(1000), ln(e), log(8; 2)'),
      el('li', {}, 'Trigonometrie in Grad (DEG) oder Bogenmaß (RAD), 2nd für sin⁻¹ usw.'),
      el('li', {}, 'Einheiten: 5 km to m, 30 km/h to m/s, 100 cm^2 to m^2'),
      el('li', {}, 'Variablen: a = 5, dann a^2 + 1'),
      el('li', {}, 'Mehr: abs(−3), round(2,567; 2), gcd(12; 18), lcm(4; 6), 12 mod 5, 5!'),
      el('li', {}, 'Komplexe Zahlen: (3 + 4i) · (1 − 2i), √(−9), abs(3 + 4i), arg(i), conj(2 + i)'),
      el('li', {}, 'Vektoren und Matrizen: [1 2 3] · [4 5 6] mit dot(...), cross(...), det([1 2; 3 4]), inv([1 2; 3 4])'),
      el('li', {}, 'Stochastik: nCr(10; 3), nPr(5; 2), binompdf(10; 0,5; 3), binomcdf(10; 0,5; 3), normalcdf(−1; 1; 0; 1), invnorm(0,95; 0; 1)')));
  return [display, examples, pad, hist, tips];
}
let calcVars = {};
function calcKey(v) {
  const inp = $('#calc-input');
  if (v === 'AC') { calc.expr = ''; }
  else if (v === 'DEL') {
    const p = inp ? inp.selectionStart : calc.expr.length;
    if (p > 0) calc.expr = calc.expr.slice(0, p - 1) + calc.expr.slice(p);
    renderCalc(); setCaret(p - 1); buzz?.(4); return;
  } else if (v === '=') { commitCalc(); return; }
  else {
    const p = inp && document.activeElement === inp ? inp.selectionStart : calc.expr.length;
    calc.expr = calc.expr.slice(0, p) + v + calc.expr.slice(p);
    if (calc.shift) calc.shift = false;
    renderCalc(); setCaret(p + v.length); buzz?.(4); return;
  }
  renderCalc(); buzz?.(6);
}
function setCaret(p) { const i = $('#calc-input'); if (i && calc.kbd) { i.focus(); i.setSelectionRange(p, p); } }
function calcValue(raw) {
  const r = evalExpr(raw, calcVars);
  return r;
}
// Mit Bruchstrich gerechnet (3/4 + 1/6)? Dann auch als Bruch antworten, so wie im Heft
const fracInput = (raw) => /\d\s*\/\s*\(?\s*\d/.test(raw || '');
function resultText(r, raw = calc.expr) {
  if (typeof r === 'number' && (calc.frac || fracInput(raw))) {
    const f = asFraction(r);
    if (f) return `${f.mixed ? `${f.text} = ${f.mixed}` : f.text}${calc.frac ? '' : `   (≈ ${fmtNum(r, 8)})`}`;
  }
  return fmtResult(r);
}
function updatePreview() {
  const out = $('#calc-preview');
  if (!out) return;
  const raw = calc.expr.trim();
  if (!raw) { out.textContent = ''; out.className = 'calc-preview'; return; }
  try {
    const r = calcValue(raw);
    let t = resultText(r, raw);
    if (typeof r === 'number' && !calc.frac && !fracInput(raw)) { const f = asFraction(r); const dec = (t.split(',')[1] || '').length; if (f && dec >= 6) t += `   (= ${f.text})`; }
    if (typeof r === 'number' && !Number.isFinite(r) && /\/\s*0(?![\d.,])/.test(prep(raw))) t = 'Teilen durch 0 geht nicht';
    out.textContent = `= ${t}`; out.className = 'calc-preview ok';
  } catch (e) { out.textContent = friendlyError(e, raw); out.className = 'calc-preview err'; }
}
function commitCalc() {
  const raw = calc.expr.trim();
  if (!raw) return;
  try {
    // Variablen festlegen: a = 5
    const asg = raw.match(/^\s*([a-zA-Z]\w*)\s*=\s*(.+)$/);
    let r;
    if (asg && !['pi', 'e', 'i'].includes(asg[1])) { r = calcValue(asg[2]); calcVars[asg[1]] = r; }
    else r = calcValue(raw);
    const res = resultText(r, raw);
    if (typeof r === 'number') calc.ans = r;
    calc.history = [{ expr: raw, res }, ...calc.history.filter((h) => h.expr !== raw)].slice(0, CALC_HISTORY_MAX);
    calc.expr = typeof r === 'number' && Number.isFinite(r) ? fmtNum(r).replace(/\s/g, '').replace('−', '-').replace('·10^', 'e') : '';
    if (asg) calc.expr = '';
    saveCalc(); buzz?.(10);
    renderCalc();
    const out = $('#calc-preview'); if (out) { out.textContent = `${raw} = ${res}`; out.className = 'calc-preview done'; }
  } catch (e) { toast(friendlyError(e, raw)); buzz?.([20, 40, 20]); }
}

/* --- 2. Gleichungen --- */
let eqTab = 'one';
function renderEq() {
  const seg = el('div', { class: 'segmented calc-sub' },
    el('button', { class: eqTab === 'one' ? 'active' : '', onclick: () => { eqTab = 'one'; renderCalc(); } }, 'Eine Gleichung'),
    el('button', { class: eqTab === 'sys' ? 'active' : '', onclick: () => { eqTab = 'sys'; renderCalc(); } }, 'Gleichungssystem'));
  if (eqTab === 'sys') return [seg, renderSys()];
  const input = el('input', { class: 'calc-field', value: calc.eq, placeholder: 'z. B. x^2 - 5x + 6 = 0', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' });
  const out = el('div', { class: 'eq-out' });
  const go = () => { calc.eq = input.value; saveCalc(); out.replaceChildren(...solveOne(input.value)); };
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
  const examples = ['2x + 3 = 11', 'x^2 - 5x + 6 = 0', '3x^2 + 2x - 1 = 0', 'x^3 - 6x^2 + 11x - 6 = 0', '2^x = 32', 'sin(x) = 0,5'];
  const card = el('div', { class: 'card' },
    el('h2', {}, 'Gleichung lösen'),
    el('p', { class: 'muted small' }, 'Schreib die Gleichung mit x. Bei linearen und quadratischen Gleichungen zeige ich dir den Rechenweg.'),
    el('div', { class: 'row gap' }, input, el('button', { class: 'btn primary', onclick: go }, 'Lösen')),
    el('div', { class: 'eq-examples' }, examples.map((x) => el('button', { class: 'chip-pick plain', onclick: () => { input.value = x; go(); } }, x))),
    out);
  setTimeout(go, 0);
  return [seg, card];
}
const n = (v) => fmtNum(v);
function polyCoeffs(expr) {
  try {
    const r = M.rationalize(expr, {}, true);
    if (r.variables.length === 1 && r.variables[0] === 'x' && r.coefficients.length) return r.coefficients.map(Number);
    if (r.variables.length === 0) return null;
  } catch (e) { /* kein Polynom */ }
  return null;
}
function solveOne(raw) {
  const parts = String(raw).split('=');
  if (parts.length !== 2) return [el('p', { class: 'eq-err' }, 'Bitte genau ein „=“ verwenden, z. B. 2x + 3 = 11')];
  const lhs = prep(parts[0]), rhs = prep(parts[1]);
  const diff = `(${lhs}) - (${rhs})`;
  let f;
  try { const c = M.compile(diff); f = (x) => { const v = c.evaluate(angleScope({ logb, x })); return typeof v === 'number' ? v : NaN; }; f(1); }
  catch (e) { return [el('p', { class: 'eq-err' }, friendlyError(e))]; }
  const steps = [];
  const co = calc.angle === 'rad' || !/sin|cos|tan/.test(diff) ? polyCoeffs(diff) : null;
  if (co) {
    while (co.length > 1 && Math.abs(co[co.length - 1]) < 1e-12) co.pop();
    const deg = co.length - 1;
    if (deg === 0) return [el('p', { class: 'eq-res' }, Math.abs(co[0]) < 1e-12 ? 'Die Gleichung stimmt für jedes x (unendlich viele Lösungen).' : 'Keine Lösung: Die Gleichung ist ein Widerspruch.')];
    if (deg === 1) {
      const [b, a] = co; const x = -b / a;
      steps.push(`Umstellen: ${n(a)}x ${b >= 0 ? '+' : '−'} ${n(Math.abs(b))} = 0`, `${n(a)}x = ${n(-b)}`, `x = ${n(-b)} : ${n(a)}`);
      return eqResult([x], steps);
    }
    if (deg === 2) {
      const [c, b, a] = co;
      const p = b / a, q = c / a, D = (p / 2) ** 2 - q;
      steps.push(`Normalform${a !== 1 ? ` (durch ${n(a)} geteilt)` : ''}: x² ${p >= 0 ? '+' : '−'} ${n(Math.abs(p))}x ${q >= 0 ? '+' : '−'} ${n(Math.abs(q))} = 0`);
      steps.push(`p = ${n(p)},  q = ${n(q)}`);
      steps.push(`pq-Formel: x = −p/2 ± √((p/2)² − q)`);
      steps.push(`Diskriminante: (p/2)² − q = ${n((p / 2) ** 2)} − ${q < 0 ? `(${n(q)})` : n(q)} = ${n(D)}`);
      if (D < -1e-12) { steps.push('Die Diskriminante ist negativ.'); return eqResult([], steps, 'Keine reelle Lösung'); }
      if (Math.abs(D) < 1e-12) { steps.push('Die Diskriminante ist 0, also gibt es genau eine Lösung.'); return eqResult([-p / 2], steps); }
      steps.push(`x = ${n(-p / 2)} ± √${n(D)} = ${n(-p / 2)} ± ${n(Math.sqrt(D))}`);
      return eqResult([-p / 2 - Math.sqrt(D), -p / 2 + Math.sqrt(D)], steps);
    }
  }
  // Winkelfunktionen: Lösungen in einer Periode zeigen
  if (/\b(sin|cos|tan)\(/.test(diff)) {
    const P = calc.angle === 'deg' ? 360 : 2 * Math.PI;
    const roots = findRoots(f, -1e-9, P - 1e-9, 36000).filter((x) => x >= -1e-9 && x < P - 1e-9).map((x) => (Math.abs(x) < 1e-9 ? 0 : x));
    steps.push(`Lösungen zwischen 0 und ${calc.angle === 'deg' ? '360°' : '2π'} gesucht${calc.angle === 'deg' ? ' (Winkel in Grad)' : ' (Bogenmaß)'}.`);
    const res = eqResult(roots, steps, roots.length ? null : 'Keine Lösung gefunden', true, calc.angle === 'deg' ? '°' : '');
    if (roots.length) res.push(el('p', { class: 'muted small' }, `Weitere Lösungen: jeweils + k · ${calc.angle === 'deg' ? '360°' : '2π'} (k ganze Zahl).`));
    return res;
  }
  // sonst: numerisch suchen
  const roots = findRoots(f, -1000, 1000);
  steps.push(co ? `Gleichung ${co.length - 1}. Grades: Lösungen numerisch gesucht (zwischen −1000 und 1000).` : 'Lösungen numerisch gesucht (zwischen −1000 und 1000).');
  return eqResult(roots, steps, roots.length ? null : 'Keine Lösung gefunden', true);
}
function eqResult(xs, steps, msg, approx = false, unit = '') {
  return [
    steps.length > 0 && el('ol', { class: 'eq-steps' }, steps.map((s) => el('li', {}, s))),
    el('div', { class: 'eq-res' }, msg || xs.map((x, i) => {
      x = fixTiny(x);
      const exact = !approx || Number.isInteger(x);
      const f = asFraction(x);
      return el('div', {}, el('b', {}, `x${xs.length > 1 ? sub(i + 1) : ''} ${exact ? '=' : '≈'} ${n(x)}${unit}`), f && !unit ? el('span', { class: 'muted' }, `  (= ${f.text})`) : null);
    })),
  ].filter(Boolean);
}
const sub = (i) => String(i).split('').map((d) => '₀₁₂₃₄₅₆₇₈₉'[d]).join('');
function findRoots(f, a, b, steps = 20000) {
  const out = [];
  const h = (b - a) / steps;
  let x0 = a, y0 = f(x0);
  for (let i = 1; i <= steps; i++) {
    const x1 = a + i * h, y1 = f(x1);
    if (Number.isFinite(y0) && Number.isFinite(y1)) {
      if (y0 === 0) out.push(x0);
      else if (y0 * y1 < 0) {
        let lo = x0, hi = x1, flo = y0;
        for (let k = 0; k < 60; k++) { const mid = (lo + hi) / 2, fm = f(mid); if (flo * fm <= 0) hi = mid; else { lo = mid; flo = fm; } }
        const r = (lo + hi) / 2;
        if (Math.abs(f(r)) < 1e-6 * Math.max(1, Math.abs(y0), Math.abs(y1))) out.push(r); // keine Polstellen
      }
    }
    x0 = x1; y0 = y1;
  }
  const clean = [];
  for (const r of out.map((r) => (Math.abs(r - Math.round(r)) < 1e-9 ? Math.round(r) : r))) if (!clean.some((c) => Math.abs(c - r) < 1e-7)) clean.push(r);
  return clean.slice(0, 12);
}
function renderSys() {
  const inputs = calc.sys.map((v, i) => el('input', { class: 'calc-field', value: v, placeholder: ['z. B. 2x + 3y = 12', 'z. B. x − y = 1', '(optional) 3. Gleichung mit z'][i], autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' }));
  const out = el('div', { class: 'eq-out' });
  const go = () => { calc.sys = inputs.map((i) => i.value); saveCalc(); out.replaceChildren(...solveSystem(calc.sys.filter((s) => s.trim()))); };
  inputs.forEach((i) => i.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); }));
  setTimeout(go, 0);
  return el('div', { class: 'card' },
    el('h2', {}, 'Lineares Gleichungssystem'),
    el('p', { class: 'muted small' }, 'Zwei Gleichungen mit x und y, oder drei mit x, y und z.'),
    el('div', { class: 'sys-inputs' }, inputs),
    el('button', { class: 'btn primary', onclick: go }, 'Lösen'), out);
}
function solveSystem(eqs) {
  if (eqs.length < 2) return [el('p', { class: 'muted small' }, 'Gib mindestens zwei Gleichungen ein.')];
  const vars = eqs.length === 2 ? ['x', 'y'] : ['x', 'y', 'z'];
  try {
    const A = [], B = [];
    for (const e of eqs) {
      const [l, r] = e.split('=');
      if (r === undefined) throw new Error('=');
      const c = M.compile(`(${prep(l)}) - (${prep(r)})`);
      const at = (vals) => c.evaluate({ x: vals[0] || 0, y: vals[1] || 0, z: vals[2] || 0 });
      const c0 = at([0, 0, 0]);
      const row = vars.map((_, i) => at(vars.map((__, j) => (i === j ? 1 : 0))) - c0);
      // Prüfen, ob die Gleichung wirklich linear ist
      const test = [1.7, -2.3, 0.9];
      if (Math.abs(at(test) - (c0 + row.reduce((s, a, i) => s + a * test[i], 0))) > 1e-8) return [el('p', { class: 'eq-err' }, 'Das ist kein lineares System (nur x, y, z ohne Potenzen).')];
      A.push(row); B.push(-c0);
    }
    const det = M.det(A);
    if (Math.abs(det) < 1e-12) return [el('p', { class: 'eq-res' }, 'Keine eindeutige Lösung: Die Gleichungen widersprechen sich oder sind gleichwertig.')];
    const sol = M.lusolve(A, B).map((r) => fixTiny(Number(r[0])));
    return [el('div', { class: 'eq-res' }, sol.map((v, i) => { const f = asFraction(v); return el('div', {}, el('b', {}, `${vars[i]} = ${n(v)}`), f ? el('span', { class: 'muted' }, `  (= ${f.text})`) : null); }))];
  } catch (e) { return [el('p', { class: 'eq-err' }, e.message === '=' ? 'Jede Zeile braucht ein „=“.' : friendlyError(e))]; }
}

/* --- 3. Graph --- */
const GRAPH_COLORS = ['#6d4ee6', '#0ea5e9', '#f97316'];
const GRAPH_NAMES = ['f', 'g', 'h'];
// Der Graph hat eine eigene Winkel-Einstellung (Standard: Bogenmaß, wie im Mathebuch)
function gAngle() { return (calc.x && calc.x.gAngle) || 'rad'; }
function hasTrig() { return calc.fx.some((f) => /\b(a?(sin|cos|tan))\b/.test(f)); }
// Im Gradmaß ist die x-Achse gestaucht (1 Kästchen = 45°), sonst sieht man von sin(x) nur einen Strich
function gxk() { return gAngle() === 'deg' && hasTrig() ? 1 / 45 : 1; }
function graphFns() {
  return calc.fx.map((src, i) => {
    if (!src.trim()) return null;
    try {
      const c = M.compile(prep(src.replace(/^\s*[fgh]\s*\(\s*x\s*\)\s*=/, '').replace(/^\s*y\s*=/, '')));
      const scope = angleScope({ logb, ...(typeof CALC_FNS !== 'undefined' ? CALC_FNS : {}) }, gAngle());
      const fn = (x) => { scope.x = x; const v = c.evaluate(scope); return typeof v === 'number' ? v : NaN; };
      fn(0.5);
      return { i, fn, color: GRAPH_COLORS[i], name: GRAPH_NAMES[i] };
    } catch (e) { return { i, err: friendlyError(e), color: GRAPH_COLORS[i], name: GRAPH_NAMES[i] }; }
  });
}
function renderGraph() {
  if (!calc.view) calc.view = { cx: 0, cy: 0, scale: 40 }; // Pixel pro Einheit
  const rows = calc.fx.map((v, i) => el('label', { class: 'fx-row', style: `--c:${GRAPH_COLORS[i]}` },
    el('span', { class: 'fx-name' }, `${GRAPH_NAMES[i]}(x) =`),
    el('input', { class: 'calc-field', value: v, placeholder: ['z. B. x^2 - 4', 'z. B. 2x + 1', 'z. B. sin(x)'][i], autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false',
      oninput: (e) => { calc.fx[i] = e.target.value; saveCalc(); drawGraph(); renderGraphInfo(); } })));
  const canvas = el('canvas', { id: 'graph-canvas', class: 'graph-canvas', 'aria-label': 'Funktionsgraph' });
  const card = el('div', { class: 'card graph-card' },
    el('div', { class: 'fx-rows' }, rows),
    el('div', { class: 'graph-legend', id: 'graph-legend', hidden: true }),
    el('div', { class: 'graph-wrap' }, canvas, el('div', { class: 'graph-tip', id: 'graph-tip', hidden: true })),
    el('div', { class: 'row gap wrap graph-tools' },
      el('button', { class: 'btn small-btn', onclick: () => zoomGraph(1.5) }, '＋ Zoom'),
      el('button', { class: 'btn small-btn', onclick: () => zoomGraph(1 / 1.5) }, '− Zoom'),
      el('button', { class: 'btn small-btn', onclick: () => { calc.view = { cx: 0, cy: 0, scale: 40 }; drawGraph(); renderGraphInfo(); } }, 'Zurücksetzen'),
      el('button', { class: 'btn small-btn', title: 'Gilt für sin, cos und tan im Graphen', onclick: () => { calc.x = calc.x || {}; calc.x.gAngle = gAngle() === 'deg' ? 'rad' : 'deg'; calc.view.cx = 0; saveCalc(); renderCalc(); } }, gAngle() === 'deg' ? 'Winkel: Grad (°)' : 'Winkel: Bogenmaß (π)')),
    el('p', { class: 'muted small' }, 'Tippe auf eine Kurve für genaue Werte. Mit einem Finger verschieben, mit zwei Fingern zoomen.'));
  const info = el('div', { id: 'graph-info' });
  setTimeout(() => { setupGraphEvents(canvas); renderGraphInfo(); }, 0);
  return [card, info];
}
function graphSize() {
  const c = $('#graph-canvas');
  const w = c.parentElement.clientWidth, h = Math.round(Math.min(Math.max(w * 0.8, 260), 460));
  return { c, w, h };
}
function drawGraph() {
  const cv = $('#graph-canvas');
  if (!cv) return;
  const { c, w, h } = graphSize();
  const dpr = Math.min(devicePixelRatio || 1, 2);
  c.width = w * dpr; c.height = h * dpr; c.style.height = `${h}px`;
  const ctx = c.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const { cx, cy, scale } = calc.view;
  const sx = scale * gxk();
  const X = (x) => w / 2 + (x - cx) * sx, Y = (y) => h / 2 - (y - cy) * scale;
  const ux = (px) => cx + (px - w / 2) / sx;
  const css = getComputedStyle(document.documentElement);
  const ink = css.getPropertyValue('--text').trim() || '#222', muted = css.getPropertyValue('--muted').trim() || '#888';
  ctx.fillStyle = css.getPropertyValue('--card').trim() || '#fff'; ctx.fillRect(0, 0, w, h);
  // Gitter mit passendem Abstand
  const niceStep = (raw) => { const pow = 10 ** Math.floor(Math.log10(raw)); return [1, 2, 5, 10].map((m) => m * pow).find((s) => s >= raw); };
  const step = niceStep(60 / scale);
  // x-Achse: im Bogenmaß mit Trigonometrie in Vielfachen von π, im Gradmaß in 15°, 30°, 45°, 90° ...
  const piAxis = gAngle() === 'rad' && hasTrig() && 60 / sx > 0.3 && 60 / sx < 20;
  let stepX = niceStep(60 / sx);
  if (piAxis) stepX = Math.PI * ([0.25, 0.5, 1, 2, 4].find((m) => m * Math.PI >= 60 / sx) || 4);
  else if (gxk() !== 1) stepX = [15, 30, 45, 90, 180, 360, 720].find((d) => d >= 60 / sx) || stepX;
  const piLabel = (x) => {
    const q = Math.round((x / Math.PI) * 4); // in Vierteln von π
    const g = (a, b) => (b ? g(b, a % b) : a), d = g(Math.abs(q), 4), n = q / d, den = 4 / d;
    const num = n === 1 ? 'π' : n === -1 ? '−π' : `${String(n).replace('-', '−')}π`;
    return den === 1 ? num : `${num}/${den}`;
  };
  const xLabel = (x) => piAxis ? piLabel(x) : gxk() !== 1 ? `${fmtNum(+x.toPrecision(6))}°` : fmtNum(+x.toPrecision(6));
  ctx.lineWidth = 1; ctx.font = '11px system-ui, sans-serif';
  const x0 = Math.ceil(ux(0) / stepX) * stepX, x1 = ux(w);
  const yTop = cy + h / 2 / scale, yBot = cy - h / 2 / scale;
  ctx.strokeStyle = 'rgba(128,128,160,.15)';
  for (let x = x0; x <= x1; x += stepX) { ctx.beginPath(); ctx.moveTo(X(x), 0); ctx.lineTo(X(x), h); ctx.stroke(); }
  for (let y = Math.ceil(yBot / step) * step; y <= yTop; y += step) { ctx.beginPath(); ctx.moveTo(0, Y(y)); ctx.lineTo(w, Y(y)); ctx.stroke(); }
  // Achsen
  ctx.strokeStyle = 'rgba(128,128,160,.7)'; ctx.lineWidth = 1.4;
  const ax = Math.min(Math.max(Y(0), 0), h), ay = Math.min(Math.max(X(0), 0), w);
  ctx.beginPath(); ctx.moveTo(0, ax); ctx.lineTo(w, ax); ctx.moveTo(ay, 0); ctx.lineTo(ay, h); ctx.stroke();
  ctx.fillStyle = muted;
  for (let x = x0; x <= x1; x += stepX) if (Math.abs(x) > stepX / 2) ctx.fillText(xLabel(x), X(x) + 3, Math.min(ax + 13, h - 4));
  for (let y = Math.ceil(yBot / step) * step; y <= yTop; y += step) if (Math.abs(y) > step / 2) ctx.fillText(fmtNum(+y.toPrecision(6)), Math.min(ay + 4, w - 30), Y(y) - 3);
  ctx.fillStyle = ink; ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.fillText('x', w - 12, ax - 6); ctx.fillText('y', ay + 6, 12);
  // Funktionen
  for (const g of graphFns()) {
    if (!g || !g.fn) continue;
    ctx.strokeStyle = g.color; ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.beginPath();
    let pen = false, py = null;
    for (let px = 0; px <= w; px += 1) {
      const y = g.fn(ux(px));
      const sy = Y(y);
      if (!Number.isFinite(y) || Math.abs(sy) > h * 20 || (py !== null && Math.abs(sy - py) > h * 2)) { pen = false; py = null; continue; }
      if (!pen) { ctx.moveTo(px, sy); pen = true; } else ctx.lineTo(px, sy);
      py = sy;
    }
    ctx.stroke();
  }
  // Beschriftung direkt an jeder Kurve, z. B. „f: sin(x)“
  const fns = graphFns();
  const placed = [];
  ctx.font = 'bold 12px system-ui, sans-serif';
  for (const g of fns) {
    if (!g || !g.fn) continue;
    const text = `${g.name}: ${calc.fx[g.i].trim().replace(/^\s*([fgh]\s*\(\s*x\s*\)|y)\s*=\s*/, '')}`;
    const label = text.length > 22 ? text.slice(0, 21) + '…' : text;
    const tw = ctx.measureText(label).width + 14, th = 20;
    let spot = null;
    for (const frac of [0.82, 0.7, 0.9, 0.6, 0.5, 0.4, 0.3, 0.2, 0.12]) {
      const px = Math.round(w * frac), y = g.fn(ux(px)), sy = Y(y);
      if (!Number.isFinite(y) || sy < 6 || sy > h - 6) continue;
      let lx = Math.min(px - tw / 2, w - tw - 4), ly = sy - th - 8;
      if (ly < 4) ly = sy + 8;
      lx = Math.max(4, lx);
      if (placed.some((r) => lx < r.x + r.w && lx + tw > r.x && ly < r.y + r.h && ly + th > r.y)) continue;
      spot = { x: lx, y: ly, px, sy }; break;
    }
    if (!spot) continue;
    placed.push({ x: spot.x, y: spot.y, w: tw, h: th });
    ctx.fillStyle = g.color;
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(spot.x, spot.y, tw, th, 10) : ctx.rect(spot.x, spot.y, tw, th); ctx.fill();
    ctx.beginPath(); ctx.arc(spot.px, spot.sy, 3.5, 0, 6.283); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; ctx.fillText(label, spot.x + 7, spot.y + th / 2 + 0.5); ctx.textBaseline = 'alphabetic';
  }
  // Legende über dem Graphen
  const leg = $('#graph-legend');
  if (leg) {
    const items = fns.filter(Boolean).map((g) => el('span', { class: `gl-item ${g.err ? 'err' : ''}`, style: `--c:${g.color}` },
      el('i', {}), el('b', {}, `${g.name}(x)`), ` = ${calc.fx[g.i].trim().replace(/^\s*([fgh]\s*\(\s*x\s*\)|y)\s*=\s*/, '')}`, g.err ? ' ⚠︎' : ''));
    leg.replaceChildren(...items);
    leg.hidden = !items.length;
  }
  // besondere Punkte
  for (const p of graphPoints) {
    if (p.x < ux(0) || p.x > ux(w)) continue;
    ctx.fillStyle = p.color; ctx.strokeStyle = css.getPropertyValue('--card').trim() || '#fff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), 5, 0, 6.283); ctx.fill(); ctx.stroke();
  }
  if (graphHover) {
    const { px, g } = graphHover;
    const x = ux(px), y = g.fn(x);
    if (Number.isFinite(y)) {
      ctx.strokeStyle = 'rgba(128,128,160,.5)'; ctx.setLineDash([4, 4]); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, h); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = g.color; ctx.beginPath(); ctx.arc(px, Y(y), 6, 0, 6.283); ctx.fill();
      const tip = $('#graph-tip'); tip.hidden = false;
      tip.textContent = `${g.name}(${fmtNum(x, 4)}) = ${fmtNum(y, 5)}`;
      tip.style.left = `${Math.min(Math.max(px - 60, 4), w - 150)}px`; tip.style.top = `${Math.max(Y(y) - 42, 4)}px`;
    }
  } else if ($('#graph-tip')) $('#graph-tip').hidden = true;
}
let graphHover = null, graphPoints = [];
function zoomGraph(f, px, py) {
  const v = calc.view, { w, h } = graphSize();
  if (px !== undefined) { // um den Finger herum zoomen
    const k = gxk();
    const ux = v.cx + (px - w / 2) / (v.scale * k), uy = v.cy - (py - h / 2) / v.scale;
    v.scale = Math.min(Math.max(v.scale * f, 0.5), 5000);
    v.cx = ux - (px - w / 2) / (v.scale * k); v.cy = uy + (py - h / 2) / v.scale;
  } else v.scale = Math.min(Math.max(v.scale * f, 0.5), 5000);
  drawGraph(); renderGraphInfo();
}
function setupGraphEvents(c) {
  const pts = new Map();
  let last = null, pinch = null, moved = false;
  c.addEventListener('pointerdown', (e) => { c.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.offsetX, e.offsetY]); last = [e.offsetX, e.offsetY]; moved = false; if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
  c.addEventListener('pointermove', (e) => {
    if (!pts.has(e.pointerId)) { hoverAt(e.offsetX, e.offsetY); return; }
    pts.set(e.pointerId, [e.offsetX, e.offsetY]);
    if (pts.size === 2) {
      const [a, b] = [...pts.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pinch) zoomGraph(d / pinch, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); pinch = d; moved = true; return;
    }
    const dx = e.offsetX - last[0], dy = e.offsetY - last[1];
    if (Math.abs(dx) + Math.abs(dy) > 2) moved = true;
    if (moved) { calc.view.cx -= dx / (calc.view.scale * gxk()); calc.view.cy += dy / calc.view.scale; last = [e.offsetX, e.offsetY]; graphHover = null; drawGraph(); }
  });
  const up = (e) => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (!moved) hoverAt(e.offsetX, e.offsetY); else renderGraphInfo(); };
  c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  c.addEventListener('pointerleave', () => { if (!pts.size) { graphHover = null; drawGraph(); } });
  c.addEventListener('wheel', (e) => { e.preventDefault(); zoomGraph(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.offsetX, e.offsetY); }, { passive: false });
}
function hoverAt(px, py) {
  const { w, h } = graphSize(); const v = calc.view;
  const x = v.cx + (px - w / 2) / (v.scale * gxk());
  let best = null;
  for (const g of graphFns()) {
    if (!g || !g.fn) continue;
    const y = g.fn(x); if (!Number.isFinite(y)) continue;
    const d = Math.abs(h / 2 - (y - v.cy) * v.scale - py);
    if (!best || d < best.d) best = { d, g };
  }
  graphHover = best && best.d < 60 ? { px, g: best.g } : null;
  drawGraph();
}
// Nullstellen, Extrempunkte, y-Achsenabschnitt, Schnittpunkte
function renderGraphInfo() {
  const box = $('#graph-info');
  if (!box) return;
  const fns = graphFns();
  const v = calc.view, { w } = graphSize();
  const a = v.cx - w / 2 / (v.scale * gxk()), b = v.cx + w / 2 / (v.scale * gxk());
  graphPoints = [];
  const cards = [];
  for (const g of fns) {
    if (!g) continue;
    if (g.err) { cards.push(el('div', { class: 'card fx-info', style: `--c:${g.color}` }, el('b', {}, `${g.name}(x): `), el('span', { class: 'eq-err' }, g.err))); continue; }
    const roots = findRoots(g.fn, a, b, 4000);
    const ext = findExtrema(g.fn, a, b);
    // doppelte Nullstellen (Kurve berührt die x-Achse nur, z. B. x² oder (x−1)²) haben keinen Vorzeichenwechsel
    ext.forEach((p) => { if (Math.abs(p.y) < 1e-7 && !roots.some((r) => Math.abs(r - p.x) < 1e-4)) { p.y = 0; roots.push(p.x); } });
    roots.sort((p, q) => p - q);
    const y0 = g.fn(0);
    roots.forEach((x) => graphPoints.push({ x, y: 0, color: g.color }));
    ext.forEach((p) => graphPoints.push({ ...p, color: g.color }));
    const pt = (x, y) => `(${fmtNum(x, 5)} | ${fmtNum(y, 5)})`;
    cards.push(el('div', { class: 'card fx-info', style: `--c:${g.color}` },
      el('h3', {}, `${g.name}(x) = ${calc.fx[g.i]}`),
      el('ul', {},
        el('li', {}, el('b', {}, 'Nullstellen: '), roots.length ? roots.map((x) => `x ≈ ${fmtNum(x, 6)}`).join(';  ') : 'keine im Bild'),
        el('li', {}, el('b', {}, 'y-Achse: '), Number.isFinite(y0) ? pt(0, y0) : 'nicht definiert'),
        ext.filter((p) => p.type === 'max').length > 0 && el('li', {}, el('b', {}, 'Hochpunkte: '), ext.filter((p) => p.type === 'max').map((p) => `H ${pt(p.x, p.y)}`).join(';  ')),
        ext.filter((p) => p.type === 'min').length > 0 && el('li', {}, el('b', {}, 'Tiefpunkte: '), ext.filter((p) => p.type === 'min').map((p) => `T ${pt(p.x, p.y)}`).join(';  ')))));
  }
  // Schnittpunkte zwischen den Funktionen
  const ok = fns.filter((g) => g && g.fn);
  const sx = [];
  for (let i = 0; i < ok.length; i++) for (let j = i + 1; j < ok.length; j++) {
    const d = (x) => ok[i].fn(x) - ok[j].fn(x);
    findRoots(d, a, b, 4000).forEach((x) => { const y = ok[i].fn(x); sx.push(`${ok[i].name} ∩ ${ok[j].name}: (${fmtNum(x, 5)} | ${fmtNum(y, 5)})`); graphPoints.push({ x, y, color: '#111827' }); });
  }
  if (sx.length) cards.push(el('div', { class: 'card fx-info' }, el('h3', {}, 'Schnittpunkte'), el('ul', {}, sx.map((t) => el('li', {}, t)))));
  if (ok.length) cards.push(valueTable(ok));
  box.replaceChildren(...cards);
  drawGraph();
}
function findExtrema(f, a, b, steps = 2000) {
  const out = [], h = (b - a) / steps;
  let y0 = f(a), y1 = f(a + h);
  for (let i = 2; i <= steps; i++) {
    const x2 = a + i * h, y2 = f(x2);
    if ([y0, y1, y2].every(Number.isFinite)) {
      const isMax = y1 > y0 && y1 > y2, isMin = y1 < y0 && y1 < y2;
      if (isMax || isMin) {
        // genauer: goldener Schnitt im kleinen Intervall
        let lo = x2 - 2 * h, hi = x2;
        const sgn = isMax ? -1 : 1, g = (x) => sgn * f(x);
        for (let k = 0; k < 60; k++) { const m1 = lo + (hi - lo) * 0.382, m2 = lo + (hi - lo) * 0.618; if (g(m1) < g(m2)) hi = m2; else lo = m1; }
        const x = (lo + hi) / 2, y = f(x);
        if (Math.abs(y) < 1e6) out.push({ x: Math.abs(x - Math.round(x)) < 1e-6 ? Math.round(x) : x, y: fixTiny(y), type: isMax ? 'max' : 'min' });
      }
    }
    y0 = y1; y1 = y2;
  }
  return out.slice(0, 8);
}
let tableStart = -3, tableStep = 1;
function valueTable(fns) {
  const xs = Array.from({ length: 7 }, (_, i) => +(tableStart + i * tableStep).toPrecision(10));
  const inp = (val, set) => el('input', { class: 'calc-mini', type: 'text', inputmode: 'decimal', value: fmtNum(val), onchange: (e) => { const v = Number(e.target.value.replace(',', '.').replace('−', '-')); if (Number.isFinite(v)) { set(v); renderGraphInfo(); } } });
  return el('div', { class: 'card' },
    el('div', { class: 'row gap wrap' }, el('h3', { class: 'grow' }, 'Wertetabelle'),
      el('label', { class: 'small muted' }, 'Start ', inp(tableStart, (v) => { tableStart = v; })),
      el('label', { class: 'small muted' }, 'Schritt ', inp(tableStep, (v) => { if (v) tableStep = v; }))),
    el('div', { class: 'table-scroll' }, el('table', { class: 'value-table' },
      el('tr', {}, el('th', {}, 'x'), xs.map((x) => el('td', {}, fmtNum(x)))),
      fns.map((g) => el('tr', { style: `--c:${g.color}` }, el('th', {}, `${g.name}(x)`), xs.map((x) => el('td', {}, fmtNum(g.fn(x), 6))))))));
}

/* --- 4. Statistik --- */
function renderStats() {
  const ta = el('textarea', { class: 'calc-field', rows: 3, placeholder: 'Zahlen eingeben, z. B. 2  3  3  5  1  2,5  4', value: calc.stats,
    oninput: (e) => { calc.stats = e.target.value; saveCalc(); out.replaceChildren(...statsOut(e.target.value)); } });
  const out = el('div', {}, ...statsOut(calc.stats));
  return el('div', { class: 'card' },
    el('h2', {}, 'Statistik'),
    el('p', { class: 'muted small' }, 'Trenne die Zahlen mit Leerzeichen, Semikolon oder neuen Zeilen. Kommazahlen mit Komma, z. B. 2,5.'),
    ta, out);
}
function parseNumbers(text) {
  return String(text).replace(/(\d),(\d)/g, '$1.$2').split(/[\s;]+|,(?=\s|$)/).map((s) => s.trim().replace('−', '-')).filter(Boolean).map(Number).filter(Number.isFinite);
}
function statsOut(text) {
  const xs = parseNumbers(text);
  if (xs.length < 1) return [el('p', { class: 'muted small' }, 'Noch keine Zahlen.')];
  const s = xs.slice().sort((a, b) => a - b);
  const sum = s.reduce((a, b) => a + b, 0), mean = sum / s.length;
  const q = (p) => { const i = (s.length - 1) * p, lo = Math.floor(i), hi = Math.ceil(i); return s[lo] + (s[hi] - s[lo]) * (i - lo); };
  const counts = new Map(); s.forEach((x) => counts.set(x, (counts.get(x) || 0) + 1));
  const maxC = Math.max(...counts.values());
  const modes = maxC > 1 ? [...counts].filter(([, c]) => c === maxC).map(([x]) => x) : [];
  const varP = s.reduce((a, x) => a + (x - mean) ** 2, 0) / s.length;
  const varS = s.length > 1 ? (varP * s.length) / (s.length - 1) : NaN;
  const rows = [
    ['Anzahl n', s.length], ['Summe', sum], ['Mittelwert x̄', mean], ['Median', q(0.5)],
    ['Modalwert', modes.length ? modes.map((x) => fmtNum(x)).join('; ') : 'keiner'],
    ['Minimum', s[0]], ['Maximum', s[s.length - 1]], ['Spannweite', s[s.length - 1] - s[0]],
    ['Unteres Quartil Q₁', q(0.25)], ['Oberes Quartil Q₃', q(0.75)],
    ['Varianz (Stichprobe)', varS], ['Standardabweichung s', Math.sqrt(varS)],
    ['Varianz (Grundgesamtheit)', varP], ['Standardabweichung σ', Math.sqrt(varP)],
  ];
  // Boxplot
  const W = 320, H = 54, L = 10, R = 10;
  const min = s[0], max = s[s.length - 1], span = max - min || 1;
  const X = (v) => L + ((v - min) / span) * (W - L - R);
  const box = `<svg viewBox="0 0 ${W} ${H}" class="boxplot" role="img" aria-label="Boxplot">
    <line x1="${X(min)}" x2="${X(max)}" y1="24" y2="24" class="bp-whisker"/>
    <line x1="${X(min)}" x2="${X(min)}" y1="16" y2="32" class="bp-whisker"/><line x1="${X(max)}" x2="${X(max)}" y1="16" y2="32" class="bp-whisker"/>
    <rect x="${X(q(0.25))}" y="10" width="${Math.max(2, X(q(0.75)) - X(q(0.25)))}" height="28" rx="6" class="bp-box"/>
    <line x1="${X(q(0.5))}" x2="${X(q(0.5))}" y1="10" y2="38" class="bp-median"/>
    <text x="${X(min)}" y="${H - 2}" class="bp-label" text-anchor="start">${fmtNum(min)}</text>
    <text x="${X(q(0.5))}" y="${H - 2}" class="bp-label" text-anchor="middle">${fmtNum(q(0.5))}</text>
    <text x="${X(max)}" y="${H - 2}" class="bp-label" text-anchor="end">${fmtNum(max)}</text></svg>`;
  const bp = el('div', { class: 'boxplot-wrap' }); bp.innerHTML = box;
  return [
    el('div', { class: 'stats-grid' }, rows.map(([k, v]) => el('div', { class: 'stat' }, el('span', {}, k), el('b', {}, typeof v === 'number' ? (Number.isNaN(v) ? '–' : fmtNum(v, 8)) : v)))),
    s.length > 1 && el('h3', { class: 'mini' }, 'Boxplot'), s.length > 1 && bp,
    el('p', { class: 'muted small' }, `Sortiert: ${s.map((x) => fmtNum(x)).join('; ')}`),
  ].filter(Boolean);
}

// Tastatur am Computer: Ziffern & Co. direkt eintippen, wenn kein Feld aktiv ist
document.addEventListener('keydown', (e) => {
  if (currentView !== 'calc' || calc.mode !== 'calc' || e.metaKey || e.ctrlKey || e.altKey) return;
  const t = e.target;
  if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA') && t.id !== 'calc-input') return;
  if (t && t.id === 'calc-input' && calc.kbd) return; // tippt schon ins Feld
  if (e.key === 'Enter' || e.key === '=') { e.preventDefault(); commitCalc(); }
  else if (e.key === 'Backspace') { e.preventDefault(); calcKey('DEL'); }
  else if (e.key === 'Escape') { e.preventDefault(); calcKey('AC'); }
  else if (/^[0-9+\-*/^().,%!a-z]$/i.test(e.key)) { e.preventDefault(); calcKey({ '*': '×', '/': '÷', '-': '−' }[e.key] || e.key); }
});
window.addEventListener('resize', () => { if (currentView === 'calc' && calc.mode === 'graph') drawGraph(); });
$('#calc-btn')?.addEventListener('click', () => showView('calc'));
if (location.hash === '#calc') showView('calc');
