/* Mathe 4: Bruch-Pizza, Gleichungs-Waage, Pythagoras, Körper in 3D
   Baut auf mathe3.js auf (m3Put, m3Seg, m3Result, m3Best, m3N, m3Slider). */

const m4Gcd = (a, b) => (b ? m4Gcd(b, a % b) : Math.abs(a));
const m4Lcm = (a, b) => (a / m4Gcd(a, b)) * b;
const m4R = (n) => Math.floor(Math.random() * n);
const m4Ri = (a, b) => a + m4R(b - a + 1);
const m4Mix = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
const m4Fr = (z, n, cls = '') => (n === 1 ? el('span', { class: `m4-int ${cls}` }, String(z)) : el('span', { class: `m4-fr ${cls}` }, el('span', {}, String(z)), el('span', {}, String(n))));
const m4Stats = (n, right, best, word = 'Aufgabe') => el('div', { class: 'nq-stats' }, el('span', {}, `${word} ${Math.min(n + 1, 10)}/10`), el('span', {}, `✓ ${right}`), el('span', {}, `🏆 Rekord ${best}/10`));
const m4Num = (s) => { const v = parseFloat(String(s).trim().replace(/\s/g, '').replace(',', '.')); return Number.isFinite(v) ? v : NaN; };
const m4Svg = (html) => { const d = el('div'); d.innerHTML = html; return d.firstChild; };

