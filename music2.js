/* Musik 2: Bereiche (Spielen, Üben, Schreiben, Werkzeuge), Lieder mitspielen, Gehörtraining, Musik-Wissen */

/* --- Lieder zum Mitspielen (alle gemeinfrei) --- */
const SONGS = [
  { id: 'entchen', name: 'Alle meine Entchen', lvl: 1, tempo: 110, notes: "c' d' e' f' | g'/2 g'/2 | a' a' a' a' | g'/1 | a' a' a' a' | g'/1 | f' f' f' f' | e'/2 e'/2 | d' d' d' d' | c'/1" },
  { id: 'haenschen', name: 'Hänschen klein', lvl: 1, tempo: 120, notes: "g' e' e'/2 | f' d' d'/2 | c' d' e' f' | g' g' g'/2 | g' e' e'/2 | f' d' d'/2 | c' e' g' g' | c'/1 | d' d' d' d' | d' e' f'/2 | e' e' e' e' | e' f' g'/2 | g' e' e'/2 | f' d' d'/2 | c' e' g' g' | c'/1" },
  { id: 'weihnachtsmann', name: 'Morgen kommt der Weihnachtsmann', lvl: 1, tempo: 110, notes: "c' c' g' g' | a' a' g'/2 | f' f' e' e' | d' d' c'/2 | g' g' f' f' | e' e' d'/2 | g' g' f' f' | e' e' d'/2 | c' c' g' g' | a' a' g'/2 | f' f' e' e' | d' d' c'/2" },
  { id: 'jakob', name: 'Bruder Jakob', lvl: 2, tempo: 110, notes: "c' d' e' c' | c' d' e' c' | e' f' g'/2 | e' f' g'/2 | g'/8 a'/8 g'/8 f'/8 e' c' | g'/8 a'/8 g'/8 f'/8 e' c' | c' g c'/2 | c' g c'/2" },
  { id: 'freude', name: 'Ode an die Freude (Beethoven)', lvl: 2, tempo: 112, notes: "e' e' f' g' | g' f' e' d' | c' c' d' e' | e'. d'/8 d'/2 | e' e' f' g' | g' f' e' d' | c' c' d' e' | d'. c'/8 c'/2" },
  { id: 'jingle', name: 'Jingle Bells', lvl: 2, tempo: 130, notes: "e' e' e'/2 | e' e' e'/2 | e' g' c'. d'/8 | e'/1 | f' f' f'. f'/8 | f' e' e' e'/8 e'/8 | e' d' d' e' | d'/2 g'/2 | e' e' e'/2 | e' e' e'/2 | e' g' c'. d'/8 | e'/1 | f' f' f' f' | f' e' e' e'/8 e'/8 | g' g' f' d' | c'/1" },
  { id: 'stille', name: 'Stille Nacht', lvl: 3, tempo: 90, notes: "g'. a'/8 g' e'/2. | g'. a'/8 g' e'/2. | d''/2 d'' h'/2. | c''/2 c'' g'/2. | a'/2 a' c''. h'/8 a' | g'. a'/8 g' e'/2. | a'/2 a' c''. h'/8 a' | g'. a'/8 g' e'/2. | d''/2 d'' f''. d''/8 h' | c''/2. e''/2. | c''. g'/8 e' g'. f'/8 d' | c'/2." },
];
const song = (() => { let s = {}; try { s = JSON.parse(localStorage.getItem('schulplaner.songplay')) || {}; } catch (e) { s = {}; } return { id: s.id || 'entchen', stars: s.stars || {}, pos: 0, miss: 0, on: false, done: false, listening: false }; })();
const songSave = () => localStorage.setItem('schulplaner.songplay', JSON.stringify({ id: song.id, stars: song.stars }));
const songCur = () => SONGS.find((s) => s.id === song.id) || SONGS[0];
const songItems = () => parseWritten(songCur().notes);
// Index der nächsten zu spielenden Note (Taktstriche und Pausen überspringen)
function songNextIdx(items, from) { let i = from; while (i < items.length && (items[i].bar || items[i].rest)) i++; return i; }
let songUi = null;
function songMark() {
  $$('#music-main .pk.next').forEach((b) => b.classList.remove('next'));
  if (!song.on || song.done) return;
  const items = songItems(), it = items[song.pos];
  if (it) $(`#music-main .pk[data-m="${it.m}"]`)?.classList.add('next');
}
// Klavier so verschieben, dass das ganze Lied draufpasst
function songFitPiano() {
  const ms = songItems().filter((x) => x.m).map((x) => x.m), lo = Math.min(...ms), hi = Math.max(...ms);
  let start = Math.floor(lo / 12) * 12;
  if (hi > start + 24) start = Math.max(24, hi - 24 - (hi % 12 ? 0 : 0));
  start = Math.min(72, Math.max(24, start));
  if (mus.start !== start) { mus.start = start; saveMus(); return true; }
  return false;
}
function songHit(m) {
  if (!song.on || song.done || song.listening) return;
  const items = songItems(), it = items[song.pos];
  if (!it) return;
  if (m === it.m) {
    song.pos = songNextIdx(items, song.pos + 1);
    if (song.pos >= items.length) songFinish();
  } else { song.miss++; buzz?.([15, 30, 15]); songUi?.flash(); }
  songUi?.draw(); songMark();
}
function songFinish() {
  song.done = true;
  const st = song.miss === 0 ? 3 : song.miss <= 3 ? 2 : 1;
  const prev = song.stars[song.id] || 0;
  if (st > prev) song.stars[song.id] = st;
  songSave();
  if (typeof earn === 'function') earn(st + 1, `Lied gespielt: ${songCur().name}`, null);
  if (st >= 2 && prev < st && typeof earnTrophy === 'function') earnTrophy(st - 1, 'Lied am Klavier');
  if (st === 3) confetti?.(70);
}
function songCard() {
  const staff = el('div', { class: 'staff-wrap song-staff' }), info = el('div', { class: 'song-info' });
  const sel = el('select', { class: 'song-sel', onchange: (e) => { song.id = e.target.value; songSave(); songStop(); if (songFitPiano()) renderMusic(); else { songUi.draw(); } } },
    SONGS.map((s) => el('option', { value: s.id, selected: s.id === song.id ? '' : null }, `${'★'.repeat(song.stars[s.id] || 0) || '☆'} ${s.name} · ${['', 'leicht', 'mittel', 'schwer'][s.lvl]}`)));
  const card = el('div', { class: 'card song-card' });
  const startBtn = el('button', { class: 'btn primary small-btn', onclick: () => { writtenTimer.forEach(clearTimeout); song.listening = false; song.on = true; song.done = false; song.miss = 0; song.pos = songNextIdx(songItems(), 0); songFitPiano(); renderMusic(); $('#music-main .song-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }, '🎹 Mitspielen');
  const listenBtn = el('button', { class: 'btn small-btn', onclick: () => {
    const items = songItems(); song.listening = true; const old = comp.tempo; comp.tempo = songCur().tempo;
    playWritten(items, (i) => { staff.innerHTML = writtenSvg(items, 'violin', i); if (i < 0) { song.listening = false; songUi.draw(); } });
    comp.tempo = old;
  } }, '🔊 Anhören');
  const stopBtn = el('button', { class: 'btn small-btn', onclick: () => { songStop(); renderMusic(); } }, '■ Stopp');
  songUi = {
    draw() {
      const items = songItems();
      staff.innerHTML = writtenSvg(items, 'violin', song.on && !song.done ? song.pos : -1);
      // aktuelle Note ins Bild scrollen
      const svg = staff.querySelector('svg'); if (svg && song.on) { const w = svg.getBoundingClientRect().width, n = items.length || 1; staff.scrollLeft = Math.max(0, (song.pos / n) * w - staff.clientWidth / 2); }
      const total = items.filter((x) => x.m).length, done = items.slice(0, song.pos).filter((x) => x.m).length;
      if (song.done) {
        const st = song.miss === 0 ? 3 : song.miss <= 3 ? 2 : 1;
        info.replaceChildren(el('b', {}, `${'⭐'.repeat(st)} Geschafft!`), el('span', { class: 'muted' }, song.miss ? ` ${song.miss} ${song.miss === 1 ? 'falscher Ton' : 'falsche Töne'}` : ' Ohne Fehler!'));
      } else if (song.on) info.replaceChildren(el('div', { class: 'song-bar' }, el('i', { style: `width:${(done / total) * 100}%` })), el('span', { class: 'muted small' }, `Ton ${done + 1} von ${total} · Fehler: ${song.miss} · Tippe die leuchtende Taste`));
      else info.replaceChildren(el('span', { class: 'muted small' }, 'Tippe auf „Mitspielen“: Die nächste Taste leuchtet auf dem Klavier. Spielst du ohne Fehler, gibt es 3 Sterne.'));
      startBtn.textContent = song.on && !song.done ? '↻ Neu starten' : song.done ? '↻ Nochmal' : '🎹 Mitspielen';
      stopBtn.hidden = !song.on || song.done;
    },
    flash() { card.classList.remove('song-miss'); void card.offsetWidth; card.classList.add('song-miss'); },
  };
  card.append(el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '🎵 Lieder mitspielen'), sel),
    staff, info, el('div', { class: 'row gap wrap' }, startBtn, listenBtn, stopBtn));
  setTimeout(() => { songUi.draw(); songMark(); }, 0);
  return card;
}
function songStop() { song.on = false; song.done = false; song.pos = 0; song.miss = 0; song.listening = false; writtenTimer.forEach(clearTimeout); songMark(); }
// Tasten des Klaviers melden sich beim Mitspielen
if (typeof compAdd === 'function') { const _ca = compAdd; compAdd = function (m) { try { songHit(m); } catch (e) { /* egal */ } return _ca(m); }; }

/* --- Gehörtraining: Intervalle hören --- */
const EAR_LEVELS = {
  1: { n: 'Leicht', iv: [3, 4, 7, 12] },
  2: { n: 'Mittel', iv: [2, 3, 4, 5, 7, 12] },
  3: { n: 'Profi', iv: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] },
};
const ear = (() => { let s = {}; try { s = JSON.parse(localStorage.getItem('schulplaner.ear')) || {}; } catch (e) { s = {}; } return { lvl: s.lvl || 1, best: s.best || 0, n: 0, right: 0, q: null, locked: false, done: false, last: null }; })();
const earSave = () => localStorage.setItem('schulplaner.ear', JSON.stringify({ lvl: ear.lvl, best: ear.best }));
const EAR_ROUND = 10;
function earNext() {
  const ivs = EAR_LEVELS[ear.lvl].iv;
  let iv; do { iv = ivs[Math.floor(Math.random() * ivs.length)]; } while (ivs.length > 1 && iv === ear.last);
  ear.last = iv;
  const root = 55 + Math.floor(Math.random() * 12);
  const others = ivs.filter((x) => x !== iv).sort(() => Math.random() - 0.5).slice(0, 3);
  ear.q = { iv, root, opts: [iv, ...others].sort((a, b) => a - b) };
  ear.locked = false;
}
function earPlay(both = true) {
  const q = ear.q; if (!q) return;
  playMidi(q.root, 0.9); setTimeout(() => playMidi(q.root + q.iv, 0.9), 650);
  if (both) setTimeout(() => { playMidi(q.root, 1.3); playMidi(q.root + q.iv, 1.3); }, 1450);
}
function earCard() {
  const card = el('div', { class: 'card nq-card ear-card' });
  const draw = () => {
    const lvSeg = el('div', { class: 'segmented small-seg' }, Object.entries(EAR_LEVELS).map(([k, v]) => el('button', { class: String(ear.lvl) === k ? 'active' : '', onclick: () => { ear.lvl = Number(k); earSave(); ear.n = 0; ear.right = 0; ear.done = false; earNext(); draw(); } }, v.n)));
    const head = el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '👂 Gehörtraining'), lvSeg);
    if (ear.done) {
      const t = ear.right >= 9 ? 2 : ear.right >= 7 ? 1 : 0;
      card.replaceChildren(head, el('div', { class: 'ear-res' }, el('div', { class: 'geo-res-score' }, `${ear.right}/${EAR_ROUND}`), el('p', {}, ear.right >= 9 ? 'Super Ohren! 🦊' : ear.right >= 6 ? 'Gut gehört!' : 'Weiter üben, das wird!'),
        t ? el('p', { class: 'fq-troph' }, `+${t} 🏆 für die Spiele-Ecke`) : el('p', { class: 'muted small' }, 'Ab 7 richtigen gibt es 🏆.'),
        el('button', { class: 'btn primary', onclick: () => { ear.n = 0; ear.right = 0; ear.done = false; earNext(); draw(); earPlay(); } }, '↻ Nochmal')));
      return;
    }
    if (!ear.q) earNext();
    const q = ear.q, fb = el('div', { class: 'nq-fb' });
    const opts = el('div', { class: 'geo-opts' }, q.opts.map((iv) => el('button', { class: 'geo-opt', onclick: (e) => {
      if (ear.locked) return; ear.locked = true; ear.n++;
      const ok = iv === q.iv;
      if (ok) { ear.right++; buzz?.(8); } else buzz?.([20, 40, 20]);
      e.currentTarget.classList.add(ok ? 'ok' : 'bad');
      if (!ok) $$('.geo-opt', opts).find((b) => b.dataset.iv === String(q.iv))?.classList.add('ok');
      fb.textContent = ok ? `Richtig! ${INTERVALS[q.iv]} (${q.iv} Halbtöne).` : `Das war die ${INTERVALS[q.iv]} (${q.iv} Halbtöne). Hör sie dir nochmal an.`;
      fb.className = `nq-fb ${ok ? 'ok' : 'bad'}`;
      if (!ok) earPlay(false);
      setTimeout(() => {
        if (!card.isConnected) return;
        if (ear.n >= EAR_ROUND) {
          ear.done = true; if (ear.right > ear.best) { ear.best = ear.right; earSave(); }
          const t = ear.right >= 9 ? 2 : ear.right >= 7 ? 1 : 0;
          if (t && typeof earnTrophy === 'function') earnTrophy(t, 'Gehörtraining');
          if (typeof earn === 'function') earn(ear.right >= 7 ? 3 : 1, 'Gehörtraining', null);
          draw();
        } else { earNext(); draw(); earPlay(); }
      }, ok ? 1100 : 2400);
    }, 'data-iv': String(iv) }, INTERVALS[iv])));
    card.replaceChildren(head,
      el('p', { class: 'muted small' }, 'Du hörst zwei Töne nacheinander und dann zusammen. Wie groß ist der Abstand? Tipp: Große Terz = Anfang von „Oh when the saints“, Quarte = „Oh Tannenbaum“, Quinte = „Morgen kommt der Weihnachtsmann“ (c–c–g).'),
      el('div', { class: 'ear-play' }, el('button', { class: 'btn primary', onclick: () => earPlay() }, '🔊 Anhören'), el('span', { class: 'muted small' }, `Frage ${Math.min(ear.n + 1, EAR_ROUND)}/${EAR_ROUND} · ✓ ${ear.right} · 🏆 Rekord ${ear.best}/${EAR_ROUND}`)),
      opts, fb);
  };
  draw();
  return card;
}

