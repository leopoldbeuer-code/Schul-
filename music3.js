/* Musik 3: Instrumente mit eigener Oberfläche, eigenem Klang und Lernteil
   Gitarre, Ukulele, Geige, Cello, Blockflöte, Trompete, Xylofon, Harfe, Panflöte */
'use strict';

/* --- Klang --- */
function mi3Ctx() {
  actx = actx || new (window.AudioContext || window.webkitAudioContext)();
  if (actx.state === 'suspended') actx.resume();
  return actx;
}
const mi3Freq = (m) => 440 * 2 ** ((m - 69) / 12);
// Gezupfte Saite (Karplus-Strong): Rauschen läuft durch eine kurze Schleife und wird zum Ton
const MI3_PLUCK = new Map();
function mi3PluckBuf(m, decay, soft, secs) {
  const ctx = mi3Ctx(), key = `${m}|${decay}|${soft}|${secs}`;
  if (MI3_PLUCK.has(key)) return MI3_PLUCK.get(key);
  const sr = ctx.sampleRate, N = Math.max(2, Math.round(sr / mi3Freq(m) - 0.5)), len = Math.floor(sr * secs);
  const buf = ctx.createBuffer(1, len, sr), d = buf.getChannelData(0);
  let prev = 0;
  for (let i = 0; i < N; i++) { const r = Math.random() * 2 - 1; prev = prev * soft + r * (1 - soft); d[i] = prev; }
  for (let i = N; i < len; i++) d[i] = decay * 0.5 * (d[i - N] + d[i - N - 1 < 0 ? 0 : i - N - 1]);
  let peak = 0; for (let i = 0; i < N * 4 && i < len; i++) peak = Math.max(peak, Math.abs(d[i]));
  if (peak > 0) for (let i = 0; i < len; i++) d[i] /= peak;
  if (MI3_PLUCK.size > 120) MI3_PLUCK.delete(MI3_PLUCK.keys().next().value);
  MI3_PLUCK.set(key, buf);
  return buf;
}
function mi3Pluck(m, kind = 'gitarre', delay = 0) {
  try {
    const ctx = mi3Ctx(), t = ctx.currentTime + delay;
    const p = { gitarre: [0.996, 0.25, 2.5, 0.35], ukulele: [0.993, 0.15, 1.6, 0.32], harfe: [0.998, 0.55, 3.2, 0.3], bass: [0.997, 0.5, 2.8, 0.5] }[kind] || [0.996, 0.3, 2.5, 0.35];
    const src = ctx.createBufferSource(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
    src.buffer = mi3PluckBuf(m, p[0], p[1], p[2]);
    lp.type = 'lowpass'; lp.frequency.value = kind === 'harfe' ? 3500 : 6000;
    g.gain.setValueAtTime(p[3], t); g.gain.setValueAtTime(p[3], t + p[2] - 0.15); g.gain.linearRampToValueAtTime(0, t + p[2]);
    src.connect(lp); lp.connect(g); g.connect(ctx.destination); src.start(t);
  } catch (e) { /* kein Ton */ }
}
// Gehaltene Töne (Bogen, Atem): klingen, solange der Finger drauf bleibt
function mi3Voice(kind, m) {
  try {
    const ctx = mi3Ctx(), f = mi3Freq(m), t = ctx.currentTime;
    const out = ctx.createGain(), lp = ctx.createBiquadFilter(), nodes = [];
    lp.type = 'lowpass'; out.connect(lp); lp.connect(ctx.destination);
    const osc = (type, mul, g, det = 0) => { const o = ctx.createOscillator(), gg = ctx.createGain(); o.type = type; o.frequency.value = f * mul; o.detune.value = det; gg.gain.value = g; o.connect(gg); gg.connect(out); o.start(t); nodes.push(o); return o; };
    const vib = (o, rate, depth, delay) => { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = rate; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(depth, t + delay + 0.3); l.connect(lg); lg.connect(o.frequency); l.start(t); nodes.push(l); };
    let level = 0.2, attack = 0.08;
    if (kind === 'bow') { // gestrichen: zwei leicht verstimmte Sägezähne, Vibrato kommt später
      lp.frequency.value = Math.min(6500, f * (m < 55 ? 9 : 6)); lp.Q.value = 1.8; attack = 0.12; level = m < 55 ? 0.3 : 0.2;
      vib(osc('sawtooth', 1, 0.3), 5.5, f * 0.011, 0.25); vib(osc('sawtooth', 1, 0.16, 8), 5.5, f * 0.011, 0.25);
    } else if (kind === 'flute') { // fast reiner Ton plus Luftrauschen
      lp.frequency.value = f * 5; attack = 0.06; level = 0.28;
      vib(osc('sine', 1, 0.65), 4.8, f * 0.006, 0.35); osc('sine', 2, 0.1); osc('triangle', 3, 0.03);
      const b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const n = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), ng = ctx.createGain(); n.buffer = b; n.loop = true; bp.type = 'bandpass'; bp.frequency.value = f * 2; bp.Q.value = 1.5; ng.gain.value = 0.05; n.connect(bp); bp.connect(ng); ng.connect(out); n.start(t); nodes.push(n);
    } else { // Blech: Filter öffnet sich beim Anblasen
      lp.Q.value = 1.4; lp.frequency.setValueAtTime(f * 1.2, t); lp.frequency.linearRampToValueAtTime(f * 7, t + 0.09); lp.frequency.linearRampToValueAtTime(f * 5, t + 0.4); attack = 0.04; level = 0.22;
      vib(osc('sawtooth', 1, 0.4), 5, f * 0.005, 0.45); osc('square', 2, 0.04);
    }
    out.gain.setValueAtTime(0.0001, t); out.gain.exponentialRampToValueAtTime(level, t + attack);
    let done = false;
    const stop = () => {
      if (done) return; done = true;
      const n = ctx.currentTime; out.gain.cancelScheduledValues(n); out.gain.setValueAtTime(Math.max(0.0001, out.gain.value), n); out.gain.setTargetAtTime(0.0001, n, kind === 'bow' ? 0.08 : 0.04);
      nodes.forEach((o) => { try { o.stop(n + 0.5); } catch (e) { /* schon gestoppt */ } });
    };
    setTimeout(stop, 8000); // Sicherung
    return stop;
  } catch (e) { return () => {}; }
}
function mi3Strike(m, kind) { // Xylofon (Holz) und Panflöte (kurz angeblasen)
  try {
    if (kind === 'pan') { const s = mi3Voice('flute', m); setTimeout(s, 450); return; }
    const ctx = mi3Ctx(), f = mi3Freq(m), t = ctx.currentTime, out = ctx.createGain();
    out.connect(ctx.destination);
    out.gain.setValueAtTime(0.0001, t); out.gain.exponentialRampToValueAtTime(0.5, t + 0.002); out.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
    [[1, 0.6, 0.9], [3.93, 0.18, 0.25], [9.4, 0.05, 0.08]].forEach(([h, g, len]) => { const o = ctx.createOscillator(), gg = ctx.createGain(); o.frequency.value = f * h; gg.gain.setValueAtTime(g, t); gg.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(gg); gg.connect(out); o.start(t); o.stop(t + 1); });
  } catch (e) { /* kein Ton */ }
}

