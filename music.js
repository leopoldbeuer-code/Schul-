/* NextClassmate – Musik: Mini-Klavier mit Notenanzeige, Intervalle, Akkorde, Transponieren */
'use strict';

const NOTE_NAMES = ['C', 'Cis', 'D', 'Dis', 'E', 'F', 'Fis', 'G', 'Gis', 'A', 'B', 'H'];
const FLAT_NAMES = ['C', 'Des', 'D', 'Es', 'E', 'F', 'Ges', 'G', 'As', 'A', 'B', 'H'];
const WHITE_STEP = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6]; // Stammton-Index (C=0 … H=6) für die Notenzeile
const IS_BLACK = [0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0];
const INTERVALS = ['Prime', 'kleine Sekunde', 'große Sekunde', 'kleine Terz', 'große Terz', 'reine Quarte', 'Tritonus', 'reine Quinte', 'kleine Sexte', 'große Sexte', 'kleine Septime', 'große Septime', 'Oktave'];
const CHORDS = [
  { iv: [0, 4, 7], name: 'Dur' }, { iv: [0, 3, 7], name: 'Moll' }, { iv: [0, 3, 6], name: 'vermindert' }, { iv: [0, 4, 8], name: 'übermäßig' },
  { iv: [0, 4, 7, 10], name: 'Dominantseptakkord (7)' }, { iv: [0, 4, 7, 11], name: 'Dur mit großer Septime (maj7)' }, { iv: [0, 3, 7, 10], name: 'Moll-Septakkord (m7)' },
  { iv: [0, 2, 7], name: 'sus2' }, { iv: [0, 5, 7], name: 'sus4' },
];
const mus = (() => {
  let s = {}; try { s = JSON.parse(localStorage.getItem('schulplaner.music')) || {}; } catch (e) { s = {}; }
  return { start: s.start ?? 60, labels: s.labels ?? 'name', flat: !!s.flat, played: [], transIn: s.transIn || 'C D E F G A H C', transBy: s.transBy ?? 2 };
})();
function saveMus() { const { start, labels, flat, transIn, transBy } = mus; localStorage.setItem('schulplaner.music', JSON.stringify({ start, labels, flat, transIn, transBy })); }
// MIDI-Nummer: 60 = c′ (eingestrichenes C)
const noteName = (m, flat = mus.flat) => (flat ? FLAT_NAMES : NOTE_NAMES)[((m % 12) + 12) % 12];
function octaveName(m) {
  const n = noteName(m), o = Math.floor(m / 12) - 1; // 4 = eingestrichen
  if (o <= 2) return n + (o === 2 ? '' : ',');
  const low = n.toLowerCase();
  return low + ['', '′', '″', '‴', '⁗'][o - 3] ;
}
const solfege = (m) => ['do', 'do♯', 're', 're♯', 'mi', 'fa', 'fa♯', 'sol', 'sol♯', 'la', 'la♯', 'si'][m % 12];

/* --- Klang: kleines Klavier mit Web Audio --- */
let actx = null;
function playMidi(m, dur = 1.2) {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    const f = 440 * 2 ** ((m - 69) / 12), t = actx.currentTime;
    const out = actx.createGain(); out.gain.value = 0.0001;
    out.gain.exponentialRampToValueAtTime(0.35, t + 0.008);
    out.gain.exponentialRampToValueAtTime(0.12, t + 0.25);
    out.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const lp = actx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = Math.min(9000, f * 8); lp.Q.value = 0.5;
    out.connect(lp); lp.connect(actx.destination);
    [[1, 'triangle', 0.7], [2, 'sine', 0.25], [3, 'sine', 0.1], [4, 'sine', 0.05]].forEach(([h, type, g]) => {
      const o = actx.createOscillator(), gg = actx.createGain();
      o.type = type; o.frequency.value = f * h; o.detune.value = h === 1 ? 0 : 3; gg.gain.value = g;
      o.connect(gg); gg.connect(out); o.start(t); o.stop(t + dur + 0.05);
    });
  } catch (e) { /* kein Ton möglich */ }
}

