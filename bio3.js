/* Biologie 3: Labore für die Mittel- und Oberstufe
   Genetik (Kreuzungen), DNA (Proteinbiosynthese, Mutationen), Zellteilung (Mitose, Meiose),
   Ökologie (Räuber-Beute), Labor (Enzyme, Nervenzelle, Fotosynthese) */

const b3Mix = (a) => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const b3Pick = (a) => a[Math.floor(Math.random() * a.length)];
const b3Gcd = (a, b) => (b ? b3Gcd(b, a % b) : a);
const b3Num = (v, d = 1) => Number(v).toFixed(d).replace('.', ',');

/* --- Liniendiagramm (wird in mehreren Laboren benutzt) --- */
// o: { x:[min,max], y:[min,max], xl, yl, series:[{name, pts, cls, dash}], hl:[{y,label}], vl:[{x,label}], marker:{x,y,label}, xt:[..], yt:[..], fmt }
function b3Chart(o) {
  const W = o.w || 560, H = o.h || 230, P = { l: 46, r: o.endLabels === false ? 12 : 70, t: 14, b: 34 };
  const X = (v) => P.l + ((v - o.x[0]) / (o.x[1] - o.x[0])) * (W - P.l - P.r);
  const Y = (v) => P.t + (1 - (v - o.y[0]) / (o.y[1] - o.y[0])) * (H - P.t - P.b);
  let s = `<svg viewBox="0 0 ${W} ${H}" class="b3-chart" role="img" aria-label="${o.label || 'Diagramm'}">`;
  for (const t of o.yt || []) s += `<line x1="${P.l}" x2="${W - P.r}" y1="${Y(t)}" y2="${Y(t)}" class="b3-grid"/><text x="${P.l - 6}" y="${Y(t) + 4}" class="b3-ax" text-anchor="end">${o.fy ? o.fy(t) : t}</text>`;
  for (const t of o.xt || []) s += `<text x="${X(t)}" y="${H - P.b + 16}" class="b3-ax" text-anchor="middle">${o.fx ? o.fx(t) : t}</text>`;
  s += `<line x1="${P.l}" x2="${W - P.r}" y1="${H - P.b}" y2="${H - P.b}" class="b3-axis"/>`;
  if (o.xl) s += `<text x="${(P.l + W - P.r) / 2}" y="${H - 3}" class="b3-axl" text-anchor="middle">${o.xl}</text>`;
  if (o.yl) s += `<text x="12" y="${(P.t + H - P.b) / 2}" class="b3-axl" text-anchor="middle" transform="rotate(-90 12 ${(P.t + H - P.b) / 2})">${o.yl}</text>`;
  for (const h of o.hl || []) s += `<line x1="${P.l}" x2="${W - P.r}" y1="${Y(h.y)}" y2="${Y(h.y)}" class="b3-ref"/><text x="${W - P.r - 4}" y="${Y(h.y) - 4}" class="b3-reft" text-anchor="end">${h.label}</text>`;
  for (const v of o.vl || []) s += `<line x1="${X(v.x)}" x2="${X(v.x)}" y1="${P.t}" y2="${H - P.b}" class="b3-ref"/><text x="${X(v.x) + 4}" y="${P.t + 10}" class="b3-reft">${v.label}</text>`;
  for (const se of o.series) {
    const pts = se.pts.filter((p) => isFinite(p[1]));
    if (!pts.length) continue;
    s += `<polyline points="${pts.map((p) => `${X(p[0]).toFixed(1)},${Y(Math.max(o.y[0], Math.min(o.y[1], p[1]))).toFixed(1)}`).join(' ')}" class="b3-line ${se.cls || 's1'} ${se.dash ? 'dash' : ''}"/>`;
    if (o.endLabels !== false) { const lp = pts[pts.length - 1]; s += `<text x="${X(lp[0]) + 6}" y="${Y(Math.max(o.y[0], Math.min(o.y[1], lp[1]))) + 4}" class="b3-endl">${se.name}</text>`; }
  }
  if (o.marker) s += `<circle cx="${X(o.marker.x)}" cy="${Y(o.marker.y)}" r="6" class="b3-mark"/>${o.marker.label ? `<text x="${X(o.marker.x)}" y="${Y(o.marker.y) - 11}" class="b3-markt" text-anchor="middle">${o.marker.label}</text>` : ''}`;
  // Tippfläche mit Werten (Hover-Hinweis)
  if (o.tip) { const n = 40; for (let i = 0; i < n; i++) { const x0 = o.x[0] + ((o.x[1] - o.x[0]) * i) / n, x1 = o.x[0] + ((o.x[1] - o.x[0]) * (i + 1)) / n; s += `<rect x="${X(x0)}" y="${P.t}" width="${X(x1) - X(x0)}" height="${H - P.t - P.b}" class="b3-hit"><title>${o.tip((x0 + x1) / 2)}</title></rect>`; } }
  s += '</svg>';
  const box = el('div', { class: 'b3-chart-box' });
  if (o.series.length > 1 && o.legend !== false) box.append(el('div', { class: 'b3-legend' }, o.series.map((se) => el('span', { class: `b3-leg ${se.cls || 's1'} ${se.dash ? 'dash' : ''}` }, se.name))));
  const fig = el('div'); fig.innerHTML = s; box.append(fig.firstChild);
  return box;
}
const b3Slider = (label, val, min, max, step, fmt, on) => {
  const out = el('b', {}, fmt(val));
  const inp = el('input', { type: 'range', min, max, step, value: val, class: 'b3-range', 'aria-label': label, oninput: (e) => { out.textContent = fmt(+e.target.value); on(+e.target.value); } });
  return el('label', { class: 'b3-slider' }, el('span', { class: 'small muted' }, label, ': ', out), inp);
};
const b3Seg = (items, cur, on) => el('div', { class: 'segmented small-seg' }, items.map(([k, n]) => el('button', { class: cur === k ? 'active' : '', onclick: () => on(k) }, n)));
const b3Stats = (n, right, best) => el('div', { class: 'nq-stats' }, el('span', {}, `Frage ${Math.min(n + 1, 10)}/10`), el('span', {}, `✓ ${right}`), el('span', {}, `🏆 Rekord ${best}/10`));