/* --- Gemeinsames --- */
const mi3Name = (m) => (typeof octaveName === 'function' ? octaveName(m) : String(m));
const mi3Short = (m) => (typeof noteName === 'function' ? noteName(m, false) : String(m));
const mi3 = (() => { let s = {}; try { s = JSON.parse(localStorage.getItem('schulplaner.mi3')) || {}; } catch (e) { s = {}; } return { cur: s.cur || null, stars: s.stars || {}, labels: s.labels !== false, quiz: s.quiz || {} }; })();
const mi3Save = () => localStorage.setItem('schulplaner.mi3', JSON.stringify({ cur: mi3.cur, stars: mi3.stars, labels: mi3.labels, quiz: mi3.quiz }));
const DIATONIC = [0, 2, 4, 5, 7, 9, 11];
const isDia = (m) => DIATONIC.includes(((m % 12) + 12) % 12);
function mi3Flash(b, cls = 'down', ms = 180) { if (!b) return; b.classList.remove(cls); void b.offsetWidth; b.classList.add(cls); setTimeout(() => b.classList.remove(cls), ms); }

// „Ton finden“: eine Note wird gezeigt, man spielt sie auf dem Instrument
const mi3Ex = { on: false, target: null, n: 0, right: 0, tries: 0, last: null, ui: null };
const MI3_ROUND = 10;
function mi3Hit(m) {
  if (!mi3Ex.on || mi3Ex.target == null) return;
  if (m === mi3Ex.target) {
    if (mi3Ex.tries === 0) mi3Ex.right++;
    mi3Ex.n++; buzz?.(8);
    mi3Ex.ui?.result(true);
    setTimeout(() => { if (mi3Ex.n >= MI3_ROUND) mi3ExDone(); else mi3ExNext(); mi3Ex.ui?.draw(); }, 700);
    mi3Ex.target = null;
  } else { mi3Ex.tries++; buzz?.([15, 30, 15]); mi3Ex.ui?.result(false, m); }
}
function mi3ExNext() {
  const def = MI3_DEFS[mi3.cur]; const pool = def.pool().filter((m) => m !== mi3Ex.last);
  mi3Ex.target = pool[Math.floor(Math.random() * pool.length)]; mi3Ex.last = mi3Ex.target; mi3Ex.tries = 0;
  def.ui?.clearHint?.();
}
function mi3ExDone() {
  mi3Ex.on = false; mi3Ex.done = true;
  const st = mi3Ex.right >= 9 ? 3 : mi3Ex.right >= 6 ? 2 : 1;
  const prev = mi3.stars[mi3.cur] || 0;
  if (st > prev) { mi3.stars[mi3.cur] = st; mi3Save(); }
  if (typeof earn === 'function') earn(st + 1, `Töne gefunden: ${MI3_DEFS[mi3.cur].name}`, null);
  if (st >= 2 && st > prev && typeof earnTrophy === 'function') earnTrophy(st - 1, `${MI3_DEFS[mi3.cur].name} gelernt`);
  if (st === 3) confetti?.(60);
}
function mi3ExCard(def) {
  const card = el('div', { class: 'card mi3-ex' }), fb = el('div', { class: 'nq-fb' });
  const draw = () => {
    const stars = mi3.stars[mi3.cur] || 0;
    const head = el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '🎯 Ton finden'), el('span', { class: 'muted small' }, stars ? `Bestes: ${'⭐'.repeat(stars)}` : ''));
    if (mi3Ex.done) {
      const st = mi3Ex.right >= 9 ? 3 : mi3Ex.right >= 6 ? 2 : 1;
      card.replaceChildren(head, el('p', { class: 'mi3-big' }, '⭐'.repeat(st)), el('p', { class: 'muted' }, `${mi3Ex.right} von ${MI3_ROUND} gleich beim ersten Versuch gefunden.`),
        el('button', { class: 'btn primary', onclick: () => { mi3Ex.done = false; start(); } }, '↻ Nochmal'));
      return;
    }
    if (!mi3Ex.on) {
      card.replaceChildren(head, el('p', { class: 'muted small' }, `Ich zeige dir eine Note, du suchst sie auf ${def.art} ${def.name}. ${def.exTip}`),
        el('button', { class: 'btn primary', onclick: start }, '▶ Übung starten'));
      return;
    }
    const t = mi3Ex.target;
    card.replaceChildren(head,
      el('div', { class: 'mi3-target' }, t == null ? el('b', {}, '✓') : [el('div', { class: 'mi3-target-staff' }), el('b', {}, mi3Name(t)), el('span', { class: 'muted small' }, `(${mi3Short(t)})`)]),
      el('div', { class: 'song-bar' }, el('i', { style: `width:${(mi3Ex.n / MI3_ROUND) * 100}%` })),
      el('div', { class: 'row gap wrap' }, el('span', { class: 'muted small grow' }, `Note ${Math.min(mi3Ex.n + 1, MI3_ROUND)} von ${MI3_ROUND}`),
        el('button', { class: 'btn small-btn', onclick: () => { if (t != null) def.sound(t); } }, '🔊 Anhören'),
        el('button', { class: 'btn small-btn', onclick: () => { if (t != null) { mi3Ex.tries++; def.ui?.hint?.(t); } } }, '💡 Tipp'),
        el('button', { class: 'btn small-btn', onclick: () => { mi3Ex.on = false; def.ui?.clearHint?.(); draw(); } }, '■ Stopp')), fb);
    const st = card.querySelector('.mi3-target-staff');
    if (st && t != null && typeof writtenSvg === 'function') {
      const step = Math.floor(t / 12 - 1) * 7 + WHITE_STEP[t % 12], item = { m: t, step, alter: IS_BLACK[t % 12] ? 1 : 0, dur: 4, name: '' };
      const clef = t < 57 ? 'bass' : 'violin';
      st.innerHTML = writtenSvg([item], clef).replace(/width="\d+"/, 'width="150"').replace(/viewBox="0 0 (\d+) 180"/, 'viewBox="0 0 150 180"');
    }
  };
  const start = () => { mi3Ex.on = true; mi3Ex.done = false; mi3Ex.n = 0; mi3Ex.right = 0; mi3ExNext(); draw(); card.scrollIntoView?.({ behavior: 'smooth', block: 'start' }); };
  mi3Ex.ui = {
    draw,
    result(ok, m) { fb.textContent = ok ? 'Richtig! 🎉' : `Das war ${mi3Name(m)}. ${m < mi3Ex.target ? 'Etwas höher!' : 'Etwas tiefer!'}`; fb.className = `nq-fb ${ok ? 'ok' : 'bad'}`; },
  };
  draw();
  return card;
}
// Kleines Quiz je Instrument
function mi3QuizCard(def) {
  const card = el('div', { class: 'card mi3-quiz' });
  let i = 0, right = 0, locked = false;
  const order = def.quiz.map((q, k) => k).sort(() => Math.random() - 0.5);
  const draw = () => {
    const head = el('h2', {}, `🧠 Quiz: ${def.name}`);
    if (i >= order.length) {
      const best = mi3.quiz[mi3.cur] || 0; if (right > best) { mi3.quiz[mi3.cur] = right; mi3Save(); if (right === order.length && typeof earn === 'function') earn(2, `Quiz ${def.name}`, null); }
      card.replaceChildren(head, el('p', {}, `${right} von ${order.length} richtig${right === order.length ? ' – super!' : '.'}`), el('button', { class: 'btn', onclick: () => { i = 0; right = 0; order.sort(() => Math.random() - 0.5); draw(); } }, '↻ Nochmal'));
      return;
    }
    const [text, ans, wrong, info] = def.quiz[order[i]], fb = el('div', { class: 'nq-fb' });
    const opts = el('div', { class: 'geo-opts one-col' }, [ans, ...wrong].sort(() => Math.random() - 0.5).map((o) => el('button', { class: 'geo-opt', onclick: (e) => {
      if (locked) return; locked = true;
      const ok = o === ans; if (ok) right++;
      e.currentTarget.classList.add(ok ? 'ok' : 'bad');
      if (!ok) $$('.geo-opt', opts).find((b) => b.textContent === ans)?.classList.add('ok');
      fb.textContent = (ok ? 'Richtig! ' : 'Leider nicht. ') + info; fb.className = `nq-fb ${ok ? 'ok' : 'bad'}`;
      setTimeout(() => { locked = false; i++; if (card.isConnected) draw(); }, ok ? 1400 : 2800);
    } }, o)));
    card.replaceChildren(el('div', { class: 'row gap' }, head, el('span', { class: 'muted small grow', style: 'text-align:right' }, `${i + 1}/${order.length}`)), el('p', { class: 'mq-q' }, text), opts, fb);
  };
  draw();
  return card;
}