/* --- Notensystem (Violinschlüssel, bei tiefen Tönen Bassschlüssel) --- */
function staffSvg(notes) {
  const W = 340, H = 150, top = 40, gap = 10; // Linienabstand
  const lowest = notes.length ? Math.min(...notes) : 60;
  const bass = lowest < 57 && notes.every((m) => m < 64);
  // Position: Stammton-Stufen relativ zu e′ (Violin, unterste Linie) bzw. G (Bass, unterste Linie)
  const stepOf = (m) => (Math.floor(m / 12) - 1) * 7 + WHITE_STEP[((m % 12) + 12) % 12];
  const ref = bass ? stepOf(43) : stepOf(64); // G bzw. e′
  const yOf = (m) => top + 4 * gap - (stepOf(m) - ref) * (gap / 2);
  let svg = `<svg viewBox="0 0 ${W} ${H}" class="staff" role="img" aria-label="Notensystem">`;
  for (let i = 0; i < 5; i++) svg += `<line x1="8" x2="${W - 8}" y1="${top + i * gap}" y2="${top + i * gap}" class="st-line"/>`;
  svg += bass
    ? `<text x="12" y="${top + 2.6 * gap}" class="st-clef bass">𝄢</text>`
    : `<text x="10" y="${top + 4.2 * gap}" class="st-clef">𝄞</text>`;
  const shown = notes.slice(-6);
  const chord = shown.length > 1 && mus.chordMode;
  shown.forEach((m, i) => {
    const x = chord ? 170 : 80 + i * 42, y = yOf(m);
    // Hilfslinien
    for (let ly = top + 5 * gap; ly <= y + 0.1; ly += gap) svg += `<line x1="${x - 13}" x2="${x + 13}" y1="${ly}" y2="${ly}" class="st-line"/>`;
    for (let ly = top - gap; ly >= y - 0.1; ly -= gap) svg += `<line x1="${x - 13}" x2="${x + 13}" y1="${ly}" y2="${ly}" class="st-line"/>`;
    const acc = IS_BLACK[m % 12] ? (mus.flat ? '♭' : '♯') : '';
    const yy = mus.flat && acc ? yOf(m + 1) : y; // b-Vorzeichen: Note eine Stufe höher notieren
    if (acc) svg += `<text x="${x - 22}" y="${yy + 5}" class="st-acc">${acc}</text>`;
    const last = i === shown.length - 1;
    svg += `<ellipse cx="${x}" cy="${yy}" rx="7" ry="5.2" transform="rotate(-20 ${x} ${yy})" class="st-note ${last ? 'last' : ''}"/>`;
    const up = yy > top + 2 * gap;
    svg += `<line x1="${up ? x + 6.3 : x - 6.3}" x2="${up ? x + 6.3 : x - 6.3}" y1="${yy}" y2="${up ? yy - 34 : yy + 34}" class="st-stem ${last ? 'last' : ''}"/>`;
    if (!chord) svg += `<text x="${x}" y="${H - 6}" text-anchor="middle" class="st-name">${noteName(m)}</text>`;
  });
  return svg + '</svg>';
}

