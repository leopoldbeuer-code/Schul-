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
  return { start: s.start ?? 60, labels: s.labels ?? 'name', flat: !!s.flat, played: [], transIn: s.transIn || 'C D E F G A H C', transBy: s.transBy ?? 2, wText: s.wText, clef: s.clef };
})();
function saveMus() { const { start, labels, flat, transIn, transBy, wText, clef } = mus; localStorage.setItem('schulplaner.music', JSON.stringify({ start, labels, flat, transIn, transBy, wText, clef })); }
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
const MUS_INSTR = [['klavier', '🎹', 'Klavier'], ['gitarre', '🎸', 'Gitarre'], ['geige', '🎻', 'Geige'], ['floete', '🪈', 'Flöte'], ['orgel', '⛪', 'Orgel'], ['xylo', '🎼', 'Xylofon'], ['synth', '🎛️', 'Synthesizer'], ['trompete', '🎺', 'Trompete']];
const musInstr = () => localStorage.getItem('schulplaner.instr') || 'klavier';
// Andere Instrumente: jedes hat seinen eigenen Klang (Obertöne, Einschwingen, Vibrato)
function playInstr(ins, m, dur) {
  const f = 440 * 2 ** ((m - 69) / 12), t = actx.currentTime, out = actx.createGain(), lp = actx.createBiquadFilter();
  lp.type = 'lowpass'; out.connect(lp); lp.connect(actx.destination);
  const osc = (type, mul, g, det = 0) => { const o = actx.createOscillator(), gg = actx.createGain(); o.type = type; o.frequency.value = f * mul; o.detune.value = det; gg.gain.value = g; o.connect(gg); gg.connect(out); o.start(t); o.stop(t + dur + 0.6); return o; };
  const vib = (o, rate, depth, delay = 0.15) => { const l = actx.createOscillator(), lg = actx.createGain(); l.frequency.value = rate; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(depth, t + delay + 0.2); l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + dur + 0.6); };
  const env = (a, peak, sustain, rel) => { out.gain.setValueAtTime(0.0001, t); out.gain.exponentialRampToValueAtTime(peak, t + a); out.gain.exponentialRampToValueAtTime(Math.max(0.0002, sustain), t + a + 0.2); out.gain.setValueAtTime(Math.max(0.0002, sustain), t + dur * 0.8); out.gain.exponentialRampToValueAtTime(0.0001, t + dur + rel); };
  if (ins === 'gitarre') { // gezupft: hell am Anfang, dann schnell weich
    lp.frequency.setValueAtTime(f * 12, t); lp.frequency.exponentialRampToValueAtTime(f * 1.5, t + 0.6);
    out.gain.setValueAtTime(0.0001, t); out.gain.exponentialRampToValueAtTime(0.4, t + 0.004); out.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.6);
    osc('sawtooth', 1, 0.35); osc('triangle', 2, 0.15, 4); osc('sine', 3, 0.05);
  } else if (ins === 'geige') { // gestrichen: langsames Einschwingen und Vibrato
    lp.frequency.value = Math.min(7000, f * 6); lp.Q.value = 2; env(0.12, 0.22, 0.17, 0.25);
    vib(osc('sawtooth', 1, 0.3), 5.5, f * 0.012); vib(osc('sawtooth', 1, 0.15, 7), 5.5, f * 0.012);
  } else if (ins === 'floete') { // weich, fast reiner Sinus mit Luft
    lp.frequency.value = f * 4; env(0.07, 0.3, 0.22, 0.15);
    vib(osc('sine', 1, 0.6), 4.8, f * 0.006, 0.25); osc('sine', 2, 0.08);
    const n = actx.createBufferSource(), b = actx.createBuffer(1, actx.sampleRate * 0.4, actx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) * 0.05;
    n.buffer = b; const bp = actx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f * 2; n.connect(bp); bp.connect(out); n.start(t);
  } else if (ins === 'orgel') { // Register: viele Obertöne, kein Ausklingen
    lp.frequency.value = 6000; env(0.02, 0.18, 0.16, 0.08);
    [[0.5, 0.3], [1, 0.5], [2, 0.3], [3, 0.15], [4, 0.12], [8, 0.05]].forEach(([h, g]) => osc('sine', h, g));
  } else if (ins === 'xylo') { // Holzschlag: kurz und hell
    lp.frequency.value = 9000; out.gain.setValueAtTime(0.0001, t); out.gain.exponentialRampToValueAtTime(0.5, t + 0.002); out.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
    osc('sine', 1, 0.6); osc('sine', 3.93, 0.2); osc('sine', 9.4, 0.06);
  } else if (ins === 'synth') { // Filter öffnet sich
    lp.Q.value = 8; lp.frequency.setValueAtTime(f * 1.2, t); lp.frequency.exponentialRampToValueAtTime(f * 10, t + 0.15); lp.frequency.exponentialRampToValueAtTime(f * 2, t + dur);
    env(0.01, 0.2, 0.12, 0.2); osc('square', 1, 0.25); osc('sawtooth', 1, 0.2, 12); osc('square', 0.5, 0.12);
  } else if (ins === 'trompete') { // Blech: Filter folgt der Lautstärke
    lp.frequency.setValueAtTime(f * 1.5, t); lp.frequency.linearRampToValueAtTime(f * 7, t + 0.08); lp.Q.value = 1.5; env(0.04, 0.25, 0.18, 0.12);
    vib(osc('sawtooth', 1, 0.4), 5, f * 0.005, 0.3); osc('square', 2, 0.05);
  }
}
// Schlagzeug: Töne aus Rauschen und kurzen Tonhöhen-Rutschen
function playDrum(k) {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume();
    const t = actx.currentTime, g = actx.createGain(); g.connect(actx.destination);
    const noise = (len, type, freq, gain) => { const b = actx.createBuffer(1, actx.sampleRate * len, actx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const n = actx.createBufferSource(), fl = actx.createBiquadFilter(), ng = actx.createGain(); n.buffer = b; fl.type = type; fl.frequency.value = freq; ng.gain.setValueAtTime(gain, t); ng.gain.exponentialRampToValueAtTime(0.0001, t + len); n.connect(fl); fl.connect(ng); ng.connect(g); n.start(t); };
    const tone = (f0, f1, len, gain, type = 'sine') => { const o = actx.createOscillator(), og = actx.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len); og.gain.setValueAtTime(gain, t); og.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(og); og.connect(g); o.start(t); o.stop(t + len + 0.05); };
    if (k === 'kick') tone(150, 40, 0.45, 0.9);
    if (k === 'snare') { noise(0.2, 'highpass', 1500, 0.5); tone(220, 160, 0.12, 0.35, 'triangle'); }
    if (k === 'hihat') noise(0.06, 'highpass', 7000, 0.35);
    if (k === 'open') noise(0.35, 'highpass', 6500, 0.3);
    if (k === 'clap') { [0, 0.012, 0.024].forEach((d) => setTimeout(() => noise(0.08, 'bandpass', 1200, 0.5), d * 1000)); }
    if (k === 'tom') tone(220, 110, 0.3, 0.6);
    if (k === 'crash') noise(1.2, 'highpass', 4000, 0.3);
    if (k === 'cow') { tone(800, 790, 0.25, 0.2, 'square'); tone(540, 535, 0.25, 0.2, 'square'); }
  } catch (e) { /* kein Ton */ }
}
const MUS_DRUMS = [['kick', '🥁', 'Bass'], ['snare', '🪘', 'Snare'], ['hihat', '🎩', 'Hi-Hat'], ['open', '💿', 'Offen'], ['clap', '👏', 'Klatschen'], ['tom', '🛢️', 'Tom'], ['crash', '💥', 'Becken'], ['cow', '🔔', 'Kuhglocke']];
const MUS_BEAT = { on: false, step: 0, timer: null, bpm: 100, grid: { kick: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0], snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0], hihat: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0], clap: Array(16).fill(0) } };
function musDrumCard() {
  const card = el('div', { class: 'card mus-drums' });
  const draw = () => {
    const B = MUS_BEAT;
    card.replaceChildren(el('h2', {}, '🥁 Schlagzeug'), el('p', { class: 'muted small' }, 'Tipp auf die Pads oder bau unten deinen eigenen Beat.'),
      el('div', { class: 'mus-pads' }, MUS_DRUMS.map(([k, ic, n]) => el('button', { class: 'mus-pad', onpointerdown: (e) => { e.preventDefault(); playDrum(k); e.currentTarget.classList.remove('hit'); void e.currentTarget.offsetWidth; e.currentTarget.classList.add('hit'); } }, el('span', {}, ic), el('small', {}, n)))),
      el('div', { class: 'mus-seq' }, Object.keys(B.grid).map((k) => el('div', { class: 'mus-row' }, el('span', { class: 'mus-rl' }, MUS_DRUMS.find((d) => d[0] === k)[2]),
        ...B.grid[k].map((v, i) => el('button', { class: `mus-cell ${v ? 'on' : ''} ${B.on && B.step === i ? 'now' : ''} ${i % 4 === 0 ? 'beat' : ''}`, 'aria-label': `${k} ${i + 1}`, onclick: () => { B.grid[k][i] = v ? 0 : 1; if (!v) playDrum(k); draw(); } }))))),
      el('div', { class: 'row gap wrap' }, el('button', { class: 'btn primary', onclick: () => {
        B.on = !B.on; clearInterval(B.timer);
        if (B.on) B.timer = setInterval(() => { if (!card.isConnected || currentView !== 'music') { B.on = false; clearInterval(B.timer); return; } for (const k of Object.keys(B.grid)) if (B.grid[k][B.step]) playDrum(k); B.step = (B.step + 1) % 16; card.querySelectorAll('.mus-cell').forEach((c, i) => c.classList.toggle('now', i % 16 === (B.step + 15) % 16)); }, 60000 / B.bpm / 4);
        draw();
      } }, B.on ? '⏹ Stopp' : '▶ Beat abspielen'),
        el('label', { class: 'b3-slider', style: 'flex-basis:100%' }, el('span', {}, `Tempo: ${B.bpm} BPM`), el('input', { type: 'range', min: 60, max: 180, step: 5, value: B.bpm, onchange: (e) => { B.bpm = Number(e.target.value); if (B.on) { B.on = false; clearInterval(B.timer); } draw(); } })),
        el('button', { class: 'btn', onclick: () => { for (const k of Object.keys(B.grid)) B.grid[k].fill(0); draw(); } }, 'Leeren')));
  };
  draw(); return card;
}
function playMidi(m, dur = 1.2) {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    const ins = musInstr(); if (ins !== 'klavier') return playInstr(ins, m, dur);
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
  const shown = notes.slice(-24);
  const W = Math.max(340, 80 + shown.length * 38 + 20), H = 150, top = 40, gap = 10; // Linienabstand
  const lowest = notes.length ? Math.min(...notes) : 60;
  const bass = lowest < 57 && notes.every((m) => m < 64);
  // Position: Stammton-Stufen relativ zu e′ (Violin, unterste Linie) bzw. G (Bass, unterste Linie)
  const stepOf = (m) => (Math.floor(m / 12) - 1) * 7 + WHITE_STEP[((m % 12) + 12) % 12];
  const ref = bass ? stepOf(43) : stepOf(64); // G bzw. e′
  const yOf = (m) => top + 4 * gap - (stepOf(m) - ref) * (gap / 2);
  let svg = `<svg viewBox="0 0 ${W} ${H}" class="staff" style="min-width:${Math.round(W * 0.9)}px" role="img" aria-label="Notensystem">`;
  for (let i = 0; i < 5; i++) svg += `<line x1="8" x2="${W - 8}" y1="${top + i * gap}" y2="${top + i * gap}" class="st-line"/>`;
  svg += bass
    ? `<text x="12" y="${top + 2.6 * gap}" class="st-clef bass">𝄢</text>`
    : `<text x="10" y="${top + 4.2 * gap}" class="st-clef">𝄞</text>`;
  const chord = shown.length > 1 && mus.chordMode;
  shown.forEach((m, i) => {
    const x = chord ? 170 : 80 + i * 38, y = yOf(m);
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
    mus.played.push(m); if (mus.played.length > 24) mus.played.shift();
    if (typeof compAdd === 'function') compAdd(m);
    btn.classList.add('down'); setTimeout(() => btn.classList.remove('down'), 160);
    updateMusicInfo();
  };
  whites.forEach((m, i) => {
    const b = el('button', { class: `pk white ${m % 12 === 0 ? 'c' : ''}`, 'data-m': m, 'aria-label': `${octaveName(m)}` }, el('span', { class: 'pk-lab' }, label(m)));
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); press(m, b); });
    keys.push(b);
  });
  const blackLayer = el('div', { class: 'pk-blacks' });
  whites.forEach((m, i) => {
    if (i < whites.length - 1 && IS_BLACK[(m + 1) % 12]) {
      const bm = m + 1;
      const b = el('button', { class: 'pk black', 'data-m': bm, style: `left:calc(${((i + 1) / whites.length) * 100}% - var(--bw) / 2)`, 'aria-label': `${octaveName(bm)}` }, el('span', { class: 'pk-lab' }, mus.labels === 'none' ? '' : mus.labels === 'solf' ? '' : noteName(bm)));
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
        el('h2', { class: 'grow' }, `${(MUS_INSTR.find((x) => x[0] === musInstr()) || MUS_INSTR[0])[1]} ${(MUS_INSTR.find((x) => x[0] === musInstr()) || MUS_INSTR[0])[2]}`),
        el('button', { class: 'btn small-btn', onclick: () => { mus.start = Math.max(24, mus.start - 12); saveMus(); renderMusic(); } }, '◀ tiefer'),
        el('button', { class: 'btn small-btn', onclick: () => { mus.start = Math.min(72, mus.start + 12); saveMus(); renderMusic(); } }, 'höher ▶')),
      el('div', { class: 'row gap wrap music-opts' },
        seg('labels', [['name', 'C D E'], ['oct', 'c′ d′'], ['solf', 'do re mi'], ['none', 'ohne']]),
        seg('flat', [[false, '♯ Kreuz'], [true, '♭ Be']])),
      el('div', { class: 'mus-instr', role: 'radiogroup', 'aria-label': 'Instrument' }, MUS_INSTR.map(([k, ic, n]) => el('button', { class: musInstr() === k ? 'active' : '', role: 'radio', 'aria-checked': musInstr() === k ? 'true' : 'false', onclick: () => { localStorage.setItem('schulplaner.instr', k); renderMusic(); playMidi(67, 0.8); } }, el('span', {}, ic), el('small', {}, n)))),
      el('div', { class: 'piano-wrap' }, piano),
      el('p', { class: 'muted small' }, `Tippe auf die Tasten. Gezeigt: ${octaveName(from)} bis ${octaveName(to)}. In Deutschland heißt der Ton zwischen A und C „H“, und „B“ ist der Ton eine Taste tiefer.`)),
    el('div', { class: 'card' },
      el('div', { class: 'row gap' }, el('h2', { class: 'grow' }, '🎼 Gespielte Noten'),
        el('label', { class: 'switch-label small' }, el('input', { type: 'checkbox', checked: !!mus.chordMode, onchange: (e) => { mus.chordMode = e.target.checked; updateMusicInfo(); } }), ' als Akkord'),
        el('button', { class: 'btn small-btn', onclick: () => { mus.played = []; updateMusicInfo(); } }, 'Leeren')),
      el('div', { id: 'music-staff', class: 'staff-wrap' }),
      el('div', { id: 'music-info' })),
    noteWriterCard(),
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
  s.scrollLeft = s.scrollWidth; // immer die neuesten Noten zeigen
  const rows = mus.played.length
    ? [['Zuletzt', `${octaveName(mus.played[mus.played.length - 1])} (${noteName(mus.played[mus.played.length - 1])})`], ['Gespielt', mus.played.slice(-16).map((m) => noteName(m)).join(' – ')], ...analyseNotes(mus.played)]
    : [];
  info.replaceChildren(...(rows.length ? rows.map(([k, v]) => el('div', { class: 'x-row' }, el('span', {}, k), el('b', {}, v))) : [el('p', { class: 'muted small' }, 'Spiel ein paar Töne, dann siehst du sie hier als Noten. Bei zwei Tönen zeige ich das Intervall, bei drei den Akkord.')]));
}