/* =====================  🧬 GENETIK  ===================== */
const GEN_SC = {
  erbse: { name: 'Erbsenfarbe (dominant-rezessiv)', genes: [['G', 'g']], opts: ['GG', 'Gg', 'gg'],
    ph: (g) => (g[0].includes('G') ? 'gelb' : 'grün'), col: { gelb: '#f2c200', grün: '#43a047' }, info: 'G = gelb (dominant), g = grün (rezessiv). Mendel hat genau das mit Erbsen untersucht.' },
  wunder: { name: 'Wunderblume (intermediär)', genes: [['R', 'W']], opts: ['RR', 'RW', 'WW'],
    ph: (g) => ({ RR: 'rot', RW: 'rosa', WW: 'weiß' })[g[0]], col: { rot: '#e53935', rosa: '#f48fb1', weiß: '#eeeeee' }, info: 'Keines der Allele ist dominant. Mischerbige Pflanzen (RW) blühen rosa.' },
  di: { name: 'Erbsen: Farbe und Form (dihybrid)', genes: [['G', 'g'], ['R', 'r']], opts: ['GGRR', 'GgRr', 'ggrr', 'GGrr', 'ggRR', 'GgRR', 'GGRr', 'Ggrr', 'ggRr'],
    ph: (g) => `${g[0].includes('G') ? 'gelb' : 'grün'}, ${g[1].includes('R') ? 'rund' : 'runzlig'}`, col: { 'gelb, rund': '#f2c200', 'gelb, runzlig': '#c9a100', 'grün, rund': '#43a047', 'grün, runzlig': '#2e7d32' }, info: 'Zwei Gene, die unabhängig vererbt werden (3. Mendelsche Regel). Bei GgRr × GgRr entsteht 9 : 3 : 3 : 1.' },
  blut: { name: 'Blutgruppen (AB0, kodominant)', genes: [['A', 'B', '0']], opts: ['AA', 'A0', 'BB', 'B0', 'AB', '00'],
    ph: (g) => { const s = g[0]; return s === 'AB' ? 'AB' : s.includes('A') ? 'A' : s.includes('B') ? 'B' : '0'; }, col: { A: '#e53935', B: '#1e88e5', AB: '#8e24aa', 0: '#9e9e9e' }, info: 'A und B sind kodominant (beide werden ausgeprägt), 0 ist rezessiv.' },
  xrot: { name: 'Rot-Grün-Sehschwäche (X-chromosomal)', x: true, momOpts: ['XᴬXᴬ', 'XᴬXᵃ', 'XᵃXᵃ'], dadOpts: ['XᴬY', 'XᵃY'],
    ph: (g) => { const s = g[0]; if (s.includes('Y')) return s.includes('ᴬ') ? 'Junge, normal' : 'Junge, sehschwach'; return s === 'XᵃXᵃ' ? 'Mädchen, sehschwach' : s.includes('ᵃ') ? 'Mädchen, Überträgerin' : 'Mädchen, normal'; },
    col: { 'Junge, normal': '#64b5f6', 'Junge, sehschwach': '#1565c0', 'Mädchen, normal': '#f48fb1', 'Mädchen, Überträgerin': '#ec407a', 'Mädchen, sehschwach': '#ad1457' }, info: 'Das Gen liegt auf dem X-Chromosom. Jungen haben nur ein X, darum sind sie viel häufiger betroffen.' },
};
// Genotyp-Text in Gen-Paare zerlegen
const genSplit = (sc, s) => {
  if (sc.x) return [s.match(/X[ᴬᵃ]|Y/g)];
  const out = []; for (let i = 0; i < sc.genes.length; i++) out.push([s[i * 2], s[i * 2 + 1]]); return out;
};
const genOrder = (sc, k, a, b) => { if (sc.x) { const o = ['Xᴬ', 'Xᵃ', 'Y']; return o.indexOf(a) <= o.indexOf(b) ? a + b : b + a; } const o = sc.genes[k]; return o.indexOf(a) <= o.indexOf(b) ? a + b : b + a; };
function genGametes(sc, s) {
  const pairs = genSplit(sc, s);
  let g = [[]]; for (const p of pairs) g = g.flatMap((x) => [...new Set(p)].map((al) => [...x, al]));
  return g.map((x) => x.join(''));
}
function genCross(sc, mom, dad) {
  const gm = genGametes(sc, mom), gd = genGametes(sc, dad);
  const splitG = (gam) => (sc.x ? [gam] : gam.split(''));
  const cells = gm.map((a) => gd.map((b) => { const A = splitG(a), B = splitG(b); const geno = A.map((x, k) => genOrder(sc, k, x, B[k])); return { geno: geno.join(''), ph: sc.ph(geno) }; }));
  const flat = cells.flat(), cnt = (key) => flat.reduce((m, c) => { m[c[key]] = (m[c[key]] || 0) + 1; return m; }, {});
  return { gm, gd, cells, ph: cnt('ph'), geno: cnt('geno'), total: flat.length };
}
const genRatio = (obj) => { const v = Object.values(obj), g = v.reduce(b3Gcd); return Object.entries(obj).sort((a, b) => b[1] - a[1]).map(([k, n]) => [k, n / g, n]); };
function genPunnett(sc, X, opts = {}) {
  const t = el('table', { class: 'gen-table' });
  t.append(el('tr', {}, el('th', { class: 'gen-corner' }, sc.x ? '♀ \\ ♂' : 'Mutter \\ Vater'), ...X.gd.map((g) => el('th', { class: 'gen-gam' }, g))));
  X.cells.forEach((row, i) => t.append(el('tr', {}, el('th', { class: 'gen-gam' }, X.gm[i]), ...row.map((c, j) => opts.cell ? opts.cell(c, i, j) : el('td', { class: 'gen-cell', style: `--gc:${sc.col[c.ph] || '#ccc'}`, title: c.ph }, el('span', { class: 'gen-dot' }), el('b', {}, c.geno), el('small', {}, c.ph))))));
  return el('div', { class: 'gen-table-wrap' }, t);
}
const gen = { part: localStorage.getItem('schulplaner.bio3.genpart') || 'lab', sc: 'erbse', mom: 'Gg', dad: 'Gg', q: null, n: 0, right: 0, seen: [], done: false, picked: null };
function genSetSc(k) { gen.sc = k; const sc = GEN_SC[k]; gen.mom = sc.x ? 'XᴬXᵃ' : sc.opts[1]; gen.dad = sc.x ? 'XᴬY' : sc.opts[1]; }
const GEN_PCT = (f) => `${f.n}/${f.d} (${b3Num((100 * f.n) / f.d, (100 * f.n) / f.d % 1 ? 2 : 0)} %)`;
function genFrac(n, d) { const g = b3Gcd(n, d) || 1; return { n: n / g, d: d / g }; }
function genQuestion() {
  const kind = b3Pick(['frac', 'frac', 'fill', 'parents', 'ratio']);
  if (kind === 'fill') {
    const k = b3Pick(['erbse', 'wunder', 'blut']), sc = GEN_SC[k];
    const mom = b3Pick(sc.opts.filter((o) => new Set(o).size === 2)), dad = b3Pick(sc.opts);
    return { kind, k, mom, dad, key: `fill:${k}:${mom}:${dad}` };
  }
  if (kind === 'parents') {
    const k = b3Pick(['erbse', 'wunder']), sc = GEN_SC[k];
    const combos = []; sc.opts.forEach((a, i) => sc.opts.forEach((b, j) => { if (j >= i) combos.push([a, b]); }));
    const sig = (c) => { const X = genCross(sc, c[0], c[1]); return genRatio(X.ph).map((r) => `${r[0]}:${r[1]}`).sort().join(' '); };
    const target = b3Pick(combos), ts = sig(target);
    const wrong = b3Mix(combos.filter((c) => sig(c) !== ts)).slice(0, 3);
    const X = genCross(sc, target[0], target[1]);
    return { kind, k, ans: `${target[0]} × ${target[1]}`, opts: b3Mix([target, ...wrong].map((c) => `${c[0]} × ${c[1]}`)), text: `${sc.name.split(' (')[0]}: Bei einer Kreuzung bekommt man ${genRatio(X.ph).map((r) => `${r[1]} ${r[0]}`).join(' : ')}. Welche Eltern wurden gekreuzt?`, key: `par:${k}:${ts}` };
  }
  if (kind === 'ratio') {
    const k = b3Pick(['erbse', 'wunder', 'di', 'blut']), sc = GEN_SC[k];
    const mom = b3Pick(sc.opts), dad = b3Pick(sc.opts), X = genCross(sc, mom, dad);
    const fmtR = (ph) => genRatio(ph).map((r) => `${r[1]} ${r[0]}`).join(' : ');
    const ans = fmtR(X.ph), pool = new Set([ans]);
    for (let t = 0; t < 40 && pool.size < 4; t++) { const X2 = genCross(sc, b3Pick(sc.opts), b3Pick(sc.opts)); pool.add(fmtR(X2.ph)); }
    if (pool.size < 4) return genQuestion();
    return { kind, k, ans, opts: b3Mix([...pool].slice(0, 4)), text: `${sc.name.split(' (')[0]}: ${mom} × ${dad}. Welches Verhältnis der Merkmale erwartest du?`, key: `rat:${k}:${mom}:${dad}` };
  }
  const k = b3Pick(['erbse', 'erbse', 'wunder', 'blut', 'xrot', 'xrot', 'di']), sc = GEN_SC[k];
  const mom = sc.x ? b3Pick(sc.momOpts) : b3Pick(sc.opts), dad = sc.x ? b3Pick(sc.dadOpts) : b3Pick(sc.opts);
  const X = genCross(sc, mom, dad), flat = X.cells.flat();
  let text, f;
  if (sc.x && Math.random() < 0.6) {
    const sons = flat.filter((c) => c.ph.startsWith('Junge')), bad = sons.filter((c) => c.ph.includes('sehschwach')).length;
    f = genFrac(bad, sons.length); text = `Mutter ${mom}, Vater ${dad}. Wie groß ist die Wahrscheinlichkeit, dass ein Sohn rot-grün-sehschwach ist?`;
  } else {
    const ph = b3Pick(Object.keys(X.ph)); f = genFrac(X.ph[ph], X.total);
    text = `${sc.name.split(' (')[0]}: ${sc.x ? `Mutter ${mom}, Vater ${dad}` : `${mom} × ${dad}`}. Welcher Anteil der Kinder ist „${ph}“?`;
  }
  const d = X.total === 16 ? 16 : 4, cand = new Set([GEN_PCT(f)]);
  for (const n of b3Mix([...Array(d + 1).keys()])) { if (cand.size >= 4) break; cand.add(GEN_PCT(genFrac(n, d))); }
  return { kind, k, mom, dad, ans: GEN_PCT(f), opts: b3Mix([...cand]), text, key: `frac:${k}:${mom}:${dad}:${text.length}` };
}
function genCard() {
  const card = el('div', { class: 'card nq-card en-card bio-card b3-card' });
  const draw = () => {
    const head = el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '🧬 Genetik'), b3Seg([['lab', '🧪 Kreuzungs-Labor'], ['quiz', '🎯 Aufgaben']], gen.part, (k) => { gen.part = k; localStorage.setItem('schulplaner.bio3.genpart', k); draw(); }));
    if (gen.part === 'lab') {
      const sc = GEN_SC[gen.sc];
      const scSel = el('select', { class: 'song-sel', onchange: (e) => { genSetSc(e.target.value); draw(); } }, Object.entries(GEN_SC).map(([k, x]) => el('option', { value: k, selected: k === gen.sc ? '' : null }, x.name)));
      const pSel = (lab, val, opts, on) => el('label', { class: 'gen-psel' }, el('span', { class: 'small muted' }, lab), el('select', { class: 'song-sel', onchange: (e) => { on(e.target.value); draw(); } }, opts.map((o) => el('option', { value: o, selected: o === val ? '' : null }, o))));
      const X = genCross(sc, gen.mom, gen.dad);
      const bars = el('div', { class: 'gen-bars' }, genRatio(X.ph).map(([k, r, n]) => el('div', { class: 'gen-bar' }, el('span', { class: 'gen-bar-l' }, el('span', { class: 'gen-dot', style: `--gc:${sc.col[k] || '#ccc'}` }), k), el('span', { class: 'gen-bar-t' }, el('span', { style: `width:${(100 * n) / X.total}%;--gc:${sc.col[k] || '#ccc'}` })), el('b', {}, `${b3Num((100 * n) / X.total, (100 * n) / X.total % 1 ? 1 : 0)} %`))));
      const presets = sc.x ? null : el('div', { class: 'row gap wrap' }, el('span', { class: 'small muted' }, 'Mendel:'),
        el('button', { class: 'btn small-btn', onclick: () => { gen.mom = sc.opts[0]; gen.dad = sc.opts[sc.opts.length === 9 ? 2 : 2]; draw(); } }, 'P: reinerbig × reinerbig'),
        el('button', { class: 'btn small-btn', onclick: () => { const het = sc.opts.find((o) => o === 'GgRr' || o === 'Gg' || o === 'RW' || o === 'AB') || sc.opts[1]; gen.mom = het; gen.dad = het; draw(); } }, 'F1 × F1 (F2)'),
        el('button', { class: 'btn small-btn', onclick: () => { const het = sc.opts.find((o) => o === 'GgRr' || o === 'Gg' || o === 'RW' || o === 'A0') || sc.opts[1]; gen.mom = het; gen.dad = sc.opts[sc.opts.length === 9 ? 2 : sc.opts.length - 1]; draw(); } }, 'Rückkreuzung'));
      bioPut(card, head,
        el('div', { class: 'row gap wrap gen-top' }, scSel),
        el('p', { class: 'muted small' }, sc.info),
        el('div', { class: 'row gap wrap gen-parents' }, pSel('Mutter', gen.mom, sc.x ? sc.momOpts : sc.opts, (v) => { gen.mom = v; }), el('span', { class: 'gen-x' }, '×'), pSel('Vater', gen.dad, sc.x ? sc.dadOpts : sc.opts, (v) => { gen.dad = v; })),
        presets,
        el('div', { class: 'gen-main' }, genPunnett(sc, X),
          el('div', { class: 'gen-side' }, el('h3', {}, 'Ergebnis'), el('p', { class: 'gen-ratio' }, genRatio(X.ph).map((r) => r[1]).join(' : ')), bars,
            el('p', { class: 'muted small' }, 'Genotypen: ', genRatio(X.geno).map((r) => `${r[1]} ${r[0]}`).join(' : ')),
            el('p', { class: 'muted small' }, `Keimzellen Mutter: ${X.gm.join(', ')} · Vater: ${X.gd.join(', ')}`))));
      return;
    }
    if (gen.done) return bioResult(card, head, gen.right, 10, 'gen', 'Genetik', () => { Object.assign(gen, { n: 0, right: 0, seen: [], done: false, q: null }); draw(); });
    if (!gen.q) { gen.q = bioPickNew('bio3:gen', genQuestion, (x) => x.key, gen.seen); gen.picked = null; gen.fill = null; gen.msg = null; }
    const q = gen.q, fb = el('div', { class: 'nq-fb' });
    if (gen.picked && gen.msg) { fb.textContent = gen.msg.t; fb.className = `nq-fb ${gen.msg.ok ? 'ok' : 'bad'}`; }
    const finish = (ok, msg) => {
      gen.n++; if (ok) { gen.right++; buzz?.(8); } else buzz?.([20, 40, 20]);
      gen.msg = { ok, t: msg }; draw();
      setTimeout(() => { if (!card.isConnected || gen.part !== 'quiz') return; if (gen.n >= 10) gen.done = true; else gen.q = null; draw(); }, ok ? 1500 : 3200);
    };
    if (q.kind === 'fill') {
      const sc = GEN_SC[q.k], X = genCross(sc, q.mom, q.dad), choices = [...new Set(sc.opts)];
      gen.fill = gen.fill || X.cells.map((r) => r.map(() => null));
      let locked = gen.picked != null;
      const table = genPunnett(sc, X, { cell: (c, i, j) => {
        const v = gen.fill[i][j], show = locked ? c.geno : v;
        return el('td', { class: `gen-cell fill ${locked ? (v === c.geno ? 'ok' : 'bad') : ''}`, style: show && !locked ? '' : `--gc:${locked ? sc.col[c.ph] : 'transparent'}`, onclick: () => { if (locked) return; const k = choices.indexOf(v); gen.fill[i][j] = choices[(k + 1) % choices.length]; draw(); } }, el('b', {}, show || '?'), locked ? el('small', {}, c.ph) : null);
      } });
      const check = el('button', { class: 'btn primary', disabled: gen.fill.flat().some((x) => !x) || locked ? '' : null, onclick: () => {
        gen.picked = 'done'; const ok = X.cells.every((r, i) => r.every((c, j) => c.geno === gen.fill[i][j]));
        finish(ok, ok ? 'Perfekt ausgefüllt! ⭐' : 'Nicht ganz. Die richtigen Genotypen stehen jetzt in der Tabelle.');
      } }, '✓ Prüfen');
      bioPut(card, head, el('p', { class: 'mq-q center' }, `Fülle das Kreuzungsschema aus: ${q.mom} × ${q.dad}`), el('p', { class: 'muted small center' }, `${sc.name}. Tippe auf ein Feld, um den Genotyp zu wählen.`), table, el('div', { class: 'row gap wrap en-ctrl' }, check), fb, b3Stats(gen.n - (gen.picked ? 1 : 0), gen.right, bioBest('gen')));
      return;
    }
    const opts = el('div', { class: 'geo-opts gen-opts' }, q.opts.map((o) => el('button', { class: `geo-opt ${gen.picked ? (o === q.ans ? 'ok' : o === gen.picked ? 'bad' : '') : ''}`, onclick: () => {
      if (gen.picked) return; gen.picked = o; const ok = o === q.ans; finish(ok, ok ? 'Richtig! ⭐' : `Richtig wäre: ${q.ans}`);
    } }, o)));
    const help = q.k && q.kind === 'frac' ? el('details', { class: 'gen-help' }, el('summary', {}, '💡 Kreuzungsschema zeigen'), genPunnett(GEN_SC[q.k], genCross(GEN_SC[q.k], q.mom, q.dad))) : null;
    bioPut(card, head, el('p', { class: 'mq-q' }, q.text), opts, help, fb, b3Stats(gen.n - (gen.picked ? 1 : 0), gen.right, bioBest('gen')));
  };
  draw();
  return card;
}