/* =====================  🍕 BRUCH-PIZZA  ===================== */
function m4Pizza(z, n, { size = 150, slices = n, label = true } = {}) {
  // z/n einer Pizza; slices > n heißt: feiner geschnitten (gleichnamig gemacht)
  const R = size / 2 - 6, c = size / 2, k = slices / n, full = Math.floor(z / n), rest = z - full * n;
  const one = (filled, key) => {
    let s = `<svg viewBox="0 0 ${size} ${size}" class="m4-pizza" role="img" aria-label="${filled} von ${slices} Stücken">`;
    s += `<circle cx="${c}" cy="${c}" r="${R + 3}" class="m4-plate"/>`;
    for (let i = 0; i < slices; i++) {
      const a0 = (i / slices) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / slices) * 2 * Math.PI - Math.PI / 2;
      const on = i < filled;
      const p = slices === 1 ? `M ${c} ${c - R} A ${R} ${R} 0 1 1 ${c - 0.01} ${c - R} Z` : `M ${c} ${c} L ${c + R * Math.cos(a0)} ${c + R * Math.sin(a0)} A ${R} ${R} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${c + R * Math.cos(a1)} ${c + R * Math.sin(a1)} Z`;
      s += `<path d="${p}" class="${on ? 'm4-slice on' : 'm4-slice'}"/>`;
      if (on) { // Salami
        const am = (a0 + a1) / 2, sp = Math.min(1, (a1 - a0) * 1.4);
        for (const [rr, da] of [[0.62, 0], [0.34, 0.18], [0.82, -0.2]]) {
          if (slices > 12 && rr !== 0.62) continue;
          const aa = am + da * sp; s += `<circle cx="${c + R * rr * Math.cos(aa)}" cy="${c + R * rr * Math.sin(aa)}" r="${Math.max(2.5, Math.min(R * 0.09, R * (a1 - a0) * 0.18))}" class="m4-sal"/>`;
        }
      }
    }
    s += `<circle cx="${c}" cy="${c}" r="${R}" class="m4-crust"/>`;
    return m4Svg(s + '</svg>');
  };
  const pies = [];
  for (let i = 0; i < full; i++) pies.push(one(slices, `f${i}`));
  if (rest || !full) pies.push(one(rest * k));
  return el('div', { class: 'm4-pies' }, el('div', { class: 'm4-pierow' }, pies), label ? el('div', { class: 'm4-plab' }, m4Fr(z * k, slices)) : null);
}
const bru = { part: localStorage.getItem('schulplaner.m4.brupart') || 'lab', a: [3, 4], b: [1, 3], op: 'cmp', same: false, q: null, inp: ['', ''], picked: null, checked: null, n: 0, right: 0, done: false };
function bruQuestion() {
  const kinds = ['read', 'erw', 'cmp', 'add', 'kurz', 'sub', 'read', 'cmp', 'mul', 'add'];
  const kind = kinds[bru.n % kinds.length];
  if (kind === 'read') {
    const n = m4Ri(2, 10), z = m4Ri(1, n - 1);
    const cand = [[z, n], [n - z, n], [z, n + 1], [z + 1 < n ? z + 1 : z - 1 || 1, n], [z, n - 1 > z ? n - 1 : n + 2]];
    const opts = []; for (const [a, b] of cand) if (!opts.some(([x, y]) => x === a && y === b) && a > 0 && a !== b) opts.push([a, b]);
    return { kind, z, n, opts: m4Mix(opts.slice(0, 4)), text: 'Welcher Bruch der Pizza ist belegt?' };
  }
  if (kind === 'erw' || kind === 'kurz') {
    const n = m4Ri(2, 6), z = m4Ri(1, n - 1), g = m4Gcd(z, n), z0 = z / g, n0 = n / g, m = m4Ri(2, 4);
    return kind === 'erw' ? { kind, z: z0, n: n0, n2: n0 * m, ans: z0 * m, text: `Erweitere: Wie viele ${n0 * m}tel sind ${z0}/${n0}?` }
      : { kind, z: z0 * m, n: n0 * m, n2: n0, ans: z0, text: 'Kürze den Bruch so weit wie möglich.' };
  }
  if (kind === 'cmp') {
    let a, b, c, d;
    do { b = m4Ri(2, 9); a = m4Ri(1, b - 1); d = m4Ri(2, 9); c = Math.random() < 0.25 ? (a * d) / b : m4Ri(1, d - 1); } while (!Number.isInteger(c) || c < 1 || (a === c && b === d));
    return { kind, a: [a, b], b: [c, d], ans: a * d > c * b ? '>' : a * d < c * b ? '<' : '=', text: 'Welcher Bruch ist größer?' };
  }
  const b = m4Ri(2, 6), d = m4Ri(2, 6), a = m4Ri(1, b - 1), c = m4Ri(1, d - 1);
  if (kind === 'sub' && a * d <= c * b) return { kind, a: [c, d], b: [a, b], op: '−', ...bruRes(c, d, a, b, '−') };
  return { kind, a: [a, b], b: [c, d], op: kind === 'mul' ? '·' : kind === 'sub' ? '−' : '+', ...bruRes(a, b, c, d, kind === 'mul' ? '·' : kind === 'sub' ? '−' : '+') };
}
function bruRes(a, b, c, d, op) {
  let z, n; if (op === '·') { z = a * c; n = b * d; } else { n = m4Lcm(b, d); z = (a * n) / b + (op === '−' ? -1 : 1) * ((c * n) / d); }
  const g = m4Gcd(z, n) || 1; return { rz: z, rn: n, ans: [z / g, n / g], text: op === '·' ? 'Multipliziere die Brüche.' : op === '−' ? 'Subtrahiere die Brüche.' : 'Addiere die Brüche.' };
}
function bruLab() {
  const [a, b] = bru.a, [c, d] = bru.b, L = m4Lcm(b, d);
  const box = el('div');
  const step = (arr, i, dlt, lim) => { const v = arr[i] + dlt; if (v < lim[0] || v > lim[1]) return; arr[i] = v; if (arr[0] > arr[1] * 3) arr[0] = arr[1] * 3; buzz?.(3); bruDraw(); };
  const ctl = (arr, name) => el('div', { class: 'm4-frctl' }, el('span', { class: 'muted small' }, name),
    el('div', { class: 'm4-step' }, el('button', { class: 'btn', onclick: () => step(arr, 0, -1, [0, 36]), 'aria-label': 'Zähler kleiner' }, '−'), el('b', {}, String(arr[0])), el('button', { class: 'btn', onclick: () => step(arr, 0, 1, [0, arr[1] * 3]), 'aria-label': 'Zähler größer' }, '+'), el('span', { class: 'muted small' }, 'Zähler')),
    el('div', { class: 'm4-step' }, el('button', { class: 'btn', onclick: () => step(arr, 1, -1, [1, 12]), 'aria-label': 'Nenner kleiner' }, '−'), el('b', {}, String(arr[1])), el('button', { class: 'btn', onclick: () => step(arr, 1, 1, [1, 12]), 'aria-label': 'Nenner größer' }, '+'), el('span', { class: 'muted small' }, 'Nenner')));
  const sl = bru.same && L <= 36;
  const rel = a * d > c * b ? '>' : a * d < c * b ? '<' : '=';
  let res;
  if (bru.op === 'cmp') res = el('div', { class: 'm4-eq' }, m4Fr(a, b), el('span', { class: 'm4-op big' }, rel), m4Fr(c, d), el('span', { class: 'muted small' }, sl ? `(${a * L / b}/${L} ${rel} ${c * L / d}/${L})` : ''));
  else {
    const op = bru.op === 'add' ? '+' : bru.op === 'sub' ? '−' : '·';
    if (op === '−' && a * d < c * b) res = el('p', { class: 'muted small center' }, 'Der zweite Bruch ist größer, das Ergebnis wäre negativ. Mach den ersten Bruch größer.');
    else {
      const r = bruRes(a, b, c, d, op);
      res = el('div', {}, el('div', { class: 'm4-eq' }, m4Fr(a, b), el('span', { class: 'm4-op' }, op), m4Fr(c, d), el('span', { class: 'm4-op' }, '='),
        op === '·' ? [m4Fr(`${a}·${c}`, `${b}·${d}`), el('span', { class: 'm4-op' }, '=')] : [m4Fr(`${a * L / b} ${op} ${c * L / d}`, L), el('span', { class: 'm4-op' }, '=')],
        m4Fr(r.rz, r.rn), r.ans[1] !== r.rn ? [el('span', { class: 'm4-op' }, '='), m4Fr(r.ans[0], r.ans[1], 'res')] : null),
        r.rz >= 0 && r.rn <= 36 ? el('div', { class: 'm4-pizrow' }, m4Pizza(r.rz, r.rn, { size: 120 })) : null,
        el('p', { class: 'small ch-fact' }, op === '·' ? '💡 Mal-Rechnen: Zähler mal Zähler, Nenner mal Nenner. Danach kürzen.' : `💡 Plus und Minus gehen nur mit gleich großen Stücken: Beide Brüche auf den Nenner ${L} bringen (gemeinsames Vielfaches), dann nur die Zähler rechnen.`));
    }
  }
  box.append(
    m3Seg([['cmp', '⚖️ Vergleichen'], ['add', '+ Addieren'], ['sub', '− Subtrahieren'], ['mul', '· Multiplizieren']], bru.op, (k) => { bru.op = k; bruDraw(); }),
    el('div', { class: 'm4-lab' },
      el('div', { class: 'm4-side' }, m4Pizza(a, b, { slices: sl ? L : b }), ctl(bru.a, 'Pizza 1')),
      el('div', { class: 'm4-side' }, m4Pizza(c, d, { slices: sl ? L : d }), ctl(bru.b, 'Pizza 2'))),
    el('label', { class: 'm4-check' }, el('input', { type: 'checkbox', checked: bru.same ? '' : null, onchange: (e) => { bru.same = e.target.checked; bruDraw(); } }), ` 🔪 Gleich große Stücke schneiden (Hauptnenner ${L})`),
    res);
  return box;
}
let bruDraw = () => {};
function bruCard() {
  const card = el('div', { class: 'card en-card m3-card' });
  const reset = () => Object.assign(bru, { q: null, n: 0, right: 0, done: false });
  const draw = bruDraw = () => {
    if (!card.isConnected && card.childElementCount) return;
    const head = el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '🍕 Bruch-Pizza'),
      m3Seg([['lab', '🔬 Ausprobieren'], ['quiz', '🎯 Üben']], bru.part, (k) => { bru.part = k; localStorage.setItem('schulplaner.m4.brupart', k); draw(); }));
    if (bru.part === 'lab') return m3Put(card, head, el('p', { class: 'muted small' }, 'Stelle zwei Brüche ein. Der Nenner sagt, in wie viele Stücke die Pizza geschnitten ist, der Zähler, wie viele Stücke belegt sind.'), bruLab());
    if (bru.done) return m3Result(card, head, bru.right, 'bruch', 'Bruch-Pizza', () => { reset(); draw(); });
    if (!bru.q) { bru.q = bruQuestion(); bru.inp = ['', '']; bru.picked = null; bru.checked = null; }
    const q = bru.q, done = bru.checked, fb = el('div', { class: 'nq-fb' });
    const finish = (ok, msg) => {
      bru.checked = { ok, msg }; bru.n++; if (ok) { bru.right++; buzz?.(8); } else buzz?.([20, 40, 20]); draw();
      setTimeout(() => { if (!card.isConnected || bru.part !== 'quiz') return; if (bru.n >= 10) bru.done = true; else bru.q = null; draw(); }, ok ? 1800 : 4200);
    };
    let main, ctrl = null;
    const numIn = (i, ph) => el('input', { class: 'm4-in', inputmode: 'numeric', 'aria-label': ph, placeholder: '?', value: bru.inp[i], disabled: done ? '' : null, oninput: (e) => { bru.inp[i] = e.target.value; },
      onkeydown: (e) => { if (e.key === 'Enter') card.querySelector('.m4-go')?.click(); } });
    if (q.kind === 'read') {
      main = el('div', {}, el('div', { class: 'm4-pizrow' }, m4Pizza(q.z, q.n, { label: !!done })),
        el('div', { class: 'geo-opts m4-opts' }, q.opts.map(([z, n]) => el('button', { class: `geo-opt ${done ? (z === q.z && n === q.n ? 'ok' : bru.picked === `${z}/${n}` ? 'bad' : '') : ''}`, onclick: () => { if (done) return; bru.picked = `${z}/${n}`; finish(z === q.z && n === q.n, `${q.z} von ${q.n} Stücken sind belegt: ${q.z}/${q.n}.`); } }, m4Fr(z, n)))));
    } else if (q.kind === 'erw' || q.kind === 'kurz') {
      main = el('div', {}, el('div', { class: 'm4-eq' }, m4Fr(q.z, q.n), el('span', { class: 'm4-op' }, '='), q.kind === 'erw' ? el('span', { class: 'm4-fr' }, el('span', {}, numIn(0, 'Zähler')), el('span', {}, String(q.n2))) : el('span', { class: 'm4-fr' }, el('span', {}, numIn(0, 'Zähler')), el('span', {}, numIn(1, 'Nenner')))),
        el('div', { class: 'm4-pizrow' }, m4Pizza(q.z, q.n, { size: 110, label: false }), done ? m4Pizza(q.ans, q.n2, { size: 110, label: false }) : null));
      ctrl = el('button', { class: 'btn primary m4-go', disabled: done ? '' : null, onclick: () => {
        const z = m4Num(bru.inp[0]), n = q.kind === 'erw' ? q.n2 : m4Num(bru.inp[1]);
        const ok = z === q.ans && n === q.n2;
        finish(ok, q.kind === 'erw' ? `${q.z}/${q.n} = ${q.ans}/${q.n2}: Zähler und Nenner mit ${q.n2 / q.n} malnehmen.` : `${q.z}/${q.n} = ${q.ans}/${q.n2}: Zähler und Nenner durch ${q.n / q.n2} teilen. Das Stück bleibt gleich groß!`);
      } }, '✓ Prüfen');
    } else if (q.kind === 'cmp') {
      main = el('div', {}, el('div', { class: 'm4-eq' }, m4Fr(...q.a), el('span', { class: 'm4-op big' }, done ? q.ans : '?'), m4Fr(...q.b)),
        done ? el('div', { class: 'm4-pizrow' }, m4Pizza(...q.a, { size: 110 }), m4Pizza(...q.b, { size: 110 })) : null,
        el('div', { class: 'geo-opts m4-opts' }, [['<', 'links kleiner'], ['=', 'gleich groß'], ['>', 'links größer']].map(([k, t]) => el('button', { class: `geo-opt ${done ? (k === q.ans ? 'ok' : bru.picked === k ? 'bad' : '') : ''}`, onclick: () => {
          if (done) return; bru.picked = k; const L = m4Lcm(q.a[1], q.b[1]);
          finish(k === q.ans, `Gleichnamig gemacht: ${q.a[0] * L / q.a[1]}/${L} ${q.ans} ${q.b[0] * L / q.b[1]}/${L}.`);
        } }, el('b', {}, k), ` ${t}`))));
    } else {
      main = el('div', { class: 'm4-eq' }, m4Fr(...q.a), el('span', { class: 'm4-op' }, q.op), m4Fr(...q.b), el('span', { class: 'm4-op' }, '='),
        el('span', { class: 'm4-fr' }, el('span', {}, numIn(0, 'Zähler')), el('span', {}, numIn(1, 'Nenner'))));
      ctrl = el('button', { class: 'btn primary m4-go', disabled: done ? '' : null, onclick: () => {
        const z = m4Num(bru.inp[0]), n = m4Num(bru.inp[1]); if (!n) return;
        const ok = z * q.ans[1] === n * q.ans[0], short = ok && m4Gcd(z, n) === 1;
        const L = m4Lcm(q.a[1], q.b[1]);
        finish(ok, `${ok && !short ? 'Richtig, aber noch kürzbar! ' : ''}${q.op === '·' ? `${q.a[0]}·${q.b[0]} / ${q.a[1]}·${q.b[1]} = ${q.rz}/${q.rn}` : `Hauptnenner ${L}: ${q.a[0] * L / q.a[1]}/${L} ${q.op} ${q.b[0] * L / q.b[1]}/${L} = ${q.rz}/${q.rn}`}${q.ans[1] !== q.rn ? `, gekürzt ${q.ans[0]}/${q.ans[1]}` : ''}.`);
      } }, '✓ Prüfen');
    }
    if (done) { fb.replaceChildren(el('b', {}, done.ok ? 'Richtig! ⭐ ' : 'Nicht ganz. '), done.msg); fb.className = `nq-fb ${done.ok ? 'ok' : 'bad'}`; }
    m3Put(card, head, el('p', { class: 'mq-q center' }, q.text), main, ctrl ? el('div', { class: 'row gap wrap en-ctrl' }, ctrl) : null, fb, m4Stats(bru.n - (done ? 1 : 0), bru.right, m3Best('bruch')));
    if (!done) setTimeout(() => card.querySelector('.m4-in')?.focus({ preventScroll: true }), 30);
  };
  draw();
  return card;
}