/* --- Musik-Wissen: 10 Fragen pro Runde, ohne Wiederholung --- */
// [Frage, richtige Antwort, [3 falsche], Erklärung]
const MUS_QS = [
  ['Wie viele Viertelnoten dauern so lang wie eine ganze Note?', '4', ['2', '3', '8'], 'Ganze = 4 Viertel.'],
  ['Wie viele Achtelnoten dauern so lang wie eine halbe Note?', '4', ['2', '6', '8'], 'Halbe = 2 Viertel = 4 Achtel.'],
  ['Wie viele Achtelnoten passen in eine ganze Note?', '8', ['4', '6', '16'], 'Ganze = 4 Viertel = 8 Achtel.'],
  ['Ein Punkt hinter einer Note verlängert sie um …', 'die Hälfte ihres Werts', ['das Doppelte', 'genau einen Schlag', 'ein Viertel ihres Werts'], 'Punktierte Viertel = Viertel + Achtel.'],
  ['Wie viele Viertel dauert eine punktierte halbe Note?', '3', ['2', '4', '5'], 'Halbe (2) + die Hälfte davon (1) = 3.'],
  ['Wie viele Schläge hat ein 3/4-Takt?', '3', ['2', '4', '6'], 'Die obere Zahl sagt, wie viele Schläge ein Takt hat.'],
  ['Welcher Takt ist typisch für einen Walzer?', '3/4-Takt', ['4/4-Takt', '2/4-Takt', '5/4-Takt'], 'Walzer: „Eins-zwei-drei, eins-zwei-drei“.'],
  ['Was sagt die obere Zahl einer Taktangabe wie 4/4?', 'Wie viele Schläge ein Takt hat', ['Wie schnell man spielt', 'Wie laut man spielt', 'In welcher Tonart das Stück ist'], 'Die untere Zahl sagt, welcher Notenwert ein Schlag ist.'],
  ['Wie heißt der Strich, der Takte voneinander trennt?', 'Taktstrich', ['Notenhals', 'Fähnchen', 'Balken'], 'Am Ende des Stücks steht ein doppelter Schlussstrich.'],
  ['Wie heißt ein Bogen zwischen zwei gleich hohen Noten, der sie zu einem Ton verbindet?', 'Haltebogen', ['Fermate', 'Crescendo', 'Triole'], 'Der zweite Ton wird nicht neu angeschlagen.'],
  ['Was bedeutet eine Fermate (𝄐) über einer Note?', 'Den Ton länger aushalten', ['Sehr leise spielen', 'Den Ton wiederholen', 'Schneller werden'], 'Wie lange, entscheidet oft der Dirigent.'],
  ['Wie heißen drei Achtel, die in der Zeit von zwei Achteln gespielt werden?', 'Triole', ['Synkope', 'Fermate', 'Akkord'], 'Über ihnen steht eine kleine 3.'],
  ['Was ist eine Synkope?', 'Eine Betonung auf einer sonst unbetonten Zählzeit', ['Eine lange Pause', 'Ein sehr hoher Ton', 'Ein Schlusszeichen'], 'Synkopen machen Musik „groovig“, z. B. im Jazz und Pop.'],
  ['Was ist ein Auftakt?', 'Ein unvollständiger Takt am Anfang', ['Das Stimmen der Instrumente', 'Der erste Ton eines Akkords', 'Ein schneller Schluss'], 'Viele Lieder beginnen mit Auftakt, z. B. „Alle Jahre wieder“.'],
  ['Welches Zeichen erhöht einen Ton um einen Halbton?', 'Kreuz (♯)', ['Be (♭)', 'Auflösungszeichen (♮)', 'Fermate'], 'Aus c wird cis.'],
  ['Welches Zeichen erniedrigt einen Ton um einen Halbton?', 'Be (♭)', ['Kreuz (♯)', 'Auflösungszeichen (♮)', 'Punkt'], 'Aus e wird es.'],
  ['Welches Zeichen hebt ein ♯ oder ♭ wieder auf?', 'Auflösungszeichen (♮)', ['Doppelkreuz', 'Fermate', 'Wiederholungszeichen'], 'Danach gilt wieder der Stammton.'],
  ['Wie lange gilt ein Vorzeichen, das direkt vor einer Note steht?', 'Bis zum Ende des Takts', ['Nur für diese eine Note', 'Für das ganze Stück', 'Bis zur nächsten Pause'], 'Im nächsten Takt gilt es nicht mehr.'],
  ['Wie heißt der Ton c mit einem ♯?', 'cis', ['ces', 'des', 'cs'], 'Kreuz = Endung -is.'],
  ['Wie heißt der Ton e mit einem ♭?', 'es', ['eis', 'ees', 'des'], 'Be = Endung -es, bei e und a nur -s.'],
  ['Wie heißt der Ton h mit einem ♭?', 'b', ['hes', 'as', 'bes'], 'Eine deutsche Besonderheit: h mit ♭ heißt b.'],
  ['Wie heißt der Ton a mit einem ♭?', 'as', ['aes', 'ais', 'es'], 'Wie bei e: nur ein -s.'],
  ['Wie heißt der Ton f mit einem ♯?', 'fis', ['fes', 'ges', 'fs'], 'Kreuz = Endung -is.'],
  ['Welcher Ton liegt einen Halbton über e?', 'f', ['fis', 'es', 'd'], 'Zwischen e und f liegt keine schwarze Taste.'],
  ['Welcher Ton liegt einen Halbton über h?', 'c', ['cis', 'b', 'a'], 'Zwischen h und c liegt keine schwarze Taste.'],
  ['Wie viele Halbtonschritte hat eine Oktave?', '12', ['7', '8', '10'], '7 weiße und 5 schwarze Tasten.'],
  ['Welche Dur-Tonart hat keine Vorzeichen?', 'C-Dur', ['G-Dur', 'F-Dur', 'D-Dur'], 'Nur weiße Tasten. a-Moll hat auch keine.'],
  ['Wie viele Vorzeichen hat G-Dur?', 'Ein Kreuz (fis)', ['Zwei Kreuze', 'Ein Be', 'Keine'], 'Jede Quinte höher kommt ein Kreuz dazu.'],
  ['Welches Vorzeichen hat F-Dur?', 'Ein Be (b)', ['Ein Kreuz (fis)', 'Zwei Kreuze', 'Keins'], 'Statt h spielt man b.'],
  ['Wie viele Kreuze hat D-Dur?', '2', ['1', '3', '4'], 'fis und cis.'],
  ['Welche Molltonart ist die Parallele zu C-Dur?', 'a-Moll', ['c-Moll', 'e-Moll', 'd-Moll'], 'Die Paralleltonart liegt eine kleine Terz tiefer.'],
  ['Welche Molltonart ist die Parallele zu G-Dur?', 'e-Moll', ['g-Moll', 'h-Moll', 'd-Moll'], 'Eine kleine Terz unter g liegt e.'],
  ['Welche Molltonart ist die Parallele zu F-Dur?', 'd-Moll', ['f-Moll', 'a-Moll', 'g-Moll'], 'Eine kleine Terz unter f liegt d.'],
  ['Woraus besteht ein Dur-Dreiklang (von unten)?', 'Große Terz + kleine Terz', ['Kleine Terz + große Terz', 'Zwei große Terzen', 'Zwei kleine Terzen'], 'Dur klingt hell und fröhlich.'],
  ['Woraus besteht ein Moll-Dreiklang (von unten)?', 'Kleine Terz + große Terz', ['Große Terz + kleine Terz', 'Zwei große Terzen', 'Quarte + Terz'], 'Moll klingt eher traurig.'],
  ['Welche Töne hat der C-Dur-Dreiklang?', 'c – e – g', ['c – es – g', 'c – f – a', 'c – e – gis'], 'Grundton, Terz und Quinte.'],
  ['Welche Töne hat der a-Moll-Dreiklang?', 'a – c – e', ['a – cis – e', 'a – c – es', 'a – d – f'], 'Kleine Terz a–c, große Terz c–e.'],
  ['Welche Töne hat der G-Dur-Dreiklang?', 'g – h – d', ['g – b – d', 'g – c – e', 'g – h – dis'], 'Große Terz g–h, kleine Terz h–d.'],
  ['Wie heißt das Intervall von c nach g?', 'Reine Quinte', ['Reine Quarte', 'Große Terz', 'Große Sexte'], '7 Halbtöne.'],
  ['Wie heißt das Intervall von c nach e?', 'Große Terz', ['Kleine Terz', 'Reine Quarte', 'Große Sekunde'], '4 Halbtöne.'],
  ['Wie heißt das Intervall von c nach f?', 'Reine Quarte', ['Reine Quinte', 'Große Terz', 'Tritonus'], '5 Halbtöne.'],
  ['Wie heißt das Intervall von c nach c′ (eine Oktave höher)?', 'Oktave', ['Septime', 'None', 'Prime'], '12 Halbtöne, lateinisch „die Achte“.'],
  ['Wo liegen die Halbtonschritte in einer Dur-Tonleiter?', 'Zwischen der 3./4. und 7./8. Stufe', ['Zwischen der 2./3. und 5./6. Stufe', 'Zwischen der 1./2. und 4./5. Stufe', 'Zwischen der 3./4. und 6./7. Stufe'], 'In C-Dur: e–f und h–c.'],
  ['Welcher Notenschlüssel wird für hohe Töne benutzt?', 'Violinschlüssel', ['Bassschlüssel', 'Altschlüssel', 'Tenorschlüssel'], 'Er heißt auch G-Schlüssel.'],
  ['Wie heißt der Violinschlüssel noch?', 'G-Schlüssel', ['F-Schlüssel', 'C-Schlüssel', 'D-Schlüssel'], 'Er umkreist die Linie des Tons g′.'],
  ['Wie heißt der Bassschlüssel noch?', 'F-Schlüssel', ['G-Schlüssel', 'C-Schlüssel', 'E-Schlüssel'], 'Seine zwei Punkte umschließen die Linie des Tons f.'],
  ['Wie viele Linien hat ein Notensystem?', '5', ['4', '6', '3'], 'Fünf Linien und vier Zwischenräume.'],
  ['Wie heißen die kurzen Linien für Töne über oder unter dem Notensystem?', 'Hilfslinien', ['Taktstriche', 'Notenhälse', 'Balken'], 'Das c′ im Violinschlüssel braucht eine Hilfslinie.'],
  ['Was bedeutet „p“ (piano)?', 'Leise', ['Laut', 'Langsam', 'Schnell'], 'Italienisch „piano“ = leise.'],
  ['Was bedeutet „f“ (forte)?', 'Laut', ['Leise', 'Schnell', 'Gebunden'], 'Italienisch „forte“ = stark.'],
  ['Was bedeutet „pp“ (pianissimo)?', 'Sehr leise', ['Sehr laut', 'Mittelleise', 'Sehr langsam'], 'Doppelt piano.'],
  ['Was bedeutet „ff“ (fortissimo)?', 'Sehr laut', ['Sehr leise', 'Sehr schnell', 'Mittellaut'], 'Doppelt forte.'],
  ['Was bedeutet „mf“ (mezzoforte)?', 'Mittellaut', ['Mittelschnell', 'Sehr laut', 'Leise'], '„Mezzo“ = halb.'],
  ['Was bedeutet „crescendo“?', 'Lauter werden', ['Leiser werden', 'Schneller werden', 'Langsamer werden'], 'Zeichen: eine sich öffnende Gabel <.'],
  ['Was bedeutet „decrescendo“ oder „diminuendo“?', 'Leiser werden', ['Lauter werden', 'Schneller werden', 'Kurz spielen'], 'Zeichen: eine sich schließende Gabel >.'],
  ['Was bedeutet die Tempoangabe „Allegro“?', 'Schnell, fröhlich', ['Langsam', 'Sehr langsam', 'Gehend'], 'Italienisch „allegro“ = heiter.'],
  ['Was bedeutet die Tempoangabe „Adagio“?', 'Langsam', ['Schnell', 'Sehr schnell', 'Lauter werden'], 'Ruhig und getragen.'],
  ['Was bedeutet die Tempoangabe „Andante“?', 'Gehend, mäßig langsam', ['Sehr schnell', 'Sehr langsam', 'Immer schneller'], 'Italienisch „andare“ = gehen.'],
  ['Was bedeutet die Tempoangabe „Presto“?', 'Sehr schnell', ['Langsam', 'Gehend', 'Leise'], 'Noch schneller als Allegro.'],
  ['Was bedeutet „ritardando“ (rit.)?', 'Langsamer werden', ['Schneller werden', 'Lauter werden', 'Leiser werden'], 'Oft am Ende eines Stücks.'],
  ['Was bedeutet „accelerando“?', 'Schneller werden', ['Langsamer werden', 'Leiser werden', 'Kurz spielen'], 'Wie „accelerate“ auf Englisch.'],
  ['Was gibt „BPM“ beim Metronom an?', 'Schläge pro Minute', ['Lautstärke', 'Takte pro Stück', 'Tonhöhe'], 'Beats per minute.'],
  ['Was bedeutet „staccato“?', 'Kurz und abgestoßen', ['Gebunden', 'Sehr laut', 'Langsam'], 'Zeichen: ein Punkt über oder unter der Note.'],
  ['Was bedeutet „legato“?', 'Gebunden spielen', ['Kurz und abgestoßen', 'Sehr leise', 'Schneller werden'], 'Die Töne gehen ohne Lücke ineinander über.'],
  ['Zu welcher Instrumentengruppe gehört die Geige?', 'Streichinstrumente', ['Holzblasinstrumente', 'Blechblasinstrumente', 'Schlaginstrumente'], 'Sie wird mit einem Bogen gestrichen.'],
  ['Zu welcher Gruppe gehört die Querflöte, obwohl sie aus Metall ist?', 'Holzblasinstrumente', ['Blechblasinstrumente', 'Streichinstrumente', 'Tasteninstrumente'], 'Früher war sie aus Holz, und der Ton entsteht an einer Kante, nicht durch die Lippen.'],
  ['Zu welcher Gruppe gehört das Saxofon?', 'Holzblasinstrumente', ['Blechblasinstrumente', 'Streichinstrumente', 'Schlaginstrumente'], 'Es hat ein Rohrblatt aus Schilf.'],
  ['Zu welcher Gruppe gehört die Trompete?', 'Blechblasinstrumente', ['Holzblasinstrumente', 'Streichinstrumente', 'Zupfinstrumente'], 'Der Ton entsteht durch die schwingenden Lippen.'],
  ['Welches Blechblasinstrument hat einen Zug statt Ventilen?', 'Posaune', ['Trompete', 'Tuba', 'Horn'], 'Mit dem Zug ändert man die Tonhöhe.'],
  ['Welches ist das größte Streichinstrument im Orchester?', 'Kontrabass', ['Cello', 'Bratsche', 'Geige'], 'Man spielt ihn im Stehen oder auf einem hohen Hocker.'],
  ['Zu welcher Gruppe gehört die Pauke?', 'Schlaginstrumente', ['Blechblasinstrumente', 'Streichinstrumente', 'Tasteninstrumente'], 'Pauken kann man sogar stimmen.'],
  ['Wie viele Saiten hat eine normale Gitarre?', '6', ['4', '5', '8'], 'Von tief nach hoch: E A D G H E.'],
  ['Wie viele Saiten hat eine Geige?', '4', ['3', '5', '6'], 'G, D, A und E.'],
  ['Wie viele Tasten hat ein normales Klavier?', '88', ['61', '76', '100'], '52 weiße und 36 schwarze.'],
  ['Wie heißt die Person, die ein Orchester leitet?', 'Dirigent oder Dirigentin', ['Komponist oder Komponistin', 'Solist oder Solistin', 'Kapellmeister der Pauken'], 'Mit dem Taktstock gibt sie Tempo und Einsätze.'],
  ['Wie heißt die höchste Frauenstimme?', 'Sopran', ['Alt', 'Tenor', 'Bass'], 'Im Chor: Sopran, Alt, Tenor, Bass.'],
  ['Wie heißt die tiefste Männerstimme?', 'Bass', ['Tenor', 'Alt', 'Sopran'], 'Im Chor: Sopran, Alt, Tenor, Bass.'],
  ['Wie heißt die hohe Männerstimme?', 'Tenor', ['Bass', 'Sopran', 'Alt'], 'Im Chor: Sopran, Alt, Tenor, Bass.'],
  ['Wie nennt man eine Gruppe aus vier Musikern?', 'Quartett', ['Trio', 'Duett', 'Quintett'], 'Zwei = Duo, drei = Trio, fünf = Quintett.'],
  ['Wie nennt man eine Gruppe aus drei Musikern?', 'Trio', ['Duo', 'Quartett', 'Sextett'], 'Lateinisch „tres“ = drei.'],
  ['Wer komponierte „Für Elise“?', 'Ludwig van Beethoven', ['Wolfgang Amadeus Mozart', 'Johann Sebastian Bach', 'Joseph Haydn'], 'Eines der bekanntesten Klavierstücke.'],
  ['Wer komponierte die Oper „Die Zauberflöte“?', 'Wolfgang Amadeus Mozart', ['Ludwig van Beethoven', 'Richard Wagner', 'Giuseppe Verdi'], 'Uraufgeführt 1791 in Wien.'],
  ['In welcher Stadt wurde Beethoven geboren?', 'Bonn', ['Wien', 'Salzburg', 'Leipzig'], 'Geboren 1770, später lebte er in Wien.'],
  ['In welcher Stadt wurde Mozart geboren?', 'Salzburg', ['Wien', 'Bonn', 'Prag'], 'Geboren 1756.'],
  ['Zu welcher Epoche gehört Johann Sebastian Bach?', 'Barock', ['Klassik', 'Romantik', 'Renaissance'], 'Barock: ungefähr 1600 bis 1750.'],
  ['Zu welcher Epoche gehört Mozart?', 'Klassik', ['Barock', 'Romantik', 'Mittelalter'], 'Wiener Klassik: Haydn, Mozart, Beethoven.'],
  ['Wer komponierte „Die vier Jahreszeiten“?', 'Antonio Vivaldi', ['Johann Sebastian Bach', 'Georg Friedrich Händel', 'Wolfgang Amadeus Mozart'], 'Vier Violinkonzerte aus dem Barock.'],
  ['Was passierte mit Beethovens Gehör im Laufe seines Lebens?', 'Er wurde taub', ['Er hörte immer besser', 'Er hörte nur noch hohe Töne', 'Nichts, es blieb gleich'], 'Trotzdem komponierte er weiter, z. B. die 9. Sinfonie.'],
  ['Aus welcher Sinfonie stammt die „Ode an die Freude“?', 'Beethovens 9. Sinfonie', ['Mozarts Zauberflöte', 'Vivaldis Vier Jahreszeiten', 'Bachs Weihnachtsoratorium'], 'Heute ist sie die Hymne der Europäischen Union.'],
  ['Wer komponierte das Ballett „Der Nussknacker“?', 'Peter Tschaikowsky', ['Wolfgang Amadeus Mozart', 'Johann Strauss', 'Johann Sebastian Bach'], 'Es wird oft an Weihnachten aufgeführt.'],
  ['Wer komponierte den Walzer „An der schönen blauen Donau“?', 'Johann Strauss (Sohn)', ['Wolfgang Amadeus Mozart', 'Joseph Haydn', 'Franz Schubert'], 'Er heißt auch „Walzerkönig“.'],
  ['Von wem stammt die Melodie der deutschen Nationalhymne?', 'Joseph Haydn', ['Ludwig van Beethoven', 'Wolfgang Amadeus Mozart', 'Johann Sebastian Bach'], 'Ursprünglich das „Kaiserlied“ von 1797.'],
  ['Welcher Komponist gehört zur Romantik?', 'Frédéric Chopin', ['Johann Sebastian Bach', 'Antonio Vivaldi', 'Georg Friedrich Händel'], 'Die anderen drei gehören zum Barock.'],
  ['Was ist eine Oper?', 'Ein Theaterstück, in dem gesungen wird', ['Ein Stück nur für Klavier', 'Ein Tanz im 3/4-Takt', 'Ein Lied ohne Text'], 'Mit Orchester, Sängern und Bühnenbild.'],
  ['Was ist eine Sinfonie?', 'Ein großes Werk für Orchester, meist in mehreren Sätzen', ['Ein Lied für eine Stimme', 'Ein Stück für Klavier allein', 'Ein Kirchenlied ohne Instrumente'], 'Meist vier Sätze.'],
  ['Was ist ein Kanon?', 'Mehrere Stimmen singen dieselbe Melodie zeitversetzt', ['Alle singen gleichzeitig dasselbe', 'Ein Stück nur für Trommeln', 'Ein Lied ohne Melodie'], 'Zum Beispiel „Bruder Jakob“.'],
  ['Was ist ein Refrain?', 'Der Teil eines Lieds, der sich immer wiederholt', ['Die erste Strophe', 'Das Vorspiel', 'Der letzte Ton'], 'Auch Kehrvers genannt.'],
  ['Was bedeuten die Zeichen 𝄆 … 𝄇 in Noten?', 'Diesen Teil wiederholen', ['Hier leiser spielen', 'Hier ist das Stück zu Ende', 'Hier eine Pause machen'], 'Wiederholungszeichen.'],
];
const mq = { n: 0, right: 0, score: 0, q: null, seen: [], locked: false, done: false };
function mqNew() {
  const make = () => { const [text, ans, wrong, info] = MUS_QS[Math.floor(Math.random() * MUS_QS.length)]; return { text, ans, info, opts: [ans, ...wrong].sort(() => Math.random() - 0.5) }; };
  let got = null; try { got = qhPick('mus:wissen', make, (x) => x.text, mq.seen); } catch (e) { got = null; }
  if (!got) { const q = make(); got = { q, key: q.text }; }
  mq.seen.push(got.key); mq.q = got.q; mq.locked = false; mq.t0 = Date.now();
}
function musQuizCard() {
  const card = el('div', { class: 'card nq-card mq-card' });
  const best = () => Number(localStorage.getItem('schulplaner.musquiz.best') || 0);
  const restart = () => { mq.n = 0; mq.right = 0; mq.score = 0; mq.seen = []; mq.done = false; mqNew(); draw(); };
  const draw = () => {
    const head = el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '🧠 Musik-Wissen'), el('span', { class: 'muted small' }, mq.done ? '' : `Frage ${Math.min(mq.n + 1, FQ_ROUND)}/${FQ_ROUND} · ⭐ ${mq.score}`));
    if (mq.done) {
      const t = mq.right >= 9 ? 3 : mq.right >= 7 ? 2 : mq.right >= 5 ? 1 : 0;
      card.replaceChildren(head, el('div', { class: 'ear-res' }, el('div', { class: 'geo-res-score' }, String(mq.score), el('span', {}, ' Punkte')), el('p', {}, `${mq.right} von ${FQ_ROUND} richtig · Rekord ${best()}`),
        t ? el('p', { class: 'fq-troph' }, `+${t} 🏆 für die Spiele-Ecke`) : el('p', { class: 'muted small' }, 'Ab 5 richtigen gibt es 🏆.'),
        el('button', { class: 'btn primary', onclick: restart }, '↻ Nochmal spielen')));
      return;
    }
    if (!mq.q) mqNew();
    const q = mq.q, fb = el('div', { class: 'nq-fb' });
    const opts = el('div', { class: 'geo-opts one-col' }, q.opts.map((o) => el('button', { class: 'geo-opt', onclick: (e) => {
      if (mq.locked) return; mq.locked = true; mq.n++;
      const ok = o === q.ans;
      if (ok) { mq.right++; mq.score += 10 + Math.max(0, 5 - Math.floor((Date.now() - mq.t0) / 2000)); buzz?.(8); } else buzz?.([20, 40, 20]);
      e.currentTarget.classList.add(ok ? 'ok' : 'bad');
      if (!ok) $$('.geo-opt', opts).find((b) => b.textContent === q.ans)?.classList.add('ok');
      fb.textContent = (ok ? 'Richtig! ' : 'Leider nicht. ') + q.info; fb.className = `nq-fb ${ok ? 'ok' : 'bad'}`;
      setTimeout(() => {
        if (!card.isConnected) return;
        if (mq.n >= FQ_ROUND) {
          mq.done = true;
          if (mq.score > best()) localStorage.setItem('schulplaner.musquiz.best', String(mq.score));
          const t = mq.right >= 9 ? 3 : mq.right >= 7 ? 2 : mq.right >= 5 ? 1 : 0;
          if (t && typeof earnTrophy === 'function') earnTrophy(t, 'Musik-Wissen');
          if (typeof earn === 'function') earn(mq.score >= 120 ? 6 : mq.score >= 80 ? 4 : 2, `Musik-Wissen: ${mq.score} Punkte`, null);
        } else mqNew();
        draw();
      }, ok ? 1300 : 2800);
    } }, o)));
    card.replaceChildren(head, el('p', { class: 'mq-q' }, q.text), opts, fb);
  };
  draw();
  return card;
}