/* =====================  🧵 DNA  ===================== */
const DNA_B = 'UCAG', DNA_CODE = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
const DNA_AA = { F: ['Phe', 'Phenylalanin'], L: ['Leu', 'Leucin'], S: ['Ser', 'Serin'], Y: ['Tyr', 'Tyrosin'], '*': ['Stopp', 'Stoppcodon'], C: ['Cys', 'Cystein'], W: ['Trp', 'Tryptophan'], P: ['Pro', 'Prolin'], H: ['His', 'Histidin'], Q: ['Gln', 'Glutamin'], R: ['Arg', 'Arginin'], I: ['Ile', 'Isoleucin'], M: ['Met', 'Methionin (Start)'], T: ['Thr', 'Threonin'], N: ['Asn', 'Asparagin'], K: ['Lys', 'Lysin'], V: ['Val', 'Valin'], A: ['Ala', 'Alanin'], D: ['Asp', 'Asparaginsäure'], E: ['Glu', 'Glutaminsäure'], G: ['Gly', 'Glycin'] };
const dnaAA = (c) => DNA_CODE[16 * DNA_B.indexOf(c[0]) + 4 * DNA_B.indexOf(c[1]) + DNA_B.indexOf(c[2])];
const dnaComp = { A: 'T', T: 'A', G: 'C', C: 'G' }, rnaFromTemplate = { A: 'U', T: 'A', G: 'C', C: 'G' };
function dnaRandomMrna(nCod = 4) {
  const sense = []; for (let i = 0; i < 64; i++) { const c = DNA_B[i >> 4] + DNA_B[(i >> 2) & 3] + DNA_B[i & 3]; if (DNA_CODE[i] !== '*' && c !== 'AUG') sense.push(c); }
  return ['AUG', ...[...Array(nCod)].map(() => b3Pick(sense)), b3Pick(['UAA', 'UAG', 'UGA'])].join('');
}
function dnaTranslate(m) { const out = []; let i = m.indexOf('AUG'); if (i < 0) return out; for (; i + 2 < m.length; i += 3) { const a = dnaAA(m.slice(i, i + 3)); if (a === '*') { out.push('*'); break; } out.push(a); } return out; }
const dnaChain = (aas, ref) => el('div', { class: 'dna-chain' }, aas.map((a, i) => el('span', { class: `dna-aa ${a === '*' ? 'stop' : ''} ${ref && ref[i] !== a ? 'diff' : ''}`, title: DNA_AA[a][1] }, DNA_AA[a][0])));
function dnaTable(hl) {
  const t = el('table', { class: 'dna-code' });
  t.append(el('tr', {}, el('th', {}, '1. \\ 2.'), ...[...DNA_B].map((b) => el('th', {}, b))));
  for (const a of DNA_B) t.append(el('tr', {}, el('th', {}, a), ...[...DNA_B].map((b) => el('td', {}, [...DNA_B].map((c) => { const cod = a + b + c; return el('div', { class: `dna-cod ${hl === cod ? 'hl' : ''}` }, el('code', {}, cod), ' ', DNA_AA[dnaAA(cod)][0]); })))));
  return el('details', { class: 'dna-code-wrap', open: hl ? '' : null }, el('summary', {}, '📖 Code-Tabelle (genetischer Code)'), el('div', { class: 'dna-code-scroll' }, t));
}
const dnaRow = (label, seq, cls, opts = {}) => el('div', { class: `dna-row ${cls}` }, el('span', { class: 'dna-lab' }, label), el('div', { class: 'dna-seq' }, [...seq].map((b, i) => el(opts.tap ? 'button' : 'span', { class: `dna-b b-${b} ${opts.cur === i ? 'cur' : ''} ${opts.mark?.has(i) ? 'mark' : ''} ${(i % 3 === 2 && opts.codons) ? 'gap' : ''}`, onclick: opts.tap ? () => opts.tap(i) : null }, b))), opts.end ? el('span', { class: 'dna-lab' }, opts.end) : null);
const dna = { part: localStorage.getItem('schulplaner.bio3.dnapart') || 'synth', m: null, typed: '', step: 1, aaPick: [], err: 0, opts: null,
  mut: { orig: null, cur: null, tool: 'sub', ins: 'A' }, q: null, n: 0, right: 0, seen: [], done: false, picked: null };