/* --- Auswertung der gespielten Töne --- */
function analyseNotes(notes) {
  const out = [];
  if (notes.length >= 2) {
    const [a, b] = notes.slice(-2), d = Math.abs(b - a);
    out.push(['Intervall (letzte zwei Töne)', d <= 12 ? `${INTERVALS[d]} (${d} Halbtöne)` : `${INTERVALS[d % 12]} + ${Math.floor(d / 12)} Oktave(n)`]);
  }
  if (notes.length >= 3) {
    const set = [...new Set(notes.slice(-4).map((m) => m % 12))];
    for (const root of set) {
      const iv = set.map((x) => (x - root + 12) % 12).sort((p, q) => p - q);
      const c = CHORDS.find((ch) => ch.iv.length === iv.length && ch.iv.every((v, i) => v === iv[i]));
      if (c) { out.push(['Akkord', `${noteName(root)}-${c.name}${set[0] !== root ? ' (Umkehrung)' : ''}`]); break; }
    }
  }
  return out;
}
function parseNotes(text) {
  const map = {};
  NOTE_NAMES.forEach((n, i) => { map[n.toLowerCase()] = i; });
  FLAT_NAMES.forEach((n, i) => { map[n.toLowerCase()] = i; });
  Object.assign(map, { b: 10, h: 11, ces: 11, fes: 4, eis: 5, his: 0, ais: 10, ases: 7, eses: 2 });
  return String(text).trim().split(/[\s,;]+/).filter(Boolean).map((t) => {
    const k = t.toLowerCase().replace(/[′'″]+$/, '');
    if (!(k in map)) throw new Error(t);
    return map[k];
  });
}

/* --- Ansicht --- */
function renderMusic() {
  const box = $('#music-main');
  if (!box) return;
  const keys = [];
  const from = mus.start, to = mus.start + 24; // 2 Oktaven + 1
  const whites = []; for (let m = from; m <= to; m++) if (!IS_BLACK[m % 12]) whites.push(m);
  const label = (m) => (mus.labels === 'none' ? '' : mus.labels === 'solf' ? solfege(m) : mus.labels === 'oct' ? octaveName(m) : noteName(m));
  const press = (m, btn) => {
    playMidi(m); buzz?.(5);
    mus.played.push(m); if (mus.played.length > 12) mus.played.shift();
    btn.classList.add('down'); setTimeout(() => btn.classList.remove('down'), 160);
    updateMusicInfo();
  };
  whites.forEach((m, i) => {
    const b = el('button', { class: `pk white ${m % 12 === 0 ? 'c' : ''}`, 'aria-label': `${octaveName(m)}` }, el('span', { class: 'pk-lab' }, label(m)));
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); press(m, b); });
    keys.push(b);
  });
  const blackLayer = el('div', { class: 'pk-blacks' });
  whites.forEach((m, i) => {
    if (i < whites.length - 1 && IS_BLACK[(m + 1) % 12]) {
      const bm = m + 1;
      const b = el('button', { class: 'pk black', style: `left:calc(${((i + 1) / whites.length) * 100}% - var(--bw) / 2)`, 'aria-label': `${octaveName(bm)}` }, el('span', { class: 'pk-lab' }, mus.labels === 'none' ? '' : mus.labels === 'solf' ? '' : noteName(bm)));
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); press(bm, b); });
      blackLayer.append(b);
    }
  });
  const piano = el('div', { class: 'piano', style: `--n:${whites.length}` }, el('div', { class: 'pk-whites' }, keys), blackLayer);
  const seg = (key, opts, after) => el('div', { class: 'segmented small-seg' }, opts.map(([v, n]) => el('button', { class: String(mus[key]) === String(v) ? 'active' : '', onclick: () => { mus[key] = v; saveMus(); after ? after() : renderMusic(); } }, n)));
  const trIn = el('input', { class: 'calc-field', value: mus.transIn, placeholder: 'z. B. C D E F G', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' });
  const trBy = el('input', { class: 'calc-mini', type: 'number', value: mus.transBy, min: -12, max: 12 });
  const trOut = el('div', { class: 'eq-res' });
  const doTrans = () => {
    mus.transIn = trIn.value; mus.transBy = Number(trBy.value) || 0; saveMus();
    try {
      const ns = parseNotes(trIn.value);
      trOut.textContent = ns.length ? ns.map((n) => noteName(n + mus.transBy + 120)).join('  ') : '';
      trOut.className = 'eq-res';
    } catch (e) { trOut.textContent = `„${e.message}“ kenne ich nicht. Schreib z. B. C, Cis, Des, D, Es, E, F, Fis, G, As, A, B, H`; trOut.className = 'eq-err'; }
  };
  trIn.addEventListener('input', doTrans); trBy.addEventListener('input', doTrans);
  box.replaceChildren(
    el('div', { class: 'card music-card' },
      el('div', { class: 'row gap wrap music-bar' },
        el('h2', { class: 'grow' }, '🎹 Klavier'),
        el('button', { class: 'btn small-btn', onclick: () => { mus.start = Math.max(24, mus.start - 12); saveMus(); renderMusic(); } }, '◀ tiefer'),
        el('button', { class: 'btn small-btn', onclick: () => { mus.start = Math.min(72, mus.start + 12); saveMus(); renderMusic(); } }, 'höher ▶')),
      el('div', { class: 'row gap wrap music-opts' },
        seg('labels', [['name', 'C D E'], ['oct', 'c′ d′'], ['solf', 'do re mi'], ['none', 'ohne']]),
        seg('flat', [[false, '♯ Kreuz'], [true, '♭ Be']])),
      el('div', { class: 'piano-wrap' }, piano),
      el('p', { class: 'muted small' }, `Tippe auf die Tasten. Gezeigt: ${octaveName(from)} bis ${octaveName(to)}. In Deutschland heißt der Ton zwischen A und C „H“, und „B“ ist der Ton eine Taste tiefer.`)),
    el('div', { class: 'card' },
      el('div', { class: 'row gap' }, el('h2', { class: 'grow' }, '🎼 Gespielte Noten'),
        el('label', { class: 'switch-label small' }, el('input', { type: 'checkbox', checked: !!mus.chordMode, onchange: (e) => { mus.chordMode = e.target.checked; updateMusicInfo(); } }), ' als Akkord'),
        el('button', { class: 'btn small-btn', onclick: () => { mus.played = []; updateMusicInfo(); } }, 'Leeren')),
      el('div', { id: 'music-staff', class: 'staff-wrap' }),
      el('div', { id: 'music-info' })),
    el('div', { class: 'card' },
      el('h2', {}, '🔁 Umschreiben (transponieren)'),
      el('p', { class: 'muted small' }, 'Gib Noten ein und wähle, um wie viele Halbtöne sie verschoben werden. +2 = eine große Sekunde höher, −12 = eine Oktave tiefer.'),
      trIn, el('div', { class: 'row gap x-inline' }, el('span', { class: 'muted small' }, 'Halbtöne:'), trBy,
        el('button', { class: 'btn small-btn', onclick: () => { trBy.value = Number(trBy.value) - 1; doTrans(); } }, '−1'),
        el('button', { class: 'btn small-btn', onclick: () => { trBy.value = Number(trBy.value) + 1; doTrans(); } }, '+1'),
        el('button', { class: 'btn small-btn', onclick: () => { parseNotes(trIn.value).forEach((n, i) => setTimeout(() => playMidi(60 + ((n + mus.transBy + 120) % 12), 0.6), i * 380)); } }, '▶ anhören')),
      trOut),
    el('details', { class: 'card calc-tips' }, el('summary', {}, '📖 Intervalle zum Nachschlagen'),
      el('ul', {}, INTERVALS.map((n, i) => el('li', {}, `${i} Halbtöne: ${n} (z. B. C–${noteName(i)})`)))));
  doTrans();
  updateMusicInfo();
}
function updateMusicInfo() {
  const s = $('#music-staff'), info = $('#music-info');
  if (!s) return;
  s.innerHTML = staffSvg(mus.played);
  const rows = mus.played.length
    ? [['Zuletzt', `${octaveName(mus.played[mus.played.length - 1])} (${noteName(mus.played[mus.played.length - 1])})`], ['Gespielt', mus.played.slice(-8).map((m) => noteName(m)).join(' – ')], ...analyseNotes(mus.played)]
    : [];
  info.replaceChildren(...(rows.length ? rows.map(([k, v]) => el('div', { class: 'x-row' }, el('span', {}, k), el('b', {}, v))) : [el('p', { class: 'muted small' }, 'Spiel ein paar Töne, dann siehst du sie hier als Noten. Bei zwei Tönen zeige ich das Intervall, bei drei den Akkord.')]));
}
