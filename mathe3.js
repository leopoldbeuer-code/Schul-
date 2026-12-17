/* Mathe 3: interaktive Bereiche für den Unterricht
   Trigonometrie (Einheitskreis, Dreieck, Aufgaben), Funktionen (Plotter, Rätsel), Zufall (Simulation) */

const m3Put = (node, ...kids) => node.replaceChildren(...kids.filter((k) => k != null && k !== false));
const m3Best = (k) => Number(localStorage.getItem(`schulplaner.m3.${k}`) || 0);
const m3SetBest = (k, v) => { if (v > m3Best(k)) localStorage.setItem(`schulplaner.m3.${k}`, String(v)); };
const m3N = (v, d = 2) => (Math.abs(v) < 1e-9 ? '0' : Number(v).toFixed(d).replace('.', ',').replace(/,?0+$/, (z) => (z.startsWith(',') ? '' : z)));
const m3F = (v, d = 2) => Number(v).toFixed(d).replace('.', ',');
const m3Rad = (d) => (d * Math.PI) / 180, m3Deg = (r) => (r * 180) / Math.PI;
const M3_EXACT = { 0: ['0', '1', '0'], 30: ['½', '√3⁄2', '√3⁄3'], 45: ['√2⁄2', '√2⁄2', '1'], 60: ['√3⁄2', '½', '√3'], 90: ['1', '0', '–'], 120: ['√3⁄2', '−½', '−√3'], 135: ['√2⁄2', '−√2⁄2', '−1'], 150: ['½', '−√3⁄2', '−√3⁄3'], 180: ['0', '−1', '0'], 210: ['−½', '−√3⁄2', '√3⁄3'], 225: ['−√2⁄2', '−√2⁄2', '1'], 240: ['−√3⁄2', '−½', '√3'], 270: ['−1', '0', '–'], 300: ['−√3⁄2', '½', '−√3'], 315: ['−√2⁄2', '√2⁄2', '−1'], 330: ['−½', '√3⁄2', '−√3⁄3'], 360: ['0', '1', '0'] };
function m3Result(card, head, right, key, label, again) {
  m3SetBest(key, right);
  const t = right >= 9 ? 3 : right >= 7 ? 2 : right >= 5 ? 1 : 0;
  if (t && typeof earnTrophy === 'function') earnTrophy(t, label);
  if (typeof earn === 'function') earn(right >= 9 ? 6 : right >= 7 ? 4 : 2, `${label}: ${right}/10`, null);
  if (right >= 9) confetti?.(70);
  m3Put(card, head, el('div', { class: 'ear-res' }, el('div', { class: 'geo-res-score' }, `${right}/10`), el('p', {}, right >= 9 ? 'Mathe-Profi! 🦊' : right >= 6 ? 'Gut gemacht!' : 'Weiter üben, das wird!'),
    el('p', { class: 'muted small' }, `Rekord: ${m3Best(key)}/10`), t ? el('p', { class: 'fq-troph' }, `+${t} 🏆 für die Spiele-Ecke`) : el('p', { class: 'muted small' }, 'Ab 5 richtigen gibt es 🏆.'),
    el('button', { class: 'btn primary', onclick: again }, '↻ Nochmal')));
}
const m3Seg = (items, cur, on) => el('div', { class: 'segmented small-seg' }, items.map(([k, n]) => el('button', { class: cur === k ? 'active' : '', onclick: () => on(k) }, n)));
const m3Slider = (label, val, min, max, step, fmt, on) => {
  const out = el('b', {}, fmt(val));
  return el('label', { class: 'b3-slider' }, el('span', { class: 'small muted' }, label, ': ', out), el('input', { type: 'range', min, max, step, value: val, class: 'b3-range', 'aria-label': label, oninput: (e) => { out.textContent = fmt(+e.target.value); on(+e.target.value); } }));
};

/* =====================  📐 TRIGONOMETRIE  ===================== */
const trg = { part: localStorage.getItem('schulplaner.m3.trgpart') || 'kreis', th: 40, unit: 'deg', tan: false, spin: false, al: 37, c: 6, hi: 'sin',
  lvl: localStorage.getItem('schulplaner.m3.trglvl') || 'recht', q: null, n: 0, right: 0, done: false, ans: null, seen: [] };