function dnaNew() { dna.m = dnaRandomMrna(3 + Math.floor(Math.random() * 3)); dna.typed = ''; dna.step = 1; dna.aaPick = []; dna.err = 0; dna.opts = null; }
function dnaMutClass(o, m) {
  const A = dnaTranslate(o), B = dnaTranslate(m);
  if (o.length !== m.length && Math.abs(o.length - m.length) % 3) return ['Rasterschub-Mutation', 'Durch das Einfügen oder Löschen verschiebt sich das Leseraster. Ab dieser Stelle werden alle Codons anders gelesen. Das Protein ist meist völlig unbrauchbar.'];
  if (A.join('') === B.join('')) return o === m ? ['Keine Mutation', 'Verändere eine Base, um zu sehen, was passiert.'] : ['Stumme Mutation', 'Die Base hat sich geändert, aber das neue Codon steht für dieselbe Aminosäure (der Code ist redundant). Das Protein bleibt gleich.'];
  const si = B.indexOf('*');
  if (si >= 0 && si < A.length - 1) return ['Nonsense-Mutation', 'Es ist ein Stoppcodon entstanden. Das Protein wird zu früh abgebrochen und ist meist funktionslos.'];
  return ['Missense-Mutation', 'Eine Aminosäure wurde gegen eine andere ausgetauscht. Je nachdem, wo das passiert, ändert sich die Funktion wenig oder stark (z. B. Sichelzellanämie).'];
}
function dnaMutQuestion() {
  const o = dnaRandomMrna(5); let m, type;
  for (let t = 0; t < 200; t++) {
    const want = b3Pick(['Stumme Mutation', 'Missense-Mutation', 'Nonsense-Mutation', 'Rasterschub-Mutation']);
    const i = 3 + Math.floor(Math.random() * (o.length - 6));
    if (want === 'Rasterschub-Mutation') m = Math.random() < 0.5 ? o.slice(0, i) + o.slice(i + 1) : o.slice(0, i) + b3Pick([...DNA_B]) + o.slice(i);
    else m = o.slice(0, i) + b3Pick([...DNA_B].filter((b) => b !== o[i])) + o.slice(i + 1);
    type = dnaMutClass(o, m)[0];
    if (type === want) break;
  }
  return { o, m, ans: type, key: o + m };
}
function dnaCard() {
  const card = el('div', { class: 'card nq-card en-card bio-card b3-card' });
  const draw = () => {
    const head = el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '🧵 DNA und Proteine'), b3Seg([['synth', '🏭 Proteinbiosynthese'], ['mut', '⚡ Mutationen'], ['quiz', '🎯 Detektiv']], dna.part, (k) => { dna.part = k; localStorage.setItem('schulplaner.bio3.dnapart', k); draw(); }));
    if (dna.part === 'synth') {
      if (!dna.m) dnaNew();
      const m = dna.m, tmpl = [...m].map((b) => ({ U: 'A', A: 'T', G: 'C', C: 'G' })[b]).join(''), coding = m.replace(/U/g, 'T');
      const fb = el('div', { class: 'nq-fb' });
      const rows = [dnaRow('Codogener Strang 3′', tmpl, 'tmpl', { cur: dna.step === 1 ? dna.typed.length : -1, codons: true, end: '5′' })];
      if (dna.step === 1) {
        rows.push(dnaRow('mRNA 5′', dna.typed + '·'.repeat(m.length - dna.typed.length), 'mrna', { codons: true, end: '3′' }));
        const add = (b) => {
          const need = m[dna.typed.length];
          if (b !== need) { dna.err++; buzz?.([20, 40, 20]); fb.textContent = `${b} passt nicht zu ${tmpl[dna.typed.length]}. Denk an die Basenpaarung: A–U, T–A, G–C, C–G.`; fb.className = 'nq-fb bad'; return; }
          dna.typed += b; buzz?.(3);
          if (dna.typed.length === m.length) { dna.step = 2; draw(); return; }
          draw();
        };
        bioPut(card, head, el('p', { class: 'mq-q' }, '1️⃣ Transkription: Baue die mRNA'), el('p', { class: 'muted small' }, 'Die RNA-Polymerase liest den codogenen Strang von 3′ nach 5′ und baut die mRNA von 5′ nach 3′. Tippe die passende Base zur markierten DNA-Base. In der RNA steht U (Uracil) statt T.'),
          el('div', { class: 'dna-box' }, ...rows), el('div', { class: 'row gap wrap en-ctrl dna-keys' }, [...'AUGC'].map((b) => el('button', { class: `btn dna-key b-${b}`, onclick: () => add(b) }, b))), fb,
          el('p', { class: 'muted small' }, `Fehler: ${dna.err}`));
        return;
      }
      rows.push(dnaRow('mRNA 5′', m, 'mrna', { codons: true, end: '3′' }));
      const nCod = m.length / 3, ci = dna.aaPick.length;
      if (dna.step === 2) {
        const cod = m.slice(ci * 3, ci * 3 + 3), a = dnaAA(cod);
        if (!dna.opts || dna.opts.ci !== ci) { const wrong = b3Mix(Object.keys(DNA_AA).filter((x) => x !== a)).slice(0, 3); dna.opts = { ci, list: b3Mix([a, ...wrong]) }; }
        const pick = (x) => {
          if (x !== a) { dna.err++; buzz?.([20, 40, 20]); fb.textContent = `Nein, ${cod} steht nicht für ${DNA_AA[x][1]}. Schau in die Code-Tabelle: 1. Base links, 2. Base oben, 3. Base im Feld.`; fb.className = 'nq-fb bad'; return; }
          dna.aaPick.push(a); buzz?.(5);
          if (a === '*' || dna.aaPick.length >= nCod) { dna.step = 3; if (typeof earn === 'function') earn(dna.err === 0 ? 4 : 2, 'Proteinbiosynthese', null); if (dna.err === 0) confetti?.(40); }
          draw();
        };
        bioPut(card, head, el('p', { class: 'mq-q' }, `2️⃣ Translation: Codon ${ci + 1} von ${nCod}`), el('p', { class: 'muted small' }, 'Am Ribosom wird die mRNA in Dreiergruppen (Codons) gelesen. Die tRNA bringt die passende Aminosäure. Welche Aminosäure gehört zu diesem Codon?'),
          el('div', { class: 'dna-box' }, ...rows, el('div', { class: 'dna-row' }, el('span', { class: 'dna-lab' }, 'Protein'), dnaChain(dna.aaPick))),
          el('p', { class: 'dna-codon center' }, 'Codon: ', el('code', {}, cod)),
          el('div', { class: 'geo-opts' }, dna.opts.list.map((x) => el('button', { class: 'geo-opt', onclick: () => pick(x) }, x === '*' ? '⛔ Stopp' : `${DNA_AA[x][0]} · ${DNA_AA[x][1]}`))), fb, dnaTable(cod));
        return;
      }
      bioPut(card, head, el('p', { class: 'mq-q' }, '3️⃣ Fertig: Das Protein ist gebaut! 🎉'),
        el('div', { class: 'dna-box' }, dnaRow('Codierender Strang 5′', coding, 'cod', { codons: true, end: '3′' }), ...rows, el('div', { class: 'dna-row' }, el('span', { class: 'dna-lab' }, 'Protein'), dnaChain(dna.aaPick))),
        el('p', { class: `nq-fb ${dna.err ? '' : 'ok'}` }, dna.err ? `Geschafft mit ${dna.err} Fehler(n).` : 'Ohne Fehler, stark! ⭐'),
        el('p', { class: 'muted small' }, 'Merke: Start ist immer AUG (Methionin). Bei einem Stoppcodon (UAA, UAG, UGA) löst sich das Protein vom Ribosom. Ab Klasse 10 auch wichtig: Mehrere Codons können für dieselbe Aminosäure stehen (der Code ist redundant).'),
        el('button', { class: 'btn primary', onclick: () => { dnaNew(); draw(); } }, '🔁 Neues Gen'));
      return;
    }
    if (dna.part === 'mut') {
      const M = dna.mut; if (!M.orig) { M.orig = dnaRandomMrna(5); M.cur = M.orig; }
      const [cls, why] = dnaMutClass(M.orig, M.cur);
      const tap = (i) => {
        if (M.tool === 'sub') { const b = M.cur[i], nb = DNA_B[(DNA_B.indexOf(b) + 1) % 4]; M.cur = M.cur.slice(0, i) + nb + M.cur.slice(i + 1); }
        else if (M.tool === 'ins') M.cur = M.cur.slice(0, i) + M.ins + M.cur.slice(i);
        else if (M.cur.length > 6) M.cur = M.cur.slice(0, i) + M.cur.slice(i + 1);
        buzz?.(4); draw();
      };
      const diff = new Set(); for (let i = 0; i < M.cur.length; i++) if (M.cur[i] !== M.orig[i]) diff.add(i);
      const A = dnaTranslate(M.orig), B = dnaTranslate(M.cur);
      bioPut(card, head,
        el('p', { class: 'muted small' }, 'Wähle ein Werkzeug und tippe auf eine Base der veränderten mRNA. Unten siehst du sofort, was mit dem Protein passiert.'),
        el('div', { class: 'row gap wrap en-ctrl' }, b3Seg([['sub', '🔄 Austauschen'], ['ins', '➕ Einfügen'], ['del', '✂️ Löschen']], M.tool, (k) => { M.tool = k; draw(); }),
          M.tool === 'ins' ? b3Seg([...'AUGC'].map((b) => [b, b]), M.ins, (k) => { M.ins = k; draw(); }) : null),
        el('div', { class: 'dna-box' }, dnaRow('Original-mRNA', M.orig, 'mrna', { codons: true }), el('div', { class: 'dna-row' }, el('span', { class: 'dna-lab' }, 'Protein'), dnaChain(A)),
          dnaRow('Veränderte mRNA', M.cur, 'mrna mut', { codons: true, tap, mark: diff }), el('div', { class: 'dna-row' }, el('span', { class: 'dna-lab' }, 'Protein'), dnaChain(B, A))),
        el('div', { class: `dna-verdict ${cls === 'Keine Mutation' ? '' : cls === 'Stumme Mutation' ? 'ok' : 'bad'}` }, el('b', {}, cls), el('p', {}, why)),
        el('div', { class: 'row gap wrap en-ctrl' }, el('button', { class: 'btn', onclick: () => { M.cur = M.orig; draw(); } }, '↺ Zurücksetzen'), el('button', { class: 'btn', onclick: () => { M.orig = dnaRandomMrna(5); M.cur = M.orig; draw(); } }, '🔁 Neues Gen')), dnaTable());
      return;
    }
    if (dna.done) return bioResult(card, head, dna.right, 10, 'dna', 'Mutationen', () => { Object.assign(dna, { n: 0, right: 0, seen: [], done: false, q: null }); draw(); });
    if (!dna.q) { dna.q = bioPickNew('bio3:dna', dnaMutQuestion, (x) => x.key, dna.seen); dna.picked = null; }
    const q = dna.q, A = dnaTranslate(q.o), B = dnaTranslate(q.m), fb = el('div', { class: 'nq-fb' });
    const diff = new Set(); for (let i = 0; i < q.m.length; i++) if (q.m[i] !== q.o[i]) diff.add(i);
    const types = ['Stumme Mutation', 'Missense-Mutation', 'Nonsense-Mutation', 'Rasterschub-Mutation'];
    if (dna.picked) { const ok = dna.picked === q.ans; fb.textContent = ok ? `Richtig! ${dnaMutClass(q.o, q.m)[1]}` : `Das ist eine ${q.ans}. ${dnaMutClass(q.o, q.m)[1]}`; fb.className = `nq-fb ${ok ? 'ok' : 'bad'}`; }
    bioPut(card, head, el('p', { class: 'mq-q' }, 'Welche Mutation liegt vor?'),
      el('div', { class: 'dna-box' }, dnaRow('Original', q.o, 'mrna', { codons: true }), dna.picked ? el('div', { class: 'dna-row' }, el('span', { class: 'dna-lab' }, 'Protein'), dnaChain(A)) : null,
        dnaRow('Mutiert', q.m, 'mrna mut', { codons: true, mark: diff }), dna.picked ? el('div', { class: 'dna-row' }, el('span', { class: 'dna-lab' }, 'Protein'), dnaChain(B, A)) : null),
      el('div', { class: 'geo-opts' }, types.map((t) => el('button', { class: `geo-opt ${dna.picked ? (t === q.ans ? 'ok' : t === dna.picked ? 'bad' : '') : ''}`, onclick: () => {
        if (dna.picked) return; dna.picked = t; dna.n++; const ok = t === q.ans; if (ok) { dna.right++; buzz?.(8); } else buzz?.([20, 40, 20]); draw();
        setTimeout(() => { if (!card.isConnected || dna.part !== 'quiz') return; if (dna.n >= 10) dna.done = true; else dna.q = null; draw(); }, ok ? 2200 : 4200);
      } }, t))), fb, dnaTable(), b3Stats(dna.n - (dna.picked ? 1 : 0), dna.right, bioBest('dna')));
  };
  draw();
  return card;
}

