/* Chemie Teil 2: 3D-Molekülformen (EPA-Modell) und Stoffreihen */

/* --- Atomdaten für 3D --- */
const C3_AT = {
  H: { c: '#f2f2f2', r: 0.31, vdw: 1.2, ve: 1 }, C: { c: '#3a3a3a', r: 0.76, vdw: 1.7, ve: 4 }, N: { c: '#3b6fe0', r: 0.71, vdw: 1.55, ve: 5 },
  O: { c: '#e53935', r: 0.66, vdw: 1.52, ve: 6 }, S: { c: '#f2c200', r: 1.05, vdw: 1.8, ve: 6 }, Cl: { c: '#2fae4a', r: 1.02, vdw: 1.75, ve: 7 },
  F: { c: '#9ad94f', r: 0.57, vdw: 1.47, ve: 7 }, B: { c: '#f4a3a3', r: 0.84, vdw: 1.9, ve: 3 },
};
const c3At = (s) => C3_AT[s] || C3_AT.C;

/* --- 3D-Koordinaten berechnen: Bindungslängen + Elektronenpaar-Abstoßung --- */
// atoms: ['C','H',...], bonds: [[a,b,o]], init: optional [[x,y,z]]
function c3Embed(atoms, bonds, init) {
  const n = atoms.length, pts = [], kind = [], parent = [];
  const nb = atoms.map(() => []);
  bonds.forEach(([a, b, o]) => { nb[a].push({ j: b, o }); nb[b].push({ j: a, o }); });
  for (let i = 0; i < n; i++) {
    const p = init?.[i] || [Math.random() * 3, Math.random() * 3, Math.random() * 3];
    pts.push([p[0], p[1], p[2] + (Math.random() - 0.5) * 0.2]); kind.push('a'); parent.push(-1);
  }
  // freie Elektronenpaare als unsichtbare Punkte
  const lp = atoms.map(() => []);
  atoms.forEach((s, i) => {
    if (s === 'H') return;
    const used = nb[i].reduce((t, x) => t + x.o, 0), k = Math.max(0, Math.floor((c3At(s).ve - used) / 2));
    for (let q = 0; q < k; q++) { const id = pts.length; const p = pts[i]; pts.push([p[0] + (Math.random() - 0.5), p[1] + (Math.random() - 0.5), p[2] + (Math.random() - 0.5)]); kind.push('l'); parent.push(i); lp[i].push(id); }
  });
  const N = pts.length;
  const len = (a, b, o) => {
    if (kind[b] === 'l') return 0.55;
    return c3At(atoms[a]).r + c3At(atoms[b]).r - 0.11 * (o - 1);
  };
  // Federn: [i, j, Ziellänge, Stärke]
  const springs = [], near = new Set();
  const key = (i, j) => (i < j ? i * 1000 + j : j * 1000 + i);
  bonds.forEach(([a, b, o]) => { springs.push([a, b, len(a, b, o), 4]); near.add(key(a, b)); });
  for (let i = 0; i < n; i++) for (const l of lp[i]) { springs.push([i, l, 0.55, 4]); near.add(key(i, l)); }
  for (let i = 0; i < n; i++) {
    const arms = [...nb[i].map((x) => ({ j: x.j, L: len(i, x.j, x.o) })), ...lp[i].map((l) => ({ j: l, L: 0.55 }))];
    const sn = arms.length; if (sn < 2) continue;
    const th = sn === 2 ? Math.PI : sn === 3 ? (2 * Math.PI) / 3 : sn === 4 ? 1.9106 : sn === 5 ? 1.75 : Math.PI / 2;
    for (let p = 0; p < sn; p++) for (let q = p + 1; q < sn; q++) {
      const A = arms[p], B = arms[q];
      let th2 = th;
      // freie Elektronenpaare brauchen mehr Platz: Bindungswinkel werden kleiner (NH₃ 107°, H₂O 104,5°, H₂S 92°)
      if (sn === 4 && lp[i].length && kind[A.j] === 'a' && kind[B.j] === 'a') th2 = (['S', 'P', 'Cl'].includes(atoms[i]) ? 92 : 109.47 - 2.5 * lp[i].length) * Math.PI / 180;
      const d = Math.sqrt(A.L * A.L + B.L * B.L - 2 * A.L * B.L * Math.cos(th2));
      springs.push([A.j, B.j, d, kind[A.j] === 'l' || kind[B.j] === 'l' ? 0.4 : 1.5]); near.add(key(A.j, B.j));
    }
  }
  // Doppelbindungen planar halten
  const planes = [];
  bonds.forEach(([a, b, o]) => {
    if (o !== 2) return;
    const sa = [...nb[a].filter((x) => x.j !== b).map((x) => x.j), ...lp[a]], sb = [...nb[b].filter((x) => x.j !== a).map((x) => x.j), ...lp[b]];
    for (const x of sa) for (const y of sb) planes.push([x, a, b, y]);
  });
  const g = pts.map(() => [0, 0, 0]);
  const sub = (u, v) => [u[0] - v[0], u[1] - v[1], u[2] - v[2]];
  const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
  const iters = N > 30 ? 1400 : 1000;
  for (let it = 0; it < iters; it++) {
    for (const v of g) { v[0] = 0; v[1] = 0; v[2] = 0; }
    for (const [i, j, L, k] of springs) {
      const d = sub(pts[i], pts[j]), r = Math.hypot(...d) || 1e-6, f = (k * (r - L)) / r;
      for (let c = 0; c < 3; c++) { g[i][c] += f * d[c]; g[j][c] -= f * d[c]; }
    }
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
      if (near.has(key(i, j))) continue;
      const D = kind[i] === 'l' || kind[j] === 'l' ? 1.4 : (atoms[i] === 'H' && atoms[j] === 'H' ? 2.3 : 2.9);
      const d = sub(pts[i], pts[j]), r = Math.hypot(...d) || 1e-6;
      if (r >= D) continue;
      const f = (-0.8 * (D - r)) / r;
      for (let c = 0; c < 3; c++) { g[i][c] += f * d[c]; g[j][c] -= f * d[c]; }
    }
    for (const [x, a, b, y] of planes) {
      const u = sub(pts[a], pts[x]), v = sub(pts[b], pts[a]), w = sub(pts[y], pts[b]);
      const du = cross(v, w), dv = cross(w, u), dw = cross(u, v), V = dot(u, du), k = 2 * V;
      for (let c = 0; c < 3; c++) { g[x][c] -= k * du[c]; g[a][c] += k * (du[c] - dv[c]); g[b][c] += k * (dv[c] - dw[c]); g[y][c] += k * dw[c]; }
    }
    const step = it < iters * 0.7 ? 0.05 : 0.02;
    for (let i = 0; i < N; i++) for (let c = 0; c < 3; c++) pts[i][c] -= step * Math.max(-2, Math.min(2, g[i][c]));
  }
  // zentrieren und längste Achse waagerecht legen
  const m = [0, 0, 0]; for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) m[c] += pts[i][c] / n;
  pts.forEach((p) => { for (let c = 0; c < 3; c++) p[c] -= m[c]; });
  const cov = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) cov[a][b] += pts[i][a] * pts[i][b];
  const mul = (M, v) => [dot(M[0], v), dot(M[1], v), dot(M[2], v)];
  const nrm = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
  let e1 = [1, 0.3, 0.2]; for (let k = 0; k < 40; k++) e1 = nrm(mul(cov, e1));
  const l1 = dot(e1, mul(cov, e1));
  const cov2 = cov.map((row, a) => row.map((x, b) => x - l1 * e1[a] * e1[b]));
  let e2 = nrm(cross(e1, [0.2, 0.3, 1])); for (let k = 0; k < 40; k++) { e2 = mul(cov2, e2); e2 = nrm(sub(e2, e1.map((x) => x * dot(e1, e2)))); }
  if (!isFinite(e2[0])) e2 = nrm(cross(e1, [0, 0, 1]));
  const e3 = cross(e1, e2);
  const out = pts.map((p) => [dot(p, e1), -dot(p, e2), dot(p, e3)]);
  return { atoms, bonds, pts: out.slice(0, n), lps: out.slice(n).map((p, k) => ({ p, of: parent[n + k] })) };
}