const fmtAng = (d) => (trg.unit === 'deg' ? `${Math.round(d)}°` : `${m3F(m3Rad(d), 2)} (= ${m3N(d / 180, 2)}π)`);
function trgCircle(onDrag) {
  const narrow = matchMedia?.('(max-width: 640px)').matches;
  const W = narrow ? 340 : 640, H = narrow ? 560 : 300, cx = narrow ? 170 : 150, cy = 150, r = narrow ? 125 : 112, gx0 = narrow ? 30 : 300, gx1 = narrow ? 325 : 625, gcy = narrow ? 430 : cy, gr = narrow ? 105 : r;
  const box = el('div', { class: 'm3-view m3-circle' });
  const draw = () => {
    const t = m3Rad(trg.th), px = cx + r * Math.cos(t), py = cy - r * Math.sin(t);
    const gX = (d) => gx0 + (d / 360) * (gx1 - gx0), gY = (v) => gcy - v * gr;
    const pts = (f) => [...Array(73).keys()].map((k) => `${gX(k * 5).toFixed(1)},${gY(f(m3Rad(k * 5))).toFixed(1)}`).join(' ');
    const arcR = 26, large = trg.th % 360 > 180 ? 1 : 0, ax = cx + arcR * Math.cos(t), ay = cy - arcR * Math.sin(t);
    const tanOk = Math.abs(Math.cos(t)) > 0.12, ty = cy - r * Math.tan(t);
    let s = `<svg viewBox="0 0 ${W} ${H}" class="m3-svg" role="img" aria-label="Einheitskreis">`;
    s += `<line x1="${cx - r - 18}" y1="${cy}" x2="${cx + r + 18}" y2="${cy}" class="m3-axis"/><line x1="${cx}" y1="${cy - r - 18}" x2="${cx}" y2="${cy + r + 18}" class="m3-axis"/>`;
    s += `<circle cx="${cx}" cy="${cy}" r="${r}" class="m3-unit"/><text x="${cx + r + 4}" y="${cy + 14}" class="m3-t">1</text><text x="${cx + 4}" y="${cy - r - 4}" class="m3-t">1</text>`;
    if (trg.tan && tanOk && Math.abs(ty - cy) < 190) s += `<line x1="${cx + r}" y1="${cy}" x2="${cx + r}" y2="${ty}" class="m3-tan"/><line x1="${cx}" y1="${cy}" x2="${cx + r}" y2="${ty}" class="m3-tan-ray"/>`;
    s += `<path d="M${cx + arcR},${cy} A${arcR},${arcR} 0 ${large} 0 ${ax},${ay}" class="m3-arc"/><text x="${cx + 34 * Math.cos(t / 2)}" y="${cy - 34 * Math.sin(t / 2) + 4}" class="m3-t">α</text>`;
    s += `<line x1="${cx}" y1="${cy}" x2="${px}" y2="${cy}" class="m3-cos"/><line x1="${px}" y1="${cy}" x2="${px}" y2="${py}" class="m3-sin"/><line x1="${cx}" y1="${cy}" x2="${px}" y2="${py}" class="m3-rad"/>`;
    // Graph rechts
    s += `<line x1="${gx0}" y1="${gcy}" x2="${gx1}" y2="${gcy}" class="m3-axis"/><line x1="${gx0}" y1="${gcy - gr - 8}" x2="${gx0}" y2="${gcy + gr + 8}" class="m3-axis"/>`;
    for (const d of [90, 180, 270, 360]) s += `<line x1="${gX(d)}" y1="${gcy - 4}" x2="${gX(d)}" y2="${gcy + 4}" class="m3-axis"/><text x="${gX(d)}" y="${gcy + 18}" class="m3-t" text-anchor="middle">${trg.unit === 'deg' ? d + '°' : ['½π', 'π', '³⁄₂π', '2π'][d / 90 - 1]}</text>`;
    s += `<text x="${gx0 - 4}" y="${gcy - gr + 4}" class="m3-t" text-anchor="end">1</text><text x="${gx0 - 4}" y="${gcy + gr + 4}" class="m3-t" text-anchor="end">−1</text>`;
    s += `<polyline points="${pts(Math.cos)}" class="m3-cos-c"/><polyline points="${pts(Math.sin)}" class="m3-sin-c"/>`;
    const d = ((trg.th % 360) + 360) % 360;
    s += (narrow ? '' : `<line x1="${px}" y1="${py}" x2="${gX(d)}" y2="${py}" class="m3-link"/>`) + `<line x1="${gX(d)}" y1="${gcy - gr - 6}" x2="${gX(d)}" y2="${gcy + gr + 6}" class="m3-link"/>`;
    s += `<circle cx="${gX(d)}" cy="${gY(Math.sin(t))}" r="5.5" class="m3-dot-sin"/><circle cx="${gX(d)}" cy="${gY(Math.cos(t))}" r="5.5" class="m3-dot-cos"/>`;
    s += `<circle cx="${px}" cy="${py}" r="18" class="m3-hit" data-drag="1"/><circle cx="${px}" cy="${py}" r="8" class="m3-p"/><text x="${px + 12}" y="${py - 10}" class="m3-t b">P</text>`;
    s += '</svg>';
    box.innerHTML = s;
  };
  let drag = false;
  const setFrom = (e) => {
    const svg = box.querySelector('svg'), R = svg.getBoundingClientRect(), x = ((e.clientX - R.left) / R.width) * W, y = ((e.clientY - R.top) / R.height) * H;
    if (narrow ? y > 290 : x > 290) { trg.th = Math.max(0, Math.min(360, ((x - gx0) / (gx1 - gx0)) * 360)); } else { let a = m3Deg(Math.atan2(cy - y, x - cx)); if (a < 0) a += 360; trg.th = a; }
    if (e.shiftKey || trg.snap) trg.th = Math.round(trg.th / 15) * 15; else trg.th = Math.round(trg.th);
    draw(); onDrag?.();
  };
  box.addEventListener('pointerdown', (e) => { drag = true; box.setPointerCapture?.(e.pointerId); setFrom(e); });
  box.addEventListener('pointermove', (e) => { if (drag) setFrom(e); });
  box.addEventListener('pointerup', () => { drag = false; }); box.addEventListener('pointercancel', () => { drag = false; });
  draw();
  return { el: box, draw };
}
function trgTriangle() {
  const W = 560, H = 290, al = m3Rad(trg.al), c = trg.c, a = c * Math.sin(al), b = c * Math.cos(al);
  const sc = Math.min((W - 140) / b, (H - 70) / a), A = [60, H - 40], C = [60 + b * sc, H - 40], B = [60 + b * sc, H - 40 - a * sc];
  const hi = { sin: ['a', 'c'], cos: ['b', 'c'], tan: ['a', 'b'] }[trg.hi];
  const side = (P, Q, nm, val, cls, off) => { const mx = (P[0] + Q[0]) / 2 + off[0], my = (P[1] + Q[1]) / 2 + off[1]; return `<line x1="${P[0]}" y1="${P[1]}" x2="${Q[0]}" y2="${Q[1]}" class="m3-side ${cls} ${hi.includes(nm) ? 'hi' : ''}"/><text x="${mx}" y="${my}" class="m3-t b ${cls}" text-anchor="middle">${nm} = ${m3F(val, 2)}</text>`; };
  let s = `<svg viewBox="0 0 ${W} ${H}" class="m3-svg" role="img" aria-label="Rechtwinkliges Dreieck">`;
  s += `<polygon points="${A.join(',')} ${B.join(',')} ${C.join(',')}" class="m3-tri"/>`;
  s += `<path d="M${C[0] - 16},${C[1]} L${C[0] - 16},${C[1] - 16} L${C[0]},${C[1] - 16}" class="m3-right"/>`;
  s += side(B, C, 'a', a, 'opp', [44, 4]) + side(A, C, 'b', b, 'adj', [0, 24]) + side(A, B, 'c', c, 'hyp', [-34, -10]);
  s += `<path d="M${A[0] + 40},${A[1]} A40,40 0 0 0 ${A[0] + 40 * Math.cos(al)},${A[1] - 40 * Math.sin(al)}" class="m3-arc"/><text x="${A[0] + 52 * Math.cos(al / 2)}" y="${A[1] - 52 * Math.sin(al / 2) + 5}" class="m3-t b">α = ${trg.al}°</text>`;
  s += `<text x="${A[0] - 14}" y="${A[1] + 6}" class="m3-t b">A</text><text x="${B[0] + 8}" y="${B[1] - 4}" class="m3-t b">B</text><text x="${C[0] + 8}" y="${C[1] + 14}" class="m3-t b">C</text>`;
  s += `<text x="${B[0] - 8}" y="${B[1] + 30}" class="m3-t" text-anchor="end">β = ${90 - trg.al}°</text></svg>`;
  const box = el('div', { class: 'm3-view' }); box.innerHTML = s; return { el: box, a, b };
}
// Aufgaben: rechtwinklige und beliebige Dreiecke
function trgTask() {
  const r1 = (v) => Math.round(v * 10) / 10;
  if (trg.lvl === 'exakt') {
    const d = [30, 45, 60, 120, 135, 150, 210, 240, 300, 330, 0, 90, 180, 270][Math.floor(Math.random() * 14)], f = Math.floor(Math.random() * 3);
    const name = ['sin', 'cos', 'tan'][f], ans = M3_EXACT[d][f];
    if (ans === '–') return trgTask();
    const pool = [...new Set(Object.values(M3_EXACT).map((x) => x[f]).filter((x) => x !== '–' && x !== ans))];
    return { kind: 'mc', text: `${name}(${d}°) = ?`, ans, opts: fq.mix([ans, ...fq.mix(pool).slice(0, 3)]), sol: `Am Einheitskreis: Der Punkt bei ${d}° hat die Koordinaten (cos, sin). ${name}(${d}°) = ${ans}.`, key: `ex:${d}:${f}` };
  }
  if (trg.lvl === 'recht') {
    const al = 15 + Math.floor(Math.random() * 61), c = r1(3 + Math.random() * 9), a = c * Math.sin(m3Rad(al)), b = c * Math.cos(m3Rad(al));
    const T = [
      { give: { al, c }, find: 'a', val: a, sol: `sin(α) = a / c → a = c · sin(α) = ${m3F(c, 1)} · sin(${al}°) ≈ ${m3F(a, 2)}` },
      { give: { al, c }, find: 'b', val: b, sol: `cos(α) = b / c → b = c · cos(α) = ${m3F(c, 1)} · cos(${al}°) ≈ ${m3F(b, 2)}` },
      { give: { al, b: r1(b) }, find: 'a', val: r1(b) * Math.tan(m3Rad(al)), sol: `tan(α) = a / b → a = b · tan(α) = ${m3F(r1(b), 1)} · tan(${al}°) ≈ ${m3F(r1(b) * Math.tan(m3Rad(al)), 2)}` },
      { give: { al, a: r1(a) }, find: 'c', val: r1(a) / Math.sin(m3Rad(al)), sol: `sin(α) = a / c → c = a / sin(α) = ${m3F(r1(a), 1)} / sin(${al}°) ≈ ${m3F(r1(a) / Math.sin(m3Rad(al)), 2)}` },
      { give: { a: r1(a), c }, find: 'α', val: m3Deg(Math.asin(r1(a) / c)), sol: `sin(α) = a / c = ${m3F(r1(a), 1)} / ${m3F(c, 1)} → α = sin⁻¹(${m3F(r1(a) / c, 3)}) ≈ ${m3F(m3Deg(Math.asin(r1(a) / c)), 1)}°` },
      { give: { a: r1(a), b: r1(b) }, find: 'α', val: m3Deg(Math.atan(r1(a) / r1(b))), sol: `tan(α) = a / b = ${m3F(r1(a), 1)} / ${m3F(r1(b), 1)} → α = tan⁻¹(…) ≈ ${m3F(m3Deg(Math.atan(r1(a) / r1(b))), 1)}°` },
    ];
    const t = T[Math.floor(Math.random() * T.length)];
    return { kind: 'num', tri: 'recht', al, c, a, b, ...t, unit: t.find === 'α' ? '°' : 'cm', text: `Berechne ${t.find === 'α' ? 'den Winkel α' : `die Seite ${t.find}`} (rechter Winkel bei C).`, key: `r:${al}:${c}:${t.find}:${Object.keys(t.give).join('')}` };
  }
  // beliebiges Dreieck: Sinus- und Kosinussatz
  const A = 30 + Math.floor(Math.random() * 70), B = 25 + Math.floor(Math.random() * (150 - A - 25)), C = 180 - A - B, k = 3 + Math.random() * 5;
  const a = r1(k * Math.sin(m3Rad(A))), b = k * Math.sin(m3Rad(B)), c = k * Math.sin(m3Rad(C));
  const T = Math.random() < 0.5
    ? { give: { al: A, be: B, a }, find: 'b', val: (a * Math.sin(m3Rad(B))) / Math.sin(m3Rad(A)), sol: `Sinussatz: a / sin(α) = b / sin(β) → b = a · sin(β) / sin(α) = ${m3F(a, 1)} · sin(${B}°) / sin(${A}°) ≈ ${m3F((a * Math.sin(m3Rad(B))) / Math.sin(m3Rad(A)), 2)}` }
    : (() => { const bb = r1(b), cc = r1(c), aa = Math.sqrt(bb * bb + cc * cc - 2 * bb * cc * Math.cos(m3Rad(A))); return { give: { b: bb, c: cc, al: A }, find: 'a', val: aa, sol: `Kosinussatz: a² = b² + c² − 2bc · cos(α) = ${m3F(bb, 1)}² + ${m3F(cc, 1)}² − 2 · ${m3F(bb, 1)} · ${m3F(cc, 1)} · cos(${A}°) → a ≈ ${m3F(aa, 2)}` }; })();
  return { kind: 'num', tri: 'all', A, B, C, k, ...T, unit: 'cm', text: `Berechne die Seite ${T.find}.`, key: `g:${A}:${B}:${T.find}` };
}
function trgTaskSvg(q) {
  const W = 420, H = 230; let P;
  if (q.tri === 'recht') { const sc = Math.min(300 / q.b, 170 / q.a); P = { A: [50, H - 30], C: [50 + q.b * sc, H - 30], B: [50 + q.b * sc, H - 30 - q.a * sc] }; }
  else { const c = q.k * Math.sin(m3Rad(q.C)), b = q.k * Math.sin(m3Rad(q.B)), sc = Math.min(330 / c, 160 / (b * Math.sin(m3Rad(q.A)))); P = { A: [40, H - 30], B: [40 + c * sc, H - 30], C: [40 + b * Math.cos(m3Rad(q.A)) * sc, H - 30 - b * Math.sin(m3Rad(q.A)) * sc] }; }
  const lab = (nm) => (nm === q.find ? '?' : q.give[nm] != null ? `${m3F(q.give[nm], 1)} cm` : '');
  const mid = (X, Y, dx, dy) => [(P[X][0] + P[Y][0]) / 2 + dx, (P[X][1] + P[Y][1]) / 2 + dy];
  const ma = mid('B', 'C', 34, 4), mb = mid('A', 'C', q.tri === 'recht' ? 0 : -30, q.tri === 'recht' ? 22 : -6), mc = mid('A', 'B', q.tri === 'recht' ? -30 : 0, q.tri === 'recht' ? -10 : 22);
  let s = `<svg viewBox="0 0 ${W} ${H}" class="m3-svg m3-task" role="img" aria-label="Dreieck"><polygon points="${P.A.join(',')} ${P.B.join(',')} ${P.C.join(',')}" class="m3-tri"/>`;
  if (q.tri === 'recht') s += `<path d="M${P.C[0] - 14},${P.C[1]} L${P.C[0] - 14},${P.C[1] - 14} L${P.C[0]},${P.C[1] - 14}" class="m3-right"/>`;
  s += [['a', ma], ['b', mb], ['c', mc]].map(([nm, m]) => `<text x="${m[0]}" y="${m[1]}" class="m3-t b ${nm === q.find ? 'find' : ''}" text-anchor="middle">${nm}${lab(nm) ? ' = ' + lab(nm) : ''}</text>`).join('');
  const angTxt = (v, p, dx, dy, nm) => `<text x="${p[0] + dx}" y="${p[1] + dy}" class="m3-t b ${q.find === nm ? 'find' : ''}">${nm}${q.find === nm ? ' = ?' : v != null ? ` = ${v}°` : ''}</text>`;
  s += angTxt(q.give.al, P.A, 18, -8, 'α');
  if (q.tri === 'all') s += angTxt(q.give.be, P.B, -60, -8, 'β');
  s += `<text x="${P.A[0] - 14}" y="${P.A[1] + 16}" class="m3-t">A</text><text x="${P.B[0] + 6}" y="${P.B[1] + (q.tri === 'recht' ? -4 : 16)}" class="m3-t">B</text><text x="${P.C[0] + (q.tri === 'recht' ? 6 : -4)}" y="${P.C[1] + (q.tri === 'recht' ? 16 : -8)}" class="m3-t">C</text></svg>`;
  const box = el('div', { class: 'm3-view' }); box.innerHTML = s; return box;
}
function trgCard() {
  const card = el('div', { class: 'card nq-card en-card m3-card' });
  let spinT = null;
  const draw = () => {
    clearInterval(spinT);
    const head = el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '📐 Trigonometrie'), m3Seg([['kreis', '⭕ Einheitskreis'], ['dreieck', '📐 Dreieck'], ['aufg', '🎯 Aufgaben']], trg.part, (k) => { trg.part = k; localStorage.setItem('schulplaner.m3.trgpart', k); draw(); }));
    if (trg.part === 'kreis') {
      const vals = el('div', { class: 'm3-vals' });
      const showVals = () => {
        const t = m3Rad(trg.th), d = Math.round(trg.th), ex = M3_EXACT[d];
        const q = d % 360 < 90 ? 'I' : d % 360 < 180 ? 'II' : d % 360 < 270 ? 'III' : 'IV';
        vals.replaceChildren(
          el('div', { class: 'm3-val' }, el('span', { class: 'muted small' }, 'Winkel α'), el('b', {}, fmtAng(trg.th)), el('span', { class: 'muted small' }, `${q}. Quadrant`)),
          el('div', { class: 'm3-val sin' }, el('span', { class: 'muted small' }, 'sin α (Höhe)'), el('b', {}, m3F(Math.sin(t), 3)), ex ? el('span', { class: 'small' }, `exakt: ${ex[0]}`) : null),
          el('div', { class: 'm3-val cos' }, el('span', { class: 'muted small' }, 'cos α (Breite)'), el('b', {}, m3F(Math.cos(t), 3)), ex ? el('span', { class: 'small' }, `exakt: ${ex[1]}`) : null),
          el('div', { class: 'm3-val tan' }, el('span', { class: 'muted small' }, 'tan α = sin / cos'), el('b', {}, Math.abs(Math.cos(t)) < 1e-6 ? 'nicht definiert' : m3F(Math.tan(t), 3)), ex ? el('span', { class: 'small' }, `exakt: ${ex[2]}`) : null));
      };
      const C = trgCircle(showVals);
      const quick = el('div', { class: 'row gap wrap m3-quick' }, el('span', { class: 'small muted' }, 'Springe zu:'), [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 270, 300, 330].map((d) => el('button', { class: 'btn small-btn', onclick: () => { trg.th = d; C.draw(); showVals(); } }, `${d}°`)));
      m3Put(card, head,
        el('p', { class: 'muted small' }, 'Ziehe den Punkt P über den Kreis (oder fahre über den Graphen). Die orange Strecke ist sin α, die blaue cos α. Daneben siehst du, wie daraus die Sinus- und Kosinuskurve entsteht.'),
        C.el, vals,
        el('div', { class: 'row gap wrap en-ctrl' },
          m3Seg([['deg', 'Gradmaß'], ['rad', 'Bogenmaß']], trg.unit, (k) => { trg.unit = k; draw(); }),
          el('label', { class: 'switch-label small' }, el('input', { type: 'checkbox', checked: trg.tan, onchange: (e) => { trg.tan = e.target.checked; C.draw(); } }), ' tan zeigen'),
          el('label', { class: 'switch-label small' }, el('input', { type: 'checkbox', checked: !!trg.snap, onchange: (e) => { trg.snap = e.target.checked; } }), ' in 15°-Schritten'),
          el('button', { class: 'btn small-btn', onclick: () => { trg.spin = !trg.spin; draw(); } }, trg.spin ? '⏸ Stopp' : '▶ Drehen')),
        quick,
        el('div', { class: 'b3-rules' },
          el('div', {}, el('b', {}, 'Merke'), el('p', { class: 'small' }, 'Im Einheitskreis (Radius 1) gilt: P = (cos α | sin α). Darum ist sin² α + cos² α = 1 (Pythagoras).')),
          el('div', {}, el('b', {}, 'Symmetrie'), el('p', { class: 'small' }, 'sin(180° − α) = sin α, cos(180° − α) = −cos α und sin(−α) = −sin α. Probier es aus: 30° und 150° haben denselben Sinus!')),
          el('div', {}, el('b', {}, 'Bogenmaß'), el('p', { class: 'small' }, 'Der Winkel als Länge des Kreisbogens: 360° = 2π, 180° = π, 90° = π/2. Umrechnen: x = α · π / 180°.'))));
      showVals();
      if (trg.spin) spinT = setInterval(() => { if (!card.isConnected) { clearInterval(spinT); return; } trg.th = (trg.th + 1) % 360; C.draw(); showVals(); }, 40);
      return;
    }
    if (trg.part === 'dreieck') {
      const T = trgTriangle(), al = m3Rad(trg.al);
      const f = { sin: ['sin α', 'Gegenkathete', 'Hypotenuse', 'a', 'c', T.a, trg.c, Math.sin(al)], cos: ['cos α', 'Ankathete', 'Hypotenuse', 'b', 'c', T.b, trg.c, Math.cos(al)], tan: ['tan α', 'Gegenkathete', 'Ankathete', 'a', 'b', T.a, T.b, Math.tan(al)] }[trg.hi];
      m3Put(card, head,
        el('p', { class: 'muted small' }, 'Verändere den Winkel und die Länge der Hypotenuse. Die Verhältnisse der Seiten hängen nur vom Winkel ab, nicht von der Größe des Dreiecks!'),
        el('div', { class: 'b3-sliders' }, m3Slider('Winkel α', trg.al, 5, 85, 1, (v) => `${v}°`, (v) => { trg.al = v; draw(); }), m3Slider('Hypotenuse c', trg.c, 2, 10, 0.5, (v) => m3F(v, 1), (v) => { trg.c = v; draw(); })),
        el('div', { class: 'row gap wrap en-ctrl' }, m3Seg([['sin', 'sin'], ['cos', 'cos'], ['tan', 'tan']], trg.hi, (k) => { trg.hi = k; draw(); })),
        T.el,
        el('div', { class: 'm3-formula' }, el('b', {}, `${f[0]} = `), el('span', { class: 'm3-frac' }, el('span', {}, f[1]), el('span', {}, f[2])), ' = ', el('span', { class: 'm3-frac' }, el('span', {}, `${f[3]} = ${m3F(f[5], 2)}`), el('span', {}, `${f[4]} = ${m3F(f[6], 2)}`)), ' = ', el('b', {}, m3F(f[7], 3))),
        el('p', { class: 'small ch-fact' }, '💡 Merkspruch: GAGA HHAG. sin = Gegenkathete durch Hypotenuse, cos = Ankathete durch Hypotenuse, tan = Gegenkathete durch Ankathete. Gegen- und Ankathete werden immer vom Winkel α aus gesehen.'));
      return;
    }
    const lvlSeg = m3Seg([['recht', 'Rechtwinklig'], ['all', 'Sinus- & Kosinussatz'], ['exakt', 'Exakte Werte']], trg.lvl, (k) => { trg.lvl = k; localStorage.setItem('schulplaner.m3.trglvl', k); Object.assign(trg, { q: null, n: 0, right: 0, done: false, seen: [] }); draw(); });
    const bk = `trg-${trg.lvl}`;
    if (trg.done) return m3Result(card, el('div', {}, head, lvlSeg), trg.right, bk, 'Trigonometrie', () => { Object.assign(trg, { q: null, n: 0, right: 0, done: false, seen: [] }); draw(); });
    if (!trg.q) { trg.q = chPickNew ? chPickNew(`m3:trg:${trg.lvl}`, trgTask, (x) => x.key, trg.seen) : trgTask(); trg.ans = null; }
    const q = trg.q, fb = el('div', { class: 'nq-fb' });
    const next = () => setTimeout(() => { if (!card.isConnected || trg.part !== 'aufg') return; if (trg.n >= 10) trg.done = true; else trg.q = null; draw(); }, trg.ans?.ok ? 1700 : 4200);
    if (trg.ans) { fb.replaceChildren(el('b', {}, trg.ans.ok ? 'Richtig! ⭐ ' : `Leider nicht. Richtig: ${q.kind === 'num' ? m3F(q.val, 1) + ' ' + q.unit : q.ans}. `), el('br'), el('span', { class: 'small' }, q.sol)); fb.className = `nq-fb ${trg.ans.ok ? 'ok' : 'bad'}`; }
    const stats = el('div', { class: 'nq-stats' }, el('span', {}, `Aufgabe ${Math.min(trg.n + (trg.ans ? 0 : 1), 10)}/10`), el('span', {}, `✓ ${trg.right}`), el('span', {}, `🏆 Rekord ${m3Best(bk)}/10`));
    if (q.kind === 'mc') {
      m3Put(card, head, lvlSeg, el('p', { class: 'mq-q center m3-big' }, q.text),
        el('div', { class: 'geo-opts' }, q.opts.map((o) => el('button', { class: `geo-opt ${trg.ans ? (o === q.ans ? 'ok' : o === trg.ans.v ? 'bad' : '') : ''}`, onclick: () => { if (trg.ans) return; const ok = o === q.ans; trg.ans = { ok, v: o }; trg.n++; if (ok) { trg.right++; buzz?.(8); } else buzz?.([20, 40, 20]); draw(); next(); } }, o))), fb, stats);
      return;
    }
    const inp = el('input', { type: 'text', inputmode: 'decimal', class: 'm3-input', placeholder: `Ergebnis in ${q.unit}`, 'aria-label': 'Ergebnis', disabled: trg.ans ? '' : null, onkeydown: (e) => { if (e.key === 'Enter') check(); } });
    const check = () => {
      if (trg.ans) return; const v = parseFloat(String(inp.value).replace(',', '.')); if (!isFinite(v)) { inp.focus(); return; }
      const ok = Math.abs(v - q.val) <= Math.max(0.06, Math.abs(q.val) * 0.01); trg.ans = { ok, v }; trg.n++; if (ok) { trg.right++; buzz?.(8); } else buzz?.([20, 40, 20]); draw(); next();
    };
    m3Put(card, head, lvlSeg, el('p', { class: 'mq-q' }, q.text), trgTaskSvg(q),
      el('div', { class: 'row gap wrap en-ctrl' }, inp, el('span', {}, q.unit), el('button', { class: 'btn primary', disabled: trg.ans ? '' : null, onclick: check }, '✓ Prüfen')),
      el('p', { class: 'muted small center' }, 'Runde auf eine Nachkommastelle. Der Taschenrechner muss auf DEG (Grad) stehen.'), fb, stats);
    if (!trg.ans) setTimeout(() => inp.isConnected && matchMedia?.('(pointer: fine)').matches && inp.focus(), 50);
  };
  draw();
  return card;
}