/* =====================  🔬 ZELLTEILUNG  ===================== */
// 8 Chromatiden: langes (L) und kurzes (S) Chromosom, von Mutter (m, rot) und Vater (p, blau), Schwesterchromatiden a und b
const MZ_IDS = ['Lma', 'Lmb', 'Lpa', 'Lpb', 'Sma', 'Smb', 'Spa', 'Spb'];
const MZ_COL = { m: '#e57373', p: '#64b5f6' };
const mzPair = (id, x, y, rot = 0) => ({ [`${id}a`]: [x - 6, y, rot], [`${id}b`]: [x + 6, y, rot] });
const mzTet = (x, y, first, second) => ({ ...mzPair(first, x - 12.5, y), ...mzPair(second, x + 12.5, y) });
const MZ_CELL1 = '<ellipse cx="300" cy="170" rx="235" ry="140" class="mz-cell"/>';
const MZ_CELL2 = '<ellipse cx="160" cy="170" rx="125" ry="115" class="mz-cell"/><ellipse cx="440" cy="170" rx="125" ry="115" class="mz-cell"/>';
const MZ_PINCH = '<path d="M300,40 C190,20 65,60 65,170 C65,280 190,320 300,300 C410,320 535,280 535,170 C535,60 410,20 300,40 Z" class="mz-cell"/><path d="M300,40 L300,300" class="mz-furrow"/>';
const MZ_CELL4 = [95, 235, 365, 505].map((x) => `<circle cx="${x}" cy="170" r="64" class="mz-cell"/>`).join('');
const MZ_NUC = (x, y, r, dashed) => `<circle cx="${x}" cy="${y}" r="${r}" class="mz-nuc ${dashed ? 'dash' : ''}"/>`;
const MZ_CHROMATIN = '<path d="M250,140 q15,-25 30,0 t30,0 t30,0 M255,175 q12,20 25,0 t25,0 t25,0 M265,205 q10,-15 20,0 t20,0 t20,0" class="mz-chromatin"/>';
const MZ_SPINDLE = (poles, links) => links.map(([pi, x, y]) => `<line x1="${poles[pi][0]}" y1="${poles[pi][1]}" x2="${x}" y2="${y}" class="mz-spin"/>`).join('') + poles.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" class="mz-pole"/>`).join('');
const MZ_MITOSE = [
  { n: 'Interphase', t: 'Die DNA liegt als lockeres Chromatin im Zellkern. Vor der Teilung wird sie verdoppelt (Replikation): Jedes Chromosom besteht danach aus zwei identischen Schwesterchromatiden.', hide: true, bg: MZ_CELL1 + MZ_NUC(300, 170, 85) + MZ_CHROMATIN,
    pos: { ...mzPair('Lm', 270, 150), ...mzPair('Lp', 320, 150), ...mzPair('Sm', 280, 200), ...mzPair('Sp', 330, 200) } },
  { n: 'Prophase', t: 'Die Chromosomen verdichten sich und werden sichtbar (2 Chromatiden, verbunden am Centromer). Die Kernhülle löst sich auf, der Spindelapparat entsteht.', bg: MZ_CELL1 + MZ_NUC(300, 170, 85, true),
    pos: { ...mzPair('Lm', 255, 140, -20), ...mzPair('Lp', 335, 145, 25), ...mzPair('Sm', 275, 210, 40), ...mzPair('Sp', 345, 205, -35) } },
  { n: 'Metaphase', t: 'Die Chromosomen ordnen sich in der Mitte der Zelle an (Äquatorialebene). Die Spindelfasern sind an den Centromeren befestigt.', bgf: (P) => MZ_CELL1 + MZ_SPINDLE([[85, 170], [515, 170]], MZ_IDS.map((id) => [id.endsWith('a') ? 0 : 1, P[id][0], P[id][1]])),
    pos: { ...mzPair('Lm', 300, 75), ...mzPair('Lp', 300, 140), ...mzPair('Sm', 300, 205), ...mzPair('Sp', 300, 260) } },
  { n: 'Anaphase', t: 'Die Schwesterchromatiden werden getrennt und zu den beiden Zellpolen gezogen. Jede Seite bekommt eine vollständige Kopie.', bgf: (P) => MZ_CELL1 + MZ_SPINDLE([[85, 170], [515, 170]], MZ_IDS.map((id) => [id.endsWith('a') ? 0 : 1, P[id][0], P[id][1]])),
    pos: Object.fromEntries(MZ_IDS.map((id, i) => [id, [id.endsWith('a') ? 195 : 405, 85 + Math.floor(i / 2) * 60, 0]])) },
  { n: 'Telophase', t: 'An den Polen bilden sich neue Kernhüllen, die Chromosomen entspiralisieren sich. Die Zelle beginnt sich einzuschnüren.', bg: MZ_PINCH + MZ_NUC(165, 170, 72, true) + MZ_NUC(435, 170, 72, true),
    pos: Object.fromEntries(MZ_IDS.map((id, i) => [id, [(id.endsWith('a') ? 145 : 415) + (i % 4 > 1 ? 40 : 0), 130 + (Math.floor(i / 4)) * 70 + (i % 2) * 0, 0]])) },
  { n: 'Cytokinese', t: 'Das Zellplasma wird geteilt. Es entstehen zwei genetisch identische Tochterzellen mit je 4 Chromosomen (2n), wie die Mutterzelle.', bg: MZ_CELL2 + MZ_NUC(160, 170, 70) + MZ_NUC(440, 170, 70),
    pos: Object.fromEntries(MZ_IDS.map((id, i) => [id, [(id.endsWith('a') ? 135 : 415) + (i % 4 > 1 ? 45 : 0), 140 + Math.floor(i / 4) * 60, (i % 3 - 1) * 15]])) },
];
const MZ_MEIOSE = [
  { ...MZ_MITOSE[0], t: 'Wie bei der Mitose wird die DNA zuerst verdoppelt. Die Zelle ist diploid (2n = 4): Von jedem Chromosom gibt es eine Version von der Mutter (rot) und eine vom Vater (blau).' },
  { n: 'Prophase I', t: 'Die homologen Chromosomen (gleich lang, eins von Mutter, eins von Vater) legen sich aneinander: Es entstehen Tetraden. Dabei tauschen sie Stücke aus: Crossing-over. So entstehen neue Genkombinationen.', co: true, bg: MZ_CELL1 + MZ_NUC(300, 170, 90, true),
    pos: { ...mzTet(265, 150, 'Lm', 'Lp'), ...mzTet(340, 205, 'Sm', 'Sp') } },
  { n: 'Metaphase I', t: 'Die Paare (nicht einzelne Chromosomen!) ordnen sich in der Äquatorialebene an. Welches Chromosom nach links oder rechts zeigt, ist Zufall (zufällige Verteilung).', co: true, bgf: (P) => MZ_CELL1 + MZ_SPINDLE([[85, 170], [515, 170]], [['Lm', 0], ['Sp', 0], ['Lp', 1], ['Sm', 1]].map(([id, pi]) => [pi, (P[id + 'a'][0] + P[id + 'b'][0]) / 2, P[id + 'a'][1]])),
    pos: { ...mzTet(300, 120, 'Lm', 'Lp'), ...mzTet(300, 220, 'Sp', 'Sm') } },
  { n: 'Anaphase I', t: 'Die homologen Chromosomen werden getrennt. Die Schwesterchromatiden bleiben zusammen. Jede Seite bekommt nur noch ein Chromosom jedes Paares.', co: true, bgf: (P) => MZ_CELL1 + MZ_SPINDLE([[85, 170], [515, 170]], [['Lm', 0], ['Sp', 0], ['Lp', 1], ['Sm', 1]].map(([id, pi]) => [pi, (P[id + 'a'][0] + P[id + 'b'][0]) / 2, P[id + 'a'][1]])),
    pos: { ...mzPair('Lm', 195, 125), ...mzPair('Sp', 195, 215), ...mzPair('Lp', 405, 125), ...mzPair('Sm', 405, 215) } },
  { n: 'Telophase I', t: 'Zwei Zellen entstehen. Jede ist jetzt haploid (n = 2): ein langes und ein kurzes Chromosom, jeweils noch aus 2 Chromatiden.', co: true, bg: MZ_CELL2,
    pos: { ...mzPair('Lm', 145, 145), ...mzPair('Sp', 180, 195), ...mzPair('Lp', 425, 145), ...mzPair('Sm', 460, 195) } },
  { n: 'Metaphase II', t: 'Die zweite Teilung läuft ab wie eine Mitose: In beiden Zellen ordnen sich die Chromosomen in der Mitte an.', co: true, bgf: (P) => MZ_CELL2 + MZ_SPINDLE([[50, 170], [270, 170], [330, 170], [550, 170]], MZ_IDS.map((id) => [(id.slice(0, 2) === 'Lm' || id.slice(0, 2) === 'Sp' ? 0 : 2) + (id.endsWith('a') ? 0 : 1), P[id][0], P[id][1]])),
    pos: { ...mzPair('Lm', 160, 135), ...mzPair('Sp', 160, 205), ...mzPair('Lp', 440, 135), ...mzPair('Sm', 440, 205) } },
  { n: 'Anaphase II', t: 'Jetzt werden die Schwesterchromatiden getrennt und zu den Polen gezogen.', co: true, bgf: (P) => MZ_CELL2 + MZ_SPINDLE([[50, 170], [270, 170], [330, 170], [550, 170]], MZ_IDS.map((id) => [(id.slice(0, 2) === 'Lm' || id.slice(0, 2) === 'Sp' ? 0 : 2) + (id.endsWith('a') ? 0 : 1), P[id][0], P[id][1]])),
    pos: { Lma: [100, 135, 0], Lmb: [220, 135, 0], Spa: [100, 205, 0], Spb: [220, 205, 0], Lpa: [380, 135, 0], Lpb: [500, 135, 0], Sma: [380, 205, 0], Smb: [500, 205, 0] } },
  { n: 'Telophase II', t: 'Es entstehen 4 haploide Keimzellen (Eizellen oder Spermien). Durch Crossing-over und zufällige Verteilung ist jede genetisch anders. Bei der Befruchtung entsteht wieder ein diploider Satz.', co: true, bg: MZ_CELL4,
    pos: { Lma: [85, 155, -10], Spa: [108, 185, 15], Lmb: [225, 155, 10], Spb: [248, 185, -15], Lpa: [355, 155, -10], Sma: [378, 185, 15], Lpb: [495, 155, 10], Smb: [518, 185, -15] } },
];
const mz = { kind: localStorage.getItem('schulplaner.bio3.mzkind') || 'mitose', i: 0, play: false, part: 'view', q: null, n: 0, right: 0, seen: [], done: false, picked: null };
function mzView(phases, idx, { anim = true } = {}) {
  const ph = phases[idx];
  const wrap = el('div', { class: 'mz-view' });
  const chromatid = (id) => {
    const L = id[0] === 'L' ? 56 : 36, own = MZ_COL[id[1]], other = MZ_COL[id[1] === 'm' ? 'p' : 'm'];
    // Crossing-over: Chromatid b des mütterlichen und a des väterlichen tauschen ihre Spitzen
    const swapped = (id[1] === 'm' && id[2] === 'b') || (id[1] === 'p' && id[2] === 'a');
    return `<g class="mz-chr" data-id="${id}"><rect x="-5.5" y="${-L / 2}" width="11" height="${L}" rx="5.5" fill="${own}" stroke="#0003"/><rect class="mz-tip" x="-5.5" y="${-L / 2}" width="11" height="${L * 0.32}" rx="5.5" fill="${other}" opacity="0"/><circle cy="0" r="4" class="mz-cen"/></g>`;
  };
  wrap.innerHTML = `<svg viewBox="0 0 600 340" class="mz-svg" role="img" aria-label="${ph.n}"><g class="mz-bg"></g><g class="mz-chrs">${MZ_IDS.map(chromatid).join('')}</g></svg>`;
  const apply = (k, instant) => {
    const p = phases[k], bg = wrap.querySelector('.mz-bg');
    bg.innerHTML = p.bgf ? p.bgf(p.pos) : p.bg;
    for (const g of wrap.querySelectorAll('.mz-chr')) {
      const id = g.dataset.id, [x, y, r] = p.pos[id] || [300, 170, 0];
      g.style.transition = instant ? 'none' : '';
      g.style.transform = `translate(${x}px, ${y}px) rotate(${r}deg)`;
      g.style.opacity = p.hide ? '0' : '1';
      const swapped = (id[1] === 'm' && id[2] === 'b') || (id[1] === 'p' && id[2] === 'a');
      g.querySelector('.mz-tip').setAttribute('opacity', p.co && swapped ? '1' : '0');
    }
  };
  apply(anim && idx > 0 ? idx - 1 : idx, true);
  if (anim && idx > 0) requestAnimationFrame(() => requestAnimationFrame(() => apply(idx, false)));
  return wrap;
}
function mzCard() {
  const card = el('div', { class: 'card nq-card en-card bio-card b3-card' });
  let timer = null, lastIdx = -1;
  const draw = () => {
    clearTimeout(timer);
    const phases = mz.kind === 'mitose' ? MZ_MITOSE : MZ_MEIOSE;
    const head = el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '🔬 Zellteilung'), b3Seg([['view', '▶️ Ansehen'], ['quiz', '🎯 Phasen-Quiz']], mz.part, (k) => { mz.part = k; mz.play = false; draw(); }));
    const kindSeg = b3Seg([['mitose', 'Mitose'], ['meiose', 'Meiose']], mz.kind, (k) => { mz.kind = k; mz.i = 0; mz.play = false; lastIdx = -1; localStorage.setItem('schulplaner.bio3.mzkind', k); mz.q = null; draw(); });
    if (mz.part === 'view') {
      mz.i = Math.max(0, Math.min(phases.length - 1, mz.i));
      const ph = phases[mz.i], view = mzView(phases, mz.i, { anim: lastIdx === mz.i - 1 }); lastIdx = mz.i;
      const strip = el('div', { class: 'mz-strip' }, phases.map((p, k) => el('button', { class: `mz-step ${k === mz.i ? 'active' : ''} ${k < mz.i ? 'done' : ''}`, onclick: () => { mz.i = k; mz.play = false; draw(); } }, p.n)));
      bioPut(card, head, el('div', { class: 'row gap wrap' }, kindSeg), strip, view,
        el('div', { class: 'mz-text' }, el('h3', {}, `${mz.i + 1}. ${ph.n}`), el('p', {}, ph.t)),
        el('div', { class: 'row gap wrap en-ctrl' },
          el('button', { class: 'btn', disabled: mz.i === 0 ? '' : null, onclick: () => { mz.i--; mz.play = false; draw(); } }, '‹ Zurück'),
          el('button', { class: 'btn primary', onclick: () => { mz.play = !mz.play; if (mz.play && mz.i >= phases.length - 1) { mz.i = 0; lastIdx = -1; } draw(); } }, mz.play ? '⏸ Pause' : '▶ Abspielen'),
          el('button', { class: 'btn', disabled: mz.i >= phases.length - 1 ? '' : null, onclick: () => { mz.i++; mz.play = false; draw(); } }, 'Weiter ›')),
        el('p', { class: 'muted small center' }, '🔴 von der Mutter · 🔵 vom Vater · Ein Stäbchen = ein Chromatid, der Punkt = Centromer'),
        mz.kind === 'meiose' ? el('p', { class: 'small ch-fact' }, '💡 Unterschied: Mitose → 2 gleiche Zellen (2n), für Wachstum und Heilung. Meiose → 4 verschiedene Keimzellen (n), für die Fortpflanzung.') : null);
      if (mz.play) timer = setTimeout(() => { if (!card.isConnected || !mz.play) return; if (mz.i < phases.length - 1) { mz.i++; draw(); } else { mz.play = false; draw(); } }, 3200);
      return;
    }
    if (mz.done) return bioResult(card, head, mz.right, 10, 'mz', 'Zellteilung', () => { Object.assign(mz, { n: 0, right: 0, seen: [], done: false, q: null }); draw(); });
    if (!mz.q) {
      mz.q = bioPickNew('bio3:mz', () => { const k = b3Pick(['mitose', 'meiose']), P = k === 'mitose' ? MZ_MITOSE : MZ_MEIOSE, i = 1 + Math.floor(Math.random() * (P.length - 1)); return { k, i, ans: P[i].n, opts: b3Mix([P[i].n, ...b3Mix(P.slice(1).map((x) => x.n).filter((x) => x !== P[i].n)).slice(0, 3)]) }; }, (x) => `${x.k}:${x.i}`, mz.seen);
      mz.picked = null;
    }
    const q = mz.q, P = q.k === 'mitose' ? MZ_MITOSE : MZ_MEIOSE, fb = el('div', { class: 'nq-fb' });
    if (mz.picked) { const ok = mz.picked === q.ans; fb.textContent = ok ? `Richtig! ${P[q.i].t}` : `Das ist die ${q.ans}. ${P[q.i].t}`; fb.className = `nq-fb ${ok ? 'ok' : 'bad'}`; }
    bioPut(card, head, el('p', { class: 'mq-q center' }, `Welche Phase der ${q.k === 'mitose' ? 'Mitose' : 'Meiose'} ist das?`), mzView(P, q.i, { anim: false }),
      el('div', { class: 'geo-opts' }, q.opts.map((o) => el('button', { class: `geo-opt ${mz.picked ? (o === q.ans ? 'ok' : o === mz.picked ? 'bad' : '') : ''}`, onclick: () => {
        if (mz.picked) return; mz.picked = o; mz.n++; const ok = o === q.ans; if (ok) { mz.right++; buzz?.(8); } else buzz?.([20, 40, 20]); draw();
        setTimeout(() => { if (!card.isConnected || mz.part !== 'quiz') return; if (mz.n >= 10) mz.done = true; else mz.q = null; draw(); }, ok ? 1800 : 3600);
      } }, o))), fb, b3Stats(mz.n - (mz.picked ? 1 : 0), mz.right, bioBest('mz')));
  };
  draw();
  return card;
}