/* --- 3D-Ansicht zum Drehen --- */
const c3v = { style: localStorage.getItem('schulplaner.ch.3dstyle') || 'ball', lp: localStorage.getItem('schulplaner.ch.3dlp') === '1', spin: !matchMedia?.('(prefers-reduced-motion: reduce)').matches };
function c3Viewer(model, { h = 300 } = {}) {
  const W = 520, H = h;
  const box = el('div', { class: 'c3-view' });
  let R = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const rot = (ax, ay) => {
    const cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax);
    const Ry = [[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]], Rx = [[1, 0, 0], [0, cx, -sx], [0, sx, cx]];
    const mm = (A, B) => A.map((r) => [0, 1, 2].map((j) => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
    R = mm(Rx, mm(Ry, R));
  };
  rot(0.35, 0.5);
  // Maßstab so wählen, dass das Molekül beim Drehen um die senkrechte Achse immer ganz zu sehen ist
  const all = [...model.pts, ...(c3v.lp ? model.lps.map((l) => l.p) : [])];
  const scr = all.map((p) => [0, 1, 2].map((r) => R[r][0] * p[0] + R[r][1] * p[1] + R[r][2] * p[2]));
  const mg = c3v.style === 'fill' ? 1.8 : 0.5;
  const rxz = Math.max(0.8, ...scr.map((q) => Math.hypot(q[0], q[2]))) + mg, ry = Math.max(0.8, ...scr.map((q) => Math.abs(q[1]))) + mg;
  const cam = Math.max(rxz, ry) * 4, sc = Math.min(W / 2 / rxz, H / 2 / ry, 140) * 0.92 * (cam - rxz) / cam;
  const proj = (p) => { const x = R[0][0] * p[0] + R[0][1] * p[1] + R[0][2] * p[2], y = R[1][0] * p[0] + R[1][1] * p[1] + R[1][2] * p[2], z = R[2][0] * p[0] + R[2][1] * p[1] + R[2][2] * p[2]; const f = cam / (cam - z); return { x: W / 2 + x * sc * f, y: H / 2 + y * sc * f, z, f }; };
  const ids = Object.keys(C3_AT);
  const defs = '<defs>' + ids.map((s) => `<radialGradient id="c3g-${s}" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".25" stop-color="${C3_AT[s].c}"/><stop offset="1" stop-color="${C3_AT[s].c}" stop-opacity="1"/><stop offset="1" stop-color="#000"/></radialGradient>`).join('')
    + '<radialGradient id="c3g-lp" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#a78bfa" stop-opacity=".75"/><stop offset="1" stop-color="#a78bfa" stop-opacity="0"/></radialGradient></defs>';
  const draw = () => {
    const P = model.pts.map(proj), items = [];
    const fill = c3v.style === 'fill';
    if (!fill) model.bonds.forEach(([a, b, o]) => {
      const A = P[a], B = P[b], dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
      const w = 0.16 * sc * (A.f + B.f) / 2, off = o === 1 ? [0] : o === 2 ? [-0.75, 0.75] : [-1.3, 0, 1.3];
      const lines = off.map((k) => `<line x1="${(A.x + nx * k * w).toFixed(1)}" y1="${(A.y + ny * k * w).toFixed(1)}" x2="${(B.x + nx * k * w).toFixed(1)}" y2="${(B.y + ny * k * w).toFixed(1)}" stroke-width="${(o === 1 ? w : w * 0.62).toFixed(1)}"/>`).join('');
      items.push({ z: (A.z + B.z) / 2 - 0.05, s: `<g class="c3-bond">${lines}</g>` });
    });
    model.pts.forEach((p, i) => {
      const q = P[i], s = model.atoms[i], r = (fill ? c3At(s).vdw : s === 'H' ? 0.26 : 0.36 + c3At(s).r * 0.12) * sc * q.f;
      items.push({ z: q.z, s: `<g class="c3-atom"><circle cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="${r.toFixed(1)}" fill="url(#c3g-${C3_AT[s] ? s : 'C'})" stroke="#0003"/>${!fill || s !== 'H' ? `<text x="${q.x.toFixed(1)}" y="${(q.y + r * 0.3).toFixed(1)}" font-size="${Math.max(9, r * 0.8).toFixed(0)}" fill="${s === 'H' || s === 'S' || s === 'F' || s === 'B' ? '#333' : '#fff'}">${s}</text>` : ''}</g>` });
    });
    if (c3v.lp && !fill) model.lps.forEach((l) => {
      const A = P[l.of], dir = l.p.map((v, c) => v - model.pts[l.of][c]), k = 1.25, tip = proj(model.pts[l.of].map((v, c) => v + dir[c] * k));
      items.push({ z: tip.z, s: `<g class="c3-lp"><ellipse cx="${((A.x + tip.x) / 2 + (tip.x - A.x) * 0.25).toFixed(1)}" cy="${((A.y + tip.y) / 2 + (tip.y - A.y) * 0.25).toFixed(1)}" rx="${(0.42 * sc).toFixed(1)}" ry="${(0.42 * sc).toFixed(1)}" fill="url(#c3g-lp)"/><circle cx="${(tip.x - 3).toFixed(1)}" cy="${tip.y.toFixed(1)}" r="2.6"/><circle cx="${(tip.x + 3).toFixed(1)}" cy="${tip.y.toFixed(1)}" r="2.6"/></g>` });
    });
    items.sort((a, b) => a.z - b.z);
    box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" class="c3-svg" role="img" aria-label="3D-Modell, zum Drehen ziehen">${defs}${items.map((x) => x.s).join('')}</svg>`;
  };
  let drag = null, raf = 0, last = 0;
  box.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY }; box.setPointerCapture?.(e.pointerId); box.classList.add('grab'); });
  box.addEventListener('pointermove', (e) => { if (!drag) return; rot((e.clientY - drag.y) * 0.01, (e.clientX - drag.x) * 0.01); drag = { x: e.clientX, y: e.clientY }; draw(); });
  const up = () => { drag = null; box.classList.remove('grab'); };
  box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
  const tick = (t) => { if (!box.isConnected && last) return; if (c3v.spin && !drag && box.isConnected) { rot(0, Math.min(50, t - (last || t)) * 0.0006); draw(); } last = t; raf = requestAnimationFrame(tick); };
  draw(); raf = requestAnimationFrame(tick);
  return { el: box, redraw: draw };
}
// Schalter unter der Ansicht
function c3Controls(onChange) {
  const seg = el('div', { class: 'segmented small-seg' }, [['ball', 'Kugel-Stab'], ['fill', 'Kalotten']].map(([k, n]) => el('button', { class: c3v.style === k ? 'active' : '', onclick: () => { c3v.style = k; localStorage.setItem('schulplaner.ch.3dstyle', k); onChange(); } }, n)));
  return el('div', { class: 'row gap wrap c3-ctrl' }, seg,
    el('label', { class: 'switch-label small' }, el('input', { type: 'checkbox', checked: c3v.lp, onchange: (e) => { c3v.lp = e.target.checked; localStorage.setItem('schulplaner.ch.3dlp', c3v.lp ? '1' : '0'); onChange(); } }), ' Freie Elektronenpaare'),
    el('label', { class: 'switch-label small' }, el('input', { type: 'checkbox', checked: c3v.spin, onchange: (e) => { c3v.spin = e.target.checked; } }), ' Drehen'));
}
// Cache, damit Modelle nicht ständig neu gerechnet werden
const c3Cache = new Map();
const c3Get = (k, atoms, bonds, init) => { if (!c3Cache.has(k)) c3Cache.set(k, c3Embed(atoms, bonds, init)); return c3Cache.get(k); };