/* =====================  ⚖️ GLEICHUNGS-WAAGE  ===================== */
const waa = { lvl: localStorage.getItem('schulplaner.m4.wlvl') || '1', eq: null, log: [], steps: 0, tilt: 0, msg: '', solved: false, n: 0, right: 0, done: false };
function waaNew() {
  let x, a, b, c, d;
  do {
    x = m4Ri(1, 6); a = m4Ri(waa.lvl === '1' ? 1 : 2, 4); c = waa.lvl === '1' ? 0 : m4Ri(1, a - 1);
    b = m4Ri(0, 7); d = (a - c) * x + b;
  } while (d > 16 || (a === 1 && b === 0 && c === 0) || (waa.lvl === '2' && (c === 0 || d === 0)) || (waa.lvl === '1' && b === 0 && a === 1));
  const swap = waa.lvl === '2' && Math.random() < 0.4;
  waa.eq = swap ? { L: [c, d], R: [a, b], x } : { L: [a, b], R: [c, d], x };
  waa.opt = (c ? 1 : 0) + (Math.min(swap ? d : b, swap ? b : d) > 0 ? 1 : 0) + (a - c > 1 ? 1 : 0);
  waa.log = [waaStr()]; waa.steps = 0; waa.solved = false; waa.msg = ''; waa.tilt = 0;
}
const waaSide = ([k, u]) => (k ? `${k === 1 ? '' : k}x` : '') + (k && u ? ' + ' : '') + (u || !k ? u : '');
const waaStr = () => `${waaSide(waa.eq.L)} = ${waaSide(waa.eq.R)}`;
function waaSvg() {
  const { L, R } = waa.eq, W = 560, H = 250, cx = W / 2, by = 92, arm = 200, t = (waa.tilt * Math.PI) / 180;
  const end = (s) => [cx + s * arm * Math.cos(t), by + s * arm * Math.sin(t)];
  let s = `<svg viewBox="0 0 ${W} ${H}" class="m4-waage" role="img" aria-label="Waage: ${waaStr()}">`;
  s += `<path d="M ${cx - 46} ${H - 8} L ${cx + 46} ${H - 8} L ${cx + 8} ${by + 6} L ${cx - 8} ${by + 6} Z" class="m4-stand"/>`;
  const [lx, ly] = end(-1), [rx, ry] = end(1);
  s += `<line x1="${lx}" y1="${ly}" x2="${rx}" y2="${ry}" class="m4-beam"/><circle cx="${cx}" cy="${by}" r="8" class="m4-pivot"/>`;
  const pan = (px, py, [k, u], side) => {
    const pw = 170, top = py + 70;
    let p = `<line x1="${px}" y1="${py}" x2="${px - pw / 2 + 10}" y2="${top}" class="m4-rope"/><line x1="${px}" y1="${py}" x2="${px + pw / 2 - 10}" y2="${top}" class="m4-rope"/>`;
    p += `<path d="M ${px - pw / 2} ${top} Q ${px} ${top + 26} ${px + pw / 2} ${top} Z" class="m4-pan"/>`;
    // Gegenstände stapeln: x-Kisten und 1er-Gewichte
    const items = [...Array(k).fill('x'), ...Array(u).fill('1')];
    const per = 6, sz = 24, gap = 3;
    items.forEach((it, i) => {
      const row = Math.floor(i / per), col = i % per, inRow = Math.min(per, items.length - row * per);
      const x0 = px - (inRow * (sz + gap)) / 2 + col * (sz + gap), y0 = top - sz - 2 - row * (sz + gap);
      p += it === 'x' ? `<g class="m4-xbox"><rect x="${x0}" y="${y0}" width="${sz}" height="${sz}" rx="5"/><text x="${x0 + sz / 2}" y="${y0 + sz / 2 + 5}" text-anchor="middle">${waa.solved ? waa.eq.x : 'x'}</text></g>`
        : `<g class="m4-unit"><circle cx="${x0 + sz / 2}" cy="${y0 + sz / 2}" r="${sz / 2 - 1}"/><text x="${x0 + sz / 2}" y="${y0 + sz / 2 + 5}" text-anchor="middle">1</text></g>`;
    });
    if (!items.length) p += `<text x="${px}" y="${top - 6}" text-anchor="middle" class="b3-ax">leer (0)</text>`;
    return p;
  };
  s += pan(lx, ly, L, 'L') + pan(rx, ry, R, 'R');
  return m4Svg(s + '</svg>');
}
function waaCard() {
  const card = el('div', { class: 'card en-card m3-card' });
  const reset = () => Object.assign(waa, { eq: null, n: 0, right: 0, done: false });
  const draw = () => {
    const head = el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '⚖️ Gleichungs-Waage'),
      m3Seg([['1', 'Leicht: ax + b = c'], ['2', 'Profi: x auf beiden Seiten']], waa.lvl, (k) => { waa.lvl = k; localStorage.setItem('schulplaner.m4.wlvl', k); reset(); draw(); }));
    if (waa.done) return m3Result(card, head, waa.right, `waage${waa.lvl}`, 'Gleichungs-Waage', () => { reset(); draw(); });
    if (!waa.eq) waaNew();
    const { L, R } = waa.eq;
    const op = (label, fn, ok, title) => el('button', { class: 'btn m4-opbtn', disabled: !ok || waa.solved ? '' : null, title, onclick: () => { fn(); waa.steps++; waa.log.push(`${waaStr()}   | ${label}`); buzz?.(4); check(); draw(); } }, label);
    const check = () => {
      const [l, r] = [waa.eq.L, waa.eq.R];
      if ((l[0] === 1 && l[1] === 0 && r[0] === 0) || (r[0] === 1 && r[1] === 0 && l[0] === 0)) {
        waa.solved = true; const ok = waa.steps <= waa.opt + 1; waa.n++; if (ok) { waa.right++; buzz?.(8); confetti?.(20); } else buzz?.(6);
        waa.msg = ok ? `Gelöst: x = ${waa.eq.x}! ⭐ In ${waa.steps} Schritten.` : `Gelöst: x = ${waa.eq.x}. Das ging auch in ${waa.opt} Schritten. Tipp: Nimm gleich alle auf einmal weg.`;
        setTimeout(() => { if (!card.isConnected) return; if (waa.n >= 10) waa.done = true; else waa.eq = null; draw(); }, ok ? 2600 : 4200);
      }
    };
    const mu = Math.min(L[1], R[1]), mx = Math.min(L[0], R[0]);
    const kx = L[1] === 0 && R[0] === 0 ? L[0] : R[1] === 0 && L[0] === 0 ? R[0] : 0;
    const both = (f) => { f(waa.eq.L); f(waa.eq.R); };
    const ops = el('div', { class: 'row gap wrap en-ctrl m4-ops' },
      op('− 1', () => both((s) => s[1]--), mu >= 1, 'Auf beiden Seiten ein 1er-Gewicht wegnehmen'),
      mu > 1 ? op(`− ${mu}`, () => both((s) => (s[1] -= mu)), true, `Auf beiden Seiten ${mu} Gewichte wegnehmen`) : null,
      op('− x', () => both((s) => s[0]--), mx >= 1, 'Auf beiden Seiten eine x-Kiste wegnehmen'),
      mx > 1 ? op(`− ${mx}x`, () => both((s) => (s[0] -= mx)), true, `Auf beiden Seiten ${mx} x-Kisten wegnehmen`) : null,
      kx > 1 ? op(`: ${kx}`, () => both((s) => { s[0] /= kx; s[1] /= kx; }), (L[1] + R[1]) % kx === 0, `Beide Seiten durch ${kx} teilen`) : null);
    const tryOne = (side) => {
      if (waa.solved) return; // Nur eine Seite verändern: Waage kippt
      waa.tilt = side === 'L' ? 14 : -14; waa.msg = '⚠️ Die Waage kippt! Was du auf einer Seite machst, musst du auch auf der anderen Seite machen.'; buzz?.([20, 40, 20]); draw();
      setTimeout(() => { waa.tilt = 0; waa.msg = ''; if (card.isConnected) draw(); }, 1600);
    };
    const svg = waaSvg();
    svg.addEventListener('click', (e) => { const r = svg.getBoundingClientRect(); tryOne(e.clientX - r.left < r.width / 2 ? 'L' : 'R'); });
    const fb = el('div', { class: `nq-fb ${waa.msg ? (waa.solved ? (waa.steps <= waa.opt + 1 ? 'ok' : 'bad') : 'bad') : ''}` }, waa.msg);
    m3Put(card, head,
      el('p', { class: 'mq-q center m4-eqbig' }, waaStr()),
      el('p', { class: 'muted small center' }, 'Jede blaue Kiste wiegt x, jede orange Kugel 1. Mach mit den Knöpfen auf beiden Seiten dasselbe, bis links oder rechts nur noch eine Kiste liegt.'),
      el('div', { class: 'm4-wbox' }, svg), ops,
      el('div', { class: 'm4-log' }, waa.log.map((l, i) => el('div', { class: i === waa.log.length - 1 ? 'cur' : '' }, l))),
      waa.solved ? el('p', { class: 'small ch-fact center' }, `✅ Probe: Setze x = ${waa.eq.x} in ${waa.log[0]} ein. Beide Seiten sind gleich schwer.`) : null,
      fb, m4Stats(waa.n - (waa.solved ? 1 : 0), waa.right, m3Best(`waage${waa.lvl}`), 'Gleichung'));
  };
  draw();
  return card;
}