/* =====================  🦊 ÖKOLOGIE: Räuber-Beute  ===================== */
const oek = { a: 0.8, b: 0.04, e: 0.01, d: 0.4, N0: 60, P0: 15, hunt: false, mean: true };
function oekSim(p) {
  const f = (N, P) => [p.a * N - p.b * N * P, p.e * N * P - p.d * P];
  let N = p.N0, P = p.P0; const dt = 0.02, out = [[0, N, P]];
  for (let k = 1; k <= 4000; k++) {
    const t = k * dt;
    const [a1, b1] = f(N, P), [a2, b2] = f(N + a1 * dt / 2, P + b1 * dt / 2), [a3, b3] = f(N + a2 * dt / 2, P + b2 * dt / 2), [a4, b4] = f(N + a3 * dt, P + b3 * dt);
    N = Math.max(0, N + (dt / 6) * (a1 + 2 * a2 + 2 * a3 + a4)); P = Math.max(0, P + (dt / 6) * (b1 + 2 * b2 + 2 * b3 + b4));
    if (p.hunt && Math.abs(t - 40) < dt / 2) { N *= 0.5; P *= 0.5; }
    if (k % 10 === 0) out.push([t, N, P]);
  }
  return out;
}
function oekCard() {
  const card = el('div', { class: 'card en-card bio-card b3-card' });
  const chartBox = el('div'), stats = el('div', { class: 'b3-facts' });
  const update = () => {
    const S = oekSim(oek), maxY = Math.max(20, ...S.map((r) => Math.max(r[1], r[2]))) * 1.1;
    const avg = (from, to, k) => { const r = S.filter((x) => x[0] >= from && x[0] < to); return r.reduce((s, x) => s + x[k], 0) / (r.length || 1); };
    const yStep = maxY > 200 ? 50 : maxY > 100 ? 25 : 10;
    chartBox.replaceChildren(b3Chart({ label: 'Räuber-Beute-Simulation', x: [0, 80], y: [0, maxY], xl: 'Zeit in Jahren', yl: 'Anzahl Tiere', xt: [0, 10, 20, 30, 40, 50, 60, 70, 80], yt: [...Array(Math.floor(maxY / yStep) + 1).keys()].map((i) => i * yStep),
      series: [{ name: 'Hasen', pts: S.map((r) => [r[0], r[1]]), cls: 's1' }, { name: 'Luchse', pts: S.map((r) => [r[0], r[2]]), cls: 's2' }],
      hl: oek.mean ? [{ y: oek.d / oek.e, label: `Ø Hasen ≈ ${Math.round(oek.d / oek.e)}` }, { y: oek.a / oek.b, label: `Ø Luchse ≈ ${Math.round(oek.a / oek.b)}` }] : [],
      vl: oek.hunt ? [{ x: 40, label: 'Jagd: beide −50 %' }] : [],
      tip: (t) => { const r = S.reduce((b, x) => (Math.abs(x[0] - t) < Math.abs(b[0] - t) ? x : b)); return `Jahr ${Math.round(r[0])}: ${Math.round(r[1])} Hasen, ${Math.round(r[2])} Luchse`; } }));
    stats.replaceChildren(
      el('div', {}, el('span', { class: 'muted small' }, 'Ø Hasen (vor/nach Jagd)'), el('b', {}, oek.hunt ? `${Math.round(avg(0, 40, 1))} → ${Math.round(avg(40, 80, 1))}` : `${Math.round(avg(0, 80, 1))}`)),
      el('div', {}, el('span', { class: 'muted small' }, 'Ø Luchse'), el('b', {}, oek.hunt ? `${Math.round(avg(0, 40, 2))} → ${Math.round(avg(40, 80, 2))}` : `${Math.round(avg(0, 80, 2))}`)),
      el('div', {}, el('span', { class: 'muted small' }, 'Höchststand Hasen'), el('b', {}, `${Math.round(Math.max(...S.map((r) => r[1])))}`)));
  };
  const sl = (label, key, min, max, step, fmt) => b3Slider(label, oek[key], min, max, step, fmt, (v) => { oek[key] = v; update(); });
  bioPut(card, el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '🦊 Räuber und Beute'), el('span', { class: 'muted small' }, 'Lotka-Volterra-Modell')),
    el('p', { class: 'muted small' }, 'Hasen vermehren sich, Luchse fressen Hasen. Verändere die Werte und beobachte, wie die Bestände schwanken. Tippe auf das Diagramm, um die Zahlen zu sehen.'),
    chartBox, stats,
    el('div', { class: 'b3-sliders' },
      sl('Vermehrung der Hasen', 'a', 0.3, 1.5, 0.05, (v) => b3Num(v, 2)), sl('Fressrate der Luchse', 'b', 0.01, 0.08, 0.005, (v) => b3Num(v, 3)),
      sl('Sterberate der Luchse', 'd', 0.1, 1, 0.05, (v) => b3Num(v, 2)), sl('Start: Hasen', 'N0', 5, 150, 5, (v) => v), sl('Start: Luchse', 'P0', 2, 60, 1, (v) => v)),
    el('div', { class: 'row gap wrap en-ctrl' },
      el('label', { class: 'switch-label small' }, el('input', { type: 'checkbox', checked: oek.hunt, onchange: (e) => { oek.hunt = e.target.checked; update(); } }), ' 🔫 Jagd im Jahr 40 (beide −50 %)'),
      el('label', { class: 'switch-label small' }, el('input', { type: 'checkbox', checked: oek.mean, onchange: (e) => { oek.mean = e.target.checked; update(); } }), ' Mittelwerte zeigen'),
      el('button', { class: 'btn small-btn', onclick: () => { Object.assign(oek, { a: 0.8, b: 0.04, e: 0.01, d: 0.4, N0: 60, P0: 15, hunt: false }); bioTabRefresh(); } }, '↺ Standard')),
    el('div', { class: 'b3-rules' },
      el('div', {}, el('b', {}, '1. Volterra-Regel'), el('p', { class: 'small' }, 'Die Bestände schwanken periodisch. Die Räuber folgen der Beute zeitlich versetzt: Erst gibt es viele Hasen, dann viele Luchse.')),
      el('div', {}, el('b', {}, '2. Volterra-Regel'), el('p', { class: 'small' }, 'Die Mittelwerte bleiben langfristig gleich, obwohl die Zahlen stark schwanken.')),
      el('div', {}, el('b', {}, '3. Volterra-Regel'), el('p', { class: 'small' }, 'Werden beide gleich stark dezimiert (z. B. durch Jagd), erholt sich die Beute schneller als der Räuber. Schalte die Jagd ein und vergleiche!'))),
    el('p', { class: 'muted small' }, 'ℹ️ Das Modell ist vereinfacht: In der Natur spielen auch Nahrung der Beute, Krankheiten, Wetter und andere Räuber eine Rolle.'));
  update();
  return card;
}