// Ein beliebiges Molekül (z. B. aus dem Baukasten) in 3D zeigen
function ch3dOpen(atoms, bonds, title, init) {
  const model = c3Embed(atoms, bonds, init);
  const ov = el('div', { class: 'c3-overlay', role: 'dialog', 'aria-label': `${title} in 3D` });
  const close = () => { ov.remove(); document.removeEventListener('keydown', esc); };
  const esc = (e) => { if (e.key === 'Escape') close(); };
  const card = el('div', { class: 'card c3-ov-card' });
  const draw = () => {
    const v = c3Viewer(model, { h: 340 });
    chPut(card, el('div', { class: 'row gap' }, el('h2', { class: 'grow' }, `🧊 ${title}`), el('button', { class: 'btn small-btn', onclick: close }, '✕ Schließen')),
      v.el, c3Controls(draw), el('p', { class: 'muted small' }, 'Ziehe das Modell, um es zu drehen. Die Form ergibt sich aus dem Elektronenpaar-Abstoßungs-Modell: Bindungen und freie Elektronenpaare gehen so weit wie möglich auseinander.'));
  };
  draw();
  ov.append(card); ov.addEventListener('click', (e) => { if (e.target === ov) close(); });
  document.addEventListener('keydown', esc);
  document.body.append(ov);
}