/* =====================  📈 FUNKTIONEN  ===================== */
const FN = {
  lin: { n: 'Linear', f: (p) => (x) => p.m * x + p.b, p: { m: 1, b: 0 }, sl: [['m', 'Steigung m', -4, 4, 0.25], ['b', 'y-Achsenabschnitt b', -6, 6, 0.5]], eq: (p) => `f(x) = ${m3N(p.m)}x ${p.b < 0 ? '−' : '+'} ${m3N(Math.abs(p.b))}`,
    props: (p) => [['Steigung', m3N(p.m)], ['y-Achsenabschnitt', m3N(p.b)], ['Nullstelle', p.m ? `x = ${m3N(-p.b / p.m)}` : p.b ? 'keine' : 'alle x'], ['Verlauf', p.m > 0 ? 'steigend' : p.m < 0 ? 'fallend' : 'waagerecht']] },
  quad: { n: 'Quadratisch', f: (p) => (x) => p.a * (x - p.d) ** 2 + p.e, p: { a: 1, d: 0, e: 0 }, sl: [['a', 'Streckung a', -3, 3, 0.25], ['d', 'Verschiebung nach rechts d', -5, 5, 0.5], ['e', 'Verschiebung nach oben e', -6, 6, 0.5]], eq: (p) => `f(x) = ${m3N(p.a)}(x ${p.d < 0 ? '+' : '−'} ${m3N(Math.abs(p.d))})² ${p.e < 0 ? '−' : '+'} ${m3N(Math.abs(p.e))}`, base: (x) => x * x,
    props: (p) => { const D = -p.e / (p.a || 1e-9); return [['Scheitelpunkt', `S(${m3N(p.d)} | ${m3N(p.e)})`], ['Öffnung', p.a > 0 ? 'nach oben' : p.a < 0 ? 'nach unten' : '– (Gerade)'], ['Form', Math.abs(p.a) > 1 ? 'gestreckt (schmaler)' : Math.abs(p.a) < 1 && p.a ? 'gestaucht (breiter)' : 'Normalparabel'], ['Nullstellen', !p.a ? '–' : D < 0 ? 'keine' : D === 0 ? `x = ${m3N(p.d)}` : `x = ${m3N(p.d - Math.sqrt(D))} und ${m3N(p.d + Math.sqrt(D))}`]]; } },
  sin: { n: 'Sinus', f: (p) => (x) => p.a * Math.sin(p.b * (x - p.c)) + p.d, p: { a: 1, b: 1, c: 0, d: 0 }, sl: [['a', 'Amplitude a', -4, 4, 0.25], ['b', 'Frequenz b', 0.25, 4, 0.25], ['c', 'Verschiebung nach rechts c', -3.14, 3.14, 0.157], ['d', 'Verschiebung nach oben d', -4, 4, 0.5]], eq: (p) => `f(x) = ${m3N(p.a)} · sin(${m3N(p.b)}(x ${p.c < 0 ? '+' : '−'} ${m3N(Math.abs(p.c))})) ${p.d < 0 ? '−' : '+'} ${m3N(Math.abs(p.d))}`, base: Math.sin, pi: true,
    props: (p) => [['Amplitude', m3N(Math.abs(p.a))], ['Periode', `2π / ${m3N(p.b)} ≈ ${m3N((2 * Math.PI) / p.b)}`], ['Wertebereich', `[${m3N(p.d - Math.abs(p.a))} ; ${m3N(p.d + Math.abs(p.a))}]`], ['Phase', `${m3N(p.c / Math.PI)}π nach ${p.c >= 0 ? 'rechts' : 'links'}`]] },
  exp: { n: 'Exponentiell', f: (p) => (x) => p.a * p.b ** x, p: { a: 1, b: 2 }, sl: [['a', 'Startwert a', -4, 4, 0.25], ['b', 'Wachstumsfaktor b', 0.2, 3, 0.05]], eq: (p) => `f(x) = ${m3N(p.a)} · ${m3N(p.b)}ˣ`, base: (x) => 2 ** x,
    props: (p) => [['f(0)', m3N(p.a)], ['Verhalten', p.b > 1 ? `Wachstum (+${m3N((p.b - 1) * 100, 0)} % pro Schritt)` : p.b < 1 ? `Zerfall (−${m3N((1 - p.b) * 100, 0)} % pro Schritt)` : 'konstant'], ['Asymptote', 'y = 0 (x-Achse)'], ['Halbwerts-/Verdopplungszeit', p.b !== 1 ? m3N(Math.abs(Math.log(2) / Math.log(p.b))) : '–']] },
};
const m3Clean = (s) => s.replace(/\(x [−+] 0\)/g, 'x').replace(/ [+−] 0(?=$|\))/g, '').replace(/= 1(?= ?·|\(|x)/g, '=').replace(/\(1(?=x|\()/g, '(').replace(/= ?(?=x|\()/, '= ').replace(/^(f\(x\) =) · /, '$1 ').replace(/= ·/, '=').replace(/= -1 · /, '= −').replace(/= -1x/, '= −x').replace(/= -1\(/, '= −(').replace(/= -/, '= −').replace(/sin\(1x\)/, 'sin(x)').replace(/sin\(1\(/, 'sin((').replace(/= 0x [+] /, '= ').replace(/= 0x − /, '= −').replace(/= 0x$/, '= 0').replace(/^f\(x\) = $/, 'f(x) = 0');
Object.values(FN).forEach((F) => { const e = F.eq; F.eq = (p) => m3Clean(e(p)); });
const fnS = { part: 'plot', fam: localStorage.getItem('schulplaner.m3.fam') || 'quad', p: {}, ghost: true, q: null, n: 0, right: 0, done: false, picked: null, seen: [] };
Object.keys(FN).forEach((k) => { fnS.p[k] = { ...FN[k].p }; });
function fnPlot(curves, { pi = false, pts = [] } = {}) {
  const W = 560, H = 380, X0 = pi ? -7 : -8, X1 = pi ? 7 : 8, Y0 = -7, Y1 = 7;
  const X = (x) => ((x - X0) / (X1 - X0)) * W, Y = (y) => H - ((y - Y0) / (Y1 - Y0)) * H;
  let s = `<svg viewBox="0 0 ${W} ${H}" class="m3-svg m3-plot" role="img" aria-label="Funktionsgraph">`;
  for (let x = Math.ceil(X0); x <= X1; x++) s += `<line x1="${X(x)}" y1="0" x2="${X(x)}" y2="${H}" class="m3-grid"/>`;
  for (let y = Y0; y <= Y1; y++) s += `<line x1="0" y1="${Y(y)}" x2="${W}" y2="${Y(y)}" class="m3-grid"/>`;
  s += `<line x1="0" y1="${Y(0)}" x2="${W}" y2="${Y(0)}" class="m3-axis"/><line x1="${X(0)}" y1="0" x2="${X(0)}" y2="${H}" class="m3-axis"/>`;
  if (pi) for (const k of [-2, -1, 1, 2]) s += `<text x="${X(k * Math.PI)}" y="${Y(0) + 16}" class="m3-t" text-anchor="middle">${k === 1 ? 'π' : k === -1 ? '−π' : `${k}π`}</text><line x1="${X(k * Math.PI)}" y1="${Y(0) - 4}" x2="${X(k * Math.PI)}" y2="${Y(0) + 4}" class="m3-axis"/>`;
  else for (const k of [-6, -4, -2, 2, 4, 6]) s += `<text x="${X(k)}" y="${Y(0) + 16}" class="m3-t" text-anchor="middle">${k}</text>`;
  for (const k of [-6, -4, -2, 2, 4, 6]) s += `<text x="${X(0) - 6}" y="${Y(k) + 4}" class="m3-t" text-anchor="end">${k}</text>`;
  for (const c of curves) {
    let d = '', pen = false;
    for (let i = 0; i <= 400; i++) { const x = X0 + ((X1 - X0) * i) / 400, y = c.f(x); if (!isFinite(y) || y > Y1 + 3 || y < Y0 - 3) { pen = false; continue; } d += `${pen ? 'L' : 'M'}${X(x).toFixed(1)},${Y(y).toFixed(1)}`; pen = true; }
    s += `<path d="${d}" class="m3-curve ${c.cls || ''}"/>`;
  }
  for (const p of pts) s += `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="5" class="m3-fpt"/>${p[2] ? `<text x="${X(p[0]) + 8}" y="${Y(p[1]) - 8}" class="m3-t b">${p[2]}</text>` : ''}`;
  const box = el('div', { class: 'm3-view' }); box.innerHTML = s + '</svg>'; return box;
}
function fnQuestion() {
  const fam = fq.pick(['lin', 'quad', 'sin', 'exp']), F = FN[fam];
  const rnd = () => { const p = {}; for (const [k, , mn, mx, st] of F.sl) { let v; do { v = Math.round((mn + Math.random() * (mx - mn)) / st) * st; } while (fam !== 'lin' && (k === 'a') && Math.abs(v) < 0.5); p[k] = Math.round(v * 1000) / 1000; } if (fam === 'exp') p.b = [0.5, 1.5, 2, 3, 0.25, 0.8][Math.floor(Math.random() * 6)]; if (fam === 'sin') { p.b = [0.5, 1, 2, 3][Math.floor(Math.random() * 4)]; p.c = [0, Math.PI / 2, -Math.PI / 2, Math.PI][Math.floor(Math.random() * 4)]; } if (fam === 'quad') p.a = [0.5, 1, 2, -1, -0.5, -2][Math.floor(Math.random() * 6)]; return p; };
  const p = rnd(), right = F.eq(p), opts = new Set([right]);
  for (let t = 0; t < 50 && opts.size < 4; t++) { const w = { ...p }; const k = fq.pick(F.sl.map((x) => x[0])); const alt = rnd(); w[k] = alt[k]; if (fam === 'quad' && Math.random() < 0.3) w.d = -p.d; if (fam === 'lin' && Math.random() < 0.3) w.m = -p.m; opts.add(F.eq(w)); }
  return { fam, p, ans: right, opts: fq.mix([...opts]), key: right };
}
function fnCard() {
  const card = el('div', { class: 'card nq-card en-card m3-card' });
  const draw = () => {
    const head = el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '📈 Funktionen'), m3Seg([['plot', '🎛️ Plotter'], ['quiz', '🎯 Graph-Rätsel']], fnS.part, (k) => { fnS.part = k; draw(); }));
    if (fnS.part === 'plot') {
      const F = FN[fnS.fam], P = fnS.p[fnS.fam], plotBox = el('div'), eq = el('div', { class: 'm3-eq' }), props = el('div', { class: 'b3-facts' });
      const upd = () => {
        const curves = []; if (fnS.ghost && F.base) curves.push({ f: F.base, cls: 'ghost' }); curves.push({ f: F.f(P), cls: 'main' });
        const pts = fnS.fam === 'quad' ? [[P.d, P.e, 'S']] : fnS.fam === 'lin' ? [[0, P.b]] : fnS.fam === 'exp' ? [[0, P.a]] : [];
        plotBox.replaceChildren(fnPlot(curves, { pi: F.pi, pts }));
        eq.textContent = F.eq(P);
        props.replaceChildren(...F.props(P).map(([k, v]) => el('div', {}, el('span', { class: 'muted small' }, k), el('b', {}, v))));
      };
      m3Put(card, head,
        el('div', { class: 'row gap wrap' }, m3Seg(Object.entries(FN).map(([k, x]) => [k, x.n]), fnS.fam, (k) => { fnS.fam = k; localStorage.setItem('schulplaner.m3.fam', k); draw(); })),
        eq, plotBox,
        el('div', { class: 'b3-sliders' }, F.sl.map(([k, lab, mn, mx, st]) => m3Slider(lab, P[k], mn, mx, st, (v) => (k === 'c' && F.pi ? `${m3N(v / Math.PI, 2)}π` : m3N(v)), (v) => { P[k] = v; upd(); }))),
        el('div', { class: 'row gap wrap en-ctrl' },
          F.base ? el('label', { class: 'switch-label small' }, el('input', { type: 'checkbox', checked: fnS.ghost, onchange: (e) => { fnS.ghost = e.target.checked; upd(); } }), ' Grundfunktion grau zeigen') : null,
          el('button', { class: 'btn small-btn', onclick: () => { fnS.p[fnS.fam] = { ...F.p }; draw(); } }, '↺ Zurücksetzen')),
        props);
      upd();
      return;
    }
    if (fnS.done) return m3Result(card, head, fnS.right, 'fn', 'Graph-Rätsel', () => { Object.assign(fnS, { q: null, n: 0, right: 0, done: false, seen: [] }); draw(); });
    if (!fnS.q) { fnS.q = chPickNew('m3:fn', fnQuestion, (x) => x.key, fnS.seen); fnS.picked = null; }
    const q = fnS.q, F = FN[q.fam], fb = el('div', { class: 'nq-fb' });
    if (fnS.picked) { const ok = fnS.picked === q.ans; fb.textContent = ok ? 'Richtig! ⭐' : `Richtig wäre: ${q.ans}`; fb.className = `nq-fb ${ok ? 'ok' : 'bad'}`; }
    m3Put(card, head, el('p', { class: 'mq-q center' }, 'Welche Gleichung gehört zu diesem Graphen?'), fnPlot([{ f: F.f(q.p), cls: 'main' }], { pi: F.pi }),
      el('div', { class: 'geo-opts m3-eq-opts' }, q.opts.map((o) => el('button', { class: `geo-opt ${fnS.picked ? (o === q.ans ? 'ok' : o === fnS.picked ? 'bad' : '') : ''}`, onclick: () => {
        if (fnS.picked) return; fnS.picked = o; fnS.n++; const ok = o === q.ans; if (ok) { fnS.right++; buzz?.(8); } else buzz?.([20, 40, 20]); draw();
        setTimeout(() => { if (!card.isConnected || fnS.part !== 'quiz') return; if (fnS.n >= 10) fnS.done = true; else fnS.q = null; draw(); }, ok ? 1300 : 3000);
      } }, o))), fb,
      el('div', { class: 'nq-stats' }, el('span', {}, `Graph ${Math.min(fnS.n + (fnS.picked ? 0 : 1), 10)}/10`), el('span', {}, `✓ ${fnS.right}`), el('span', {}, `🏆 Rekord ${m3Best('fn')}/10`)));
  };
  draw();
  return card;
}

/* =====================  🎲 ZUFALL: Gesetz der großen Zahlen  ===================== */
const zuf = { exp: 'coin', hits: 0, n: 0, hist: [[0, 0]], sums: Array(13).fill(0) };
const ZUF = { coin: { n: '🪙 Münze: Kopf', p: 0.5, roll: () => Math.random() < 0.5 }, six: { n: '🎲 Würfel: Sechs', p: 1 / 6, roll: () => Math.random() * 6 < 1 }, sum: { n: '🎲🎲 Augensumme' } };
function zufCard() {
  const card = el('div', { class: 'card en-card m3-card' });
  const draw = () => {
    const E = ZUF[zuf.exp];
    const reset = () => { zuf.hits = 0; zuf.n = 0; zuf.hist = [[0, 0]]; zuf.sums = Array(13).fill(0); };
    const run = (k) => {
      for (let i = 0; i < k; i++) {
        zuf.n++;
        if (zuf.exp === 'sum') zuf.sums[1 + Math.ceil(Math.random() * 6) + Math.ceil(Math.random() * 6) - 1]++;
        else { if (E.roll()) zuf.hits++; if (zuf.n <= 50 || zuf.n % Math.ceil(zuf.n / 200) === 0) zuf.hist.push([zuf.n, zuf.hits / zuf.n]); }
      }
      buzz?.(3); draw();
    };
    const head = el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '🎲 Zufall und Wahrscheinlichkeit'), m3Seg(Object.entries(ZUF).map(([k, x]) => [k, x.n]), zuf.exp, (k) => { zuf.exp = k; reset(); draw(); }));
    const btns = el('div', { class: 'row gap wrap en-ctrl' }, [1, 10, 100, 1000].map((k) => el('button', { class: `btn ${k === 100 ? 'primary' : ''}`, onclick: () => run(k) }, `+${k}`)), el('button', { class: 'btn', onclick: () => { reset(); draw(); } }, '↺ Neu'));
    if (zuf.exp === 'sum') {
      const W = 560, H = 230, P = { l: 40, r: 10, t: 14, b: 30 }, th = (s) => (6 - Math.abs(s - 7)) / 36;
      const maxV = Math.max(0.2, ...zuf.sums.map((v) => (zuf.n ? v / zuf.n : 0))), bw = (W - P.l - P.r) / 11;
      const Y = (v) => P.t + (1 - v / maxV) * (H - P.t - P.b);
      let s = `<svg viewBox="0 0 ${W} ${H}" class="b3-chart" role="img" aria-label="Verteilung der Augensumme">`;
      for (const t of [0, 0.05, 0.1, 0.15, 0.2]) if (t <= maxV) s += `<line x1="${P.l}" x2="${W - P.r}" y1="${Y(t)}" y2="${Y(t)}" class="b3-grid"/><text x="${P.l - 6}" y="${Y(t) + 4}" class="b3-ax" text-anchor="end">${Math.round(t * 100)} %</text>`;
      for (let sm = 2; sm <= 12; sm++) {
        const x = P.l + (sm - 2) * bw + 2, w = bw - 4, v = zuf.n ? zuf.sums[sm] / zuf.n : 0;
        s += `<rect x="${x}" y="${Y(v)}" width="${w}" height="${Math.max(0, H - P.b - Y(v))}" rx="4" class="m3-bar"><title>Summe ${sm}: ${zuf.sums[sm]}× (${m3F(v * 100, 1)} %), erwartet ${m3F(th(sm) * 100, 1)} %</title></rect>`;
        s += `<line x1="${x}" x2="${x + w}" y1="${Y(th(sm))}" y2="${Y(th(sm))}" class="m3-exp"/><text x="${x + w / 2}" y="${H - 10}" class="b3-ax" text-anchor="middle">${sm}</text>`;
      }
      const box = el('div', { class: 'b3-chart-box' }, el('div', { class: 'b3-legend' }, el('span', { class: 'b3-leg s1' }, 'gewürfelt (relative Häufigkeit)'), el('span', { class: 'b3-leg s2' }, 'Wahrscheinlichkeit')));
      const fig = el('div'); fig.innerHTML = s + '</svg>'; box.append(fig.firstChild);
      m3Put(card, head, el('p', { class: 'muted small' }, 'Wirf zwei Würfel und addiere die Augen. Warum kommt die 7 am häufigsten? Es gibt 6 Möglichkeiten (1+6, 2+5, 3+4, 4+3, 5+2, 6+1), aber für die 2 nur eine.'), btns,
        el('p', { class: 'center' }, el('b', {}, `${zuf.n} Würfe`)), box,
        el('p', { class: 'small ch-fact' }, '💡 Je mehr Würfe, desto näher kommen die Balken an die orangen Striche (die berechneten Wahrscheinlichkeiten). Das ist das Gesetz der großen Zahlen.'));
      return;
    }
    const rel = zuf.n ? zuf.hits / zuf.n : 0;
    const maxN = Math.max(10, zuf.n);
    m3Put(card, head, el('p', { class: 'muted small' }, `Wiederhole das Experiment oft. Die relative Häufigkeit (Treffer / Versuche) nähert sich der Wahrscheinlichkeit ${zuf.exp === 'coin' ? '½ = 50 %' : '⅙ ≈ 16,7 %'}.`), btns,
      el('div', { class: 'b3-facts' }, el('div', {}, el('span', { class: 'muted small' }, 'Versuche'), el('b', {}, String(zuf.n))), el('div', {}, el('span', { class: 'muted small' }, 'Treffer'), el('b', {}, String(zuf.hits))), el('div', {}, el('span', { class: 'muted small' }, 'Relative Häufigkeit'), el('b', {}, `${m3F(rel * 100, 1)} %`)), el('div', {}, el('span', { class: 'muted small' }, 'Wahrscheinlichkeit'), el('b', {}, `${m3F(E.p * 100, 1)} %`))),
      b3Chart({ label: 'Relative Häufigkeit', endLabels: false, x: [0, maxN], y: [0, 1], xl: 'Anzahl Versuche', yl: 'relative Häufigkeit', yt: [0, 0.25, 0.5, 0.75, 1], fy: (t) => `${t * 100} %`, xt: [0, Math.round(maxN / 4), Math.round(maxN / 2), Math.round((3 * maxN) / 4), maxN],
        series: [{ name: 'relative Häufigkeit', pts: zuf.hist }], hl: [{ y: E.p, label: `p = ${m3F(E.p * 100, 1)} %` }] }),
      el('p', { class: 'small ch-fact' }, '💡 Am Anfang springt die Kurve stark, mit vielen Versuchen wird sie ruhig. Ein einzelner Wurf ist nicht vorhersagbar, viele Würfe zusammen aber schon.'));
  };
  draw();
  return card;
}

/* --- Bereiche in der Mathe-Seite --- */
const M3_TABS = [['quiz', '📚 Quiz'], ['alg', '⚖️ Rechnen'], ['geo', '📐 Geometrie'], ['fn', '📈 Funktionen'], ['zufall', '🎲 Zufall']];
const M3_SUB = { alg: [['bruch', '🍕 Bruch-Pizza'], ['waage', '⚖️ Gleichungs-Waage']], geo: [['pyth', '📐 Pythagoras'], ['trig', '📐 Trigonometrie'], ['koerper', '🧊 Körper 3D']] };
let m3Tab = localStorage.getItem('schulplaner.m3tab') || 'quiz', m3Force = false;
if (m3Tab === 'trig') { m3Tab = 'geo'; localStorage.setItem('schulplaner.m3sub.geo', 'trig'); }
if (!M3_TABS.some(([k]) => k === m3Tab)) m3Tab = 'quiz';
(() => {
  if (typeof renderFach !== 'function') return;
  const orig = renderFach;
  renderFach = function (subj, ...a) {
    if (subj === 'mathe' && !m3Force && m3Tab !== 'quiz' && !fqs.mode.mathe && $('#mathe-main .m3-card')) return;
    m3Force = false;
    const res = orig.call(this, subj, ...a);
    if (subj !== 'mathe' || fqs.mode.mathe) return res;
    const box = $('#mathe-main'); if (!box) return res;
    const intro = box.querySelector('.geo-intro');
    const tabs = el('div', { class: 'segmented mus-tabs en-tabs m3-tabs', role: 'tablist' }, M3_TABS.map(([k, n]) => el('button', { role: 'tab', class: m3Tab === k ? 'active' : '', 'aria-selected': m3Tab === k ? 'true' : 'false', onclick: () => {
      if (m3Tab === k) return; m3Tab = k; localStorage.setItem('schulplaner.m3tab', k); m3Force = true; renderFach('mathe');
    } }, el('span', { class: 'en-ti' }, n.split(' ')[0]), el('span', { class: 'en-tl' }, n.split(' ').slice(1).join(' ')))));
    if (intro) intro.after(tabs); else box.prepend(tabs);
    if (m3Tab !== 'quiz') {
      [...box.children].forEach((c) => { if (c !== intro && c !== tabs) c.hidden = true; });
      const subs = M3_SUB[m3Tab];
      let sub = subs ? localStorage.getItem(`schulplaner.m3sub.${m3Tab}`) : null;
      if (subs && !subs.some(([k]) => k === sub)) sub = subs[0][0];
      if (subs) box.append(el('div', { class: 'd3-sub' }, m3Seg(subs, sub, (k) => { localStorage.setItem(`schulplaner.m3sub.${m3Tab}`, k); m3Force = true; renderFach('mathe'); })));
      const make = { trig: trgCard, fn: fnCard, zufall: zufCard, bruch: typeof bruCard === 'function' ? bruCard : null, waage: typeof waaCard === 'function' ? waaCard : null, pyth: typeof pytCard === 'function' ? pytCard : null, koerper: typeof koeCard === 'function' ? koeCard : null }[sub || m3Tab];
      if (make) box.append(make());
    }
    return res;
  };
})();