/* --- Saiteninstrumente: Gitarre, Ukulele (mit Bünden), Geige, Cello (ohne Bünde) --- */
function mi3Strings(cfg) {
  // cfg: strings (tief → hoch), frets, fretted, play(m, row), hold, chords, fingers
  const wrap = el('div', { class: `mi3-neck ${cfg.fretted ? 'fretted' : 'fretless'} ${cfg.cls || ''}` });
  const cells = new Map(); // "row|fret" → Button
  let chordDots = null;
  const rows = cfg.strings.map((open, r) => ({ open, r })).reverse(); // höchste Saite oben (wie in Tabs)
  const head = el('div', { class: 'mi3-nrow mi3-nhead' }, el('span', { class: 'mi3-sname' }, ''), Array.from({ length: cfg.frets + 1 }, (_, f) => el('span', { class: 'mi3-fnum' }, cfg.fretted ? (f === 0 ? 'leer' : String(f)) : (cfg.fingers?.[f] ?? ''))));
  const body = rows.map(({ open, r }) => el('div', { class: 'mi3-nrow', style: `--th:${1 + (cfg.strings.length - 1 - r) * (cfg.fretted ? 0.45 : 0.7)}px` },
    el('span', { class: 'mi3-sname' }, mi3Short(open)),
    Array.from({ length: cfg.frets + 1 }, (_, f) => {
      const m = open + f;
      const b = el('button', { class: `mi3-fret ${f === 0 ? 'open' : ''} ${[3, 5, 7, 9, 12].includes(f) && cfg.fretted ? 'dotf' : ''}`, 'aria-label': `${mi3Name(m)} auf der ${mi3Short(open)}-Saite${f ? `, ${cfg.fretted ? `Bund ${f}` : `${f} Halbtöne`}` : ', leer'}` }, el('i', { class: 'mi3-lab' }, mi3Short(m)));
      let stop = null;
      const up = () => { if (stop) { stop(); stop = null; } b.classList.remove('down'); };
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault(); buzz?.(4);
        if (cfg.hold) { stop = cfg.play(m, r); b.classList.add('down'); try { b.setPointerCapture(e.pointerId); } catch (x) { /* egal */ } } else { cfg.play(m, r); mi3Flash(b); }
        mi3Flash(wrap.querySelector(`.mi3-nrow[data-r="${r}"]`), 'vib', 400);
        cfg.onNote?.(m); mi3Hit(m);
      });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => b.addEventListener(ev, up));
      cells.set(`${r}|${f}`, b);
      return b;
    })));
  body.forEach((row, i) => row.setAttribute('data-r', rows[i].r));
  wrap.append(head, ...body);
  const scroller = el('div', { class: 'mi3-neck-wrap' }, wrap);
  const api = {
    node: scroller,
    showChord(shape) { // shape: Bund je Saite (tief → hoch), -1 = nicht spielen
      api.clearHint(); chordDots = shape;
      shape.forEach((f, r) => { if (f >= 0) cells.get(`${r}|${f}`)?.classList.add('dot'); else wrap.querySelector(`.mi3-nrow[data-r="${r}"]`)?.classList.add('mute'); });
    },
    hint(m) {
      api.clearHint();
      cfg.strings.forEach((open, r) => { const f = m - open; if (f >= 0 && f <= cfg.frets) cells.get(`${r}|${f}`)?.classList.add('hint'); });
    },
    clearHint() { chordDots = null; wrap.querySelectorAll('.dot,.hint').forEach((b) => b.classList.remove('dot', 'hint')); wrap.querySelectorAll('.mute').forEach((b) => b.classList.remove('mute')); },
    strum(shape, down = true) {
      const idx = shape.map((f, r) => [f, r]).filter(([f]) => f >= 0); if (!down) idx.reverse();
      idx.forEach(([f, r], k) => { const m = cfg.strings[r] + f; cfg.play(m, r, k * 0.035); setTimeout(() => mi3Flash(wrap.querySelector(`.mi3-nrow[data-r="${r}"]`), 'vib', 400), k * 35); });
    },
    get chord() { return chordDots; },
  };
  return api;
}
function mi3ChordBar(neck, chords, def) {
  let cur = null;
  const info = el('p', { class: 'muted small mi3-chord-info' }, 'Tippe auf einen Akkord: Die Punkte zeigen, wo die Finger hinkommen. ✕ = Saite nicht anschlagen.');
  const bar = el('div', { class: 'mi3-chords' }, Object.entries(chords).map(([n, [shape, tip]]) => el('button', { class: 'mi3-chord', onclick: (e) => {
    cur = shape; bar.querySelectorAll('.mi3-chord').forEach((b) => b.classList.toggle('active', b === e.currentTarget));
    neck.showChord(shape); neck.strum(shape);
    info.textContent = `${n}: ${tip}`;
  } }, n)));
  const strum = (down) => el('button', { class: 'btn small-btn', onclick: () => { if (cur) neck.strum(cur, down); else neck.strum(def.strings.map(() => 0), down); } }, down ? '⬇ Abschlag' : '⬆ Aufschlag');
  return el('div', { class: 'mi3-chord-box' }, el('h3', {}, '✋ Akkorde greifen'), bar, el('div', { class: 'row gap wrap' }, strum(true), strum(false)), info);
}