/* --- Molekülformen (EPA / VSEPR) --- */
const C3_SHAPES = [
  { name: 'Methan', f: 'CH₄', shape: 'Tetraeder', ang: '109,5°', a: ['C', 'H', 'H', 'H', 'H'], b: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]], why: 'Am C-Atom sitzen 4 Bindungs-Elektronenpaare. Sie stoßen sich ab und gehen so weit wie möglich auseinander. So entsteht ein Tetraeder.' },
  { name: 'Ammoniak', f: 'NH₃', shape: 'Trigonal-pyramidal', ang: '107°', a: ['N', 'H', 'H', 'H'], b: [[0, 1, 1], [0, 2, 1], [0, 3, 1]], why: 'Das N-Atom hat 3 Bindungen und 1 freies Elektronenpaar. Das freie Paar braucht mehr Platz und drückt die H-Atome etwas zusammen: eine Pyramide.' },
  { name: 'Wasser', f: 'H₂O', shape: 'Gewinkelt', ang: '104,5°', a: ['O', 'H', 'H'], b: [[0, 1, 1], [0, 2, 1]], why: 'Das O-Atom hat 2 Bindungen und 2 freie Elektronenpaare. Die vier Paare bilden einen Tetraeder, das Molekül selbst ist gewinkelt. Deshalb ist Wasser ein Dipol.' },
  { name: 'Kohlenstoffdioxid', f: 'CO₂', shape: 'Linear', ang: '180°', a: ['O', 'C', 'O'], b: [[0, 1, 2], [1, 2, 2]], why: 'Das C-Atom hat zwei Doppelbindungen und kein freies Paar. Die beiden Bindungen liegen sich genau gegenüber. Darum ist CO₂ kein Dipol.' },
  { name: 'Ethen', f: 'C₂H₄', shape: 'Trigonal-planar', ang: '120°', a: ['C', 'C', 'H', 'H', 'H', 'H'], b: [[0, 1, 2], [0, 2, 1], [0, 3, 1], [1, 4, 1], [1, 5, 1]], why: 'Jedes C-Atom hat drei Bindungspartner. Die Doppelbindung zählt als ein Bereich. Alle Atome liegen in einer Ebene, die Doppelbindung ist nicht drehbar.' },
  { name: 'Ethin', f: 'C₂H₂', shape: 'Linear', ang: '180°', a: ['H', 'C', 'C', 'H'], b: [[0, 1, 1], [1, 2, 3], [2, 3, 1]], why: 'Die Dreifachbindung und die C–H-Bindung liegen sich gegenüber. Alle vier Atome liegen auf einer Linie.' },
  { name: 'Methanal (Formaldehyd)', f: 'CH₂O', shape: 'Trigonal-planar', ang: '120°', a: ['C', 'O', 'H', 'H'], b: [[0, 1, 2], [0, 2, 1], [0, 3, 1]], why: 'Drei Bindungsbereiche am C-Atom, also ein flaches Dreieck.' },
  { name: 'Bortrifluorid', f: 'BF₃', shape: 'Trigonal-planar', ang: '120°', a: ['B', 'F', 'F', 'F'], b: [[0, 1, 1], [0, 2, 1], [0, 3, 1]], why: 'Bor hat nur 3 Außenelektronen, also 3 Bindungen und kein freies Paar. Die drei F-Atome bilden ein flaches Dreieck.' },
  { name: 'Schwefelwasserstoff', f: 'H₂S', shape: 'Gewinkelt', ang: '92°', a: ['S', 'H', 'H'], b: [[0, 1, 1], [0, 2, 1]], why: 'Wie beim Wasser: 2 Bindungen und 2 freie Paare. Der Winkel ist hier noch kleiner. Riecht nach faulen Eiern.' },
  { name: 'Chlormethan', f: 'CH₃Cl', shape: 'Tetraeder (verzerrt)', ang: '≈ 109,5°', a: ['C', 'Cl', 'H', 'H', 'H'], b: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]], why: 'Wie Methan, nur ist ein H durch ein großes Cl-Atom ersetzt. Weil Cl die Elektronen stärker anzieht, ist das Molekül ein Dipol.' },
];