/* --- Noten schreiben: Buchstaben eintippen, Noten erscheinen im gewählten Schlüssel --- */
// Schreibweise wie in der Schule (Helmholtz): C = große Oktave, c = kleine, c′ (oder c') = eingestrichen, c″ (c'') = zweigestrichen
// Vorzeichen: cis, dis, fis … (♯) und des, es, as, b … (♭). Dauer mit /: c'/2 = halbe, /1 = ganze, /8 = Achtel. Pause: p oder p/2. Taktstrich: |
const LETTERS = ['c', 'd', 'e', 'f', 'g', 'a', 'h'];
const LETTER_SEMI = [0, 2, 4, 5, 7, 9, 11];
function parseWritten(text) {
  const out = [];
  for (const raw of String(text).trim().split(/[\s;]+/).filter(Boolean)) {
    if (raw === '|') { out.push({ bar: true }); continue; }
    const m = raw.match(/^([A-Ha-hPpRr])(is|es|s)?(is|es)?([′'″,]*)(\d)?(?:\/(1|2|4|8|16))?(\.)?$/);
    if (!m) throw new Error(raw);
    const [, L, a1, a2, marks, sci, dur, dot] = m;
    const d = { dur: Number(dur || 4), dot: !!dot };
    if (/[PpRr]/.test(L)) { out.push({ rest: true, ...d }); continue; }
    let l = L.toLowerCase(), alter = 0;
    if (l === 'b') { l = 'h'; alter = -1; } // deutsches B = H mit ♭
    const acc = [a1, a2].filter(Boolean);
    for (const x of acc) alter += x === 'is' ? 1 : -1; // es/s = ♭, is = ♯
    if (l === 'h' && acc.includes('es') && alter === -1) { /* hes = b */ }
    const li = LETTERS.indexOf(l);
    let oct; // 4 = eingestrichen (c′ = 60)
    if (sci) oct = Number(sci);
    else {
      const up = (marks.match(/'/g) || []).length + (marks.match(/′/g) || []).length + 2 * (marks.match(/″/g) || []).length;
      const down = (marks.match(/,/g) || []).length;
      oct = L === L.toUpperCase() ? 2 - down : 3 + up;
    }
    const step = oct * 7 + li; // Stammton-Stufe für die Notenzeile
    out.push({ m: (oct + 1) * 12 + LETTER_SEMI[li] + alter, step, alter, ...d, name: raw });
  }
  return out;
}
const CLEFS = { violin: { name: '𝄞 Violin', ref: 4 * 7 + 2 }, bass: { name: '𝄢 Bass', ref: 2 * 7 + 4 }, alt: { name: '𝄡 Alt', ref: 3 * 7 + 3 } }; // unterste Linie: e′, G, f
function writtenSvg(items, clef, playing = -1) {
  const gap = 12, top = 44, x0 = 74, dx = 40;
  const W = Math.max(340, x0 + items.length * dx + 24), H = 180;
  const ref = CLEFS[clef].ref;
  const yOfStep = (s) => top + 4 * gap - (s - ref) * (gap / 2);
  let svg = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" class="staff written" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Notensystem">`;
  svg += `<rect x="0" y="0" width="${W}" height="${H}" class="st-bg"/>`;
  for (let i = 0; i < 5; i++) svg += `<line x1="8" x2="${W - 8}" y1="${top + i * gap}" y2="${top + i * gap}" class="st-line"/>`;
  if (clef === 'violin') svg += `<text x="10" y="${top + 4.25 * gap}" class="st-clef w">𝄞</text>`;
  else if (clef === 'bass') svg += `<text x="12" y="${top + 2.7 * gap}" class="st-clef w bass">𝄢</text>`;
  else { // Altschlüssel selbst gezeichnet (die Mitte zeigt auf c′)
    const yt = top, yb = top + 4 * gap, ym = top + 2 * gap;
    svg += `<g class="st-alt"><rect x="14" y="${yt}" width="5" height="${4 * gap}"/><rect x="22" y="${yt}" width="2" height="${4 * gap}"/>`
      + `<path d="M24 ${ym} L30 ${ym - 5} Q44 ${yt - 4} 40 ${ym - 10} Q37 ${ym - 4} 30 ${ym - 4} Z"/><path d="M24 ${ym} L30 ${ym + 5} Q44 ${yb + 4} 40 ${ym + 10} Q37 ${ym + 4} 30 ${ym + 4} Z"/></g>`;
  }
  items.forEach((n, i) => {
    const x = x0 + i * dx, on = i === playing ? 'on' : '';
    if (n.bar) { svg += `<line x1="${x}" x2="${x}" y1="${top}" y2="${top + 4 * gap}" class="st-bar"/>`; return; }
    if (n.rest) {
      const ym = top + 2 * gap;
      if (n.dur === 1) svg += `<rect x="${x - 7}" y="${top + gap}" width="14" height="6" class="st-note ${on}"/>`;
      else if (n.dur === 2) svg += `<rect x="${x - 7}" y="${ym - 6}" width="14" height="6" class="st-note ${on}"/>`;
      else svg += `<text x="${x}" y="${ym + 8}" text-anchor="middle" class="st-rest ${on}">${n.dur === 4 ? '𝄽' : n.dur === 8 ? '𝄾' : '𝄿'}</text>`;
      return;
    }
    const y = yOfStep(n.step);
    for (let ly = top + 5 * gap; ly <= y + 0.1; ly += gap) svg += `<line x1="${x - 12}" x2="${x + 12}" y1="${ly}" y2="${ly}" class="st-line"/>`;
    for (let ly = top - gap; ly >= y - 0.1; ly -= gap) svg += `<line x1="${x - 12}" x2="${x + 12}" y1="${ly}" y2="${ly}" class="st-line"/>`;
    if (n.alter) svg += `<text x="${x - 20}" y="${y + 6}" class="st-acc">${n.alter > 1 ? '𝄪' : n.alter === 1 ? '♯' : n.alter === -1 ? '♭' : '𝄫'}</text>`;
    const hollow = n.dur <= 2;
    svg += `<ellipse cx="${x}" cy="${y}" rx="7.6" ry="5.6" transform="rotate(-20 ${x} ${y})" class="st-note ${hollow ? 'hollow' : ''} ${on}"/>`;
    if (n.dot) svg += `<circle cx="${x + 12}" cy="${y - 2}" r="2" class="st-note ${on}"/>`;
    if (n.dur > 1) {
      const up = y > top + 2 * gap, sx = up ? x + 6.8 : x - 6.8, ey = up ? y - 36 : y + 36;
      svg += `<line x1="${sx}" x2="${sx}" y1="${y}" y2="${ey}" class="st-stem ${on}"/>`;
      if (n.dur >= 8) for (let k = 0; k < (n.dur === 16 ? 2 : 1); k++) {
        const fy = ey + (up ? k * 8 : -k * 8);
        svg += `<path d="M${sx} ${fy} q9 ${up ? 8 : -8} 7 ${up ? 20 : -20}" class="st-flag ${on}"/>`;
      }
    }
    svg += `<text x="${x}" y="${H - 8}" text-anchor="middle" class="st-name">${escapeHtml(n.name.replace(/\/.*$/, '').replace(/'/g, '′'))}</text>`;
  });
  return svg + '</svg>';
}
let writtenTimer = [];
function playWritten(items, onStep) {
  writtenTimer.forEach(clearTimeout); writtenTimer = [];
  const q = 60000 / (comp.tempo || 100); // Viertel-Schläge pro Minute
  let t = 0;
  items.forEach((n, i) => {
    if (n.bar) return;
    const len = (4 / n.dur) * q * (n.dot ? 1.5 : 1);
    writtenTimer.push(setTimeout(() => { onStep(i); if (!n.rest) playMidi(n.m, Math.max(0.35, len / 1000 * 1.1)); }, t));
    t += len;
  });
  writtenTimer.push(setTimeout(() => onStep(-1), t));
}
async function exportStaffPng(svgEl) {
  const css = getComputedStyle(document.documentElement);
  const ink = css.getPropertyValue('--text').trim() || '#111', bg = '#ffffff';
  const clone = svgEl.cloneNode(true);
  // Farben fest eintragen, damit das Bild auch ohne die App-Styles stimmt
  clone.insertAdjacentHTML('afterbegin', `<style>.st-bg{fill:${bg}}.st-line,.st-bar{stroke:#222;stroke-width:1.2}.st-clef,.st-acc,.st-rest,.st-name{fill:#222;font-family:'Noto Music','Apple Symbols','Segoe UI Symbol',serif}.st-clef{font-size:62px}.st-clef.bass{font-size:40px}.st-acc{font-size:20px}.st-rest{font-size:30px}.st-name{font:600 13px system-ui,sans-serif;fill:#666}.st-note{fill:#222}.st-note.hollow{fill:#fff;stroke:#222;stroke-width:2}.st-stem,.st-flag{stroke:#222;stroke-width:1.8;fill:none}.st-alt *{fill:#222}</style>`);
  const w = Number(svgEl.getAttribute('width')), h = Number(svgEl.getAttribute('height'));
  const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(clone));
  const img = new Image();
  await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = url; });
  const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2;
  const x = c.getContext('2d'); x.scale(2, 2); x.fillStyle = bg; x.fillRect(0, 0, w, h); x.drawImage(img, 0, 0);
  const blob = await new Promise((r) => c.toBlob(r, 'image/png'));
  const file = new File([blob], 'Noten.png', { type: 'image/png' });
  try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Meine Noten' }); return; } } catch (e) { if (e.name === 'AbortError') return; }
  const a = el('a', { href: URL.createObjectURL(blob), download: file.name }); document.body.append(a); a.click(); setTimeout(() => a.remove(), 500);
  toast('Bild gespeichert ✓');
}
/* --- Komponieren: mit dem Klavier Noten aufnehmen, Dauer wählen, abspielen und als Lied speichern --- */
const comp = (() => { let s = {}; try { s = JSON.parse(localStorage.getItem('schulplaner.songs')) || {}; } catch (e) { s = {}; } return { rec: false, dur: 4, tempo: s.tempo || 100, songs: Array.isArray(s.songs) ? s.songs : [], cur: s.cur || null, inp: null, update: null }; })();
function compSave() { localStorage.setItem('schulplaner.songs', JSON.stringify({ tempo: comp.tempo, songs: comp.songs, cur: comp.cur })); }
// Ton (MIDI) -> Schreibweise wie in der Schule, z. B. 62 -> d', 66 -> fis', 48 -> c
function midiToken(m, dur) {
  const pc = ((m % 12) + 12) % 12, oct = Math.floor(m / 12) - 1;
  const sharp = ['c', 'cis', 'd', 'dis', 'e', 'f', 'fis', 'g', 'gis', 'a', 'ais', 'h'], flat = ['c', 'des', 'd', 'es', 'e', 'f', 'ges', 'g', 'as', 'a', 'b', 'h'];
  let n = (mus.flat ? flat : sharp)[pc];
  if (oct >= 4) n += "'".repeat(oct - 3);
  else if (oct <= 2) n = n[0].toUpperCase() + n.slice(1) + ','.repeat(Math.max(0, 2 - oct));
  return n + (dur && dur !== 4 ? `/${dur}` : '');
}
function compAdd(m) {
  if (!comp.rec || !comp.inp) return;
  const v = comp.inp.value.replace(/\s+$/, '');
  comp.inp.value = (v ? v + ' ' : '') + midiToken(m, comp.dur);
  comp.update?.();
}
function compUndo() {
  if (!comp.inp) return;
  const parts = comp.inp.value.trim().split(/\s+/).filter(Boolean); parts.pop();
  comp.inp.value = parts.join(' '); comp.update?.();
}
function noteWriterCard() {
  mus.wText = mus.wText ?? "c' d' e' f' g'/2 g'/2 | a' a' a' a' g'/1";
  mus.clef = mus.clef || 'violin';
  const inp = el('textarea', { class: 'calc-field nw-input', rows: 2, autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: "z. B. c' d' e' fis' g'/2" }, mus.wText);
  const staff = el('div', { class: 'staff-wrap nw-staff' });
  const msg = el('div', { class: 'muted small' });
  let items = [];
  const draw = (playing = -1) => {
    staff.innerHTML = writtenSvg(items, mus.clef, playing);
    if (playing >= 0) { const sv = staff.firstChild; const x = 74 + playing * 40; if (x > staff.scrollLeft + staff.clientWidth - 40 || x < staff.scrollLeft) staff.scrollLeft = x - 60; }
  };
  const update = () => {
    mus.wText = inp.value; saveMusW();
    try { items = parseWritten(inp.value); msg.textContent = items.length ? `${items.filter((n) => !n.rest && !n.bar).length} Noten` : 'Schreib oben Notennamen hinein.'; msg.className = 'muted small'; }
    catch (e) { msg.textContent = `„${e.message}“ kenne ich nicht. Beispiele: c′ oder c' · cis′ · es″ · b · H · g'/2 · p (Pause) · |`; msg.className = 'eq-err'; }
    draw();
  };
  inp.addEventListener('input', update);
  comp.inp = inp; comp.update = update;
  const recBtn = el('button', { class: `btn ${comp.rec ? 'rec-on' : 'primary'}`, 'aria-pressed': comp.rec ? 'true' : 'false', onclick: () => {
    comp.rec = !comp.rec; recBtn.className = `btn ${comp.rec ? 'rec-on' : 'primary'}`; recBtn.setAttribute('aria-pressed', String(comp.rec));
    recBtn.textContent = comp.rec ? '⏺ Nimmt auf … (stoppen)' : '⏺ Mit dem Klavier aufnehmen';
    if (comp.rec) { toast('Spiel jetzt auf dem Klavier, jede Taste wird eine Note 🎹'); document.querySelector('.music-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  } }, comp.rec ? '⏺ Nimmt auf … (stoppen)' : '⏺ Mit dem Klavier aufnehmen');
  const durSeg = el('div', { class: 'segmented small-seg' }, [[1, '𝅝 Ganze'], [2, '𝅗𝅥 Halbe'], [4, '♩ Viertel'], [8, '♪ Achtel']].map(([d, n]) => el('button', { class: comp.dur === d ? 'active' : '', onclick: (e) => { comp.dur = d; $$('button', e.currentTarget.parentElement).forEach((b) => b.classList.toggle('active', b === e.currentTarget)); } }, n)));
  const tempoVal = el('b', {}, `${comp.tempo}`);
  const tempo = el('input', { type: 'range', min: 40, max: 200, step: 5, value: comp.tempo, 'aria-label': 'Tempo', oninput: (e) => { comp.tempo = Number(e.target.value); tempoVal.textContent = String(comp.tempo); compSave(); } });
  const songName = el('input', { class: 'calc-field', placeholder: 'Name deines Liedes', value: comp.cur || '', maxlength: 40 });
  const songList = el('div', { class: 'song-list' });
  const drawSongs = () => songList.replaceChildren(...comp.songs.map((sg) => el('div', { class: `song ${comp.cur === sg.name ? 'on' : ''}` },
    el('button', { class: 'song-open', onclick: () => { comp.cur = sg.name; songName.value = sg.name; inp.value = sg.text; mus.clef = sg.clef || mus.clef; comp.tempo = sg.tempo || comp.tempo; tempo.value = comp.tempo; tempoVal.textContent = String(comp.tempo); compSave(); update(); drawSongs(); } }, '🎵 ', sg.name),
    el('button', { class: 'icon-btn', 'aria-label': `${sg.name} löschen`, onclick: () => { if (!confirm(`„${sg.name}“ löschen?`)) return; comp.songs = comp.songs.filter((x) => x !== sg); if (comp.cur === sg.name) comp.cur = null; compSave(); drawSongs(); } }, '🗑'))));
  const saveSong = () => {
    const name = songName.value.trim() || `Lied ${comp.songs.length + 1}`;
    const old = comp.songs.find((x) => x.name === name);
    const data = { name, text: inp.value, clef: mus.clef, tempo: comp.tempo, at: Date.now() };
    if (old) Object.assign(old, data); else comp.songs.unshift(data);
    comp.songs = comp.songs.slice(0, 30); comp.cur = name; songName.value = name; compSave(); drawSongs(); toast(`„${name}“ gespeichert ✓`); buzz?.(6);
  };
  drawSongs();
  const composer = el('div', { class: 'composer' },
    el('div', { class: 'row gap wrap' }, recBtn, el('button', { class: 'btn', onclick: compUndo }, '⌫ Letzte Note weg'),
      el('button', { class: 'btn', onclick: () => { const v = inp.value.replace(/\s+$/, ''); inp.value = (v ? v + ' ' : '') + (comp.dur === 4 ? 'p' : `p/${comp.dur}`); update(); } }, '𝄽 Pause'),
      el('button', { class: 'btn', onclick: () => { const v = inp.value.replace(/\s+$/, ''); inp.value = (v ? v + ' ' : '') + '|'; update(); } }, '| Takt')),
    el('div', { class: 'row gap wrap' }, el('span', { class: 'muted small' }, 'Nächste Note:'), durSeg),
    el('div', { class: 'row gap wrap comp-tempo' }, el('span', { class: 'muted small' }, 'Tempo:'), tempo, tempoVal, el('span', { class: 'muted small' }, 'Schläge/Min.')));
  const clefSeg = el('div', { class: 'segmented small-seg' }, Object.entries(CLEFS).map(([k, c]) => el('button', { class: mus.clef === k ? 'active' : '', onclick: (e) => { mus.clef = k; saveMusW(); $$('button', e.currentTarget.parentElement).forEach((b) => b.classList.toggle('active', b === e.currentTarget)); draw(); } }, c.name)));
  const ins = (t) => { const s = inp.selectionStart ?? inp.value.length; inp.value = inp.value.slice(0, s) + t + inp.value.slice(inp.selectionEnd ?? s); inp.focus(); inp.setSelectionRange(s + t.length, s + t.length); update(); };
  const card = el('div', { class: 'card' },
    el('h2', {}, '🎼 Komponieren'),
    el('p', { class: 'muted small' }, 'Drück auf „Aufnehmen“ und spiel auf dem Klavier, jede Taste wird eine Note. Oder tipp die Noten unten ein: C (groß), c (klein), c′ (eingestrichen), c″ (zweigestrichen). Statt ′ geht auch ein Apostroph.'),
    composer,
    el('div', { class: 'row gap wrap' }, el('span', { class: 'muted small' }, 'Schlüssel:'), clefSeg),
    inp,
    el('div', { class: 'nw-keys' }, ['′', 'is', 'es', '/1', '/2', '/4', '/8', '.', 'p', '|'].map((t) => el('button', { class: 'chip-pick plain', onclick: () => ins(t === '′' ? "'" : t === '|' ? ' | ' : t) }, t === '/1' ? '𝅝 ganze' : t === '/2' ? '𝅗𝅥 halbe' : t === '/4' ? '♩ Viertel' : t === '/8' ? '♪ Achtel' : t === '.' ? '· Punkt' : t === 'p' ? '𝄽 Pause' : t === '|' ? '| Takt' : t === 'is' ? '♯ is' : t === 'es' ? '♭ es' : "′ höher"))),
    staff, msg,
    el('div', { class: 'row gap wrap' },
      el('button', { class: 'btn primary', onclick: () => playWritten(items, (i) => draw(i)) }, '▶ Abspielen'),
      el('button', { class: 'btn', onclick: () => { writtenTimer.forEach(clearTimeout); draw(); } }, '■ Stopp'),
      el('button', { class: 'btn', onclick: () => exportStaffPng(staff.querySelector('svg')).catch(() => toast('Bild ging leider nicht')) }, '🖼 Als Bild'),
      el('button', { class: 'btn', onclick: () => { inp.value = "c' d' e' f' g' a' h' c''"; update(); } }, 'Tonleiter'),
      el('button', { class: 'btn', onclick: () => { if (inp.value.trim() && !confirm('Neues Lied anfangen? Nicht gespeicherte Noten sind dann weg.')) return; inp.value = ''; comp.cur = null; songName.value = ''; compSave(); update(); drawSongs(); } }, '＋ Neues Lied')),
    el('div', { class: 'song-save' }, el('h3', { class: 'mini' }, 'Meine Lieder'),
      el('div', { class: 'row gap' }, songName, el('button', { class: 'btn primary', onclick: saveSong }, '💾 Speichern')),
      songList));
  setTimeout(update, 0);
  return card;
}
function saveMusW() { saveMus(); const s = JSON.parse(localStorage.getItem('schulplaner.music') || '{}'); s.wText = mus.wText; s.clef = mus.clef; localStorage.setItem('schulplaner.music', JSON.stringify(s)); }

/* --- Noten lesen üben: eine Note erscheint, du tippst den richtigen Namen --- */
const NQ_RANGE = { violin: [4 * 7 + 0, 5 * 7 + 5], bass: [2 * 7 + 2, 4 * 7 + 0] }; // c′–a″ bzw. E–c′ (Stammton-Stufen)
const nq = (() => { let s = {}; try { s = JSON.parse(localStorage.getItem('schulplaner.notequiz')) || {}; } catch (e) { s = {}; } return { clef: s.clef || 'violin', best: s.best || 0, streak: 0, right: 0, total: 0, cur: null, locked: false }; })();
function nqSave() { localStorage.setItem('schulplaner.notequiz', JSON.stringify({ clef: nq.clef, best: nq.best })); }
function nqNext() {
  const [lo, hi] = NQ_RANGE[nq.clef];
  let step;
  do { step = lo + Math.floor(Math.random() * (hi - lo + 1)); } while (nq.cur && step === nq.cur.step);
  const oct = Math.floor(step / 7), li = step % 7;
  nq.cur = { step, m: (oct + 1) * 12 + LETTER_SEMI[li], dur: 4, name: '', letter: LETTERS[li], oct };
  nq.locked = false;
}
function noteQuizCard() {
  if (!nq.cur) nqNext();
  const staff = el('div', { class: 'staff-wrap nq-staff' });
  const fb = el('div', { class: 'nq-fb' });
  const stats = el('div', { class: 'nq-stats' });
  const draw = (state) => {
    staff.innerHTML = writtenSvg([{ ...nq.cur, name: state ? octLabel(nq.cur) : '' }], nq.clef);
    staff.classList.toggle('ok', state === 'ok'); staff.classList.toggle('bad', state === 'bad');
    stats.replaceChildren(el('span', {}, `🔥 ${nq.streak} richtig hintereinander`), el('span', {}, `🏆 Rekord ${nq.best}`), el('span', {}, `${nq.right}/${nq.total}`));
  };
  const octLabel = (n) => { const L = n.letter; return n.oct <= 2 ? L.toUpperCase() + (n.oct === 2 ? '' : ',') : L + ['', '′', '″', '‴'][n.oct - 3]; };
  const answer = (letter, btn) => {
    if (nq.locked) return;
    nq.locked = true; nq.total++;
    playMidi(nq.cur.m, 0.8);
    if (letter === nq.cur.letter) {
      nq.right++; nq.streak++;
      if (nq.streak > nq.best) { nq.best = nq.streak; nqSave(); }
      btn.classList.add('ok'); fb.textContent = ['Richtig! 🎉', 'Super! ⭐', 'Genau! 👍', 'Klasse! 🦊'][nq.total % 4] + ` Das ist ${octLabel(nq.cur)}.`; fb.className = 'nq-fb ok';
      if (nq.streak % 10 === 0 && typeof earn === 'function') { earn(3, `${nq.streak} Noten richtig`, null); if (typeof earnTrophy === 'function') earnTrophy(1, 'Notenquiz'); }
      buzz?.(8); draw('ok');
      setTimeout(() => { nqNext(); btns.forEach((b) => b.classList.remove('ok', 'bad')); fb.textContent = ''; fb.className = 'nq-fb'; draw(); }, 900);
    } else {
      nq.streak = 0;
      btn.classList.add('bad'); btns.find((b) => b.dataset.l === nq.cur.letter)?.classList.add('ok');
      fb.textContent = `Fast! Das war ${octLabel(nq.cur)} (${nq.cur.letter.toUpperCase()}). Weiter mit der nächsten.`; fb.className = 'nq-fb bad';
      buzz?.([20, 40, 20]); draw('bad');
      setTimeout(() => { nqNext(); btns.forEach((b) => b.classList.remove('ok', 'bad')); fb.textContent = ''; fb.className = 'nq-fb'; draw(); }, 1800);
    }
  };
  const btns = LETTERS.map((l) => el('button', { class: 'nq-btn', 'data-l': l, onclick: (e) => answer(l, e.currentTarget) }, l.toUpperCase()));
  const clefSeg = el('div', { class: 'segmented small-seg' }, [['violin', '𝄞 Violin'], ['bass', '𝄢 Bass']].map(([k, n]) => el('button', { class: nq.clef === k ? 'active' : '', onclick: (e) => {
    nq.clef = k; nqSave(); nq.cur = null; nqNext(); $$('button', e.currentTarget.parentElement).forEach((b) => b.classList.toggle('active', b === e.currentTarget)); draw();
  } }, n)));
  setTimeout(() => draw(), 0);
  return el('div', { class: 'card nq-card' },
    el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '🎯 Noten lesen üben'), clefSeg),
    el('p', { class: 'muted small' }, 'Welche Note ist das? Tipp auf den Buchstaben. Alle 10 richtigen in Folge gibt es Münzen.'),
    staff, el('div', { class: 'nq-btns' }, btns), fb, stats);
}

/* --- Dreiklänge: Dur, Moll, vermindert, übermäßig – sehen, hören, Töne nennen --- */
const TRIAD_TYPES = { dur: { n: 'Dur', iv: [4, 7] }, moll: { n: 'Moll', iv: [3, 7] }, verm: { n: 'vermindert', iv: [3, 6] }, ueb: { n: 'übermäßig', iv: [4, 8] } };
const TRIAD_ROOTS = [['c', 0], ['d', 0], ['e', 0], ['f', 0], ['g', 0], ['a', 0], ['h', 0], ['h', -1], ['e', -1], ['f', 1], ['a', -1], ['d', -1]];
// deutscher Tonname aus Buchstabe + Vorzeichen (h♭ = b, e♭ = es, a♭ = as)
function deName(l, a) {
  if (a === 0) return l;
  if (a === 1) return l + 'is'; if (a === 2) return l + 'isis';
  if (a === -1) return l === 'h' ? 'b' : l === 'e' ? 'es' : l === 'a' ? 'as' : l + 'es';
  return l === 'h' ? 'heses' : l === 'e' ? 'eses' : l === 'a' ? 'asas' : l + 'eses';
}
function triadNotes(li, alter, type) {
  const rootM = 60 + LETTER_SEMI[li] + alter, out = [];
  [0, ...TRIAD_TYPES[type].iv].forEach((iv, k) => {
    const step = 28 + li + 2 * k, m = rootM + iv, nat = (Math.floor(step / 7) + 1) * 12 + LETTER_SEMI[step % 7];
    out.push({ m, step, alter: m - nat, l: LETTERS[step % 7] });
  });
  return out;
}
const triadName = (li, a, type) => { const r = deName(LETTERS[li], a); return type === 'dur' ? `${r[0].toUpperCase()}${r.slice(1)}-Dur` : type === 'moll' ? `${r}-Moll` : `${r[0].toUpperCase()}${r.slice(1)} ${TRIAD_TYPES[type].n}`; };
function triadSvg(notes, opts = {}) {
  const gap = 12, top = 40, W = 220, H = 150, ref = CLEFS.violin.ref, x = 130, yOf = (s) => top + 4 * gap - (s - ref) * (gap / 2);
  let svg = `<svg viewBox="0 0 ${W} ${H}" class="staff" role="img" aria-label="Dreiklang">`;
  for (let i = 0; i < 5; i++) svg += `<line x1="8" x2="${W - 8}" y1="${top + i * gap}" y2="${top + i * gap}" class="st-line"/>`;
  svg += `<text x="10" y="${top + 4.25 * gap}" class="st-clef w">𝄞</text>`;
  notes.forEach((n, k) => {
    const y = yOf(n.step);
    for (let ly = top + 5 * gap; ly <= y + 0.1; ly += gap) svg += `<line x1="${x - 13}" x2="${x + 13}" y1="${ly}" y2="${ly}" class="st-line"/>`;
    for (let ly = top - gap; ly >= y - 0.1; ly -= gap) svg += `<line x1="${x - 13}" x2="${x + 13}" y1="${ly}" y2="${ly}" class="st-line"/>`;
    if (n.alter) svg += `<text x="${x - 24 - k * 13}" y="${y + 6}" class="st-acc">${n.alter > 1 ? '𝄪' : n.alter === 1 ? '♯' : n.alter === -1 ? '♭' : '𝄫'}</text>`;
    svg += `<ellipse cx="${x}" cy="${y}" rx="7.6" ry="5.6" transform="rotate(-20 ${x} ${y})" class="st-note hollow"/>`;
    if (opts.names) svg += `<text x="${x + 22}" y="${y + 4}" class="st-name" text-anchor="start">${deName(n.l, n.alter)}</text>`;
  });
  return svg + '</svg>';
}
const tq = (() => { let s = {}; try { s = JSON.parse(localStorage.getItem('schulplaner.triads')) || {}; } catch (e) { s = {}; } return { mode: s.mode || 'see', best: s.best || 0, streak: 0, right: 0, total: 0, cur: null, locked: false }; })();
const tqSave = () => localStorage.setItem('schulplaner.triads', JSON.stringify({ mode: tq.mode, best: tq.best }));
function tqNext() {
  const types = tq.mode === 'hear' && tq.streak < 5 ? ['dur', 'moll'] : Object.keys(TRIAD_TYPES);
  let q; do {
    const [l, a] = TRIAD_ROOTS[Math.floor(Math.random() * TRIAD_ROOTS.length)], li = LETTERS.indexOf(l), type = types[Math.floor(Math.random() * types.length)];
    const notes = triadNotes(li, a, type);
    if (notes.some((n) => Math.abs(n.alter) > 1)) { q = null; continue; }
    const name = triadName(li, a, type);
    if (tq.mode === 'see') q = { notes, ans: name, opts: Object.keys(TRIAD_TYPES).map((t) => triadName(li, a, t)), name };
    else if (tq.mode === 'hear') q = { notes, ans: TRIAD_TYPES[type].n, opts: types.map((t) => TRIAD_TYPES[t].n), name };
    else {
      const tones = (ns) => ns.map((n) => deName(n.l, n.alter)).join(' – ');
      const others = Object.keys(TRIAD_TYPES).filter((t) => t !== type).map((t) => triadNotes(li, a, t)).filter((ns) => ns.every((n) => Math.abs(n.alter) <= 1)).map(tones);
      q = { notes, ans: tones(notes), opts: [tones(notes), ...others].slice(0, 4).sort(() => Math.random() - 0.5), name, ask: `Welche Töne hat ${name}?` };
    }
  } while (!q || (tq.cur && q.name === tq.cur.name));
  tq.cur = q; tq.locked = false;
}
const tqPlay = (q) => { q.notes.forEach((n, i) => setTimeout(() => playMidi(n.m, 1.4), i * 260)); setTimeout(() => q.notes.forEach((n) => playMidi(n.m, 1.6)), 900); };
function triadQuizCard() {
  if (!tq.cur) tqNext();
  const staff = el('div', { class: 'staff-wrap tq-staff' }), fb = el('div', { class: 'nq-fb' }), stats = el('div', { class: 'nq-stats' }), ask = el('p', { class: 'tq-ask' }), btnBox = el('div', { class: 'tq-btns' });
  const draw = (state) => {
    const q = tq.cur;
    staff.innerHTML = tq.mode === 'hear' && !state ? '<div class="tq-ear">🎧<span>Hör genau hin</span></div>' : tq.mode === 'tones' && !state ? '<div class="tq-ear">🎼<span>Welche Töne gehören dazu?</span></div>' : triadSvg(q.notes, { names: !!state });
    staff.classList.toggle('ok', state === 'ok'); staff.classList.toggle('bad', state === 'bad');
    ask.textContent = tq.mode === 'see' ? 'Welcher Dreiklang ist das?' : tq.mode === 'hear' ? (tq.streak < 5 ? 'Dur oder Moll?' : 'Welche Art von Dreiklang ist das?') : q.ask;
    btnBox.replaceChildren(...q.opts.map((o) => el('button', { class: 'geo-opt', onclick: (e) => answer(o, e.currentTarget) }, o)));
    stats.replaceChildren(el('span', {}, `🔥 ${tq.streak} richtig hintereinander`), el('span', {}, `🏆 Rekord ${tq.best}`), el('span', {}, `${tq.right}/${tq.total}`));
  };
  const next = (ms) => setTimeout(() => { tqNext(); fb.textContent = ''; fb.className = 'nq-fb'; draw(); if (tq.mode === 'hear') tqPlay(tq.cur); }, ms);
  const answer = (o, btn) => {
    if (tq.locked) return; tq.locked = true; tq.total++;
    const ok = o === tq.cur.ans;
    if (ok) { tq.right++; tq.streak++; if (tq.streak > tq.best) { tq.best = tq.streak; tqSave(); } if (tq.streak % 10 === 0 && typeof earn === 'function') { earn(3, `${tq.streak} Dreiklänge richtig`, null); if (typeof earnTrophy === 'function') earnTrophy(1, 'Dreiklänge'); } buzz?.(8); }
    else { tq.streak = 0; buzz?.([20, 40, 20]); }
    draw(ok ? 'ok' : 'bad');
    $$('.geo-opt', btnBox).forEach((b) => { if (b.textContent === tq.cur.ans) b.classList.add('ok'); else if (b.textContent === o) b.classList.add('bad'); });
    fb.textContent = ok ? `Richtig! Das ist ${tq.cur.name}.` : `Das war ${tq.cur.name}.`; fb.className = `nq-fb ${ok ? 'ok' : 'bad'}`;
    if (tq.mode !== 'hear') tqPlay(tq.cur);
    next(ok ? 1500 : 2600);
  };
  const seg = el('div', { class: 'segmented small-seg' }, [['see', '👀 Sehen'], ['hear', '👂 Hören'], ['tones', '🎼 Töne']].map(([k, n]) => el('button', { class: tq.mode === k ? 'active' : '', onclick: (e) => {
    tq.mode = k; tqSave(); tq.cur = null; tq.streak = 0; tqNext(); $$('button', e.currentTarget.parentElement).forEach((b) => b.classList.toggle('active', b === e.currentTarget)); fb.textContent = ''; draw(); if (k === 'hear') tqPlay(tq.cur);
  } }, n)));
  setTimeout(() => draw(), 0);
  return el('div', { class: 'card nq-card tq-card' },
    el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '🎹 Dreiklänge'), seg),
    el('p', { class: 'muted small' }, 'Dur klingt fröhlich (große Terz + kleine Terz), Moll eher traurig (kleine Terz + große Terz). Vermindert: zwei kleine Terzen, übermäßig: zwei große.'),
    staff, ask, btnBox, fb,
    el('div', { class: 'row gap wrap' }, el('button', { class: 'btn small-btn', onclick: () => tqPlay(tq.cur) }, '🔊 Anhören'), stats));
}

/* --- Metronom --- */
const met = { bpm: 90, beats: 4, on: false, beat: 0, next: 0, timer: null, taps: [] };
try { Object.assign(met, JSON.parse(localStorage.getItem('schulplaner.metronome')) || {}, { on: false, timer: null, taps: [] }); } catch (e) { /* egal */ }
function metSave() { localStorage.setItem('schulplaner.metronome', JSON.stringify({ bpm: met.bpm, beats: met.beats })); }
function metClick(t, accent) {
  const o = actx.createOscillator(), g = actx.createGain();
  o.frequency.value = accent ? 1500 : 1000; o.type = 'square';
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(accent ? 0.35 : 0.2, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
  o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + 0.06);
}
function metTick() {
  while (met.next < actx.currentTime + 0.12) {
    const b = met.beat, t = met.next;
    metClick(t, b === 0);
    setTimeout(() => { $$('.met-dot').forEach((d, i) => d.classList.toggle('on', i === b)); }, Math.max(0, (t - actx.currentTime) * 1000));
    met.beat = (met.beat + 1) % met.beats;
    met.next += 60 / met.bpm;
  }
}
function metToggle(btn) {
  actx = actx || new (window.AudioContext || window.webkitAudioContext)();
  if (actx.state === 'suspended') actx.resume();
  met.on = !met.on;
  clearInterval(met.timer);
  if (met.on) { met.beat = 0; met.next = actx.currentTime + 0.06; metTick(); met.timer = setInterval(metTick, 25); }
  else $$('.met-dot').forEach((d) => d.classList.remove('on'));
  if (btn) btn.textContent = met.on ? '■ Stopp' : '▶ Start';
}
function metronomeCard() {
  const val = el('b', { class: 'met-bpm' }, String(met.bpm));
  const tempoName = (b) => b < 60 ? 'Largo (sehr langsam)' : b < 76 ? 'Adagio (langsam)' : b < 108 ? 'Andante / Moderato' : b < 120 ? 'Allegretto' : b < 168 ? 'Allegro (schnell)' : 'Presto (sehr schnell)';
  const nm = el('span', { class: 'muted small' }, tempoName(met.bpm));
  const dots = el('div', { class: 'met-dots' });
  const drawDots = () => dots.replaceChildren(...Array.from({ length: met.beats }, (_, i) => el('span', { class: `met-dot ${i === 0 ? 'first' : ''}` })));
  const setBpm = (v) => { met.bpm = Math.max(30, Math.min(240, Math.round(v))); val.textContent = met.bpm; nm.textContent = tempoName(met.bpm); range.value = met.bpm; metSave(); };
  const range = el('input', { type: 'range', min: 30, max: 240, value: met.bpm, class: 'met-range', oninput: (e) => setBpm(Number(e.target.value)) });
  drawDots();
  const startBtn = el('button', { class: 'btn primary met-start', onclick: (e) => metToggle(e.currentTarget) }, met.on ? '■ Stopp' : '▶ Start');
  return el('div', { class: 'card met-card' },
    el('h2', {}, '⏱ Metronom'),
    el('div', { class: 'met-top' }, el('button', { class: 'btn met-pm', onclick: () => setBpm(met.bpm - 1) }, '−'), el('div', { class: 'met-val' }, val, el('span', {}, 'Schläge pro Minute'), nm), el('button', { class: 'btn met-pm', onclick: () => setBpm(met.bpm + 1) }, '+')),
    range, dots,
    el('div', { class: 'row gap wrap' },
      el('div', { class: 'segmented small-seg' }, [2, 3, 4, 6].map((n) => el('button', { class: met.beats === n ? 'active' : '', onclick: (e) => { met.beats = n; met.beat = 0; metSave(); drawDots(); $$('button', e.currentTarget.parentElement).forEach((b) => b.classList.toggle('active', b === e.currentTarget)); } }, `${n}/4`))),
      el('button', { class: 'btn', onclick: () => { const now = performance.now(); met.taps = met.taps.filter((t) => now - t < 2500); met.taps.push(now); if (met.taps.length >= 2) { const d = (met.taps[met.taps.length - 1] - met.taps[0]) / (met.taps.length - 1); setBpm(60000 / d); } } }, '👆 Tippen'),
      startBtn));
}
// Karten in die Musik-Seite einhängen (nach dem Noten-Schreiber)
(() => {
  const orig = renderMusic;
  renderMusic = function () {
    orig();
    const box = $('#music-main'); if (!box) return;
    // gespielte Noten oben, Klavier direkt darunter: so sieht man beim Spielen die Noten
    const played = $('#music-staff')?.closest('.card'), piano = box.querySelector('.music-card');
    if (played && piano) { box.insertBefore(played, piano); played.classList.add('music-played'); piano.classList.add('music-under'); }
    // Klavier im Mittelpunkt, direkt darunter die Quiz (Noten lesen, Dreiklänge), dann Komponieren und Metronom
    const writer = [...box.children].find((c) => c.querySelector && c.querySelector('.nw-input'));
    const quiz = [noteQuizCard(), triadQuizCard()];
    if (piano) piano.after(musDrumCard(), ...quiz); else box.append(musDrumCard(), ...quiz);
    if (writer) writer.after(metronomeCard()); else box.append(metronomeCard());
  };
})();