/* =====================  📐 PYTHAGORAS  ===================== */
const pyt = { part: localStorage.getItem('schulplaner.m4.pytpart') || 'lab', a: 3, b: 4, q: null, inp: '', picked: null, checked: null, n: 0, right: 0, done: false };
function pytSvg(a, b, { labels = ['a', 'b', 'c'], squares = true, hide = null, size = 300 } = {}) {
  // rechter Winkel bei C, a senkrecht, b waagerecht
  const ext = squares ? a + b + Math.max(a, b) : Math.max(a, b) * 1.3;
  const s = (size - 40) / Math.max(ext, 1) * (squares ? 1 : 0.8);
  const ox = squares ? 20 + a * s : 30, oy = squares ? 20 + (a + b) * s * 0.0 + Math.max(a, b) * s * 0.85 + a * s * 0.15 : size - 30;
  const C = [ox, oy], A = [ox, oy - a * s], B = [ox + b * s, oy];
  const pts = (arr) => arr.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ');
  const c = Math.hypot(a, b);
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  const polys = [];
  if (squares) {
    polys.push(['a', [C, A, [A[0] - a * s, A[1]], [C[0] - a * s, C[1]]]]);
    polys.push(['b', [C, B, [B[0], B[1] + b * s], [C[0], C[1] + b * s]]]);
    const dx = B[0] - A[0], dy = B[1] - A[1];
    polys.push(['c', [A, B, [B[0] + dy, B[1] - dx], [A[0] + dy, A[1] - dx]]]);
  }
  polys.push(['t', [C, A, B]]);
  polys.forEach(([, P]) => P.forEach(([x, y]) => { minX = Math.min(minX, x); minY = Math.min(minY, y); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y); }));
  const pad = 26, px = squares ? 26 : 110;
  let out = `<svg viewBox="${(minX - px).toFixed(1)} ${(minY - pad).toFixed(1)} ${(maxX - minX + 2 * px).toFixed(1)} ${(maxY - minY + 2 * pad).toFixed(1)}" class="m4-pyt" role="img" aria-label="Rechtwinkliges Dreieck">`;
  for (const [k, P] of polys) {
    if (k === 't') continue;
    out += `<polygon points="${pts(P)}" class="m4-sq ${k}"/>`;
    const n = k === 'a' ? a : k === 'b' ? b : c;
    if (Number.isInteger(+n.toFixed(6)) && n <= 12) { // Kästchen zum Zählen
      const [p0, p1, , p3] = P, n0 = Math.round(n);
      for (let i = 1; i < n0; i++) {
        const t = i / n0;
        out += `<line x1="${p0[0] + (p1[0] - p0[0]) * t}" y1="${p0[1] + (p1[1] - p0[1]) * t}" x2="${p3[0] + (P[2][0] - p3[0]) * t}" y2="${p3[1] + (P[2][1] - p3[1]) * t}" class="m4-grid"/>`;
        out += `<line x1="${p0[0] + (p3[0] - p0[0]) * t}" y1="${p0[1] + (p3[1] - p0[1]) * t}" x2="${p1[0] + (P[2][0] - p1[0]) * t}" y2="${p1[1] + (P[2][1] - p1[1]) * t}" class="m4-grid"/>`;
      }
    }
    const mx = P.reduce((q, p) => q + p[0], 0) / 4, my = P.reduce((q, p) => q + p[1], 0) / 4;
    out += `<text x="${mx}" y="${my + 5}" text-anchor="middle" class="m4-sqlab">${hide === k ? '?' : `${labels[k === 'a' ? 0 : k === 'b' ? 1 : 2]}² = ${m3N(n * n, 2)}`}</text>`;
  }
  out += `<polygon points="${pts([C, A, B])}" class="m4-tri"/>`;
  const r = 12; out += `<path d="M ${C[0]} ${C[1] - r} L ${C[0] + r} ${C[1] - r} L ${C[0] + r} ${C[1]}" class="m4-right"/>`;
  const lab = (p, q, txt, off) => { const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; return `<text x="${mx + off[0]}" y="${my + off[1]}" text-anchor="middle" class="m4-slab">${txt}</text>`; };
  const val = (k, n) => (squares ? '' : hide === k ? ' = ?' : ` = ${m3N(n, 2)}`);
  const tc = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
  const hm = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], hd = Math.hypot(tc[0] - hm[0], tc[1] - hm[1]) || 1;
  if (squares) {
    out += lab(C, A, labels[0] + val('a', a), [11, 5]);
    out += lab(C, B, labels[1] + val('b', b), [0, -7]);
    out += `<text x="${hm[0] + ((tc[0] - hm[0]) / hd) * 9}" y="${hm[1] + ((tc[1] - hm[1]) / hd) * 9 + 5}" text-anchor="middle" class="m4-slab">${labels[2]}${val('c', c)}</text>`;
  } else {
    out += lab(C, A, labels[0] + val('a', a), [-10, 4]).replace('text-anchor="middle"', 'text-anchor="end"');
    out += lab(C, B, labels[1] + val('b', b), [0, 20]);
    out += `<text x="${hm[0] - ((tc[0] - hm[0]) / hd) * 14}" y="${hm[1] - ((tc[1] - hm[1]) / hd) * 14}" text-anchor="start" class="m4-slab">${labels[2]}${val('c', c)}</text>`;
  }
  return m4Svg(out + '</svg>');
}
const PYT_TRIPLES = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25], [12, 16, 20], [20, 21, 29]];
function pytQuestion() {
  const kinds = ['c', 'leg', 'c', 'check', 'real', 'leg', 'c', 'real', 'check', 'leg'];
  const kind = kinds[pyt.n % kinds.length];
  if (kind === 'check') {
    const t = PYT_TRIPLES[m4R(PYT_TRIPLES.length)].slice(), yes = Math.random() < 0.5;
    if (!yes) t[2] += Math.random() < 0.5 ? 1 : -1;
    return { kind, t, ans: yes ? 'ja' : 'nein', text: `Ist ein Dreieck mit den Seiten ${t[0]} cm, ${t[1]} cm und ${t[2]} cm rechtwinklig?` };
  }
  if (kind === 'real') {
    const sc = [
      () => { const h = m4Ri(3, 6) * 0.5 + 2, d = m4Ri(2, 4) * 0.5; return { a: h, b: d, hide: 'c', labels: ['Höhe', 'Abstand', 'Leiter'], text: `Eine Leiter lehnt an einer Wand und reicht ${m3N(h)} m hoch. Unten steht sie ${m3N(d)} m von der Wand weg. Wie lang ist die Leiter (in m)?`, unit: 'm' }; },
      () => { const l = m4Ri(20, 40), w = m4Ri(10, 25); return { a: w, b: l, hide: 'c', labels: ['Breite', 'Länge', 'Diagonale'], text: `Ein Rechteck-Schulhof ist ${l} m lang und ${w} m breit. Wie lang ist der Weg quer über die Diagonale (in m)?`, unit: 'm' }; },
      () => { const d = [22, 26, 32][m4R(3)]; return { a: +(d * 0.49).toFixed(1), b: +(d * 0.871).toFixed(1), hide: 'c', labels: ['Höhe', 'Breite', 'Diagonale'], text: `Ein Bildschirm ist ${m3N(+(d * 0.871).toFixed(1))} cm breit und ${m3N(+(d * 0.49).toFixed(1))} cm hoch. Wie lang ist die Bildschirmdiagonale (in cm)?`, unit: 'cm' }; },
      () => { const c = m4Ri(5, 9), a = m4Ri(2, c - 1); return { a, b: Math.sqrt(c * c - a * a), c, hide: 'b', labels: ['Höhe', 'Abstand', 'Seil'], text: `Ein ${c} m langes Seil ist oben an einem ${a} m hohen Mast befestigt und straff zum Boden gespannt. Wie weit vom Mast ist es im Boden verankert (in m)?`, unit: 'm' }; },
    ][m4R(4)]();
    return { kind, ...sc, ans: sc.hide === 'c' ? Math.hypot(sc.a, sc.b) : sc.b };
  }
  const tri = Math.random() < 0.5 ? PYT_TRIPLES[m4R(4)] : [m4Ri(2, 9), m4Ri(2, 9)];
  const a = tri[0], b = tri[1], c = Math.hypot(a, b);
  if (kind === 'c') return { kind, a, b, hide: 'c', ans: c, text: 'Berechne die Hypotenuse c (auf eine Nachkommastelle).' };
  const cc = Math.random() < 0.5 && tri[2] ? tri[2] : +c.toFixed(1);
  return { kind, a, b: Math.sqrt(cc * cc - a * a), c: cc, hide: 'b', ans: Math.sqrt(cc * cc - a * a), text: `Berechne die Kathete b. Gegeben: a = ${m3N(a)} cm, c = ${m3N(cc)} cm (auf eine Nachkommastelle).` };
}
function pytCard() {
  const card = el('div', { class: 'card en-card m3-card' });
  const reset = () => Object.assign(pyt, { q: null, n: 0, right: 0, done: false });
  const draw = () => {
    const head = el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '📐 Satz des Pythagoras'),
      m3Seg([['lab', '🔬 Ausprobieren'], ['quiz', '🎯 Üben']], pyt.part, (k) => { pyt.part = k; localStorage.setItem('schulplaner.m4.pytpart', k); draw(); }));
    if (pyt.part === 'lab') {
      const fig = el('div', { class: 'm4-pytbox' }, pytSvg(pyt.a, pyt.b));
      const sum = el('div', { class: 'm4-eq m4-pyteq' });
      const upd = () => { fig.replaceChildren(pytSvg(pyt.a, pyt.b)); const c = Math.hypot(pyt.a, pyt.b); sum.replaceChildren(el('span', { class: 'm4-a' }, `${m3N(pyt.a * pyt.a, 2)}`), el('span', { class: 'm4-op' }, '+'), el('span', { class: 'm4-b' }, `${m3N(pyt.b * pyt.b, 2)}`), el('span', { class: 'm4-op' }, '='), el('span', { class: 'm4-c' }, `${m3N(c * c, 2)}`), el('span', { class: 'muted small' }, `→ c = √${m3N(c * c, 2)} ≈ ${m3N(c, 2)}`)); };
      upd();
      return m3Put(card, head,
        el('p', { class: 'muted small' }, 'In jedem rechtwinkligen Dreieck gilt: Die beiden kleinen Quadrate an den Katheten a und b haben zusammen genau so viel Fläche wie das große Quadrat an der Hypotenuse c.'),
        el('p', { class: 'center m4-formula' }, 'a² + b² = c²'),
        el('div', { class: 'b3-sliders' }, m3Slider('Kathete a', pyt.a, 1, 8, 0.5, (v) => m3N(v), (v) => { pyt.a = v; upd(); }), m3Slider('Kathete b', pyt.b, 1, 8, 0.5, (v) => m3N(v), (v) => { pyt.b = v; upd(); })),
        sum, fig,
        el('div', { class: 'row gap wrap en-ctrl' }, el('span', { class: 'muted small' }, 'Zum Zählen:'), [[3, 4], [6, 8], [5, 12]].map(([x, y]) => el('button', { class: 'btn', onclick: () => { pyt.a = x; pyt.b = y; draw(); } }, `${x}-${y}-${Math.hypot(x, y)}`))),
        el('p', { class: 'small ch-fact' }, '💡 Bei 3-4-5 kannst du die Kästchen zählen: 9 + 16 = 25. Die Hypotenuse liegt immer gegenüber dem rechten Winkel und ist die längste Seite.'));
    }
    if (pyt.done) return m3Result(card, head, pyt.right, 'pyth', 'Pythagoras', () => { reset(); draw(); });
    if (!pyt.q) { pyt.q = pytQuestion(); pyt.inp = ''; pyt.picked = null; pyt.checked = null; }
    const q = pyt.q, done = pyt.checked, fb = el('div', { class: 'nq-fb' });
    const finish = (ok, msg) => {
      pyt.checked = { ok, msg }; pyt.n++; if (ok) { pyt.right++; buzz?.(8); } else buzz?.([20, 40, 20]); draw();
      setTimeout(() => { if (!card.isConnected || pyt.part !== 'quiz') return; if (pyt.n >= 10) pyt.done = true; else pyt.q = null; draw(); }, ok ? 1800 : 4800);
    };
    let main, ctrl;
    if (q.kind === 'check') {
      const [x, y, z] = q.t;
      main = el('div', { class: 'geo-opts m4-opts' }, [['ja', '✅ Ja, rechtwinklig'], ['nein', '❌ Nein']].map(([k, t]) => el('button', { class: `geo-opt ${done ? (k === q.ans ? 'ok' : pyt.picked === k ? 'bad' : '') : ''}`, onclick: () => {
        if (done) return; pyt.picked = k; finish(k === q.ans, `${x}² + ${y}² = ${x * x} + ${y * y} = ${x * x + y * y}, und ${z}² = ${z * z}. ${q.ans === 'ja' ? 'Gleich, also rechtwinklig.' : 'Nicht gleich, also nicht rechtwinklig.'}`);
      } }, t)));
    } else {
      const fig = el('div', { class: 'm4-pytbox small' }, pytSvg(q.a, q.b, { squares: q.kind !== 'real', hide: q.hide, labels: q.labels || ['a', 'b', 'c'] }));
      const inp = el('input', { class: 'm4-in wide', inputmode: 'decimal', placeholder: 'Ergebnis', 'aria-label': 'Ergebnis', value: pyt.inp, disabled: done ? '' : null, oninput: (e) => { pyt.inp = e.target.value; }, onkeydown: (e) => { if (e.key === 'Enter') go(); } });
      const go = () => {
        const v = m4Num(pyt.inp); if (!Number.isFinite(v)) return;
        const ok = Math.abs(v - q.ans) <= 0.051 + q.ans * 0.002;
        const how = q.hide === 'c' ? `c = √(${m3N(q.a)}² + ${m3N(q.b)}²) = √${m3N(q.a * q.a + q.b * q.b, 2)} ≈ ${m3N(q.ans, 1)}` : `b = √(${m3N(q.c)}² − ${m3N(q.a)}²) = √${m3N(q.c * q.c - q.a * q.a, 2)} ≈ ${m3N(q.ans, 1)}`;
        finish(ok, how + (q.unit ? ` ${q.unit}` : ''));
      };
      main = el('div', {}, fig, el('div', { class: 'row gap wrap en-ctrl' }, inp, el('span', { class: 'muted' }, q.unit || 'cm')));
      ctrl = el('div', { class: 'row gap wrap en-ctrl' }, el('button', { class: 'btn primary', disabled: done ? '' : null, onclick: go }, '✓ Prüfen'));
      if (!done) setTimeout(() => inp.focus({ preventScroll: true }), 30);
    }
    if (done) { fb.replaceChildren(el('b', {}, done.ok ? 'Richtig! ⭐ ' : 'Nicht ganz. '), done.msg); fb.className = `nq-fb ${done.ok ? 'ok' : 'bad'}`; }
    m3Put(card, head, el('p', { class: 'mq-q center' }, q.text), main, ctrl, fb, m4Stats(pyt.n - (done ? 1 : 0), pyt.right, m3Best('pyth')));
  };
  draw();
  return card;
}