/* --- Stoffreihen --- */
const C3_PRE = ['Meth', 'Eth', 'Prop', 'But', 'Pent', 'Hex', 'Hept', 'Oct', 'Non', 'Dec'];
const C3_SERIES = {
  alkan: { n: 'Alkane', min: 1, gen: 'CₙH₂ₙ₊₂', bp: [-162, -89, -42, -1, 36, 69, 98, 126, 151, 174], name: (n) => `${C3_PRE[n - 1]}an`,
    info: 'Nur Einfachbindungen. Jedes C-Atom ist ein Tetraeder (109,5°), darum ist die Kette zickzackförmig. Mit jedem CH₂ mehr werden die Van-der-Waals-Kräfte stärker und die Siedetemperatur steigt.' },
  alken: { n: 'Alkene', min: 2, gen: 'CₙH₂ₙ', bp: [null, -104, -48, -6, 30, 63, 94, 121, 146, 171], name: (n) => (n <= 3 ? `${C3_PRE[n - 1]}en` : `${C3_PRE[n - 1]}-1-en`),
    info: 'Eine C=C-Doppelbindung. Dort ist das Molekül flach (120°) und nicht drehbar. Alkene reagieren leicht, zum Beispiel mit Brom (Entfärbung von Bromwasser).' },
  alkin: { n: 'Alkine', min: 2, gen: 'CₙH₂ₙ₋₂', bp: [null, -84, -23, 8, 40, 71, 100, 126, 151, 174], name: (n) => (n <= 3 ? `${C3_PRE[n - 1]}in` : `${C3_PRE[n - 1]}-1-in`),
    info: 'Eine C≡C-Dreifachbindung. Dort liegen die Atome auf einer Linie (180°). Ethin (Acetylen) brennt sehr heiß und wird zum Schweißen benutzt.' },
  alkanol: { n: 'Alkanole (Alkohole)', min: 1, gen: 'CₙH₂ₙ₊₁OH', bp: [65, 78, 97, 118, 138, 157, 176, 195, 214, 231], name: (n) => (n <= 2 ? `${C3_PRE[n - 1]}anol` : `${C3_PRE[n - 1]}an-1-ol`),
    info: 'Die Hydroxygruppe (–OH) bildet Wasserstoffbrücken. Darum sieden Alkohole viel höher als Alkane gleicher Größe. Kurze Alkohole mischen sich mit Wasser, lange kaum noch.' },
  saeure: { n: 'Carbonsäuren', min: 1, gen: 'CₙH₂ₙ₊₁COOH', bp: [101, 118, 141, 164, 186, 205, 223, 239, 254, 269], name: (n) => `${C3_PRE[n - 1]}ansäure`, trivial: ['Ameisensäure', 'Essigsäure', 'Propionsäure', 'Buttersäure', 'Valeriansäure', 'Capronsäure'],
    info: 'Die Carboxygruppe (–COOH) gibt ein H⁺ ab, darum sauer. Zwei Säuremoleküle bilden über Wasserstoffbrücken Paare, darum sind die Siedetemperaturen besonders hoch.' },
};
const c3Sub = (s) => String(s).replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[d]);
// Molekül einer Stoffreihe erzeugen: Atome, Bindungen, Startkoordinaten (Zickzack), Halbstrukturformel
function c3Member(type, n) {
  const atoms = [], bonds = [], init = [];
  for (let i = 0; i < n; i++) { atoms.push('C'); init.push([i * 1.3 - n * 0.65, i % 2 ? 0.75 : 0, 0]); }
  for (let i = 0; i < n - 1; i++) bonds.push([i, i + 1, i === n - 2 && (type === 'alken' || type === 'alkin') ? (type === 'alken' ? 2 : 3) : 1]);
  // funktionelle Gruppe sitzt am letzten C (rechts)
  const last = n - 1, lx = init[last][0], ly = init[last][1];
  if (type === 'alkanol') { atoms.push('O'); init.push([lx + 1.2, ly + 0.6, 0]); bonds.push([last, atoms.length - 1, 1]); atoms.push('H'); init.push([lx + 1.9, ly + 0.3, 0]); bonds.push([atoms.length - 2, atoms.length - 1, 1]); }
  if (type === 'saeure') {
    atoms.push('O'); init.push([lx + 0.8, ly - 1, 0]); bonds.push([last, atoms.length - 1, 2]);
    atoms.push('O'); init.push([lx + 1.3, ly + 0.6, 0]); bonds.push([last, atoms.length - 1, 1]);
    atoms.push('H'); init.push([lx + 2.1, ly + 0.4, 0]); bonds.push([atoms.length - 2, atoms.length - 1, 1]);
  }
  const heavy = atoms.length, deg = atoms.map(() => 0);
  bonds.forEach(([a, b, o]) => { deg[a] += o; deg[b] += o; });
  const hOn = [];
  for (let i = 0; i < heavy; i++) {
    const v = atoms[i] === 'C' ? 4 : atoms[i] === 'O' ? 2 : 1, need = v - deg[i]; hOn[i] = Math.max(0, need);
    for (let k = 0; k < need; k++) { atoms.push('H'); const p = init[i]; init.push([p[0] + Math.cos(k * 2.1) * 0.9, p[1] + (i % 2 ? 0.8 : -0.8), Math.sin(k * 2.1) * 0.9]); bonds.push([i, atoms.length - 1, 1]); }
  }
  // Halbstrukturformel
  const bondCC = (i) => bonds.find((b) => b[0] === i && b[1] === i + 1)?.[2] || 1;
  const sym = ['', '–', '=', '≡'];
  let semi;
  if (type === 'saeure') {
    semi = n === 1 ? 'HCOOH' : [...Array(n - 1)].map((_, i) => `CH${c3Sub(hOn[i])}`.replace(/CH₁$/, 'CH').replace(/CH₀$/, 'C')).join('–') + '–COOH';
  } else {
    semi = [...Array(n)].map((_, i) => { const h = hOn[i]; return h ? `CH${h > 1 ? c3Sub(h) : ''}` : 'C'; }).reduce((s, g, i) => (i ? s + sym[bondCC(i - 1)] + g : g), '');
    if (type === 'alkanol') semi += '–OH';
  }
  const cnt = {}; atoms.forEach((s) => { cnt[s] = (cnt[s] || 0) + 1; });
  const hill = chHill(cnt), mass = atoms.reduce((s, a) => s + CH_FMASS(a), 0);
  return { atoms, bonds, init, semi, hill, mass };
}