/* =====================  🧪 LABOR: Enzyme, Nervenzelle, Fotosynthese  ===================== */
const ENZ = { amylase: { n: 'Amylase (Speichel)', T: 37, pH: 6.8 }, pepsin: { n: 'Pepsin (Magen)', T: 37, pH: 2 }, trypsin: { n: 'Trypsin (Dünndarm)', T: 37, pH: 8 } };
const lab = { part: localStorage.getItem('schulplaner.bio3.labpart') || 'enz', enz: 'amylase', T: 37, pH: 7, inh: 'none', stim: 50, ttx: false, trace: null, light: 40, co2: 0.04, temp: 25 };
const enzT = (T, o) => (T <= o ? Math.pow(2, (T - o) / 10) : Math.max(0, 1 - Math.pow((T - o) / 20, 2)));
const enzP = (p, o) => Math.exp(-Math.pow((p - o) / 1.6, 2));
function apTrace(stim, ttx) {
  const pts = [], th = 30, n = stim >= th && !ttx ? 1 + Math.min(3, Math.floor((stim - th) / 22)) : 0;
  const starts = [...Array(n).keys()].map((k) => 1 + k * 3.6);
  const v = (t) => {
    if (t < 1) return -70;
    const sub = -70 + Math.min(stim, th - 0.1) / th * 14 * Math.exp(-Math.max(0, t - 1.3) / 0.8) * Math.min(1, (t - 1) / 0.3);
    if (!n) return sub;
    for (const s of starts) {
      const u = t - s; if (u < 0 || u > 3.5) continue;
      if (u < 0.3) return -70 + (u / 0.3) * 15;
      if (u < 0.8) return -55 + ((u - 0.3) / 0.5) * 85;
      if (u < 1.7) return 30 - ((u - 0.8) / 0.9) * 110;
      return -80 + ((u - 1.7) / 1.8) * 10;
    }
    return -70;
  };
  for (let t = 0; t <= 14; t += 0.05) pts.push([t, v(t)]);
  return { pts, n };
}
const fotoRate = (L, C, T) => { const lim = Math.min(L * 0.25, (C / 0.04) * 8); return Math.max(0, lim * enzT(T, 30)); };
function labCard() {
  const card = el('div', { class: 'card en-card bio-card b3-card' });
  const draw = () => {
    const head = el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '🧪 Bio-Labor'), b3Seg([['enz', '🔑 Enzyme'], ['nerv', '⚡ Nervenzelle'], ['foto', '☀️ Fotosynthese']], lab.part, (k) => { lab.part = k; localStorage.setItem('schulplaner.bio3.labpart', k); draw(); }));
    if (lab.part === 'enz') {
      const E = ENZ[lab.enz], box = el('div', { class: 'b3-two' }), mmBox = el('div'), out = el('div', { class: 'b3-verdict' });
      const upd = () => {
        const act = enzT(lab.T, E.T) * enzP(lab.pH, E.pH) * 100;
        box.replaceChildren(
          el('div', {}, el('h3', { class: 'b3-h' }, `Aktivität und Temperatur (bei pH ${b3Num(lab.pH, 1)})`), b3Chart({ w: 420, h: 200, endLabels: false, label: 'Aktivität gegen Temperatur', x: [0, 80], y: [0, 105], xt: [0, 20, 40, 60, 80], yt: [0, 50, 100], fx: (t) => `${t} °C`, fy: (t) => `${t} %`, series: [{ name: 'Aktivität', pts: [...Array(81).keys()].map((t) => [t, enzT(t, E.T) * enzP(lab.pH, E.pH) * 100]) }], marker: { x: lab.T, y: act }, tip: (t) => `${Math.round(t)} °C: ${Math.round(enzT(t, E.T) * enzP(lab.pH, E.pH) * 100)} %` })),
          el('div', {}, el('h3', { class: 'b3-h' }, `Aktivität und pH-Wert (bei ${lab.T} °C)`), b3Chart({ w: 420, h: 200, endLabels: false, label: 'Aktivität gegen pH', x: [0, 14], y: [0, 105], xt: [0, 2, 4, 6, 8, 10, 12, 14], yt: [0, 50, 100], fy: (t) => `${t} %`, series: [{ name: 'Aktivität', pts: [...Array(141).keys()].map((k) => [k / 10, enzT(lab.T, E.T) * enzP(k / 10, E.pH) * 100]) }], marker: { x: lab.pH, y: act }, tip: (p) => `pH ${b3Num(p, 1)}: ${Math.round(enzT(lab.T, E.T) * enzP(p, E.pH) * 100)} %` })));
        const msg = lab.T > E.T + 12 ? `🔥 Bei ${lab.T} °C wird das Enzym denaturiert: Seine räumliche Struktur und damit das aktive Zentrum werden zerstört. Das ist nicht umkehrbar.`
          : lab.T < E.T - 15 ? '❄️ Kälte macht die Teilchen langsam: Enzym und Substrat treffen sich seltener. Das Enzym ist aber nicht kaputt (RGT-Regel: 10 °C mehr = etwa doppelt so schnell).'
            : Math.abs(lab.pH - E.pH) > 2.5 ? `⚗️ Der pH-Wert ${b3Num(lab.pH, 1)} passt nicht: Ladungen im aktiven Zentrum ändern sich, das Substrat passt nicht mehr richtig (Schlüssel-Schloss-Prinzip).`
              : '✅ Fast optimale Bedingungen: Das Substrat passt perfekt ins aktive Zentrum.';
        out.replaceChildren(el('div', { class: 'b3-big' }, `${Math.round(act)} %`), el('p', { class: 'small' }, msg));
        const S = [...Array(101).keys()].map((k) => k / 10), Km = 1.5, V = 100;
        const inh = lab.inh === 'comp' ? (s) => (V * s) / (Km * 4 + s) : lab.inh === 'non' ? (s) => (V / 2 * s) / (Km + s) : null;
        mmBox.replaceChildren(el('h3', { class: 'b3-h' }, 'Reaktionsgeschwindigkeit und Substratmenge'), b3Chart({ label: 'Michaelis-Menten', x: [0, 10], y: [0, 105], xl: 'Substratkonzentration', yl: 'Geschwindigkeit in %', xt: [0, 2, 4, 6, 8, 10], yt: [0, 25, 50, 75, 100],
          series: [{ name: 'ohne Hemmstoff', pts: S.map((s) => [s, (V * s) / (Km + s)]), cls: 's1' }, ...(inh ? [{ name: lab.inh === 'comp' ? 'kompetitiv' : 'allosterisch', pts: S.map((s) => [s, inh(s)]), cls: 's2' }] : [])],
          hl: [{ y: 50, label: '½ vmax' }], tip: (s) => `S = ${b3Num(s, 1)}: ${Math.round((V * s) / (Km + s))} %${inh ? ` / mit Hemmstoff ${Math.round(inh(s))} %` : ''}` }));
      };
      const enzSel = el('select', { class: 'song-sel', onchange: (e) => { lab.enz = e.target.value; draw(); } }, Object.entries(ENZ).map(([k, x]) => el('option', { value: k, selected: k === lab.enz ? '' : null }, x.n)));
      bioPut(card, head, el('div', { class: 'row gap wrap' }, enzSel, el('span', { class: 'muted small' }, `Optimum: ${E.T} °C, pH ${b3Num(E.pH, 1)}`)),
        el('div', { class: 'b3-sliders' }, b3Slider('Temperatur', lab.T, 0, 80, 1, (v) => `${v} °C`, (v) => { lab.T = v; upd(); }), b3Slider('pH-Wert', lab.pH, 0, 14, 0.1, (v) => b3Num(v, 1), (v) => { lab.pH = v; upd(); })),
        out, box,
        el('div', { class: 'row gap wrap' }, el('span', { class: 'small muted' }, 'Hemmstoff:'), b3Seg([['none', 'keiner'], ['comp', 'kompetitiv'], ['non', 'allosterisch']], lab.inh, (k) => { lab.inh = k; draw(); })), mmBox,
        el('p', { class: 'muted small' }, lab.inh === 'comp' ? 'Kompetitive Hemmung: Der Hemmstoff ähnelt dem Substrat und besetzt das aktive Zentrum. Mit viel Substrat wird er verdrängt, vmax wird trotzdem erreicht.' : lab.inh === 'non' ? 'Allosterische (nicht-kompetitive) Hemmung: Der Hemmstoff bindet woanders und verformt das Enzym. Auch viel Substrat hilft nicht, vmax sinkt.' : 'Mehr Substrat = schnellere Reaktion, bis alle Enzyme ausgelastet sind (Sättigung, vmax).'));
      upd();
      return;
    }
    if (lab.part === 'nerv') {
      const chartBox = el('div'), info = el('div', { class: 'b3-verdict' });
      const show = () => {
        const tr = lab.trace || { pts: [...Array(281).keys()].map((k) => [k * 0.05, -70]), n: 0 };
        chartBox.replaceChildren(b3Chart({ endLabels: false, label: 'Membranpotenzial', x: [0, 14], y: [-90, 40], xl: 'Zeit in ms', yl: 'Membranpotenzial in mV', xt: [0, 2, 4, 6, 8, 10, 12, 14], yt: [-80, -60, -40, -20, 0, 20, 40],
          series: [{ name: 'Potenzial', pts: tr.pts }], hl: [{ y: -55, label: 'Schwelle −55 mV' }, { y: -70, label: 'Ruhepotenzial −70 mV' }], tip: (t) => { const p = tr.pts.reduce((b, x) => (Math.abs(x[0] - t) < Math.abs(b[0] - t) ? x : b)); return `${b3Num(t, 1)} ms: ${Math.round(p[1])} mV`; } }));
        info.replaceChildren(lab.trace ? (tr.n ? el('p', {}, el('b', {}, `${tr.n} Aktionspotenzial${tr.n > 1 ? 'e' : ''}! `), tr.n > 1 ? 'Ein stärkerer Reiz erzeugt nicht höhere, sondern mehr Aktionspotenziale pro Zeit (Frequenzcodierung).' : 'Die Schwelle wurde überschritten: Das Aktionspotenzial läuft immer gleich hoch ab (Alles-oder-Nichts-Gesetz).')
          : el('p', {}, lab.ttx ? el('b', {}, '☠️ Tetrodotoxin (Kugelfischgift) blockiert die Na⁺-Kanäle. Es entsteht kein Aktionspotenzial, egal wie stark der Reiz ist. ') : el('b', {}, 'Unterschwellig: '), lab.ttx ? '' : 'Der Reiz war zu schwach, die Schwelle von −55 mV wurde nicht erreicht. Es entsteht nur ein kleines lokales Potenzial.')) : el('p', { class: 'muted' }, 'Stelle die Reizstärke ein und tippe auf „Reizen“.'));
      };
      const phases = el('div', { class: 'b3-rules' },
        el('div', {}, el('b', {}, '① Depolarisation'), el('p', { class: 'small' }, 'Spannungsgesteuerte Na⁺-Kanäle öffnen sich. Na⁺ strömt in die Zelle, das Innere wird positiv (bis etwa +30 mV).')),
        el('div', {}, el('b', {}, '② Repolarisation'), el('p', { class: 'small' }, 'Na⁺-Kanäle schließen, K⁺-Kanäle öffnen. K⁺ strömt hinaus, die Spannung sinkt wieder.')),
        el('div', {}, el('b', {}, '③ Hyperpolarisation'), el('p', { class: 'small' }, 'K⁺-Kanäle schließen langsam, kurz wird es negativer als −70 mV. In der Refraktärzeit ist kein neues Aktionspotenzial möglich. Die Na⁺/K⁺-Pumpe stellt das Ruhepotenzial wieder her.')));
      bioPut(card, head, el('p', { class: 'muted small' }, 'Simuliere ein Experiment an einem Axon: Reize die Nervenzelle und miss das Membranpotenzial.'),
        el('div', { class: 'b3-sliders' }, b3Slider('Reizstärke', lab.stim, 0, 100, 1, (v) => `${v} %`, (v) => { lab.stim = v; })),
        el('div', { class: 'row gap wrap en-ctrl' }, el('button', { class: 'btn primary', onclick: () => { lab.trace = apTrace(lab.stim, lab.ttx); buzz?.(6); show(); } }, '⚡ Reizen'),
          el('label', { class: 'switch-label small' }, el('input', { type: 'checkbox', checked: lab.ttx, onchange: (e) => { lab.ttx = e.target.checked; } }), ' ☠️ Tetrodotoxin zugeben')),
        chartBox, info, phases);
      show();
      return;
    }
    const chartBox = el('div'), out = el('div', { class: 'b3-verdict' });
    const upd = () => {
      const L = [...Array(101).keys()], resp = 2;
      const r = fotoRate(lab.light, lab.co2, lab.temp);
      chartBox.replaceChildren(b3Chart({ label: 'Fotosyntheserate', x: [0, 100], y: [-4, 22], xl: 'Lichtstärke in klx', yl: 'O₂-Abgabe (netto)', xt: [0, 20, 40, 60, 80, 100], yt: [0, 5, 10, 15, 20],
        series: [{ name: `${b3Num(lab.co2, 2)} % CO₂`, pts: L.map((l) => [l, fotoRate(l, lab.co2, lab.temp) - resp]), cls: 's1' }, { name: `${b3Num(Math.min(0.1, lab.co2 * 2), 2)} % CO₂`, pts: L.map((l) => [l, fotoRate(l, Math.min(0.1, lab.co2 * 2), lab.temp) - resp]), cls: 's2', dash: true }],
        hl: [{ y: 0, label: 'Kompensationspunkt: Fotosynthese = Zellatmung' }], marker: { x: lab.light, y: r - resp }, tip: (l) => `${Math.round(l)} klx: netto ${b3Num(fotoRate(l, lab.co2, lab.temp) - resp, 1)}` }));
      const lightLim = lab.light * 0.25 < (lab.co2 / 0.04) * 8;
      const msg = lab.temp > 40 ? '🔥 Zu heiß: Die Enzyme der Fotosynthese (z. B. RuBisCo) werden geschädigt.' : r - resp < 0 ? '🌑 Zu wenig Licht: Die Pflanze verbraucht durch Zellatmung mehr Sauerstoff, als sie bildet.'
        : lightLim ? '💡 Begrenzender Faktor: Licht. Mehr Licht steigert die Fotosynthese.' : '🫧 Begrenzender Faktor: CO₂. Mehr Licht bringt nichts mehr, aber mehr CO₂ schon (gestrichelte Kurve).';
      out.replaceChildren(el('div', { class: 'b3-big' }, b3Num(r - resp, 1)), el('p', { class: 'small' }, msg));
    };
    bioPut(card, head, el('p', { class: 'muted small' }, 'Wie schnell betreibt eine Wasserpest-Pflanze Fotosynthese? Verändere Licht, CO₂ und Temperatur und finde den begrenzenden Faktor (Minimumgesetz).'),
      el('div', { class: 'b3-sliders' }, b3Slider('Lichtstärke', lab.light, 0, 100, 1, (v) => `${v} klx`, (v) => { lab.light = v; upd(); }), b3Slider('CO₂-Gehalt', lab.co2, 0.01, 0.1, 0.01, (v) => `${b3Num(v, 2)} %`, (v) => { lab.co2 = v; upd(); }), b3Slider('Temperatur', lab.temp, 0, 45, 1, (v) => `${v} °C`, (v) => { lab.temp = v; upd(); })),
      out, chartBox, el('p', { class: 'muted small' }, 'Gleichung: 6 CO₂ + 6 H₂O → (Licht, Chlorophyll) → C₆H₁₂O₆ + 6 O₂. Normale Luft enthält etwa 0,04 % CO₂.'));
    upd();
  };
  draw();
  return card;
}

// Bereiche in der Biologie-Seite (ersetzt die einfachen Bilder durch die neuen Labore)
const BIO_EXTRA = { gen: genCard, dna: dnaCard, mitose: mzCard, oeko: oekCard, lab: labCard };
function bioTabRefresh() { bioForce = true; renderFach('bio'); }
if (typeof BIO_TABS !== 'undefined') BIO_TABS.splice(0, BIO_TABS.length, ['quiz', '📚 Quiz'], ['gen', '🧬 Genetik'], ['dna', '🧵 DNA'], ['mitose', '🔬 Zellteilung'], ['oeko', '🦊 Ökologie'], ['lab', '🧪 Labor']);
if (typeof bioTab !== 'undefined' && !['quiz', 'gen', 'dna', 'mitose', 'oeko', 'lab'].includes(bioTab)) bioTab = 'gen';