/* =====================  🧊 KÖRPER IN 3D  ===================== */
const KOE = {
  wuerfel: { n: 'Würfel', p: [['a', 'Kante a', 4]], V: ({ a }) => a ** 3, O: ({ a }) => 6 * a * a, fV: 'V = a³', fO: 'O = 6 · a²' },
  quader: { n: 'Quader', p: [['a', 'Länge a', 5], ['b', 'Breite b', 3], ['c', 'Höhe c', 2]], V: ({ a, b, c }) => a * b * c, O: ({ a, b, c }) => 2 * (a * b + a * c + b * c), fV: 'V = a · b · c', fO: 'O = 2 · (ab + ac + bc)' },
  prisma: { n: 'Dreiecksprisma', p: [['g', 'Grundseite g', 4], ['hg', 'Dreieckshöhe h', 3], ['h', 'Prismenhöhe H', 5]], V: ({ g, hg, h }) => 0.5 * g * hg * h, O: ({ g, hg, h }) => g * hg + h * (g + 2 * Math.hypot(g / 2, hg)), fV: 'V = ½ · g · h · H', fO: 'O = 2 · G + Umfang · H' },
  zylinder: { n: 'Zylinder', p: [['r', 'Radius r', 2], ['h', 'Höhe h', 5]], V: ({ r, h }) => Math.PI * r * r * h, O: ({ r, h }) => 2 * Math.PI * r * r + 2 * Math.PI * r * h, fV: 'V = π · r² · h', fO: 'O = 2πr² + 2πr · h' },
  pyramide: { n: 'Quadratische Pyramide', p: [['a', 'Grundkante a', 4], ['h', 'Höhe h', 4]], V: ({ a, h }) => (a * a * h) / 3, O: ({ a, h }) => a * a + 2 * a * Math.hypot(h, a / 2), fV: 'V = ⅓ · a² · h', fO: 'O = a² + 2 · a · hₛ (hₛ = Seitenhöhe)' },
  kegel: { n: 'Kegel', p: [['r', 'Radius r', 2], ['h', 'Höhe h', 5]], V: ({ r, h }) => (Math.PI * r * r * h) / 3, O: ({ r, h }) => Math.PI * r * r + Math.PI * r * Math.hypot(r, h), fV: 'V = ⅓ · π · r² · h', fO: 'O = πr² + πr · s (s = Mantellinie)' },
  kugel: { n: 'Kugel', p: [['r', 'Radius r', 3]], V: ({ r }) => (4 / 3) * Math.PI * r ** 3, O: ({ r }) => 4 * Math.PI * r * r, fV: 'V = 4⁄3 · π · r³', fO: 'O = 4 · π · r²' },
};
const koe = { part: localStorage.getItem('schulplaner.m4.koepart') || 'lab', k: localStorage.getItem('schulplaner.m4.koe') || 'quader', v: {}, yaw: -0.6, pitch: 0.45, spin: false, q: null, inp: '', checked: null, n: 0, right: 0, done: false };
function koeMesh(k, v) {
  // Flächen als Listen von 3D-Punkten (y nach oben), Körper auf dem Boden zentriert
  const F = [];
  const box = (a, b, c) => {
    const x = a / 2, z = b / 2, P = (i, j, l) => [i ? x : -x, l ? c : 0, j ? z : -z];
    F.push([P(0, 0, 0), P(1, 0, 0), P(1, 1, 0), P(0, 1, 0)], [P(0, 0, 1), P(0, 1, 1), P(1, 1, 1), P(1, 0, 1)], [P(0, 0, 0), P(0, 0, 1), P(1, 0, 1), P(1, 0, 0)], [P(0, 1, 0), P(1, 1, 0), P(1, 1, 1), P(0, 1, 1)], [P(0, 0, 0), P(0, 1, 0), P(0, 1, 1), P(0, 0, 1)], [P(1, 0, 0), P(1, 0, 1), P(1, 1, 1), P(1, 1, 0)]);
  };
  const N = 28;
  if (k === 'wuerfel') box(v.a, v.a, v.a);
  else if (k === 'quader') box(v.a, v.b, v.c);
  else if (k === 'prisma') {
    const g = v.g / 2, d = v.h / 2, A = [-g, 0], B = [g, 0], C = [0, v.hg];
    const T = (p, z) => [p[0], p[1], z];
    F.push([T(A, -d), T(C, -d), T(B, -d)], [T(A, d), T(B, d), T(C, d)], [T(A, -d), T(B, -d), T(B, d), T(A, d)], [T(B, -d), T(C, -d), T(C, d), T(B, d)], [T(C, -d), T(A, -d), T(A, d), T(C, d)]);
  } else if (k === 'zylinder' || k === 'kegel') {
    const top = k === 'kegel' ? 0 : v.r, ring = (y, r) => Array.from({ length: N }, (_, i) => [r * Math.cos((i / N) * 2 * Math.PI), y, r * Math.sin((i / N) * 2 * Math.PI)]);
    const bot = ring(0, v.r), tp = ring(v.h, top);
    F.push(bot.slice().reverse());
    if (top) F.push(tp.slice());
    for (let i = 0; i < N; i++) { const j = (i + 1) % N; F.push(top ? [bot[i], tp[i], tp[j], bot[j]] : [bot[i], [0, v.h, 0], bot[j]]); }
  } else if (k === 'pyramide') {
    const x = v.a / 2, S = [0, v.h, 0], P = [[-x, 0, -x], [x, 0, -x], [x, 0, x], [-x, 0, x]];
    F.push(P.slice().reverse()); for (let i = 0; i < 4; i++) F.push([P[i], S, P[(i + 1) % 4]]);
  } else if (k === 'kugel') {
    const la = 12, lo = 24, pt = (i, j) => { const t = (i / la) * Math.PI, p = (j / lo) * 2 * Math.PI; return [v.r * Math.sin(t) * Math.cos(p), v.r + v.r * Math.cos(t), v.r * Math.sin(t) * Math.sin(p)]; };
    for (let i = 0; i < la; i++) for (let j = 0; j < lo; j++) F.push(i === 0 ? [pt(0, 0), pt(1, j + 1), pt(1, j)] : i === la - 1 ? [pt(i, j), pt(i, j + 1), pt(la, 0)] : [pt(i, j), pt(i, j + 1), pt(i + 1, j + 1), pt(i + 1, j)]);
  }
  return F;
}
function koeSvg(k, v, opts = {}) {
  const F = koeMesh(k, v), W = 340, H = 280;
  const cy = Math.cos(koe.yaw), sy = Math.sin(koe.yaw), cp = Math.cos(koe.pitch), sp = Math.sin(koe.pitch);
  let ext = 0, hgt = 0; F.forEach((f) => f.forEach((p) => { ext = Math.max(ext, Math.hypot(p[0], p[2])); hgt = Math.max(hgt, p[1]); }));
  const midY = hgt / 2, R = Math.max(ext, hgt / 2, 0.5), cam = R * 5;
  const tr = ([x, y, z]) => { y -= midY; const x1 = x * cy - z * sy, z1 = x * sy + z * cy; const y2 = y * cp + z1 * sp, z2 = -y * sp + z1 * cp; return [x1, y2, z2]; };
  const sc = (Math.min(W, H) * 0.36) / R;
  const pj = ([x, y, z]) => { const f = cam / (cam + z); return [W / 2 + x * sc * f, H / 2 - y * sc * f]; };
  const light = [0.35, 0.8, -0.5], ll = Math.hypot(...light);
  const ctr = [0, midY, 0];
  const faces = F.map((f) => {
    const [a, b, c] = f, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const m = f.reduce((q, p) => [q[0] + p[0] / f.length, q[1] + p[1] / f.length, q[2] + p[2] / f.length], [0, 0, 0]);
    if (n[0] * (m[0] - ctr[0]) + n[1] * (m[1] - ctr[1]) + n[2] * (m[2] - ctr[2]) < 0) n = n.map((x) => -x); // nach außen
    const nl = Math.hypot(...n) || 1;
    const nr = tr([n[0] / nl, n[1] / nl + midY, n[2] / nl]); // nur drehen (tr zieht midY ab)
    const T = f.map(tr);
    const sh = Math.max(0, (nr[0] * light[0] + nr[1] * light[1] + nr[2] * light[2]) / ll);
    return { P: T.map(pj), z: T.reduce((q, p) => q + p[2], 0) / T.length, back: nr[2] > 0.01, sh };
  }).sort((p, q) => q.z - p.z);
  const curved = ['zylinder', 'kegel', 'kugel'].includes(k);
  let s = `<svg viewBox="0 0 ${W} ${H}" class="m4-koe" role="img" aria-label="${KOE[k].n} in 3D, zum Drehen ziehen">`;
  s += `<ellipse cx="${W / 2}" cy="${H - 18}" rx="${W * 0.32}" ry="12" class="m4-shadow"/>`;
  for (const f of faces) {
    if (f.back && !opts.xray) continue;
    const l = Math.round(34 + f.sh * 36);
    s += `<polygon points="${f.P.map((p) => p.map((x) => x.toFixed(1)).join(',')).join(' ')}" style="fill:hsl(212 75% ${l}%${opts.xray ? ' / .35' : ''})" class="m4-face${curved ? ' cv' : ''}"/>`;
  }
  return m4Svg(s + '</svg>');
}
const koeUnit = (u, p) => `${u}${p === 3 ? '³' : p === 2 ? '²' : ''}`;
function koeCard() {
  const card = el('div', { class: 'card en-card m3-card' });
  const reset = () => Object.assign(koe, { q: null, n: 0, right: 0, done: false });
  let timer = null;
  const draw = () => {
    const K = KOE[koe.k];
    K.p.forEach(([key, , def]) => { if (koe.v[`${koe.k}.${key}`] == null) koe.v[`${koe.k}.${key}`] = def; });
    const vals = Object.fromEntries(K.p.map(([key]) => [key, koe.v[`${koe.k}.${key}`]]));
    const head = el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '🧊 Körper in 3D'),
      m3Seg([['lab', '🔬 Entdecken'], ['quiz', '🎯 Üben']], koe.part, (k) => { koe.part = k; localStorage.setItem('schulplaner.m4.koepart', k); draw(); }));
    const view = (k, v) => {
      const box = el('div', { class: 'm4-koebox' }, koeSvg(k, v, { xray: koe.xray }));
      let drag = null;
      box.addEventListener('pointerdown', (e) => { drag = [e.clientX, e.clientY]; box.setPointerCapture?.(e.pointerId); });
      box.addEventListener('pointermove', (e) => { if (!drag) return; koe.yaw -= (e.clientX - drag[0]) * 0.012; koe.pitch = Math.max(-1.2, Math.min(1.4, koe.pitch + (e.clientY - drag[1]) * 0.01)); drag = [e.clientX, e.clientY]; box.replaceChildren(koeSvg(k, v, { xray: koe.xray })); });
      const stop = () => { drag = null; }; box.addEventListener('pointerup', stop); box.addEventListener('pointercancel', stop);
      return box;
    };
    clearInterval(timer);
    if (koe.part === 'lab') {
      const vbox = view(koe.k, vals), facts = el('div', { class: 'b3-facts' });
      const upd = () => {
        const v = Object.fromEntries(K.p.map(([key]) => [key, koe.v[`${koe.k}.${key}`]]));
        vbox.replaceChildren(koeSvg(koe.k, v, { xray: koe.xray }));
        facts.replaceChildren(el('div', {}, el('span', { class: 'muted small' }, 'Volumen'), el('b', {}, `${m3N(K.V(v), 2)} ${koeUnit('cm', 3)}`), el('span', { class: 'muted small' }, K.fV)),
          el('div', {}, el('span', { class: 'muted small' }, 'Oberfläche'), el('b', {}, `${m3N(K.O(v), 2)} ${koeUnit('cm', 2)}`), el('span', { class: 'muted small' }, K.fO)));
      };
      upd();
      timer = setInterval(() => { if (!card.isConnected) return clearInterval(timer); if (!koe.spin) return; koe.yaw += 0.03; upd(); }, 40);
      return m3Put(card, head,
        el('div', { class: 'm4-shapes' }, Object.entries(KOE).map(([k, x]) => el('button', { class: `d3-chip ${k === koe.k ? 'active' : ''}`, onclick: () => { koe.k = k; localStorage.setItem('schulplaner.m4.koe', k); draw(); } }, x.n))),
        el('p', { class: 'muted small' }, 'Ziehe am Körper, um ihn zu drehen. Mit den Reglern änderst du die Maße (in cm).'),
        vbox,
        el('div', { class: 'row gap wrap en-ctrl' }, el('button', { class: `btn ${koe.spin ? 'primary' : ''}`, onclick: () => { koe.spin = !koe.spin; draw(); } }, koe.spin ? '⏸ Anhalten' : '🔄 Drehen'),
          el('button', { class: `btn ${koe.xray ? 'primary' : ''}`, onclick: () => { koe.xray = !koe.xray; upd(); draw(); } }, '👁️ Durchsichtig')),
        el('div', { class: 'b3-sliders' }, K.p.map(([key, label]) => m3Slider(label, koe.v[`${koe.k}.${key}`], 1, 10, 0.5, (x) => `${m3N(x)} cm`, (x) => { koe.v[`${koe.k}.${key}`] = x; upd(); }))),
        facts,
        el('p', { class: 'small ch-fact' }, koe.k === 'pyramide' || koe.k === 'kegel' ? '💡 Spitze Körper haben genau ein Drittel des Volumens von Prisma oder Zylinder mit gleicher Grundfläche und Höhe.' : koe.k === 'kugel' ? '💡 Verdoppelst du den Radius, wird die Kugel 8-mal so schwer (2³ = 8), die Oberfläche aber nur 4-mal so groß.' : '💡 Volumen bei Prismen und Zylindern: Grundfläche mal Höhe. Probiere aus, was passiert, wenn du eine Kante verdoppelst!'));
    }
    if (koe.done) return m3Result(card, head, koe.right, 'koerper', 'Körper', () => { reset(); draw(); });
    if (!koe.q) {
      const keys = Object.keys(KOE), k = keys[m4R(keys.length)], v = Object.fromEntries(KOE[k].p.map(([key]) => [key, m4Ri(2, 9)]));
      if (k === 'prisma' && v.hg > 6) v.hg = 4;
      const what = Math.random() < 0.6 ? 'V' : 'O';
      koe.q = { k, v, what, ans: KOE[k][what](v) }; koe.inp = ''; koe.checked = null;
    }
    const q = koe.q, K2 = KOE[q.k], done = koe.checked, fb = el('div', { class: 'nq-fb' });
    const dims = K2.p.map(([key, label]) => `${label.split(' ').pop()} = ${q.v[key]} cm`).join(', ');
    const inp = el('input', { class: 'm4-in wide', inputmode: 'decimal', placeholder: 'Ergebnis', 'aria-label': 'Ergebnis', value: koe.inp, disabled: done ? '' : null, oninput: (e) => { koe.inp = e.target.value; }, onkeydown: (e) => { if (e.key === 'Enter') go(); } });
    const go = () => {
      const v = m4Num(koe.inp); if (!Number.isFinite(v)) return;
      const ok = Math.abs(v - q.ans) <= Math.max(0.06, q.ans * 0.006);
      koe.checked = { ok, msg: `${q.what === 'V' ? K2.fV : K2.fO} ≈ ${m3N(q.ans, 2)} ${koeUnit('cm', q.what === 'V' ? 3 : 2)}` };
      koe.n++; if (ok) { koe.right++; buzz?.(8); } else buzz?.([20, 40, 20]); draw();
      setTimeout(() => { if (!card.isConnected || koe.part !== 'quiz') return; if (koe.n >= 10) koe.done = true; else koe.q = null; draw(); }, ok ? 2000 : 5000);
    };
    if (done) { fb.replaceChildren(el('b', {}, done.ok ? 'Richtig! ⭐ ' : 'Nicht ganz. '), done.msg); fb.className = `nq-fb ${done.ok ? 'ok' : 'bad'}`; }
    m3Put(card, head,
      el('p', { class: 'mq-q center' }, `${K2.n}: Berechne ${q.what === 'V' ? 'das Volumen' : 'die Oberfläche'}.`),
      el('p', { class: 'center' }, dims),
      view(q.k, q.v),
      el('div', { class: 'row gap wrap en-ctrl' }, inp, el('span', { class: 'muted' }, koeUnit('cm', q.what === 'V' ? 3 : 2)), el('button', { class: 'btn primary', disabled: done ? '' : null, onclick: go }, '✓ Prüfen')),
      el('details', { class: 'd3-help' }, el('summary', {}, '📖 Formel'), el('p', { class: 'small' }, `${K2.fV}   ·   ${K2.fO}. Mit π ≈ 3,14 rechnen. Auf zwei Nachkommastellen runden.`)),
      fb, m4Stats(koe.n - (done ? 1 : 0), koe.right, m3Best('koerper')));
    if (!done) setTimeout(() => inp.focus({ preventScroll: true }), 30);
  };
  draw();
  return card;
}