/* --- Bereich 🧊 3D & Reihen --- */
const c3s = { part: localStorage.getItem('schulplaner.ch.3dpart') || 'shapes', shape: 0, type: localStorage.getItem('schulplaner.ch.series') || 'alkan', n: 3,
  quiz: { n: 0, right: 0, q: null, seen: [], done: false, picked: null } };
function c3BpChart(S, cur, onPick) {
  const W = 520, H = 170, pad = { l: 34, r: 8, t: 14, b: 26 };
  const vals = S.bp.map((v, i) => ({ v, n: i + 1 })).filter((x) => x.v != null);
  const lo = Math.min(-180, ...vals.map((x) => x.v)), hi = Math.max(60, ...vals.map((x) => x.v)) + 20;
  const y = (v) => pad.t + (H - pad.t - pad.b) * (1 - (v - lo) / (hi - lo)), bw = (W - pad.l - pad.r) / 10;
  let s = `<svg viewBox="0 0 ${W} ${H}" class="c3-chart" role="img" aria-label="Siedetemperaturen der ${S.n}">`;
  for (const t of [-150, -100, -50, 0, 50, 100, 150, 200, 250]) if (t >= lo && t <= hi) s += `<line x1="${pad.l}" x2="${W - pad.r}" y1="${y(t)}" y2="${y(t)}" class="c3-grid${t === 0 ? ' zero' : ''}"/><text x="${pad.l - 4}" y="${y(t) + 3}" class="c3-ax" text-anchor="end">${t}</text>`;
  s += `<line x1="${pad.l}" x2="${W - pad.r}" y1="${y(20)}" y2="${y(20)}" class="c3-room"/><text x="${pad.l + 4}" y="${y(20) - 5}" class="c3-ax c3-room-t">20 °C Zimmertemperatur</text>`;
  vals.forEach(({ v, n }) => {
    const x = pad.l + (n - 1) * bw + 2, w = bw - 4, y0 = y(0), y1 = y(v), top = Math.min(y0, y1), hgt = Math.max(2, Math.abs(y1 - y0));
    s += `<g class="c3-bar${n === cur ? ' cur' : ''}" data-n="${n}"><rect x="${x}" y="${pad.t}" width="${w}" height="${H - pad.t - pad.b}" class="c3-hit"/><rect x="${x}" y="${top}" width="${w}" height="${hgt}" rx="4"/><title>${S.name(n)}: ${v} °C</title>`
      + `<text x="${x + w / 2}" y="${H - 8}" class="c3-ax" text-anchor="middle">${n}</text>${n === cur ? `<text x="${x + w / 2}" y="${v >= 0 ? top - 4 : top + hgt + 12}" class="c3-val" text-anchor="middle">${v}°</text>` : ''}</g>`;
  });
  s += '</svg>';
  const box = el('div', { class: 'c3-chart-box' }); box.innerHTML = s;
  box.addEventListener('click', (e) => { const g = e.target.closest('[data-n]'); if (g) onPick(+g.dataset.n); });
  return box;
}
function ch3dCard() {
  const card = el('div', { class: 'card nq-card en-card ch-card c3-card' });
  const draw = () => {
    const seg = el('div', { class: 'segmented small-seg' }, [['shapes', '🔺 Formen'], ['series', '⛓️ Stoffreihen'], ['quiz', '❓ Rätsel']].map(([k, n]) => el('button', { class: c3s.part === k ? 'active' : '', onclick: () => { c3s.part = k; localStorage.setItem('schulplaner.ch.3dpart', k); draw(); } }, n)));
    const head = el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '🧊 Moleküle in 3D'), seg);
    if (c3s.part === 'shapes') {
      const S = C3_SHAPES[c3s.shape] || C3_SHAPES[0];
      const v = c3Viewer(c3Get(`s:${S.name}`, S.a, S.b));
      chPut(card, head,
        el('div', { class: 'c3-chips' }, C3_SHAPES.map((x, i) => el('button', { class: `chip-btn ${i === c3s.shape ? 'active' : ''}`, onclick: () => { c3s.shape = i; draw(); } }, `${x.name.split(' ')[0]} ${x.f}`))),
        el('div', { class: 'c3-main' }, el('div', { class: 'c3-left' }, v.el, c3Controls(draw)),
          el('div', { class: 'c3-info' }, el('h3', {}, `${S.name} · ${S.f}`),
            el('div', { class: 'c3-facts' }, el('div', {}, el('span', { class: 'muted small' }, 'Form'), el('b', {}, S.shape)), el('div', {}, el('span', { class: 'muted small' }, 'Bindungswinkel'), el('b', {}, S.ang))),
            el('p', {}, S.why),
            el('p', { class: 'muted small' }, '💡 EPA-Modell: Elektronenpaare (Bindungen und freie Paare) stoßen sich ab und ordnen sich mit größtmöglichem Abstand an. Schalte „Freie Elektronenpaare“ ein, um sie zu sehen.'))));
      return;
    }
    if (c3s.part === 'series') {
      const S = C3_SERIES[c3s.type]; c3s.n = Math.max(S.min, Math.min(10, c3s.n));
      const M = c3Member(c3s.type, c3s.n), name = S.name(c3s.n), bp = S.bp[c3s.n - 1];
      const v = c3Viewer(c3Get(`r:${c3s.type}:${c3s.n}`, M.atoms, M.bonds, M.init));
      const state = c3s.type === 'saeure' && c3s.n === 10 ? 'fest' : bp < 20 ? 'gasförmig' : 'flüssig';
      const typeSel = el('select', { class: 'song-sel', onchange: (e) => { c3s.type = e.target.value; localStorage.setItem('schulplaner.ch.series', c3s.type); draw(); } }, Object.entries(C3_SERIES).map(([k, x]) => el('option', { value: k, selected: k === c3s.type ? '' : null }, x.n)));
      const slider = el('input', { type: 'range', min: S.min, max: 10, value: c3s.n, class: 'c3-range', 'aria-label': 'Anzahl C-Atome', oninput: (e) => { c3s.n = +e.target.value; draw(); } });
      chPut(card, head,
        el('div', { class: 'row gap wrap c3-series-top' }, typeSel, el('label', { class: 'grow c3-slider' }, el('span', { class: 'small muted' }, `C-Atome: ${c3s.n}`), slider),
          el('div', { class: 'row gap' }, el('button', { class: 'btn small-btn', disabled: c3s.n <= S.min ? '' : null, onclick: () => { c3s.n--; draw(); } }, '− CH₂'), el('button', { class: 'btn small-btn', disabled: c3s.n >= 10 ? '' : null, onclick: () => { c3s.n++; draw(); } }, '+ CH₂'))),
        el('div', { class: 'c3-main' }, el('div', { class: 'c3-left' }, v.el, c3Controls(draw)),
          el('div', { class: 'c3-info' }, el('h3', {}, name, S.trivial?.[c3s.n - 1] ? el('span', { class: 'muted' }, ` (${S.trivial[c3s.n - 1]})`) : null),
            el('div', { class: 'c3-semi' }, M.semi),
            el('div', { class: 'c3-facts' },
              el('div', {}, el('span', { class: 'muted small' }, 'Summenformel'), el('b', {}, chPretty(M.hill))),
              el('div', {}, el('span', { class: 'muted small' }, 'Allgemein'), el('b', {}, S.gen)),
              el('div', {}, el('span', { class: 'muted small' }, 'Molare Masse'), el('b', {}, `${M.mass.toFixed(1).replace('.', ',')} g/mol`)),
              el('div', {}, el('span', { class: 'muted small' }, 'Siedetemperatur'), el('b', {}, `${bp} °C`)),
              el('div', {}, el('span', { class: 'muted small' }, 'Bei 20 °C'), el('b', {}, state))),
            el('p', { class: 'small' }, S.info))),
        el('h3', { class: 'c3-h' }, `Siedetemperaturen der ${S.n} (°C)`),
        c3BpChart(S, c3s.n, (k) => { c3s.n = Math.max(S.min, k); draw(); }),
        el('p', { class: 'muted small' }, 'Tippe auf einen Balken, um das Molekül zu sehen. Die gestrichelte Linie ist Zimmertemperatur: Alles darunter ist bei 20 °C ein Gas.'));
      return;
    }
    // Rätsel: Welches Molekül ist das?
    const Q = c3s.quiz;
    if (Q.done) { chSetBest('3d', Q.right); return chResult(card, head, Q.right, chBest('3d'), chReward(Q.right, 'Moleküle in 3D'), () => { Object.assign(Q, { n: 0, right: 0, q: null, seen: [], done: false, picked: null }); draw(); }); }
    if (!Q.q) {
      const pool = [...C3_SHAPES.map((s) => ({ k: `s:${s.name}`, name: s.name.split(' ')[0], a: s.a, b: s.b, ask: 'name' })),
        ...Object.entries(C3_SERIES).flatMap(([t, S]) => [...Array(6 - S.min + 1)].map((_, i) => { const n = S.min + i; return { k: `r:${t}:${n}`, name: S.name(n), t, n, ask: 'name' }; }))];
      Q.q = chPickNew('ch:3d', () => fq.pick(pool), (x) => x.k, Q.seen); Q.picked = null;
      const wrong = fq.mix(pool.filter((x) => x.name !== Q.q.name)).slice(0, 3).map((x) => x.name);
      Q.opts = fq.mix([Q.q.name, ...wrong]);
    }
    const q = Q.q, M = q.t ? c3Member(q.t, q.n) : null;
    const v = c3Viewer(c3Get(q.k, M ? M.atoms : q.a, M ? M.bonds : q.b, M?.init));
    const fb = el('div', { class: 'nq-fb' });
    const pick = (o) => {
      if (Q.picked) return; Q.picked = o; Q.n++; const ok = o === q.name; if (ok) { Q.right++; buzz?.(8); } else buzz?.([20, 40, 20]);
      draw();
      setTimeout(() => { if (!card.isConnected || c3s.part !== 'quiz') return; if (Q.n >= 10) Q.done = true; else Q.q = null; draw(); }, ok ? 1200 : 2400);
    };
    if (Q.picked) { const ok = Q.picked === q.name; fb.textContent = ok ? 'Richtig! ⭐' : `Leider nicht. Das ist ${q.name}.`; fb.className = `nq-fb ${ok ? 'ok' : 'bad'}`; }
    chPut(card, head, el('p', { class: 'mq-q center' }, 'Welches Molekül ist das?'), el('p', { class: 'muted small center' }, 'Dreh das Modell und zähle die Atome. Schwarz = C, weiß = H, rot = O, blau = N.'),
      v.el, c3Controls(draw),
      el('div', { class: 'geo-opts' }, Q.opts.map((o) => el('button', { class: `geo-opt ${Q.picked ? (o === q.name ? 'ok' : o === Q.picked ? 'bad' : '') : ''}`, onclick: () => pick(o) }, o))),
      fb, el('div', { class: 'nq-stats' }, el('span', {}, `Frage ${Math.min(Q.n + (Q.picked ? 0 : 1), 10)}/10`), el('span', {}, `✓ ${Q.right}`), el('span', {}, `🏆 Rekord ${chBest('3d')}/10`)));
  };
  draw();
  return card;
}
// Neuer Bereich in der Chemie-Seite
if (typeof CH_TABS !== 'undefined') { CH_TABS.splice(3, 0, ['3d', '🧊 3D']); }
const CH_EXTRA = { '3d': ch3dCard };