/* --- Blockflöte: Löcher zuhalten, dann pusten --- */
// 1 = zu: Daumen, dann Löcher 1–7 von oben (deutsche Griffweise, wie in der Schule)
const FLOETE_GRIFFE = [[60, '11111111'], [62, '11111110'], [64, '11111100'], [65, '11111000'], [67, '11110000'], [69, '11100000'], [71, '11000000'], [72, '10100000'], [74, '00100000']];
function mi3Floete(def) {
  const holes = '11110000'.split('').map((c) => c === '1'); // Start mit dem g′-Griff
  let stop = null;
  const noteOut = el('div', { class: 'mi3-noteout' }, 'Halte Löcher zu und puste');
  const current = () => { const code = holes.map((h) => (h ? '1' : '0')).join(''); return FLOETE_GRIFFE.find(([, g]) => g === code)?.[0] ?? null; };
  const showNote = () => { const m = current(); noteOut.replaceChildren(...(m == null ? [el('span', { class: 'muted' }, 'Diesen Griff kennt die Übung nicht')] : [el('b', {}, mi3Name(m)), el('span', { class: 'muted small' }, ` (${mi3Short(m)})`)])); };
  const holeBtns = holes.map((_, i) => el('button', { class: `mi3-hole ${i === 0 ? 'thumb' : ''} ${i >= 6 ? 'small' : ''}`, 'aria-label': i === 0 ? 'Daumenloch hinten' : `Loch ${i}`, 'aria-pressed': 'false', onclick: () => { holes[i] = !holes[i]; paint(); showNote(); } }, i === 0 ? 'D' : String(i)));
  const paint = () => holeBtns.forEach((b, i) => { b.classList.toggle('closed', holes[i]); b.setAttribute('aria-pressed', holes[i] ? 'true' : 'false'); });
  const blow = el('button', { class: 'mi3-blow' }, '💨 Pusten (gedrückt halten)');
  const end = () => { if (stop) { stop(); stop = null; } blow.classList.remove('down'); };
  blow.addEventListener('pointerdown', (e) => {
    e.preventDefault(); const m = current(); blow.classList.add('down'); try { blow.setPointerCapture(e.pointerId); } catch (x) { /* egal */ }
    if (m == null) { mi3Strike(98, 'pan'); return; } // Quietschen bei falschem Griff
    stop = mi3Voice('flute', m + 12); mi3Hit(m);
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => blow.addEventListener(ev, end));
  const set = (g) => { g.split('').forEach((c, i) => { holes[i] = c === '1'; }); paint(); showNote(); };
  const chart = el('div', { class: 'mi3-griffe' }, FLOETE_GRIFFE.map(([m, g]) => el('button', { class: 'mi3-griff', onclick: () => { set(g); const s = mi3Voice('flute', m + 12); setTimeout(s, 600); } },
    el('b', {}, mi3Name(m)), el('span', { class: 'mi3-mini' }, g.split('').map((c, i) => el('i', { class: `${c === '1' ? 'c' : ''} ${i === 0 ? 't' : ''}` }))))));
  def.ui = { hint(m) { const g = FLOETE_GRIFFE.find(([x]) => x === m); if (g) { set(g[1]); holeBtns.forEach((b) => mi3Flash(b, 'hinted', 900)); } }, clearHint() {} };
  paint(); showNote();
  return el('div', { class: 'card mi3-play' },
    el('div', { class: 'mi3-floete-row' },
      el('div', { class: 'mi3-floete' }, el('div', { class: 'mi3-fl-head' }), el('div', { class: 'mi3-fl-thumb' }, holeBtns[0], el('small', {}, 'hinten')), holeBtns.slice(1), el('div', { class: 'mi3-fl-foot' })),
      el('div', { class: 'mi3-floete-side' }, noteOut, blow, el('p', { class: 'muted small' }, 'Tippe auf die Löcher, um sie zuzuhalten. Je mehr Löcher zu sind, desto länger ist die Luftsäule und desto tiefer der Ton. D = Daumenloch auf der Rückseite.'))),
    el('h3', {}, '📋 Grifftabelle (tippen zum Ausprobieren)'), chart);
}

/* --- Trompete: Ventile drücken + Lippenspannung --- */
const TROMP_NATUR = [[60, 'tief'], [67, 'mittel'], [72, 'hoch'], [76, 'höher'], [79, 'ganz hoch']];
const TROMP_VENTIL = { '000': 0, '010': 1, '100': 2, '110': 3, '001': 3, '011': 4, '101': 5, '111': 6 };
const TROMP_TABELLE = [[60, '000', 0], [62, '101', 1], [64, '110', 1], [65, '100', 1], [67, '000', 1], [69, '110', 2], [71, '010', 2], [72, '000', 2], [74, '100', 3], [76, '000', 3], [77, '100', 4], [79, '000', 4]];
function mi3Trompete(def) {
  const v = [false, false, false]; let lip = 1, stop = null;
  const noteOut = el('div', { class: 'mi3-noteout' });
  const cur = () => TROMP_NATUR[lip][0] - TROMP_VENTIL[v.map((x) => (x ? 1 : 0)).join('')];
  const show = () => { const m = cur(); const d = TROMP_VENTIL[v.map((x) => (x ? 1 : 0)).join('')]; noteOut.replaceChildren(el('b', {}, mi3Name(m)), el('span', { class: 'muted small' }, ` (${mi3Short(m)})${d ? ` · Ventile: ${d} ${d === 1 ? 'Halbton' : 'Halbtöne'} tiefer` : ' · ohne Ventil'}`)); };
  const vBtns = v.map((_, i) => el('button', { class: 'mi3-valve', 'aria-pressed': 'false', onclick: () => { v[i] = !v[i]; paint(); show(); } }, el('span', { class: 'mi3-vcap' }), el('b', {}, String(i + 1))));
  const lipBox = el('div', { class: 'segmented small-seg mi3-lips' });
  const paint = () => {
    vBtns.forEach((b, i) => { b.classList.toggle('down', v[i]); b.setAttribute('aria-pressed', v[i] ? 'true' : 'false'); });
    lipBox.replaceChildren(...TROMP_NATUR.map(([m, n], i) => el('button', { class: i === lip ? 'active' : '', onclick: () => { lip = i; paint(); show(); } }, el('small', {}, n), ` ${mi3Name(m)}`)));
  };
  const blow = el('button', { class: 'mi3-blow brass' }, '💨 Blasen (gedrückt halten)');
  const end = () => { if (stop) { stop(); stop = null; } blow.classList.remove('down'); };
  blow.addEventListener('pointerdown', (e) => { e.preventDefault(); blow.classList.add('down'); try { blow.setPointerCapture(e.pointerId); } catch (x) { /* egal */ } const m = cur(); stop = mi3Voice('brass', m); mi3Hit(m); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => blow.addEventListener(ev, end));
  const set = (code, l) => { code.split('').forEach((c, i) => { v[i] = c === '1'; }); lip = l; paint(); show(); };
  const name = (code) => (code === '000' ? 'offen' : code.split('').map((c, i) => (c === '1' ? i + 1 : '')).filter(Boolean).join('+'));
  const chart = el('div', { class: 'mi3-griffe' }, TROMP_TABELLE.map(([m, code, l]) => el('button', { class: 'mi3-griff', onclick: () => { set(code, l); const s = mi3Voice('brass', m); setTimeout(s, 600); } }, el('b', {}, mi3Name(m)), el('span', { class: 'muted small' }, name(code)))));
  def.ui = { hint(m) { const row = TROMP_TABELLE.find(([x]) => x === m); if (row) { set(row[1], row[2]); vBtns.forEach((b) => mi3Flash(b, 'hinted', 900)); } }, clearHint() {} };
  paint(); show();
  return el('div', { class: 'card mi3-play' },
    el('div', { class: 'mi3-tromp' }, el('div', { class: 'mi3-tromp-body' }, el('span', { class: 'mi3-bell' }, '🎺'), el('div', { class: 'mi3-valves' }, vBtns))),
    el('h3', {}, '👄 Lippenspannung (Naturton)'), lipBox, noteOut, blow,
    el('p', { class: 'muted small' }, 'Ohne Ventile kann man nur die Naturtöne spielen, je nachdem wie fest die Lippen gespannt sind. Jedes Ventil macht das Rohr länger: Ventil 2 = 1 Halbton tiefer, Ventil 1 = 2 Halbtöne, Ventil 3 = 3 Halbtöne. Die Noten sind so geschrieben, wie Trompeter sie lesen.'),
    el('h3', {}, '📋 Grifftabelle (tippen zum Ausprobieren)'), chart);
}

/* --- Xylofon, Harfe, Panflöte: Stäbe, Saiten, Röhren --- */
const BAR_COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6'];
function mi3Row(def, kind) {
  const notes = def.range().filter(isDia);
  const box = el('div', { class: `mi3-row ${kind}` });
  const btns = notes.map((m, i) => {
    const deg = DIATONIC.indexOf(m % 12);
    const style = kind === 'xylo' ? `--h:${100 - i * (50 / notes.length)}%;--c:${BAR_COLORS[deg]}` : kind === 'pan' ? `--h:${100 - i * (60 / notes.length)}%` : `--h:${100 - i * (45 / notes.length)}%`;
    const b = el('button', { class: `mi3-bar ${kind === 'harfe' ? (m % 12 === 0 ? 'c' : m % 12 === 5 ? 'f' : '') : ''}`, style, 'data-m': m, 'aria-label': mi3Name(m) }, el('i', { class: 'mi3-lab' }, mi3Short(m)));
    return b;
  });
  box.append(...btns);
  let last = null;
  const hit = (b) => {
    if (!b || b === last) return; last = b;
    const m = Number(b.dataset.m);
    def.sound(m); mi3Flash(b, kind === 'harfe' ? 'vib' : 'down', kind === 'harfe' ? 400 : 180); buzz?.(3); mi3Hit(m);
  };
  // Wischen = Glissando (wie mit dem Finger über die Harfe)
  box.addEventListener('pointerdown', (e) => { e.preventDefault(); last = null; try { box.setPointerCapture(e.pointerId); } catch (x) { /* egal */ } hit(e.target.closest('.mi3-bar')); });
  box.addEventListener('pointermove', (e) => { if (!box.hasPointerCapture?.(e.pointerId)) return; const t = document.elementFromPoint(e.clientX, e.clientY); hit(t?.closest?.('.mi3-bar')); });
  ['pointerup', 'pointercancel'].forEach((ev) => box.addEventListener(ev, () => { last = null; }));
  def.ui = {
    hint(m) { def.ui.clearHint(); btns.find((b) => Number(b.dataset.m) === m)?.classList.add('hint'); },
    clearHint() { btns.forEach((b) => b.classList.remove('hint')); },
  };
  return el('div', { class: 'mi3-row-wrap' }, box);
}
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

/* --- Die Instrumente --- */
const MI3_DEFS = {
  gitarre: {
    name: 'Gitarre', ic: '🎸', art: 'der', fam: 'Zupfinstrument', col: '#d97706',
    how: 'Die Saiten werden mit den Fingern oder einem Plektrum angezupft. Der hohle Körper macht den Ton laut. Drückt man eine Saite auf einen Bund, wird der schwingende Teil kürzer und der Ton höher.',
    facts: [['Saiten', '6: E A D G H E (tief → hoch)'], ['Merksatz', 'Eine Alte Dame Geht Hering Essen'], ['Bünde', 'Jeder Bund = 1 Halbton höher'], ['Tonumfang', 'E bis etwa h″']],
    strings: [40, 45, 50, 55, 59, 64], frets: 12,
    chords: {
      'C': [[-1, 3, 2, 0, 1, 0], 'Ringfinger 3. Bund A-Saite, Mittelfinger 2. Bund D-Saite, Zeigefinger 1. Bund H-Saite.'],
      'G': [[3, 2, 0, 0, 0, 3], 'Mittelfinger 3. Bund tiefe E-Saite, Zeigefinger 2. Bund A-Saite, Ringfinger 3. Bund hohe E-Saite.'],
      'D': [[-1, -1, 0, 2, 3, 2], 'Nur die vier hohen Saiten. Die Finger bilden ein kleines Dreieck.'],
      'Am': [[-1, 0, 2, 2, 1, 0], 'Wie E-Dur, nur eine Saite weiter unten. Klingt traurig, weil es Moll ist.'],
      'Em': [[0, 2, 2, 0, 0, 0], 'Der leichteste Akkord: nur zwei Finger im 2. Bund.'],
      'E': [[0, 2, 2, 1, 0, 0], 'Wie e-Moll, plus Zeigefinger im 1. Bund der G-Saite. Aus Moll wird Dur!'],
      'A': [[-1, 0, 2, 2, 2, 0], 'Drei Finger nebeneinander im 2. Bund.'],
      'Dm': [[-1, -1, 0, 2, 3, 1], 'Wie D-Dur, aber der Zeigefinger rutscht auf der hohen E-Saite in den 1. Bund.'],
    },
    exTip: 'Tippe auf das richtige Feld am Griffbrett. Oft gibt es denselben Ton auf zwei Saiten!',
    pool() { return range(40, 69).filter(isDia); },
    sound(m) { mi3Pluck(m, 'gitarre'); },
    quiz: [
      ['Wie heißen die Saiten der Gitarre von tief nach hoch?', 'E A D G H E', ['E A D G B E', 'G D A E', 'C G D A'], 'Merksatz: Eine Alte Dame Geht Hering Essen.'],
      ['Was passiert, wenn du eine Saite einen Bund weiter oben greifst?', 'Der Ton wird einen Halbton höher', ['Der Ton wird eine Oktave höher', 'Der Ton wird leiser', 'Nichts'], 'Der schwingende Teil der Saite wird kürzer.'],
      ['Zu welcher Gruppe gehört die Gitarre?', 'Zupfinstrumente', ['Streichinstrumente', 'Schlaginstrumente', 'Tasteninstrumente'], 'Man zupft oder schlägt die Saiten an.'],
      ['Welcher Akkord braucht nur zwei Finger?', 'e-Moll (Em)', ['C-Dur', 'F-Dur', 'D-Dur'], 'Zwei Finger im 2. Bund, alle Saiten klingen.'],
      ['Welcher Bund klingt genau eine Oktave höher als die leere Saite?', 'Der 12. Bund', ['Der 5. Bund', 'Der 7. Bund', 'Der 8. Bund'], 'Eine Oktave hat 12 Halbtöne. Dort ist oft ein Doppelpunkt.'],
    ],
  },
  ukulele: {
    name: 'Ukulele', ic: '🪕', art: 'der', fam: 'Zupfinstrument', col: '#0891b2',
    how: 'Eine kleine Gitarre mit nur 4 Nylonsaiten aus Hawaii. Die oberste Saite ist höher gestimmt als die zweite, das gibt den hellen, fröhlichen Klang.',
    facts: [['Saiten', '4: G C E A'], ['Merksatz', 'Gute Clowns Essen Ananas'], ['Herkunft', 'Hawaii, um 1880'], ['Tipp', 'Leichter als Gitarre für den Anfang']],
    strings: [67, 60, 64, 69], frets: 10,
    chords: {
      'C': [[0, 0, 0, 3], 'Nur ein Finger: Ringfinger 3. Bund auf der A-Saite.'],
      'Am': [[2, 0, 0, 0], 'Nur ein Finger: Mittelfinger 2. Bund auf der G-Saite.'],
      'F': [[2, 0, 1, 0], 'Zeigefinger 1. Bund E-Saite, Mittelfinger 2. Bund G-Saite.'],
      'G': [[0, 2, 3, 2], 'Drei Finger als kleines Dreieck.'],
      'Em': [[0, 4, 3, 2], 'Drei Finger schräg nebeneinander.'],
      'Dm': [[2, 2, 1, 0], 'Mittel- und Ringfinger im 2. Bund, Zeigefinger im 1. Bund.'],
    },
    exTip: 'Die Ukulele hat nur einen kleinen Tonumfang, das macht es leichter.',
    pool() { return range(60, 76).filter(isDia); },
    sound(m) { mi3Pluck(m, 'ukulele'); },
    quiz: [
      ['Wie viele Saiten hat eine Ukulele?', '4', ['6', '5', '12'], 'G, C, E und A.'],
      ['Woher kommt die Ukulele?', 'Hawaii', ['Spanien', 'Brasilien', 'Japan'], 'Portugiesische Einwanderer brachten ein ähnliches Instrument mit.'],
      ['Welcher Ukulele-Akkord braucht nur einen Finger?', 'C-Dur', ['G-Dur', 'D-Dur', 'E-Dur'], 'Ringfinger in den 3. Bund der A-Saite.'],
      ['Was ist besonders an der G-Saite der Ukulele?', 'Sie ist höher gestimmt als die C-Saite daneben', ['Sie ist aus Metall', 'Sie wird nie gespielt', 'Sie ist die tiefste Saite'], 'Das heißt „rückläufige“ Stimmung.'],
    ],
  },
  geige: {
    name: 'Geige', ic: '🎻', art: 'der', fam: 'Streichinstrument', col: '#b45309',
    how: 'Ein Bogen mit Pferdehaar streicht über die Saiten. Die Geige hat keine Bünde: Man muss genau hören, wo man den Finger aufsetzt. Halte den Finger gedrückt, dann klingt der Ton wie gestrichen.',
    facts: [['Saiten', '4: G D A E (tief → hoch)'], ['Merksatz', 'Geh Du Alter Esel'], ['Abstand', 'Immer eine Quinte'], ['Finger', '0 = leer, 1–4 = Zeige- bis kleiner Finger']],
    strings: [55, 62, 69, 76], frets: 7, hold: true, fingers: ['0', '', '1', '', '2', '3', '', '4'],
    exTip: 'Halte den Finger auf das Feld, dann streicht der Bogen. Oben stehen die Fingernummern.',
    pool() { return range(55, 83).filter(isDia); },
    sound(m) { const s = mi3Voice('bow', m); setTimeout(s, 700); },
    quiz: [
      ['Wie heißen die Saiten der Geige von tief nach hoch?', 'G D A E', ['E A D G', 'C G D A', 'G C E A'], 'Merksatz: Geh Du Alter Esel.'],
      ['Woraus sind die Haare des Geigenbogens meistens?', 'Pferdehaar', ['Nylon', 'Menschenhaar', 'Draht'], 'Mit Kolophonium (Harz) eingerieben greifen sie die Saite.'],
      ['Warum ist Geige am Anfang schwerer als Gitarre?', 'Sie hat keine Bünde', ['Sie hat mehr Saiten', 'Sie ist lauter', 'Sie hat Tasten'], 'Man muss die richtige Stelle mit dem Ohr finden.'],
      ['Welches Instrument ist eine große, tiefe Schwester der Geige?', 'Cello', ['Gitarre', 'Harfe', 'Mandoline'], 'Dazwischen liegt noch die Bratsche.'],
      ['Was bedeutet „pizzicato“?', 'Die Saiten mit dem Finger zupfen', ['Sehr laut spielen', 'Mit dem Bogen streichen', 'Ganz langsam spielen'], 'Ital. pizzicare = zwicken.'],
    ],
  },
  cello: {
    name: 'Cello', ic: '🎻', art: 'dem', fam: 'Streichinstrument', col: '#7c2d12', cls: 'cello',
    how: 'Das Cello steht beim Spielen auf dem Boden, man sitzt dahinter. Es klingt tief und warm, fast wie eine menschliche Stimme. Halte den Finger gedrückt, dann streicht der Bogen.',
    facts: [['Saiten', '4: C G D A (tief → hoch)'], ['Merksatz', 'Clara Geht Durch Afrika'], ['Schlüssel', 'Meist Bassschlüssel'], ['Größe', 'Etwa 1,20 m']],
    strings: [36, 43, 50, 57], frets: 7, hold: true, fingers: ['0', '', '1', '2', '3', '4', '', ''],
    exTip: 'Halte den Finger auf das Feld. Das Cello liest man im Bassschlüssel.',
    pool() { return range(36, 64).filter(isDia); },
    sound(m) { const s = mi3Voice('bow', m); setTimeout(s, 800); },
    quiz: [
      ['Wie heißen die Saiten des Cellos?', 'C G D A', ['G D A E', 'E A D G', 'C F B Es'], 'Eine Oktave und eine Quinte tiefer als die Geige.'],
      ['Wie hält man das Cello?', 'Im Sitzen, es steht mit einem Stachel auf dem Boden', ['Unter dem Kinn', 'Im Stehen über der Schulter', 'Auf dem Schoß liegend'], 'Der Stachel ist ein ausziehbarer Metallstift.'],
      ['Welchen Notenschlüssel liest man am Cello meistens?', 'Bassschlüssel', ['Violinschlüssel', 'Altschlüssel', 'Gar keinen'], 'Für sehr hohe Stellen auch Tenor- oder Violinschlüssel.'],
      ['Welches Streichinstrument ist noch größer als das Cello?', 'Kontrabass', ['Bratsche', 'Geige', 'Gambe'], 'Man spielt ihn im Stehen.'],
    ],
  },
  floete: {
    name: 'Blockflöte', ic: '🪈', art: 'der', fam: 'Holzblasinstrument', col: '#a16207',
    how: 'Man bläst in das Mundstück, die Luft bricht sich an einer scharfen Kante und schwingt im Rohr. Mit den Fingern hält man Löcher zu: Je mehr zu sind, desto tiefer der Ton.',
    facts: [['Löcher', '7 vorne + 1 Daumenloch hinten'], ['Griffweise', 'Deutsch (wie in der Schule)'], ['Tiefster Ton', 'c′ (alle Löcher zu)'], ['Klingt', 'Sopranflöte eine Oktave höher als notiert']],
    exTip: 'Stell den Griff ein und puste. Der „Tipp“ stellt den Griff für dich ein.',
    pool() { return FLOETE_GRIFFE.map(([m]) => m); },
    sound(m) { const s = mi3Voice('flute', m + 12); setTimeout(s, 600); },
    quiz: [
      ['Wie viele Löcher hält man beim tiefen c′ auf der Blockflöte zu?', 'Alle 8', ['Keins', '4', '6'], 'Sieben vorne und das Daumenloch hinten.'],
      ['Welcher Griff ist das g′?', 'Daumen und die ersten drei Finger der linken Hand', ['Nur der Daumen', 'Alle Löcher', 'Nur Loch 2'], 'Die linke Hand ist oben, die rechte unten.'],
      ['Warum wird der Ton tiefer, wenn mehr Löcher zu sind?', 'Die schwingende Luftsäule wird länger', ['Man bläst stärker', 'Die Flöte wird schwerer', 'Die Luft wird wärmer'], 'Längere Luftsäule = langsamere Schwingung = tieferer Ton.'],
      ['Zu welcher Gruppe gehört die Blockflöte?', 'Holzblasinstrumente', ['Blechblasinstrumente', 'Streichinstrumente', 'Schlaginstrumente'], 'Auch Flöten aus Kunststoff zählen dazu.'],
    ],
  },
  trompete: {
    name: 'Trompete', ic: '🎺', art: 'der', fam: 'Blechblasinstrument', col: '#ca8a04',
    how: 'Die Lippen summen ins Mundstück wie eine kleine Hupe. Mit der Lippenspannung wählt man einen Naturton, mit den drei Ventilen macht man das Rohr länger und den Ton tiefer.',
    facts: [['Ventile', '3'], ['Rohrlänge', 'Etwa 1,4 m, aufgewickelt'], ['Ventil 2 / 1 / 3', '1 / 2 / 3 Halbtöne tiefer'], ['Familie', 'Blechbläser']],
    exTip: 'Wähle die Lippenspannung und die Ventile, dann blase. Mehrere Wege können zum Ziel führen!',
    pool() { return TROMP_TABELLE.map(([m]) => m); },
    sound(m) { const s = mi3Voice('brass', m); setTimeout(s, 600); },
    quiz: [
      ['Wie viele Ventile hat eine Trompete?', '3', ['2', '4', '5'], 'Damit erreicht man alle Halbtöne.'],
      ['Wie viele Halbtöne tiefer macht Ventil 2 den Ton?', '1', ['2', '3', '4'], 'Ventil 1 = 2, Ventil 3 = 3 Halbtöne.'],
      ['Wie entsteht der Ton bei der Trompete?', 'Die Lippen schwingen im Mundstück', ['Ein Rohrblatt schwingt', 'Die Luft bricht sich an einer Kante', 'Eine Saite schwingt'], 'Darum ist sie ein Blechblasinstrument.'],
      ['Was sind Naturtöne?', 'Töne, die man ohne Ventile nur mit den Lippen spielen kann', ['Vogelstimmen', 'Die tiefsten Töne', 'Falsche Töne'], 'Eine Naturtrompete (z. B. ein Posthorn) hat nur diese Töne.'],
    ],
  },
  xylo: {
    name: 'Xylofon', ic: '🪵', art: 'dem', fam: 'Schlaginstrument', col: '#dc2626',
    how: 'Holzstäbe werden mit Schlägeln angeschlagen. Kurze Stäbe klingen hoch, lange Stäbe tief. Wisch mit dem Finger über die Stäbe für ein Glissando!',
    facts: [['Material', 'Holzstäbe (griech. xylon = Holz)'], ['Regel', 'Kurz = hoch, lang = tief'], ['Verwandt', 'Glockenspiel (Metall), Marimba'], ['Gruppe', 'Stabspiele']],
    exTip: 'Je kürzer der Stab, desto höher der Ton.',
    range() { return range(60, 84); },
    pool() { return range(60, 84).filter(isDia); },
    sound(m) { mi3Strike(m + 12, 'xylo'); },
    quiz: [
      ['Welcher Stab beim Xylofon klingt am höchsten?', 'Der kürzeste', ['Der längste', 'Der dickste', 'Der mittlere'], 'Kürzere Stäbe schwingen schneller.'],
      ['Was bedeutet das griechische Wort „xylon“?', 'Holz', ['Ton', 'Stab', 'Klang'], 'Xylofon = Holzklang.'],
      ['Wie heißt das Stabspiel mit Metallplatten?', 'Glockenspiel (Metallofon)', ['Marimba', 'Pauke', 'Triangel'], 'Es klingt heller und länger.'],
      ['Zu welcher Instrumentengruppe gehört das Xylofon?', 'Schlaginstrumente', ['Zupfinstrumente', 'Tasteninstrumente', 'Blasinstrumente'], 'Genauer: zu den Stabspielen.'],
    ],
  },
  harfe: {
    name: 'Harfe', ic: '🪉', art: 'der', fam: 'Zupfinstrument', col: '#9333ea',
    how: 'Viele Saiten in einem Rahmen, jede für einen Ton. Die C-Saiten sind rot, die F-Saiten blau, damit man sich zurechtfindet. Wisch mit dem Finger über die Saiten!',
    facts: [['Saiten', 'Konzertharfe: 47'], ['Farben', 'C = rot, F = blau'], ['Pedale', '7, für Kreuz und Be'], ['Alter', 'Eines der ältesten Instrumente']],
    exTip: 'Suche die roten C-Saiten, von dort aus zählst du weiter.',
    range() { return range(48, 84); },
    pool() { return range(48, 84).filter(isDia); },
    sound(m) { mi3Pluck(m, 'harfe'); },
    quiz: [
      ['Welche Farbe haben die C-Saiten bei der Harfe?', 'Rot', ['Blau', 'Grün', 'Gold'], 'Die F-Saiten sind blau oder schwarz.'],
      ['Wie viele Saiten hat eine große Konzertharfe?', '47', ['12', '24', '88'], 'Dazu kommen sieben Pedale.'],
      ['Wozu hat die Konzertharfe Pedale?', 'Um Töne um einen Halbton zu verändern', ['Um lauter zu werden', 'Zum Stimmen der ganzen Harfe', 'Zum Festhalten'], 'Jedes Pedal steht für einen Stammton, z. B. alle C.'],
      ['Welche Saiten klingen bei der Harfe tief?', 'Die langen Saiten', ['Die kurzen Saiten', 'Die roten Saiten', 'Alle gleich'], 'Lange Saiten schwingen langsamer.'],
    ],
  },
  pan: {
    name: 'Panflöte', ic: '🎋', art: 'der', fam: 'Holzblasinstrument', col: '#65a30d',
    how: 'Mehrere Röhren nebeneinander, unten geschlossen. Man bläst über die Öffnung wie über eine Flasche. Lange Röhren klingen tief, kurze hoch.',
    facts: [['Röhren', 'Meist 8 bis 22'], ['Material', 'Bambus, Holz oder Schilf'], ['Name', 'Nach dem griechischen Hirtengott Pan'], ['Bekannt aus', 'Südamerika, Rumänien']],
    exTip: 'Lange Röhren = tiefe Töne.',
    range() { return range(72, 91); },
    pool() { return range(72, 91).filter(isDia); },
    sound(m) { mi3Strike(m, 'pan'); },
    quiz: [
      ['Wie spielt man die Panflöte?', 'Man bläst über die Öffnung der Röhren', ['Man zupft die Röhren', 'Man hält Löcher zu', 'Man schlägt darauf'], 'Wie wenn man über eine leere Flasche bläst.'],
      ['Welche Röhre klingt am tiefsten?', 'Die längste', ['Die kürzeste', 'Die dickste', 'Die mittlere'], 'Längere Luftsäule = tieferer Ton.'],
      ['Nach wem ist die Panflöte benannt?', 'Nach dem Hirtengott Pan', ['Nach Peter Pan', 'Nach dem Land Panama', 'Nach einer Pfanne'], 'Griechische Sage.'],
    ],
  },
};

/* --- Seite: Galerie und Instrument --- */
function mi3Card() {
  const box = el('div', { class: 'mi3-box' });
  const def = mi3.cur && MI3_DEFS[mi3.cur];
  if (!def) {
    mi3Ex.on = false; mi3Ex.done = false;
    box.append(el('div', { class: 'card' },
      el('h2', {}, '🎼 Instrumente ausprobieren'),
      el('p', { class: 'muted small' }, 'Jedes Instrument hat eine eigene Oberfläche und klingt anders. Bei jedem lernst du, wie der Ton entsteht, und kannst Töne suchen und ein Quiz machen.'),
      el('div', { class: 'mi3-gallery' }, Object.entries(MI3_DEFS).map(([k, d]) => el('button', { class: 'mi3-tile', style: `--c:${d.col}`, onclick: () => { mi3.cur = k; mi3Save(); mi3Rerender(); window.scrollTo({ top: 0 }); } },
        el('span', { class: 'mi3-tile-ic' }, d.ic), el('b', {}, d.name), el('small', {}, d.fam), mi3.stars[k] ? el('em', {}, '⭐'.repeat(mi3.stars[k])) : null)),
        el('button', { class: 'mi3-tile', style: '--c:#4f46e5', onclick: () => { musTab = 'spielen'; localStorage.setItem('schulplaner.musictab', 'spielen'); renderMusic(); } }, el('span', { class: 'mi3-tile-ic' }, '🎹'), el('b', {}, 'Klavier & Co.'), el('small', {}, 'Tasteninstrument')),
        el('button', { class: 'mi3-tile', style: '--c:#7c3aed', onclick: () => { musTab = 'spielen'; localStorage.setItem('schulplaner.musictab', 'spielen'); renderMusic(); setTimeout(() => $('#music-main .mus-drums')?.scrollIntoView({ behavior: 'smooth' }), 50); } }, el('span', { class: 'mi3-tile-ic' }, '🥁'), el('b', {}, 'Schlagzeug'), el('small', {}, 'Schlaginstrument')))));
    return box;
  }
  if (mi3Ex.for !== mi3.cur) { mi3Ex.on = false; mi3Ex.done = false; mi3Ex.for = mi3.cur; }
  def.ui = null;
  let play;
  const lab = el('label', { class: 'switch-label small' }, el('input', { type: 'checkbox', checked: mi3.labels, onchange: (e) => { mi3.labels = e.target.checked; mi3Save(); box.classList.toggle('mi3-nolab', !mi3.labels); } }), ' Notennamen');
  if (def.strings) {
    const neck = mi3Strings({ strings: def.strings, frets: def.frets, fretted: !def.hold, hold: def.hold, fingers: def.fingers, cls: def.cls,
      play: (m, r, delay = 0) => (def.hold ? mi3Voice('bow', m) : mi3Pluck(m, mi3.cur, delay)) });
    def.ui = neck;
    play = el('div', { class: 'card mi3-play' }, neck.node,
      el('p', { class: 'muted small' }, def.hold ? 'Finger auf ein Feld legen und halten: Der Bogen streicht, solange du drückst. Ganz links ist die leere Saite, oben siehst du, welcher Finger greift.' : 'Tippe auf ein Feld: „leer“ ist die Saite ohne Finger, weiter rechts greifst du einen Bund. Wisch nach rechts, um mehr Bünde zu sehen.'),
      def.chords ? mi3ChordBar(neck, def.chords, def) : null);
  } else if (mi3.cur === 'floete') play = mi3Floete(def);
  else if (mi3.cur === 'trompete') play = mi3Trompete(def);
  else play = el('div', { class: 'card mi3-play' }, mi3Row(def, mi3.cur), el('p', { class: 'muted small' }, mi3.cur === 'harfe' ? 'Tippe auf eine Saite oder wisch quer darüber.' : 'Tippe oder wisch über die ' + (mi3.cur === 'pan' ? 'Röhren.' : 'Stäbe.')));
  box.classList.toggle('mi3-nolab', !mi3.labels);
  box.append(
    el('div', { class: 'card mi3-head', style: `--c:${def.col}` },
      el('div', { class: 'row gap wrap' }, el('button', { class: 'btn small-btn', onclick: () => { mi3.cur = null; mi3Save(); def.ui = null; mi3Rerender(); } }, '← Alle Instrumente'), el('span', { class: 'grow' }), lab),
      el('div', { class: 'mi3-title' }, el('span', { class: 'mi3-title-ic' }, def.ic), el('div', {}, el('h2', {}, def.name), el('span', { class: 'mi3-fam' }, def.fam))),
      el('div', { class: 'mi3-switch' }, Object.entries(MI3_DEFS).map(([k, d]) => el('button', { class: k === mi3.cur ? 'active' : '', title: d.name, 'aria-label': d.name, onclick: () => { mi3.cur = k; mi3Save(); def.ui = null; mi3Ex.on = false; mi3Ex.done = false; mi3Rerender(); } }, d.ic)))),
    play,
    el('div', { class: 'card mi3-learn' }, el('h2', {}, '📖 So funktioniert es'), el('p', {}, def.how),
      el('div', { class: 'mi3-facts' }, def.facts.map(([k, v]) => el('div', { class: 'x-row' }, el('span', {}, k), el('b', {}, v))))),
    mi3ExCard(def),
    mi3QuizCard(def));
  return box;
}
function mi3Rerender() {
  const old = $('#music-main .mi3-box'); if (!old) { renderMusic(); return; }
  mi3Ex.ui = null; old.replaceWith(mi3Card());
}

/* --- In die Musik-Seite einhängen: eigener Tab „Instrumente“ + Leiste im Spielen-Tab --- */
(() => {
  if (typeof renderMusic !== 'function') return;
  const orig = renderMusic;
  renderMusic = function () {
    orig();
    const box = $('#music-main'); if (!box) return;
    const tabs = box.querySelector('.mus-tabs'); if (!tabs) return;
    const btn = el('button', { role: 'tab', class: musTab === 'instrumente' ? 'active' : '', 'aria-selected': musTab === 'instrumente' ? 'true' : 'false', onclick: () => {
      musTab = 'instrumente'; localStorage.setItem('schulplaner.musictab', 'instrumente');
      if (typeof song !== 'undefined' && song.on) songStop();
      renderMusic(); window.scrollTo({ top: 0 });
    } }, '🎸 Instrumente');
    tabs.insertBefore(btn, tabs.children[1] || null);
    if (musTab === 'instrumente') tabs.querySelectorAll('button').forEach((b) => { if (b !== btn) { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); } });
    const card = mi3Card(); card.hidden = musTab !== 'instrumente';
    box.append(card);
    // Im Spielen-Tab: Instrumente gut sichtbar direkt unter dem Klavier-Umschalter
    const pianoCard = box.querySelector('.music-card');
    if (pianoCard && musTab === 'spielen') {
      const strip = el('div', { class: 'mi3-strip' }, el('span', { class: 'muted small' }, 'Mehr Instrumente mit eigener Oberfläche:'),
        el('div', { class: 'mi3-strip-row' }, Object.entries(MI3_DEFS).map(([k, d]) => el('button', { title: d.name, onclick: () => { mi3.cur = k; mi3Save(); musTab = 'instrumente'; localStorage.setItem('schulplaner.musictab', 'instrumente'); if (song.on) songStop(); renderMusic(); window.scrollTo({ top: 0 }); } }, el('span', {}, d.ic), el('small', {}, d.name)))));
      pianoCard.querySelector('.mus-instr')?.after(strip);
    }
  };
})();