/* --- Bereiche: Musik-Seite in Tabs aufteilen --- */
const MUS_TABS = [['spielen', '🎹 Spielen'], ['ueben', '🎯 Üben'], ['schreiben', '✍️ Noten'], ['werkzeuge', '⏱️ Tools']];
let musTab = localStorage.getItem('schulplaner.musictab') || 'spielen';
(() => {
  if (typeof renderMusic !== 'function') return;
  const orig = renderMusic;
  renderMusic = function () {
    orig();
    const box = $('#music-main'); if (!box) return;
    const kids = [...box.children];
    const find = (fn) => kids.find(fn);
    const piano = find((c) => c.classList.contains('music-card'));
    const played = find((c) => c.classList.contains('music-played'));
    const nqc = find((c) => c.classList.contains('nq-card') && !c.classList.contains('tq-card'));
    const tqc = find((c) => c.classList.contains('tq-card'));
    const writer = find((c) => c.querySelector && c.querySelector('.nw-input'));
    const trans = find((c) => /Umschreiben/.test(c.querySelector('h2')?.textContent || ''));
    const met = find((c) => c.classList.contains('met-card'));
    const tips = find((c) => c.classList.contains('calc-tips'));
    const drums = find((c) => c.classList.contains('mus-drums'));
    const sc = songCard(), ec = earCard(), qc = musQuizCard();
    // Beim Mitspielen: Lied direkt über dem Klavier, gespielte Noten ausblenden
    if (played && song.on && !song.done) played.classList.add('mus-off');
    const groups = { spielen: song.on && !song.done ? [sc, piano, played, drums] : [played, piano, sc, drums], ueben: [qc, nqc, tqc, ec], schreiben: [writer, trans], werkzeuge: [met, tips] };
    const tabs = el('div', { class: 'segmented mus-tabs', role: 'tablist' }, MUS_TABS.map(([k, n]) => el('button', { role: 'tab', class: musTab === k ? 'active' : '', 'aria-selected': musTab === k ? 'true' : 'false', onclick: () => {
      musTab = k; localStorage.setItem('schulplaner.musictab', k);
      if (k !== 'spielen' && song.on) songStop();
      renderMusic(); window.scrollTo({ top: 0 });
    } }, n)));
    const order = Object.values(groups).flat().filter(Boolean);
    const rest = kids.filter((c) => !order.includes(c)); // alles Unbekannte bleibt unter „Werkzeuge“
    box.replaceChildren(tabs, ...order, ...rest);
    for (const [k, list] of Object.entries(groups)) list.filter(Boolean).forEach((c) => { c.hidden = k !== musTab || c.classList.contains('mus-off'); });
    rest.forEach((c) => { c.hidden = musTab !== 'werkzeuge'; });
    songMark();
  };
})();
