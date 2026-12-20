/* NextClassmate – Spiele-Ecke: kleine Spiele zum Runterkommen.
   Bezahlt wird mit Trophäen (🏆), die es nur in den Lernspielen gibt. */
'use strict';

const SP_COST = 1; // 🏆 pro Runde (Standard)
// Jedes Spiel kostet unterschiedlich viel: Klassiker günstig, Action-Spiele teurer
const SP_PRICE = { ttt: 1, memo: 1, four: 1, snake: 2, tower: 2, fly: 3, brick: 3 };
const spCost = (id) => SP_PRICE[id] || SP_COST;
const spLack = (id) => `Dir ${spCost(id) - spTrophies() === 1 ? 'fehlt 1 🏆' : `fehlen ${spCost(id) - spTrophies()} 🏆`}`;

// Trophäen verdienen (aus Lernspielen aufgerufen). Gibt die Anzahl zurück.
function earnTrophy(n, reason) {
  n = Math.max(0, Math.floor(n || 0));
  if (!n || typeof state === 'undefined' || !state.rewards) return 0;
  state.rewards.trophies = (Number(state.rewards.trophies) || 0) + n;
  state.rewards.trophiesTotal = (Number(state.rewards.trophiesTotal) || 0) + n;
  save();
  setTimeout(() => toast?.(`+${n} 🏆 ${reason ? `(${reason}) ` : ''}für die Spiele-Ecke`), 1400);
  spBadge();
  return n;
}
const spTrophies = () => Number(state?.rewards?.trophies) || 0;
function spBadge() { const b = document.getElementById('sp-troph-menu'); if (b) b.textContent = `${spTrophies()} 🏆`; }

const SP_GAMES = [
  { id: 'brick', icon: '🧱', name: 'Kreide-Knaller', sub: 'Zerschlag die Steine, sammle Power-ups, Level für Level', c1: '#34d399', c2: '#0f766e', isNew: true },
  { id: 'fly', icon: '🦊', name: 'Flix fliegt', sub: 'Tippen zum Fliegen, zwischen den Stiften durch', c1: '#38bdf8', c2: '#6366f1', isNew: true },
  { id: 'tower', icon: '📚', name: 'Bücherturm', sub: 'Stapel die Bücher so hoch du kannst', c1: '#fb923c', c2: '#e11d48', isNew: true },
  { id: 'snake', icon: '🐍', name: 'Schlange', sub: 'Sammle Äpfel, stoß nirgends an', c1: '#4ade80', c2: '#059669' },
  { id: 'four', icon: '🔴', name: 'Vier in einer Reihe', sub: 'Gegen Flix oder zu zweit, Steine einwerfen', c1: '#60a5fa', c2: '#1d4ed8' },
  { id: 'ttt', icon: '⭕', name: 'Drei gewinnt', sub: 'Gegen Flix oder zu zweit, drei in einer Reihe', c1: '#c084fc', c2: '#7c3aed' },
  { id: 'memo', icon: '🃏', name: 'Memory', sub: 'Finde alle Paare', c1: '#f472b6', c2: '#db2777' },
];
// Kleine Töne (ohne Dateien), abschaltbar
let spAudio = null;
function sfx(kind) {
  if (!sp.sound) return;
  try {
    spAudio = spAudio || new (window.AudioContext || window.webkitAudioContext)();
    const t = spAudio.currentTime, seq = { tap: [[520, 0.05]], pop: [[700, 0.06]], eat: [[660, 0.05], [990, 0.07]], flap: [[440, 0.04]],
      win: [[523, 0.1], [659, 0.1], [784, 0.1], [1047, 0.22]], lose: [[392, 0.14], [311, 0.14], [233, 0.3]], point: [[880, 0.06]], fever: [[659, 0.07], [880, 0.07], [1175, 0.07], [1568, 0.18]], perfect: [[784, 0.06], [1175, 0.12]], nope: [[330, 0.08], [262, 0.12]], combo: [[784, 0.05], [988, 0.05], [1319, 0.1]] }[kind] || [[500, 0.05]];
    let at = t;
    for (const [f, d] of seq) {
      const o = spAudio.createOscillator(), g = spAudio.createGain();
      o.type = kind === 'lose' || kind === 'nope' ? 'triangle' : 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.18, at + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, at + d);
      o.connect(g).connect(spAudio.destination); o.start(at); o.stop(at + d + 0.02); at += d * 0.9;
    }
  } catch (e) { /* kein Ton möglich */ }
}
// Flix kommentiert das Spiel
const SP_SAY = { win: ['Wow, gut gespielt! 🎉', 'Du bist echt stark!', 'Okay, okay, du hast gewonnen 😅'], lose: ['Hehe, diesmal ich! 😎', 'Revanche? 🦊', 'Knapp! Nochmal?'], move: ['Hmm …', 'Gute Idee!', 'Jetzt wird’s spannend!', 'Pass auf! 👀', 'Na warte!'] };
const spSay = (k) => { if (sp.game) sp.game.say = fq.pick(SP_SAY[k]); };
const sp = (() => { let s = {}; try { s = JSON.parse(localStorage.getItem('schulplaner.spiele')) || {}; } catch (e) { s = {}; } return { best: s.best || {}, wins: s.wins || {}, level: s.level || 'leicht', sound: s.sound !== false, game: null }; })();
function spSave() { localStorage.setItem('schulplaner.spiele', JSON.stringify({ best: sp.best, wins: sp.wins, level: sp.level, sound: sp.sound })); }

function spStart(id) {
  if (spTrophies() < spCost(id)) { toast(`${spLack(id)}. Spiel eine Runde in den Lernspielen!`); buzz?.([30, 40, 30]); return; }
  state.rewards.trophies -= spCost(id); save(); spBadge();
  spStop();
  sp.game = { id, over: false };
  ({ ttt: tttNew, memo: memoNew, four: fourNew, snake: snakeNew, fly: flyNew, tower: towerNew, brick: brickNew })[id]();
  renderSpiele();
}
function spStop() { if (sp.game?.raf) cancelAnimationFrame(sp.game.raf); if (sp.game?.timer) clearInterval(sp.game.timer); if (sp.game?.cleanup) sp.game.cleanup(); sp.game = null; }
function spEnd(text, win) {
  const g = sp.game; if (!g || g.over) return;
  g.over = true; g.result = text;
  if (g.timer) clearInterval(g.timer);
  if (g.raf) cancelAnimationFrame(g.raf);
  if (win) { sp.wins[g.id] = (sp.wins[g.id] || 0) + 1; spSave(); confetti?.(80); buzz?.(12); sfx('win'); } else sfx('lose');
  if ((['fly', 'tower', 'snake', 'brick'].includes(g.id) || (g.id === 'memo' && !g.vs)) && typeof worldBoard === 'function') worldBoard(g.id === 'memo' ? `arcade-memo-${g.cards.length}` : `arcade-${g.id}`, g.score || 0, g, () => { if (sp.game === g) renderSpiele(); });
  renderSpiele();
}

function renderSpiele() {
  const box = document.getElementById('spiele-main');
  if (!box) return;
  const g = sp.game;
  const head = el('div', { class: 'card geo-intro sp-intro', style: '--c:#f59e0b' }, el('div', { class: 'geo-globe' }, '🕹️'),
    el('div', { class: 'grow' }, el('h2', {}, 'Spiele-Ecke'), el('p', { class: 'muted small' }, 'Zum Runterkommen! Jede Runde kostet 1 🏆. Trophäen gibt es in den Lernspielen ab 5 richtigen Antworten.')),
    el('div', { class: 'sp-bal' }, el('b', {}, String(spTrophies())), el('span', {}, '🏆')));
  if (!g && (sp.setup === 'memo' || sp.setup === 'ttt' || sp.setup === 'four')) {
    const info = SP_GAMES.find((x) => x.id === sp.setup);
    box.replaceChildren(el('div', { class: 'geo-head' }, el('button', { class: 'btn small-btn', onclick: () => { sp.setup = null; renderSpiele(); } }, '‹ Alle Spiele'), el('b', { class: 'grow' }, `${info.icon} ${info.name}`), el('span', { class: 'geo-stats' }, `${spTrophies()} 🏆`)), sp.setup === 'memo' ? memoSetupView() : vsSetupView(sp.setup));
    return;
  }
  if (!g) {
    const cards = SP_GAMES.map((x) => el('button', { class: 'gc-card', style: `--c1:${x.c1};--c2:${x.c2}`, onclick: () => { if (['memo', 'ttt', 'four'].includes(x.id)) { sp.setup = x.id; renderSpiele(); } else spStart(x.id); } },
      x.isNew ? el('i', { class: 'sp-new' }, 'neu') : null,
      el('span', { class: 'sp-ico' }, x.icon), el('b', {}, x.name), el('span', { class: 'sp-sub' }, x.sub),
      el('span', { class: 'sp-cost' }, `${spCost(x.id)} 🏆`, sp.wins[x.id] ? ` · ${sp.wins[x.id]}× gewonnen` : (x.id === 'memo' ? sp.best.memo2 : sp.best[x.id]) ? ` · Rekord ${x.id === 'memo' ? sp.best.memo2 : sp.best[x.id]}` : '')));
    const lvl = el('div', { class: 'segmented sp-level' }, ['leicht', 'schwer'].map((l) => el('button', { class: sp.level === l ? 'active' : '', onclick: () => { sp.level = l; spSave(); renderSpiele(); } }, l === 'leicht' ? '🙂 Flix leicht' : '😈 Flix schwer')));
    const empty = spTrophies() < SP_COST ? el('div', { class: 'card sp-empty' }, el('b', {}, 'Noch keine 🏆?'), el('p', { class: 'muted small' }, 'Spiel eine Runde Mathe, Deutsch, Englisch, Geschichte, Bio, Religion oder Geografie. Mit 5 oder mehr richtigen Antworten bekommst du Trophäen.'),
      el('button', { class: 'btn primary', onclick: () => showView('mathe') }, 'Zu den Lernspielen')) : null;
    const snd = el('button', { class: 'btn sp-snd', onclick: () => { sp.sound = !sp.sound; spSave(); renderSpiele(); if (sp.sound) sfx('point'); } }, sp.sound ? '🔊 Töne an' : '🔇 Töne aus');
    box.replaceChildren(head, ...(empty ? [empty] : []), el('div', { class: 'sp-opts' }, el('div', {}, el('p', { class: 'muted small sp-lvl-l' }, 'Wie gut soll Flix spielen?'), lvl), snd), el('div', { class: 'sp-grid' }, cards));
    return;
  }
  const info = SP_GAMES.find((x) => x.id === g.id);
  const top = el('div', { class: 'geo-head' }, el('button', { class: 'btn small-btn', onclick: () => { spStop(); renderSpiele(); } }, '‹ Alle Spiele'), el('b', { class: 'grow' }, `${info.icon} ${info.name}`), el('span', { class: 'geo-stats' }, `${spTrophies()} 🏆`));
  const body = ({ ttt: tttView, memo: memoView, four: fourView, snake: snakeView, fly: flyView, tower: towerView, brick: brickView })[g.id]();
  if (g.say && ['ttt', 'four'].includes(g.id)) body.prepend(el('div', { class: 'sp-say' }, el('span', {}, '🦊'), el('b', {}, g.say)));
  const end = g.over ? el('div', { class: 'card sp-over' }, el('b', {}, g.result),
    el('div', { class: 'sp-over-btns' }, el('button', { class: 'btn', onclick: () => { spStop(); renderSpiele(); } }, 'Fertig'),
      el('button', { class: 'btn primary', disabled: spTrophies() < spCost(g.id), onclick: () => spStart(g.id) }, spTrophies() < spCost(g.id) ? spLack(g.id) : `Nochmal (${spCost(g.id)} 🏆)`))) : null;
  const board = g.over && (['fly', 'tower', 'snake', 'brick'].includes(g.id) || (g.id === 'memo' && !g.vs)) && typeof worldBoardCard === 'function' ? worldBoardCard(g, { fly: 'Punkte', tower: 'Bücher', snake: 'Äpfel', memo: 'P.' }[g.id]) : null;
  box.replaceChildren(top, body, ...(end ? [end] : []), ...(board ? [board] : []));
}

/* ---------- Drei gewinnt (gegen Flix) ---------- */
const TTT_LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const tttWin = (b) => { for (const [a, c, d] of TTT_LINES) if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a]; return b.every(Boolean) ? 'draw' : null; };
const tttLine = (b) => TTT_LINES.find(([a, c, d]) => b[a] && b[a] === b[c] && b[a] === b[d]) || [];
function tttNew() {
  const g = sp.game; g.b = Array(9).fill(''); g.mode = sp.tttMode; g.duo = g.mode === 'duo';
  g.first = Math.random() < 0.5 ? 'X' : 'O'; g.turn = g.duo ? g.first : 'X';
  if (!g.duo && g.first === 'O') tttAi();
}
// Auswahl vor dem Spiel: leichter Bot, schwerer Bot oder zu zweit auf einem Gerät
sp.tttMode = (() => { const v = localStorage.getItem('schulplaner.ttt'); return ['easy', 'hard', 'duo'].includes(v) ? v : 'easy'; })();
function tttSetupView() { return vsSetupView('ttt'); }
// Auswahl für Drei gewinnt und Vier in einer Reihe: leichter Bot, guter Bot oder zu zweit
function vsSetupView(game) {
  const key = game === 'ttt' ? 'tttMode' : 'fourMode';
  const opt = (id, icon, name, sub) => el('button', { class: `memo-opt ${sp[key] === id ? 'on' : ''}`, onclick: () => { sp[key] = id; localStorage.setItem(`schulplaner.${game}`, id); renderSpiele(); } }, el('b', {}, `${icon} ${name}`), el('span', {}, sub));
  return el('div', { class: 'card memo-setup' }, el('h3', {}, 'Gegen wen spielst du?'),
    el('div', { class: 'memo-opts' }, opt('easy', '🙂', 'Flix leicht', 'Flix macht auch mal Fehler'), opt('hard', '😈', game === 'ttt' ? 'Flix schwer' : 'Flix gut', game === 'ttt' ? 'Flix spielt perfekt' : 'Flix denkt mit und stellt Fallen'), opt('duo', '👥', 'Zu zweit', 'Gegen einen Mitschüler, auf diesem Gerät')),
    el('button', { class: 'btn primary memo-go', disabled: spTrophies() < SP_COST, onclick: () => { sp.setup = null; spStart(game); } }, spTrophies() < SP_COST ? 'Dir fehlt 1 🏆' : `Los geht's (${SP_COST} 🏆)`));
}
sp.fourMode = (() => { const v = localStorage.getItem('schulplaner.four'); return ['easy', 'hard', 'duo'].includes(v) ? v : 'easy'; })();
function tttBest(b, me) {
  const w = tttWin(b); if (w) return { s: w === 'O' ? 10 : w === 'X' ? -10 : 0 };
  let best = { s: me === 'O' ? -99 : 99, i: -1 };
  b.forEach((v, i) => { if (v) return; b[i] = me; const r = tttBest(b, me === 'O' ? 'X' : 'O'); b[i] = '';
    if ((me === 'O' && r.s > best.s) || (me === 'X' && r.s < best.s)) best = { s: r.s, i }; });
  return best;
}
function tttAi() {
  const g = sp.game, free = g.b.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
  if (!free.length) return;
  const i = (g.mode ? g.mode === 'hard' : sp.level === 'schwer') || Math.random() < 0.45 ? tttBest(g.b, 'O').i : free[Math.floor(Math.random() * free.length)];
  g.b[i] = 'O'; g.turn = 'X'; g.lastO = i; sfx('pop');
  if (Math.random() < 0.35) spSay('move');
}
function tttCheck() {
  const g = sp.game, w = tttWin(g.b); if (!w) return false;
  g.line = tttLine(g.b);
  if (g.duo) {
    g.say = null; if (w !== 'draw') { confetti?.(60); }
    spEnd(w === 'X' ? '🎉 Spieler ✕ hat gewonnen!' : w === 'O' ? '🎉 Spieler ◯ hat gewonnen!' : '🤝 Unentschieden.', false);
    return true;
  }
  if (w !== 'draw') spSay(w === 'X' ? 'win' : 'lose'); else g.say = 'Unentschieden! Wir sind gleich gut 🤝';
  spEnd(w === 'X' ? '🎉 Du hast gewonnen!' : w === 'O' ? '🦊 Flix hat gewonnen.' : '🤝 Unentschieden.', w === 'X'); return true;
}
function tttView() {
  const g = sp.game;
  const hint = g.duo ? el('div', { class: 'memo-score' }, el('span', { class: `memo-pl ${!g.over && g.turn === 'X' ? 'on' : ''}` }, '✕ Spieler 1'), el('span', { class: 'muted small' }, g.over ? '' : 'ist dran'), el('span', { class: `memo-pl ${!g.over && g.turn === 'O' ? 'on' : ''}` }, '◯ Spieler 2'))
    : el('p', { class: 'muted small sp-hint' }, g.over ? '' : `Du bist ✕, Flix ist ◯ (${g.mode === 'hard' ? 'schwer' : 'leicht'}).`);
  return el('div', { class: 'card sp-play' }, hint,
    el('div', { class: 'ttt' }, g.b.map((v, i) => el('button', { class: `ttt-c ${v ? `on ${v}` : ''} ${(g.line || []).includes(i) ? 'win' : ''} ${g.lastO === i || g.lastX === i ? 'pop' : ''}`, 'aria-label': `Feld ${i + 1}`, disabled: !!v || g.over, onclick: () => {
      if (g.over || g.b[i]) return;
      if (g.duo) { const me = g.turn; g.b[i] = me; g.lastX = me === 'X' ? i : null; g.lastO = me === 'O' ? i : null; buzz?.(5); sfx('tap'); if (!tttCheck()) { g.turn = me === 'X' ? 'O' : 'X'; renderSpiele(); } return; }
      if (g.turn !== 'X') return;
      g.b[i] = 'X'; g.lastX = i; g.lastO = null; buzz?.(5); sfx('tap');
      if (!tttCheck()) { g.turn = 'O'; renderSpiele(); setTimeout(() => { if (sp.game !== g) return; tttAi(); if (!tttCheck()) renderSpiele(); }, 350); }
    } }, v === 'X' ? '✕' : v === 'O' ? '◯' : ''))));
}

/* ---------- Memory ---------- */
// Themen: Bilder-Paare oder Wissens-Paare (z. B. Land und Hauptstadt). Allein oder gegen Flix.
const MEMO_THEMES = [
  { id: 'tiere', icon: '🦊', name: 'Tiere', pics: ['🦊', '🐼', '🐸', '🦁', '🐙', '🦄', '🐝', '🐢', '🐧', '🦋', '🐬', '🦒'] },
  { id: 'essen', icon: '🍕', name: 'Essen', pics: ['🍕', '🍩', '🍉', '🍔', '🌮', '🍓', '🧁', '🥨', '🍦', '🥐', '🍇', '🌽'] },
  { id: 'hobby', icon: '⚽', name: 'Hobbys', pics: ['⚽', '🎸', '🚀', '🎨', '🎲', '🏀', '🎧', '🪁', '🏓', '🎳', '🛹', '🎯'] },
  { id: 'haupt', icon: '🏛️', name: 'Hauptstädte', pairs: [['Frankreich', 'Paris'], ['Italien', 'Rom'], ['Spanien', 'Madrid'], ['Polen', 'Warschau'], ['Österreich', 'Wien'], ['Schweiz', 'Bern'], ['Niederlande', 'Amsterdam'], ['Schweden', 'Stockholm'], ['Norwegen', 'Oslo'], ['Griechenland', 'Athen'], ['Portugal', 'Lissabon'], ['Tschechien', 'Prag'], ['Ungarn', 'Budapest'], ['Dänemark', 'Kopenhagen']] },
  { id: 'eng', icon: '🇬🇧', name: 'Englisch', pairs: [['Hund', 'dog'], ['Katze', 'cat'], ['Haus', 'house'], ['Baum', 'tree'], ['Buch', 'book'], ['Schule', 'school'], ['Freund', 'friend'], ['Wasser', 'water'], ['Apfel', 'apple'], ['Fenster', 'window'], ['Stuhl', 'chair'], ['Vogel', 'bird'], ['Mond', 'moon'], ['Fluss', 'river']] },
  { id: 'mal', icon: '✖️', name: 'Einmaleins', mk: () => { const seen = new Set(), out = []; while (out.length < 14) { const x = 2 + Math.floor(Math.random() * 8), y = 3 + Math.floor(Math.random() * 7); if (seen.has(x * y)) continue; seen.add(x * y); out.push([`${x} · ${y}`, String(x * y)]); } return out; } },
];
const MEMO_SIZES = [{ n: 12, name: 'Klein', sub: '6 Paare' }, { n: 16, name: 'Mittel', sub: '8 Paare' }, { n: 24, name: 'Groß', sub: '12 Paare' }];
sp.memo = (() => { try { return { theme: 'tiere', size: 16, vs: false, ...(JSON.parse(localStorage.getItem('schulplaner.memo')) || {}) }; } catch (e) { return { theme: 'tiere', size: 16, vs: false }; } })();
const memoSaveCfg = () => localStorage.setItem('schulplaner.memo', JSON.stringify(sp.memo));

function memoSetupView() {
  const m = sp.memo;
  const chip = (on, label, fn, sub) => el('button', { class: `memo-opt ${on ? 'on' : ''}`, onclick: () => { fn(); memoSaveCfg(); renderSpiele(); } }, el('b', {}, label), sub ? el('span', {}, sub) : null);
  return el('div', { class: 'card memo-setup' },
    el('h3', { class: 'mini' }, 'Thema'),
    el('div', { class: 'memo-opts' }, MEMO_THEMES.map((t) => chip(m.theme === t.id, `${t.icon} ${t.name}`, () => { m.theme = t.id; }, t.pics ? 'Bilder' : 'Wissen'))),
    el('h3', { class: 'mini' }, 'Größe'),
    el('div', { class: 'memo-opts' }, MEMO_SIZES.map((z) => chip(m.size === z.n, z.name, () => { m.size = z.n; }, z.sub))),
    el('h3', { class: 'mini' }, 'Mitspieler'),
    el('div', { class: 'memo-opts' }, chip(!m.vs, '🙋 Allein', () => { m.vs = false; }, 'Wenig Züge, schnell sein'), chip(m.vs, '🦊 Gegen Flix', () => { m.vs = true; }, sp.level === 'schwer' ? 'Flix merkt sich fast alles' : 'Flix vergisst manchmal')),
    el('button', { class: 'btn primary memo-go', disabled: spTrophies() < SP_COST, onclick: () => { sp.setup = null; spStart('memo'); } }, spTrophies() < SP_COST ? 'Dir fehlt 1 🏆' : `Los geht’s (${SP_COST} 🏆)`));
}
function memoNew() {
  const g = sp.game, m = sp.memo, th = MEMO_THEMES.find((t) => t.id === m.theme) || MEMO_THEMES[0], np = m.size / 2;
  let cards;
  if (th.pics) cards = fq.mix(th.pics).slice(0, np).flatMap((e, k) => [{ k, t: e, pic: true }, { k, t: e, pic: true }]);
  else cards = fq.mix(th.mk ? th.mk() : th.pairs).slice(0, np).flatMap(([x, y], k) => [{ k, t: x }, { k, t: y, sec: true }]);
  Object.assign(g, { cards: fq.mix(cards).map((c) => ({ ...c, open: false, done: false })), pick: [], moves: 0, lock: false, combo: 0, bonus: 0, t0: 0, vs: m.vs, turn: 'me', mine: 0, flix: 0, mem: new Map(), theme: th, cols: m.size === 24 ? 6 : 4 });
}
const memoRemember = (g, i) => { if (g.vs && Math.random() < (sp.level === 'schwer' ? 0.9 : 0.45)) g.mem.set(i, g.cards[i].k); };
function memoFlip(i, who) {
  const g = sp.game, c = g.cards[i];
  if (!g.t0) { g.t0 = Date.now(); g.timer = setInterval(() => { const e = document.getElementById('memo-time'); if (e && sp.game === g) e.textContent = memoTime(g); }, 1000); }
  c.open = true; g.pick.push(i); memoRemember(g, i); sfx('tap'); buzz?.(4);
  if (g.pick.length < 2) { renderSpiele(); return; }
  g.moves++;
  const [a, b] = g.pick.map((k) => g.cards[k]);
  if (a.k === b.k) {
    a.done = b.done = true; g.pick.forEach((k) => g.mem.delete(k)); g.pick = [];
    g.cards.forEach((x) => { x.justDone = false; }); a.justDone = b.justDone = true; a.by = b.by = who;
    if (who === 'me') { g.mine++; g.combo++; if (g.combo >= 2) { g.bonus += 5 * (g.combo - 1); g.pop = `Combo ×${g.combo}! 🔥`; } else g.pop = null; } else { g.flix++; g.pop = null; }
    sfx(g.combo >= 2 && who === 'me' ? 'perfect' : 'eat');
    if (g.cards.every((x) => x.done)) { memoFinish(); return; }
    renderSpiele();
    if (who === 'flix') setTimeout(() => memoFlixTurn(g), 700);
  } else {
    g.combo = 0; g.pop = null; g.lock = true; a.miss = b.miss = true;
    renderSpiele();
    setTimeout(() => {
      if (sp.game !== g) return;
      a.open = b.open = a.miss = b.miss = false; g.pick = []; g.lock = false;
      if (g.vs) { g.turn = who === 'me' ? 'flix' : 'me'; if (g.turn === 'flix') { renderSpiele(); setTimeout(() => memoFlixTurn(g), 600); return; } }
      renderSpiele();
    }, who === 'flix' ? 1000 : 850);
  }
}
// Flix ist dran: nimmt ein Paar, das er sich gemerkt hat, sonst rät er
function memoFlixTurn(g) {
  if (sp.game !== g || g.over) return;
  g.turn = 'flix'; g.lock = true;
  const open = g.cards.map((c, i) => (c.done ? -1 : i)).filter((i) => i >= 0);
  const known = [...g.mem.entries()].filter(([i]) => !g.cards[i].done);
  let a = -1, b = -1;
  for (const [i, k] of known) { const j = known.find(([x, y]) => y === k && x !== i); if (j) { a = i; b = j[0]; break; } }
  if (a < 0) {
    const unknown = open.filter((i) => !g.mem.has(i));
    a = (unknown.length ? unknown : open)[Math.floor(Math.random() * (unknown.length || open.length))];
  }
  g.lock = false; memoFlip(a, 'flix'); g.lock = true;
  setTimeout(() => {
    if (sp.game !== g || g.over) return;
    if (b < 0) { const k = g.cards[a].k, j = [...g.mem.entries()].find(([x, y]) => y === k && x !== a && !g.cards[x].done); b = j ? j[0] : fq.pick(open.filter((i) => i !== a)); }
    g.lock = false; memoFlip(b, 'flix');
  }, 750);
}
const memoTime = (g) => { const s = g.t0 ? Math.floor((Date.now() - g.t0) / 1000) : 0; return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
function memoFinish() {
  const g = sp.game, np = g.cards.length / 2, sec = Math.floor((Date.now() - g.t0) / 1000);
  if (g.vs) {
    g.score = g.mine * 10;
    if (g.mine > g.flix) { spSay('win'); spEnd(`🎉 Gewonnen! Du ${g.mine} : ${g.flix} Flix`, true); }
    else if (g.mine < g.flix) { spSay('lose'); spEnd(`🦊 Flix gewinnt ${g.flix} : ${g.mine}`, false); }
    else spEnd(`🤝 Unentschieden ${g.mine} : ${g.flix}`, false);
    return;
  }
  const stars = g.moves <= np * 1.4 ? 3 : g.moves <= np * 2 ? 2 : 1;
  g.score = Math.max(10, Math.min(1000, Math.round(np * 25 + g.bonus - (g.moves - np) * 5 - sec / 3)));
  const rec = g.score > (sp.best.memo2 || 0); if (rec) { sp.best.memo2 = g.score; spSave(); }
  spEnd(`${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}  ${g.moves} Züge in ${memoTime(g)} · ${g.score} Punkte${rec ? ' · Neuer Rekord!' : ''}`, true);
}
function memoView() {
  const g = sp.game, np = g.cards.length / 2;
  const stats = g.vs
    ? el('div', { class: 'memo-score' }, el('span', { class: `memo-pl ${g.turn === 'me' && !g.over ? 'on' : ''}` }, `🙋 Du: ${g.mine}`), el('span', { class: 'muted small' }, g.over ? '' : g.turn === 'me' ? 'Du bist dran' : 'Flix ist dran …'), el('span', { class: `memo-pl ${g.turn === 'flix' && !g.over ? 'on' : ''}` }, `🦊 Flix: ${g.flix}`))
    : el('div', { class: 'memo-score' }, el('span', {}, `🃏 ${g.moves} Züge`), el('span', { id: 'memo-time' }, `⏱ ${memoTime(g)}`), el('span', {}, `✅ ${g.cards.filter((c) => c.done).length / 2}/${np}`));
  const grid = el('div', { class: `memo memo-${g.cols}` }, g.cards.map((c, i) => el('button', {
    class: `memo-c ${c.open || c.done ? 'open' : ''} ${c.done ? 'done' : ''} ${c.justDone ? 'match' : ''} ${c.miss ? 'miss' : ''} ${c.by === 'flix' ? 'by-flix' : ''}`,
    'aria-label': c.open || c.done ? c.t : 'Verdeckte Karte',
    onclick: () => { if (g.lock || g.over || c.open || c.done || (g.vs && g.turn !== 'me')) return; memoFlip(i, 'me'); },
  }, el('span', { class: 'memo-in' }, el('span', { class: 'memo-back' }, el('i', {}, '🦊')), el('span', { class: `memo-front ${c.pic ? '' : 'txt'} ${c.sec ? 'sec' : ''}` }, c.t)))));
  return el('div', { class: 'card sp-play' }, stats, g.pop ? el('div', { class: 'memo-pop' }, g.pop) : null, grid,
    el('p', { class: 'muted small sp-hint' }, g.theme.pics ? '' : 'Finde die Paare, die zusammengehören.'));
}

/* ---------- Vier in einer Reihe ---------- */
const F_W = 7, F_H = 6;
function fourNew() { const g = sp.game; g.b = Array.from({ length: F_H }, () => Array(F_W).fill(0)); g.turn = 1; g.last = null; g.mode = sp.fourMode; g.duo = g.mode === 'duo'; }
const fourDrop = (b, c, p) => { for (let r = F_H - 1; r >= 0; r--) if (!b[r][c]) { b[r][c] = p; return r; } return -1; };
function fourWin(b, p) {
  for (let r = 0; r < F_H; r++) for (let c = 0; c < F_W; c++) {
    if (b[r][c] !== p) continue;
    for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
      let k = 1; while (k < 4 && b[r + dr * k]?.[c + dc * k] === p) k++;
      if (k === 4) return true;
    }
  }
  return false;
}
function fourScore(b) { // einfache Bewertung für Flix (2) gegen dich (1)
  let s = 0;
  for (let r = 0; r < F_H; r++) for (let c = 0; c < F_W; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
    const cells = [0, 1, 2, 3].map((k) => b[r + dr * k]?.[c + dc * k]); if (cells.some((x) => x === undefined)) continue;
    const a = cells.filter((x) => x === 2).length, h = cells.filter((x) => x === 1).length;
    if (a && !h) s += a === 3 ? 6 : a === 2 ? 2 : 0; if (h && !a) s -= h === 3 ? 8 : h === 2 ? 2 : 0;
  }
  for (let r = 0; r < F_H; r++) if (b[r][3] === 2) s += 2;
  return s;
}
function fourAi() {
  const g = sp.game, cols = [...Array(F_W).keys()].filter((c) => !g.b[0][c]);
  const tryMove = (c, p) => { const b = g.b.map((x) => [...x]); fourDrop(b, c, p); return b; };
  let col = cols.find((c) => fourWin(tryMove(c, 2), 2));                       // selbst gewinnen
  if (col === undefined) col = cols.find((c) => fourWin(tryMove(c, 1), 1));    // dich blocken
  if (col === undefined) {
    if ((g.mode ? g.mode === 'easy' : sp.level === 'leicht') && Math.random() < 0.5) col = cols[Math.floor(Math.random() * cols.length)];
    else if (g.mode === 'hard') col = fourSearch(g.b);
    else {
      let best = -1e9;
      for (const c of fq.mix(cols)) {
        const b = tryMove(c, 2);
        const opp = [...Array(F_W).keys()].filter((x) => !b[0][x]);
        if (opp.some((x) => { const b2 = b.map((y) => [...y]); fourDrop(b2, x, 1); return fourWin(b2, 1); })) { if (best === -1e9) col = c; continue; } // kein Geschenk machen
        const v = fourScore(b) - Math.abs(3 - c);
        if (v > best) { best = v; col = c; }
      }
    }
  }
  if (col === undefined) col = cols[0];
  const r = fourDrop(g.b, col, 2); g.last = [r, col]; g.turn = 1; sfx('pop');
  if (Math.random() < 0.3) spSay('move');
}
// Guter Flix: denkt 5 Züge voraus (Minimax mit Alpha-Beta), Mitte zuerst
function fourSearch(board) {
  const order = [3, 2, 4, 1, 5, 0, 6].filter((c) => c < F_W);
  const nega = (b, depth, alpha, beta, p) => {
    const o = p === 2 ? 1 : 2;
    if (fourWin(b, o)) return -1000 - depth;
    const moves = order.filter((c) => !b[0][c]);
    if (!moves.length) return 0;
    if (depth === 0) return (p === 2 ? 1 : -1) * fourScore(b);
    let best = -1e9;
    for (const c of moves) {
      const r = fourDrop(b, c, p);
      const v = -nega(b, depth - 1, -beta, -alpha, o);
      b[r][c] = 0;
      if (v > best) best = v;
      if (v > alpha) alpha = v;
      if (alpha >= beta) break;
    }
    return best;
  };
  const b = board.map((x) => [...x]);
  let best = -1e9, col = order.find((c) => !b[0][c]);
  for (const c of order) {
    if (b[0][c]) continue;
    const r = fourDrop(b, c, 2);
    const v = -nega(b, 4, -1e9, 1e9, 1) + (Math.random() - 0.5);
    b[r][c] = 0;
    if (v > best) { best = v; col = c; }
  }
  return col;
}
function fourCells(b, p) {
  for (let r = 0; r < F_H; r++) for (let c = 0; c < F_W; c++) {
    if (b[r][c] !== p) continue;
    for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
      const cells = [0, 1, 2, 3].map((k) => [r + dr * k, c + dc * k]);
      if (cells.every(([y, x]) => b[y]?.[x] === p)) return cells;
    }
  }
  return [];
}
function fourCheck() {
  const b = sp.game.b;
  if (sp.game.duo) {
    for (const p of [1, 2]) if (fourWin(b, p)) { sp.game.wins4 = fourCells(b, p); confetti?.(60); spEnd(p === 1 ? '🎉 🔴 Spieler 1 hat gewonnen!' : '🎉 🟡 Spieler 2 hat gewonnen!', false); return true; }
    if (b[0].every(Boolean)) { spEnd('🤝 Unentschieden, das Feld ist voll.', false); return true; }
    return false;
  }
  if (fourWin(b, 1)) { sp.game.wins4 = fourCells(b, 1); spSay('win'); spEnd('🎉 Vier in einer Reihe! Du hast gewonnen!', true); return true; }
  if (fourWin(b, 2)) { sp.game.wins4 = fourCells(b, 2); spSay('lose'); spEnd('🦊 Flix hat vier in einer Reihe.', false); return true; }
  if (b[0].every(Boolean)) { spEnd('🤝 Unentschieden, das Feld ist voll.', false); return true; }
  return false;
}
function fourView() {
  const g = sp.game;
  const play = (c) => {
    if (g.over || g.b[0][c]) return;
    if (g.duo) { const r = fourDrop(g.b, c, g.turn); g.last = [r, c]; buzz?.(6); sfx('tap'); if (!fourCheck()) { g.turn = g.turn === 1 ? 2 : 1; renderSpiele(); } return; }
    if (g.turn !== 1) return;
    const r = fourDrop(g.b, c, 1); g.last = [r, c]; buzz?.(6); sfx('tap');
    if (!fourCheck()) { g.turn = 2; renderSpiele(); setTimeout(() => { if (sp.game !== g) return; fourAi(); if (!fourCheck()) renderSpiele(); }, 450); }
  };
  const hint = g.duo ? el('div', { class: 'memo-score' }, el('span', { class: `memo-pl ${!g.over && g.turn === 1 ? 'on' : ''}` }, '🔴 Spieler 1'), el('span', { class: 'muted small' }, g.over ? '' : 'ist dran'), el('span', { class: `memo-pl ${!g.over && g.turn === 2 ? 'on' : ''}` }, '🟡 Spieler 2'))
    : el('p', { class: 'muted small sp-hint' }, g.over ? '' : g.turn === 1 ? `Du bist 🔴, Flix ist 🟡 (${g.mode === 'hard' ? 'gut' : 'leicht'}). Tipp auf eine Spalte.` : 'Flix überlegt …');
  return el('div', { class: 'card sp-play' }, hint,
    el('div', { class: 'four', style: `--w:${F_W}` }, [...Array(F_W).keys()].map((c) => el('button', { class: 'four-col', 'aria-label': `Spalte ${c + 1}`, disabled: g.over || (!g.duo && g.turn !== 1) || !!g.b[0][c], onclick: () => play(c) },
      g.b.map((row, r) => el('span', { class: `four-c ${row[c] === 1 ? 'p1' : row[c] === 2 ? 'p2' : ''} ${g.last && g.last[0] === r && g.last[1] === c ? 'last drop' : ''} ${(g.wins4 || []).some(([y, x]) => y === r && x === c) ? 'win' : ''}`, style: `--r:${r + 1}` }))))));
}

/* ---------- Schlange ---------- */
const SN = 16;
function snakeNew() {
  const g = sp.game;
  Object.assign(g, { snake: [[8, 8], [7, 8], [6, 8]], dir: [1, 0], next: [1, 0], apple: null, score: 0, apples: 0, steps: 0, lastEat: 0, combo: 0, fever: 0, gold: null, pops: [], started: false, speed: sp.level === 'schwer' ? 95 : 150 });
  snakeApple();
  const key = (e) => {
    const m = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] }[e.key];
    if (!m || currentView !== 'spiele' || sp.game !== g) return;
    e.preventDefault(); snakeTurn(m);
  };
  document.addEventListener('keydown', key);
  g.cleanup = () => document.removeEventListener('keydown', key);
}
function snakeApple() { const g = sp.game; let p; do { p = [Math.floor(Math.random() * SN), Math.floor(Math.random() * SN)]; } while (g.snake.some((s) => s[0] === p[0] && s[1] === p[1])); g.apple = p; }
function snakeTurn(d) {
  const g = sp.game; if (!g || g.over) return;
  if (d[0] === -g.dir[0] && d[1] === -g.dir[1]) return;
  g.next = d;
  if (!g.started) { g.started = true; clearInterval(g.timer); g.timer = setInterval(snakeStep, g.speed); document.getElementById('snake-hint')?.remove(); }
}
function snakeStep() {
  const g = sp.game; if (!g || g.id !== 'snake' || g.over) return;
  if (currentView !== 'spiele') { clearInterval(g.timer); g.started = false; return; } // pausiert, wenn du weggehst
  g.dir = g.next;
  const h = [g.snake[0][0] + g.dir[0], g.snake[0][1] + g.dir[1]];
  if (h[0] < 0 || h[1] < 0 || h[0] >= SN || h[1] >= SN || g.snake.some((s) => s[0] === h[0] && s[1] === h[1])) {
    const rec = g.score > (sp.best.snake || 0); if (rec) { sp.best.snake = g.score; spSave(); }
    buzz?.([30, 40, 30]); spEnd(`${rec && g.score ? '🎉 Neuer Rekord: ' : '🐍 '}${g.score} Punkte (${g.apples} Äpfel${g.goldN ? `, ${g.goldN}× Goldapfel` : ''})`, rec && g.score > 0); return;
  }
  g.snake.unshift(h); g.steps++;
  if (g.fever > 0) g.fever--;
  if (g.gold && --g.gold.life <= 0) g.gold = null;
  const mult = () => (g.combo >= 5 ? 3 : g.combo >= 3 ? 2 : 1) * (g.fever > 0 ? 2 : 1);
  if (g.gold && h[0] === g.gold.x && h[1] === g.gold.y) { // Goldapfel: Bonuszeit mit doppelten Punkten
    g.fever = 60; g.goldN = (g.goldN || 0) + 1; const pts = 3 * mult(); g.score += pts; sfx('fever'); buzz?.([10, 30, 10]);
    g.pops.push({ x: h[0], y: h[1], t: 0, txt: `+${pts} 🌟 2×!` }); g.burst = { x: h[0], y: h[1], t: 0 }; g.gold = null;
  }
  if (h[0] === g.apple[0] && h[1] === g.apple[1]) {
    g.combo = g.steps - g.lastEat <= 22 ? g.combo + 1 : 1; g.lastEat = g.steps; g.apples++;
    const pts = mult(); g.score += pts; buzz?.(5); sfx(g.combo >= 3 ? 'point' : 'eat'); g.burst = { x: g.apple[0], y: g.apple[1], t: 0 };
    g.pops.push({ x: h[0], y: h[1], t: 0, txt: `+${pts}${g.combo >= 3 ? ` Combo ${g.combo}` : ''}` }); snakeApple();
    if (!g.gold && Math.random() < 1 / 6) { let p; do { p = [Math.floor(Math.random() * SN), Math.floor(Math.random() * SN)]; } while (g.snake.some((q) => q[0] === p[0] && q[1] === p[1]) || (p[0] === g.apple[0] && p[1] === g.apple[1])); g.gold = { x: p[0], y: p[1], life: 40 }; }
    if (g.apples % 4 === 0 && g.speed > 60) { g.speed -= 10; clearInterval(g.timer); g.timer = setInterval(snakeStep, g.speed); } // wird schneller
  } else g.snake.pop();
  snakeDraw();
}
function snakeDraw() {
  const g = sp.game, cv = document.getElementById('snake-cv'); if (!cv) return;
  const ctx = cv.getContext('2d'), n = cv.width / SN, dark = document.documentElement.dataset.theme === 'dark';
  for (let y = 0; y < SN; y++) for (let x = 0; x < SN; x++) { ctx.fillStyle = (x + y) % 2 ? (dark ? '#1f2a1f' : '#dff5e1') : (dark ? '#243324' : '#e9fbe9'); ctx.fillRect(x * n, y * n, n, n); }
  ctx.font = `${n * 0.85}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🍎', g.apple[0] * n + n / 2, g.apple[1] * n + n / 2 + 1);
  if (g.gold && (g.gold.life > 10 || g.gold.life % 2)) { ctx.save(); ctx.shadowColor = '#facc15'; ctx.shadowBlur = 14; ctx.fillText('🌟', g.gold.x * n + n / 2, g.gold.y * n + n / 2 + 1); ctx.restore(); }
  if (g.burst && g.burst.t < 8) { g.burst.t++; ctx.fillStyle = '#facc15'; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, d = g.burst.t * n * 0.18; ctx.beginPath(); ctx.arc(g.burst.x * n + n / 2 + Math.cos(a) * d, g.burst.y * n + n / 2 + Math.sin(a) * d, n * 0.12, 0, 7); ctx.fill(); } }
  g.snake.forEach((s, i) => { ctx.fillStyle = i ? `hsl(${142 - Math.min(i, 30)} 70% ${45 + (i % 2) * 6}%)` : '#15803d'; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(s[0] * n + 1, s[1] * n + 1, n - 2, n - 2, n / 3); else ctx.rect(s[0] * n + 1, s[1] * n + 1, n - 2, n - 2); ctx.fill(); });
  const h = g.snake[0], ex = g.dir[1] !== 0 ? 0.22 : 0, ey = g.dir[0] !== 0 ? 0.22 : 0;
  for (const s of [-1, 1]) { const cx = (h[0] + 0.5 + ex * s + g.dir[0] * 0.15) * n, cy = (h[1] + 0.5 + ey * s + g.dir[1] * 0.15) * n;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy, n * 0.16, 0, 7); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(cx + g.dir[0] * n * 0.05, cy + g.dir[1] * n * 0.05, n * 0.08, 0, 7); ctx.fill(); }
  g.pops = g.pops.filter((p) => p.t < 10);
  ctx.font = `bold ${n * 0.7}px system-ui, sans-serif`; ctx.lineWidth = 3;
  for (const p of g.pops) { p.t++; const px = Math.min(Math.max(p.x * n + n / 2, n * 2.5), cv.width - n * 2.5), py = p.y * n - p.t * n * 0.12; ctx.globalAlpha = 1 - p.t / 11; ctx.strokeStyle = '#000'; ctx.strokeText(p.txt, px, py); ctx.fillStyle = '#fde047'; ctx.fillText(p.txt, px, py); }
  ctx.globalAlpha = 1;
  if (g.fever > 0) { ctx.strokeStyle = g.fever % 4 < 2 ? '#facc15' : '#f59e0b'; ctx.lineWidth = 8; ctx.strokeRect(4, 4, cv.width - 8, cv.height - 8);
    ctx.fillStyle = '#facc15'; ctx.fillRect(8, cv.height - 14, (cv.width - 16) * g.fever / 60, 6); }
  const m = (g.combo >= 5 ? 3 : g.combo >= 3 ? 2 : 1) * (g.fever > 0 ? 2 : 1), fresh = g.steps - g.lastEat <= 22;
  const sc = document.getElementById('snake-score'); if (sc) sc.textContent = `⭐ ${g.score} Punkte · 🍎 ${g.apples || 0}${m > 1 && (fresh || g.fever > 0) ? ` · 🔥 ${m}×` : ''}${sp.best.snake ? ` · Rekord ${sp.best.snake}` : ''}`;
}
function snakeView() {
  const g = sp.game;
  const cv = el('canvas', { id: 'snake-cv', width: 480, height: 480, class: 'snake-cv' });
  let t0 = null;
  cv.addEventListener('touchstart', (e) => { t0 = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
  cv.addEventListener('touchmove', (e) => { if (t0) e.preventDefault(); }, { passive: false });
  cv.addEventListener('touchend', (e) => {
    if (!t0) return; const t = e.changedTouches[0], dx = t.clientX - t0[0], dy = t.clientY - t0[1]; t0 = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
    snakeTurn(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]);
  });
  const pad = el('div', { class: 'snake-pad' }, [['▲', [0, -1], 'up'], ['◀', [-1, 0], 'left'], ['▶', [1, 0], 'right'], ['▼', [0, 1], 'down']].map(([t, d, c]) =>
    el('button', { class: `btn snake-b ${c}`, 'aria-label': { up: 'hoch', left: 'links', right: 'rechts', down: 'runter' }[c], onclick: () => snakeTurn(d) }, t)));
  setTimeout(snakeDraw, 0);
  return el('div', { class: 'card sp-play' }, el('p', { class: 'muted small sp-hint', id: 'snake-score' }, '🍎 0'),
    el('p', { class: 'muted small sp-hint', id: 'snake-hint' }, g.over ? '' : g.started ? '' : 'Wisch über das Feld, nutz die Pfeile oder die Tastatur, um loszulegen.'),
    cv, g.over ? null : pad);
}

/* ---------- Flix fliegt ---------- */
// Tippen lässt Flix hochflattern. Zwischen den Stiften durchfliegen, nirgends anstoßen.
const FLY_W = 360, FLY_H = 540;
function flyNew() {
  Object.assign(sp.game, { y: FLY_H / 2, vy: 0, pipes: [], t: 0, score: 0, started: false, paused: false, speed: sp.level === 'schwer' ? 2.6 : 2.1, gap: sp.level === 'schwer' ? 150 : 175, clouds: [[40, 80], [220, 150], [300, 60]], combo: 0, fever: 0, passed: 0, pops: [], spark: [] });
  spKeys((e) => { if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); flyFlap(); } });
}
function spKeys(fn) {
  const g = sp.game, h = (e) => { if (currentView === 'spiele' && sp.game === g && !g.over) fn(e); };
  document.addEventListener('keydown', h);
  const old = g.cleanup; g.cleanup = () => { document.removeEventListener('keydown', h); old?.(); };
}
function flyFlap() {
  const g = sp.game; if (!g || g.over) return;
  g.vy = -6.4; sfx('flap');
  if (!g.started || g.paused) { g.started = true; g.paused = false; g.lastTs = null; document.getElementById('fly-hint')?.remove(); flyLoop(); }
}
// Feste Spielschritte (60 pro Sekunde), damit das Spiel auf jedem Bildschirm gleich schnell läuft (60 Hz, 120 Hz …)
const SP_STEP = 1000 / 60;
function spAdvance(g, ts, tick) {
  const now = ts ?? performance.now();
  if (g.lastTs == null) { g.lastTs = now; g.acc = SP_STEP; }
  g.acc += Math.min(now - g.lastTs, 100); g.lastTs = now;
  while (g.acc >= SP_STEP) { g.acc -= SP_STEP; if (tick()) return true; }
  return false;
}
function flyTick() {
  const g = sp.game;
  g.t++; g.vy = Math.min(g.vy + 0.34, 9); g.y += g.vy;
  if (g.t % Math.round(95 / (g.speed / 2.1)) === 1) { const top = 60 + Math.random() * (FLY_H - 120 - g.gap - 40); g.pipes.push({ x: FLY_W + 30, top, passed: false, c: (g.pipeN = (g.pipeN || 0) + 1) }); }
  for (const p of g.pipes) p.x -= g.speed;
  g.pipes = g.pipes.filter((p) => p.x > -70);
  g.clouds.forEach((c) => { c[0] -= g.speed * 0.25; if (c[0] < -60) c[0] = FLY_W + 40; });
  const fx = 90, r = 15; // Flix als Kreis, etwa so groß wie das sichtbare Fuchsgesicht
  let hit = g.y + r > FLY_H - 30 || g.y - r < 0;
  for (const p of g.pipes) {
    if (flyHitsPencil(fx, g.y, r, p.x, p.top, g.gap)) hit = true;
    if (!p.passed && p.x + 52 < fx - r) {
      p.passed = true; g.passed = (g.passed || 0) + 1;
      // Perfekt: mitten durch die Lücke. 3 perfekte in Folge oder alle 10 Stifte: Doppelte Punkte!
      const perfect = Math.abs(g.y - (p.top + g.gap / 2)) < g.gap * 0.2;
      g.combo = perfect ? (g.combo || 0) + 1 : 0;
      if ((perfect && g.combo % 3 === 0) || g.passed % 10 === 0) { g.fever = 420; g.feverN = (g.feverN || 0) + 1; sfx('fever'); buzz?.([15, 30, 15]); flyPop(g, '🔥 DOPPELTE PUNKTE!', 'big'); }
      const pts = g.fever > 0 ? 2 : 1;
      g.score += pts; sfx(perfect ? 'perfect' : 'point');
      flyPop(g, `${perfect ? 'Perfekt! ' : ''}+${pts}`, pts > 1 ? 'gold' : '');
      if (g.passed % 10 === 0) g.speed += 0.2;
    }
  }
  if (g.fever > 0) { g.fever--; if (g.t % 3 === 0) (g.spark ||= []).push({ x: fx - 16, y: g.y + (Math.random() - 0.5) * 20, life: 30, c: ['#fde047', '#fb923c', '#f472b6'][g.t % 3] }); }
  if (g.spark) { g.spark.forEach((q) => { q.x -= g.speed + 0.6; q.life--; }); g.spark = g.spark.filter((q) => q.life > 0); }
  if (g.pops) { g.pops.forEach((q) => { q.y -= 0.9; q.life--; }); g.pops = g.pops.filter((q) => q.life > 0); }
  return hit;
}
// Genaue Kollision: Stiftkörper (Rechteck) und Spitze (Dreieck), nicht nur ein grober Kasten
function flyDistSeg(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}
function flyHitsPencil(cx, cy, r, x, top, gap) {
  const w = 52, tip = 26;
  const rect = (y0, y1) => { if (y1 <= y0) return false; const nx = Math.max(x, Math.min(cx, x + w)), ny = Math.max(y0, Math.min(cy, y1)); return Math.hypot(cx - nx, cy - ny) < r; };
  const tri = (a, b, c) => {
    const sgn = (p, q, t) => (p[0] - t[0]) * (q[1] - t[1]) - (q[0] - t[0]) * (p[1] - t[1]);
    const P = [cx, cy], d1 = sgn(P, a, b), d2 = sgn(P, b, c), d3 = sgn(P, c, a);
    if (!((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0))) return true;
    return flyDistSeg(cx, cy, ...a, ...b) < r || flyDistSeg(cx, cy, ...b, ...c) < r || flyDistSeg(cx, cy, ...c, ...a) < r;
  };
  const by = top + gap;
  return rect(0, top - tip) || (top > 0 && tri([x, top - tip], [x + w, top - tip], [x + w / 2, top]))
    || rect(by + tip, FLY_H - 30) || tri([x, by + tip], [x + w, by + tip], [x + w / 2, by]);
}
function flyPop(g, text, kind) { (g.pops ||= []).push({ text, kind, x: kind === 'big' ? FLY_W / 2 : 120, y: kind === 'big' ? FLY_H / 2 - 60 : g.y - 30, life: kind === 'big' ? 80 : 45 }); }
function flyLoop(ts) {
  const g = sp.game; if (!g || g.id !== 'fly' || g.over) return;
  if (currentView !== 'spiele') { g.paused = true; g.lastTs = null; return; }
  const hit = spAdvance(g, ts, flyTick);
  flyDraw();
  if (hit) {
    const rec = g.score > (sp.best.fly || 0); if (rec) { sp.best.fly = g.score; spSave(); }
    buzz?.([30, 40, 30]); spEnd(rec && g.score ? `🎉 Neuer Rekord: ${g.score} ${g.score === 1 ? 'Punkt' : 'Punkte'}!` : `✏️ ${g.score} ${g.score === 1 ? 'Punkt' : 'Punkte'} (${g.passed || 0} Stifte${g.feverN ? `, ${g.feverN}× Bonus` : ''})`, rec && g.score > 0); return;
  }
  g.raf = requestAnimationFrame(flyLoop);
}
function flyDraw() {
  const g = sp.game, cv = document.getElementById('fly-cv'); if (!cv || !g || g.id !== 'fly') return;
  const ctx = cv.getContext('2d');
  const sky = ctx.createLinearGradient(0, 0, 0, FLY_H); sky.addColorStop(0, '#7dd3fc'); sky.addColorStop(1, '#e0f2fe');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, FLY_W, FLY_H);
  ctx.fillStyle = 'rgba(255,255,255,.9)';
  for (const [x, y] of g.clouds) { ctx.beginPath(); ctx.arc(x, y, 16, 0, 7); ctx.arc(x + 18, y - 8, 20, 0, 7); ctx.arc(x + 38, y, 15, 0, 7); ctx.fill(); }
  for (const p of g.pipes) { flyPencil(ctx, p.x, 0, p.top, true, p.c); flyPencil(ctx, p.x, p.top + g.gap, FLY_H - 30 - p.top - g.gap, false, p.c + 2); }
  ctx.fillStyle = '#86efac'; ctx.fillRect(0, FLY_H - 30, FLY_W, 30); ctx.fillStyle = '#4ade80';
  for (let x = -((g.t * g.speed) % 24); x < FLY_W; x += 24) ctx.fillRect(x, FLY_H - 30, 12, 6);
  for (const q of g.spark || []) { ctx.globalAlpha = q.life / 30; ctx.fillStyle = q.c; ctx.beginPath(); ctx.arc(q.x, q.y, 3 + (q.life / 30) * 3, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
  if (g.fever > 0) { // goldener Rahmen und Zeitbalken während der Bonus-Phase
    const blink = g.fever < 90 && Math.floor(g.fever / 8) % 2;
    ctx.strokeStyle = blink ? 'rgba(251,191,36,.35)' : `rgba(251,191,36,${0.7 + 0.3 * Math.sin(g.t / 5)})`; ctx.lineWidth = 10; ctx.strokeRect(5, 5, FLY_W - 10, FLY_H - 40);
    ctx.fillStyle = 'rgba(15,23,42,.35)'; ctx.fillRect(FLY_W / 2 - 60, 74, 120, 8); ctx.fillStyle = '#fbbf24'; ctx.fillRect(FLY_W / 2 - 60, 74, 120 * (g.fever / 420), 8);
    ctx.font = 'bold 15px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.strokeStyle = 'rgba(15,23,42,.6)'; ctx.lineWidth = 3; ctx.strokeText('🔥 2× PUNKTE', FLY_W / 2, 100); ctx.fillText('🔥 2× PUNKTE', FLY_W / 2, 100);
  } else if (g.combo) {
    ctx.font = 'bold 14px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.strokeStyle = 'rgba(15,23,42,.55)'; ctx.lineWidth = 3;
    const t = `Perfekt-Serie ${g.combo}/3`; ctx.strokeText(t, FLY_W / 2, 86); ctx.fillText(t, FLY_W / 2, 86);
  }
  ctx.save(); ctx.translate(90, g.y); ctx.rotate(Math.max(-0.5, Math.min(0.9, g.vy / 12)));
  ctx.font = '36px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🦊', 0, 2); ctx.restore();
  ctx.fillStyle = '#fff'; ctx.strokeStyle = 'rgba(15,23,42,.55)'; ctx.lineWidth = 5; ctx.font = 'bold 40px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.strokeText(String(g.score), FLY_W / 2, 58); ctx.fillText(String(g.score), FLY_W / 2, 58);
  for (const q of g.pops || []) {
    const big = q.kind === 'big', a = Math.min(1, q.life / 20), sc = big ? 1 + Math.max(0, (q.life - 60) / 20) * 0.5 : 1;
    ctx.globalAlpha = a; ctx.font = `900 ${Math.round((big ? 30 : 18) * sc)}px system-ui, sans-serif`; ctx.textAlign = 'center';
    ctx.lineWidth = big ? 6 : 4; ctx.strokeStyle = 'rgba(15,23,42,.6)'; ctx.fillStyle = big || q.kind === 'gold' ? '#fde047' : '#fff';
    ctx.strokeText(q.text, q.x, q.y); ctx.fillText(q.text, q.x, q.y);
  }
  ctx.globalAlpha = 1;
}
// Ein Buntstift als Hindernis (Spitze zeigt zur Lücke)
function flyPencil(ctx, x, y, h, down, n = 0) {
  if (h <= 0) return;
  const w = 52, tip = 26, cols = ['#f43f5e', '#f59e0b', '#8b5cf6', '#10b981', '#3b82f6'], c = cols[n % cols.length];
  const bodyY = down ? y : y + tip, bodyH = h - tip;
  ctx.fillStyle = c; ctx.fillRect(x, bodyY, w, bodyH);
  ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(x + 6, bodyY, 8, bodyH);
  ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(x + w - 10, bodyY, 10, bodyH);
  const ty = down ? y + bodyH : y + tip;
  ctx.fillStyle = '#fde68a'; ctx.beginPath();
  if (down) { ctx.moveTo(x, ty); ctx.lineTo(x + w, ty); ctx.lineTo(x + w / 2, ty + tip); } else { ctx.moveTo(x, ty); ctx.lineTo(x + w, ty); ctx.lineTo(x + w / 2, ty - tip); }
  ctx.fill();
  ctx.fillStyle = c; ctx.beginPath(); const py = down ? ty + tip : ty - tip, k = down ? -9 : 9;
  ctx.moveTo(x + w / 2 - 8, py + k); ctx.lineTo(x + w / 2 + 8, py + k); ctx.lineTo(x + w / 2, py); ctx.fill();
}
function flyView() {
  const g = sp.game;
  const cv = el('canvas', { id: 'fly-cv', width: FLY_W, height: FLY_H, class: 'arcade-cv' });
  cv.addEventListener('pointerdown', (e) => { e.preventDefault(); flyFlap(); });
  setTimeout(flyDraw, 0);
  return el('div', { class: 'card sp-play' },
    el('p', { class: 'muted small sp-hint' }, sp.best.fly ? `Rekord: ${sp.best.fly} Punkte · Tipp: 3× genau mittig durch = 🔥 doppelte Punkte` : 'Flieg genau mittig durch die Lücke: 3× perfekt = 🔥 doppelte Punkte!'),
    el('div', { class: 'arcade-wrap' }, cv, g.over ? null : el('div', { class: 'arcade-hint', id: 'fly-hint' }, g.started ? '⏸ Tippen zum Weiterfliegen' : '👆 Tippen zum Fliegen')));
}

/* ---------- Bücherturm ---------- */
// Ein Buch schwebt hin und her. Tippen lässt es fallen. Was übersteht, fällt runter.
const TW_W = 360, TW_H = 540, TW_BH = 26;
const TW_COLS = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899'];
function towerNew() {
  const w = 200;
  Object.assign(sp.game, { stack: [{ x: (TW_W - w) / 2, w, c: '#64748b' }], cur: null, dir: 1, speed: sp.level === 'schwer' ? 3.4 : 2.6, score: 0, perfect: 0, bonus: 0, pops: [], falling: [], cam: 0, started: false });
  towerNext();
  spKeys((e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); towerDrop(); } });
}
function towerNext() {
  const g = sp.game, top = g.stack[g.stack.length - 1];
  g.cur = { x: g.stack.length % 2 ? -top.w * 0.5 : TW_W - top.w * 0.5, w: top.w, c: TW_COLS[g.stack.length % TW_COLS.length] };
  g.dir = g.stack.length % 2 ? 1 : -1;
}
function towerDrop() {
  const g = sp.game; if (!g || g.over || !g.cur) return;
  if (!g.started) { g.started = true; g.lastTs = null; document.getElementById('tower-hint')?.remove(); towerLoop(); return; }
  if (g.paused) { g.paused = false; g.lastTs = null; towerLoop(); return; }
  const top = g.stack[g.stack.length - 1], c = g.cur;
  let left = Math.max(c.x, top.x), right = Math.min(c.x + c.w, top.x + top.w);
  if (right - left <= 0) { g.falling.push({ ...c, y: g.stack.length, vy: 0 }); g.cur = null; towerFinish(); return; }
  if (Math.abs(c.x - top.x) < 5) { // perfekt getroffen
    left = top.x; right = top.x + top.w; g.perfect++; sfx(g.perfect >= 3 ? 'fever' : 'perfect'); buzz?.(8); g.flash = 10;
    const b = g.perfect >= 3 ? g.perfect - 1 : 0; g.bonus += b;
    if (g.perfect >= 3 && right - left < 200) { const add = Math.min(10, 200 - (right - left)); left = Math.max(0, left - add / 2); right = Math.min(TW_W, right + add / 2); } // Buch wächst wieder
    g.pops.push({ t: 0, txt: b ? `PERFEKT! +${1 + b}` : 'Perfekt!', y: g.stack.length });
  }
  else {
    g.perfect = 0; sfx('pop');
    if (c.x < top.x) g.falling.push({ x: c.x, w: top.x - c.x, c: c.c, y: g.stack.length, vy: 0 });
    else g.falling.push({ x: right, w: c.x + c.w - right, c: c.c, y: g.stack.length, vy: 0 });
  }
  g.stack.push({ x: left, w: right - left, c: c.c });
  g.score = g.stack.length - 1 + g.bonus;
  if ((g.stack.length - 1) % 5 === 0) g.speed += 0.35;
  towerNext();
}
function towerFinish() {
  const g = sp.game;
  const rec = g.score > (sp.best.tower || 0); if (rec) { sp.best.tower = g.score; spSave(); }
  setTimeout(() => { if (sp.game === g) spEnd(rec && g.score ? `🎉 Neuer Rekord: ${g.score} Punkte!` : `📚 ${g.score} Punkte (${g.stack.length - 1} Bücher${g.bonus ? `, +${g.bonus} Perfekt-Bonus` : ''})`, rec && g.score > 0); }, 700);
}
function towerTick() {
  const g = sp.game;
  if (g.cur) { g.cur.x += g.dir * g.speed; if (g.cur.x > TW_W - g.cur.w * 0.15) g.dir = -1; if (g.cur.x < -g.cur.w * 0.85) g.dir = 1; }
  for (const f of g.falling) { f.vy += 0.05; f.y -= f.vy; }
  g.falling = g.falling.filter((f) => f.y > -20);
  const want = Math.max(0, g.stack.length - 12); g.cam += (want - g.cam) * 0.1;
  return false;
}
function towerLoop(ts) {
  const g = sp.game; if (!g || g.id !== 'tower' || g.over && !g.falling.length) return;
  if (currentView !== 'spiele') { g.paused = true; g.lastTs = null; return; }
  spAdvance(g, ts, towerTick);
  towerDraw();
  if (!g.over) g.raf = requestAnimationFrame(towerLoop);
}
function towerDraw() {
  const g = sp.game, cv = document.getElementById('tower-cv'); if (!cv || !g || g.id !== 'tower') return;
  const ctx = cv.getContext('2d');
  const bg = ctx.createLinearGradient(0, 0, 0, TW_H); bg.addColorStop(0, '#312e81'); bg.addColorStop(1, '#a78bfa');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, TW_W, TW_H);
  ctx.fillStyle = 'rgba(255,255,255,.7)';
  for (let i = 0; i < 25; i++) { const sx = (i * 97) % TW_W, sy = (i * 61 + g.cam * 10) % TW_H; ctx.fillRect(sx, sy, 2, 2); }
  const yOf = (i) => TW_H - 40 - (i - g.cam) * TW_BH;
  const book = (b, y) => {
    ctx.fillStyle = b.c; ctx.fillRect(b.x, y - TW_BH, b.w, TW_BH - 2);
    ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(b.x, y - TW_BH + 4, b.w, 3); ctx.fillRect(b.x, y - 8, b.w, 3);
    ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.fillRect(b.x + b.w - 6, y - TW_BH, 6, TW_BH - 2);
  };
  ctx.fillStyle = '#1e1b4b'; ctx.fillRect(0, yOf(0), TW_W, 60);
  g.stack.forEach((b, i) => book(b, yOf(i)));
  for (const f of g.falling) book(f, yOf(f.y));
  if (g.cur && !g.over) book(g.cur, yOf(g.stack.length));
  if (g.flash > 0) { g.flash--; ctx.fillStyle = `rgba(255,255,255,${g.flash / 30})`; ctx.fillRect(0, 0, TW_W, TW_H); }
  ctx.fillStyle = '#fff'; ctx.font = 'bold 40px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(String(g.score), TW_W / 2, 58);
  if (g.perfect >= 2) { ctx.font = 'bold 16px system-ui, sans-serif'; ctx.fillStyle = '#fde047'; ctx.fillText(`Perfekt ×${g.perfect}!${g.perfect >= 3 ? ' 🔥' : ''}`, TW_W / 2, 84); }
  if (g.perfect >= 3) { ctx.strokeStyle = (g.flash || 0) % 4 < 2 ? '#facc15' : '#f59e0b'; ctx.lineWidth = 6; ctx.strokeRect(3, 3, TW_W - 6, TW_H - 6); }
  g.pops = (g.pops || []).filter((p) => p.t < 40);
  ctx.font = 'bold 22px system-ui, sans-serif'; ctx.lineWidth = 4;
  for (const p of g.pops) { p.t++; const py = yOf(p.y) - TW_BH - 6 - p.t; ctx.globalAlpha = 1 - p.t / 42; ctx.strokeStyle = '#1e1b4b'; ctx.strokeText(p.txt, TW_W / 2, py); ctx.fillStyle = '#fde047'; ctx.fillText(p.txt, TW_W / 2, py); }
  ctx.globalAlpha = 1;
}
function towerView() {
  const g = sp.game;
  const cv = el('canvas', { id: 'tower-cv', width: TW_W, height: TW_H, class: 'arcade-cv' });
  cv.addEventListener('pointerdown', (e) => { e.preventDefault(); towerDrop(); });
  setTimeout(towerDraw, 0);
  return el('div', { class: 'card sp-play' },
    el('p', { class: 'muted small sp-hint' }, sp.best.tower ? `Rekord: ${sp.best.tower} Bücher` : 'Triff genau, dann bleibt das Buch breit!'),
    el('div', { class: 'arcade-wrap' }, cv, g.over ? null : el('div', { class: 'arcade-hint', id: 'tower-hint' }, g.started ? '⏸ Tippen zum Weitermachen' : '👆 Tippen zum Starten, dann tippen zum Fallenlassen')));
}

/* ---------- Einbau ---------- */
(function spieleEinbauen() {
  const orig = render;
  render = function (...a) { const r = orig.apply(this, a); if (currentView === 'spiele' && !sp.game) renderSpiele(); spBadge(); return r; };
  const origShow = window.showView;
  window.showView = function (name, ...rest) {
    if (name !== 'spiele' && sp.game?.id === 'snake' && sp.game.timer) { clearInterval(sp.game.timer); sp.game.timer = null; sp.game.started = false; }
    const r = origShow.call(this, name, ...rest);
    if (name === 'spiele') renderSpiele();
    return r;
  };
  spBadge();
})();

/* ---------- Alte Rekorde einmal in die weltweite Bestenliste übertragen ---------- */
// Damit die Liste nicht leer startet: beste Ergebnisse von diesem Gerät, einmal pro Konto.
function wbBackfill() {
  if (typeof isAccount !== 'function' || !isAccount()) return;
  const a = getAuth(), flag = `schulplaner.wbBackfill.${a.userId}`;
  if (localStorage.getItem(flag)) return;
  const out = {}, put = (k, v) => { v = Math.round(Number(v) || 0); k = String(k).toLowerCase().slice(0, 24); if (v > 0 && v <= 1000 && /^[a-z0-9_-]{2,24}$/.test(k)) out[k] = Math.max(out[k] || 0, v); };
  try { for (const [k, list] of Object.entries(fqs?.scores || {})) put(k, Math.max(0, ...(list || []).map((x) => x.score))); } catch (e) { /* egal */ }
  try { for (const [k, list] of Object.entries(geo?.scores || {})) put(`geo-${k}`, Math.max(0, ...(list || []).map((x) => x.score))); } catch (e) { /* egal */ }
  try { for (const [k, v] of Object.entries(sprint?.best || {})) put(`mathe-${k}`, v); } catch (e) { /* egal */ }
  for (const k of ['fly', 'tower', 'snake']) put(`arcade-${k}`, sp.best[k]);
  if (!Object.keys(out).length) { localStorage.setItem(flag, '1'); return; }
  (async () => {
    try {
      await sb('/rest/v1/rpc/submit_scores', { method: 'POST', token: await accessToken(), body: { scores: out } });
      localStorage.setItem(flag, '1');
    } catch (e) { /* SQL noch nicht ausgeführt oder offline: beim nächsten Start nochmal */ }
  })();
}
setTimeout(wbBackfill, 6000);

/* ---------- Startbonus: Trophäen für Runden, die vor der Spiele-Ecke gespielt wurden ---------- */
// Einmal pro Konto/Gerät-Stand: 5 🏆 Willkommen + 1 🏆 je gespeicherter guter Runde (ab 5 richtig), höchstens 30.
function trophyStartBonus() {
  const r = typeof state !== 'undefined' && state.rewards;
  if (!r || r.trophyStart) return;
  let n = 0;
  const count = (obj) => { for (const list of Object.values(obj || {})) n += (list || []).filter((x) => (Number(x.right) || 0) >= 5).length; };
  try { count(fqs.scores); } catch (e) { /* egal */ }
  try { count(geo.scores); } catch (e) { /* egal */ }
  r.trophyStart = todayIso();
  earnTrophy(5 + Math.min(30, n), 'Startbonus');
}
setTimeout(trophyStartBonus, 2500);

/* ---------- 🧱 Kreide-Knaller (Ausbrecher mit Power-ups) ---------- */
const BR_W = 360, BR_H = 540, BR_COLS = 8, BR_BW = 42, BR_BH = 16, BR_PY = 500;
const BR_COL = ['#f43f5e', '#fb923c', '#facc15', '#4ade80', '#38bdf8', '#a78bfa', '#f472b6'];
function brickNew() {
  Object.assign(sp.game, { score: 0, lives: 3, level: 1, px: BR_W / 2, pw: 72, balls: [], bricks: [], drops: [], pops: [], parts: [], combo: 0, wide: 0, fire: 0, started: false, paused: false, shake: 0 });
  brickLevel();
  spKeys((e) => { const g = sp.game; if (e.key === 'ArrowLeft') g.keyDir = -1; else if (e.key === 'ArrowRight') g.keyDir = 1; else if (e.key === ' ') { e.preventDefault(); brickLaunch(); } });
  const up = (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') sp.game && (sp.game.keyDir = 0); };
  document.addEventListener('keyup', up); const old = sp.game.cleanup; sp.game.cleanup = () => { document.removeEventListener('keyup', up); old?.(); };
}
function brickLevel() {
  const g = sp.game, L = g.level, rows = Math.min(4 + L, 9);
  g.bricks = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < BR_COLS; c++) {
    const pat = [() => true, () => (r + c) % 2 === 0 || r < 2, () => Math.abs(c - 3.5) <= r * 0.6 + 0.5, () => c !== 3 && c !== 4 || r % 2 === 0, () => r % 3 !== 2][(L - 1) % 5];
    if (!pat()) continue;
    const hp = L >= 2 && r < Math.min(L - 1, 3) ? 2 : 1;
    g.bricks.push({ x: 4 + c * (BR_BW + 2), y: 70 + r * (BR_BH + 3), hp, max: hp, c: BR_COL[r % BR_COL.length], steel: L >= 4 && r === rows - 1 && c % 3 === 1 });
  }
  g.balls = [{ x: g.px, y: BR_PY - 8, vx: 0, vy: 0, stuck: true }];
  g.drops = [];
}
function brickSpeed() { return Math.min(4.6 + sp.game.level * 0.35 + (sp.level === 'schwer' ? 0.8 : 0), 8); }
function brickLaunch() {
  const g = sp.game; if (!g || g.over) return;
  if (!g.started || g.paused) { g.started = true; g.paused = false; g.lastTs = null; document.getElementById('brick-hint')?.remove(); brickLoop(); }
  for (const b of g.balls) if (b.stuck) { const s = brickSpeed(), a = -Math.PI / 2 + (Math.random() - 0.5) * 0.6; b.vx = Math.cos(a) * s; b.vy = Math.sin(a) * s; b.stuck = false; sfx('tap'); }
}
function brickPop(x, y, txt, col) { sp.game.pops.push({ x, y, txt, t: 0, col: col || '#fde047' }); }
function brickTick() {
  const g = sp.game;
  if (g.keyDir) g.px += g.keyDir * 7;
  const pw = g.wide > 0 ? 112 : g.pw; g.px = Math.max(pw / 2, Math.min(BR_W - pw / 2, g.px));
  if (g.wide > 0) g.wide--; if (g.fire > 0) g.fire--; if (g.shake > 0) g.shake--;
  for (const b of g.balls) {
    if (b.stuck) { b.x = g.px; b.y = BR_PY - 8; continue; }
    const steps = 2;
    for (let s = 0; s < steps; s++) {
      b.x += b.vx / steps; b.y += b.vy / steps;
      if (b.x < 6) { b.x = 6; b.vx = Math.abs(b.vx); } if (b.x > BR_W - 6) { b.x = BR_W - 6; b.vx = -Math.abs(b.vx); }
      if (b.y < 6) { b.y = 6; b.vy = Math.abs(b.vy); }
      // Schläger: Abprallwinkel hängt davon ab, wo der Ball trifft
      if (b.vy > 0 && b.y >= BR_PY - 6 && b.y <= BR_PY + 8 && Math.abs(b.x - g.px) <= pw / 2 + 6) {
        const off = (b.x - g.px) / (pw / 2), a = -Math.PI / 2 + off * 1.05, sp2 = brickSpeed();
        b.vx = Math.cos(a) * sp2; b.vy = Math.sin(a) * sp2; b.y = BR_PY - 7; sfx('pop');
        if (g.combo >= 5) brickPop(g.px, BR_PY - 20, `Combo ${g.combo}!`, '#f472b6');
        g.combo = 0;
      }
      for (const k of g.bricks) {
        if (k.hp <= 0 || b.x < k.x - 6 || b.x > k.x + BR_BW + 6 || b.y < k.y - 6 || b.y > k.y + BR_BH + 6) continue;
        if (!(g.fire > 0 && !k.steel)) { // abprallen an der kürzeren Seite
          const dx = Math.min(Math.abs(b.x - k.x), Math.abs(b.x - k.x - BR_BW)), dy = Math.min(Math.abs(b.y - k.y), Math.abs(b.y - k.y - BR_BH));
          if (dx < dy) b.vx = -b.vx; else b.vy = -b.vy;
        }
        if (k.steel) { sfx('tap'); break; }
        k.hp = g.fire > 0 ? 0 : k.hp - 1;
        if (k.hp <= 0) {
          g.combo++; const mult = g.combo >= 12 ? 4 : g.combo >= 8 ? 3 : g.combo >= 4 ? 2 : 1, pts = 10 * k.max * mult;
          g.score += pts; brickPop(k.x + BR_BW / 2, k.y, `+${pts}${mult > 1 ? ` ×${mult}` : ''}`);
          for (let i = 0; i < 8; i++) g.parts.push({ x: k.x + BR_BW / 2, y: k.y + BR_BH / 2, vx: (Math.random() - 0.5) * 5, vy: (Math.random() - 0.8) * 4, t: 0, c: k.c });
          sfx(g.combo >= 8 ? 'perfect' : 'point'); buzz?.(4);
          if (g.combo === 8 || g.combo === 12) { sfx('fever'); g.shake = 10; }
          if (Math.random() < 0.16) g.drops.push({ x: k.x + BR_BW / 2, y: k.y, k: fq.pick(['wide', 'multi', 'fire', 'multi', 'wide', 'life']) });
        } else sfx('tap');
        if (!(g.fire > 0)) break;
      }
    }
  }
  // Power-ups fallen runter
  for (const d of g.drops) {
    d.y += 2.4;
    if (d.y >= BR_PY - 8 && d.y <= BR_PY + 10 && Math.abs(d.x - g.px) <= pw / 2 + 10) {
      d.got = true; sfx('fever'); buzz?.([8, 20, 8]);
      if (d.k === 'wide') { g.wide = 600; brickPop(g.px, BR_PY - 30, 'Breiter Schläger!', '#38bdf8'); }
      if (d.k === 'fire') { g.fire = 420; brickPop(g.px, BR_PY - 30, '🔥 Feuerball!', '#fb923c'); }
      if (d.k === 'life') { g.lives = Math.min(5, g.lives + 1); brickPop(g.px, BR_PY - 30, '+1 ❤️', '#f43f5e'); }
      if (d.k === 'multi') { const src = g.balls.find((b) => !b.stuck) || g.balls[0]; for (const a of [-0.5, 0.5]) { const s = brickSpeed(); g.balls.push({ x: src.x, y: src.y, vx: Math.cos(-Math.PI / 2 + a) * s, vy: Math.sin(-Math.PI / 2 + a) * s }); } brickPop(g.px, BR_PY - 30, '3 Bälle!', '#a78bfa'); }
    }
  }
  g.drops = g.drops.filter((d) => !d.got && d.y < BR_H);
  for (const p of g.parts) { p.x += p.vx; p.y += p.vy; p.vy += 0.2; p.t++; }
  g.parts = g.parts.filter((p) => p.t < 30);
  g.balls = g.balls.filter((b) => b.y < BR_H + 10);
  if (!g.balls.length) {
    g.lives--; g.combo = 0; g.wide = 0; g.fire = 0; sfx('lose'); buzz?.([30, 40, 30]); g.shake = 14;
    if (g.lives <= 0) {
      const rec = g.score > (sp.best.brick || 0); if (rec) { sp.best.brick = g.score; spSave(); }
      spEnd(rec && g.score ? `🎉 Neuer Rekord: ${g.score} Punkte (Level ${g.level})!` : `🧱 ${g.score} Punkte · Level ${g.level}`, rec && g.score > 0); return true;
    }
    g.balls = [{ x: g.px, y: BR_PY - 8, vx: 0, vy: 0, stuck: true }];
  }
  if (!g.bricks.some((k) => k.hp > 0 && !k.steel)) {
    const bonus = 100 * g.level + 50 * g.lives; g.score += bonus; g.level++; sfx('win'); confetti?.(60);
    brickPop(BR_W / 2, BR_H / 2, `Level geschafft! +${bonus}`, '#4ade80'); brickLevel();
  }
  return false;
}
function brickLoop(ts) {
  const g = sp.game; if (!g || g.id !== 'brick' || g.over) return;
  if (currentView !== 'spiele') { g.paused = true; g.lastTs = null; return; }
  if (spAdvance(g, ts, brickTick)) return;
  brickDraw();
  if (!g.over) g.raf = requestAnimationFrame(brickLoop);
}
function brickDraw() {
  const g = sp.game, cv = document.getElementById('brick-cv'); if (!cv || !g || g.id !== 'brick') return;
  const ctx = cv.getContext('2d'), pw = g.wide > 0 ? 112 : g.pw;
  ctx.save(); if (g.shake > 0) ctx.translate((Math.random() - 0.5) * g.shake * 0.6, (Math.random() - 0.5) * g.shake * 0.6);
  // Tafel
  ctx.fillStyle = '#1f3a2e'; ctx.fillRect(-10, -10, BR_W + 20, BR_H + 20);
  ctx.strokeStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.moveTo(0, i * 47 + 10); ctx.lineTo(BR_W, i * 47 + 30); ctx.stroke(); }
  for (const k of g.bricks) {
    if (k.hp <= 0) continue;
    ctx.fillStyle = k.steel ? '#94a3b8' : k.c; ctx.globalAlpha = k.hp < k.max ? 0.55 : 1;
    ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(k.x, k.y, BR_BW, BR_BH, 4); else ctx.rect(k.x, k.y, BR_BW, BR_BH); ctx.fill();
    ctx.globalAlpha = 1; ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(k.x + 3, k.y + 2, BR_BW - 6, 3);
    if (k.steel) { ctx.fillStyle = '#475569'; ctx.fillRect(k.x + 6, k.y + 7, BR_BW - 12, 2); }
  }
  for (const p of g.parts) { ctx.globalAlpha = 1 - p.t / 30; ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, 4, 4); }
  ctx.globalAlpha = 1;
  ctx.font = '20px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const d of g.drops) ctx.fillText({ wide: '↔️', multi: '⚾', fire: '🔥', life: '❤️' }[d.k], d.x, d.y);
  // Schläger (ein Lineal)
  const grd = ctx.createLinearGradient(0, BR_PY, 0, BR_PY + 12); grd.addColorStop(0, g.wide > 0 ? '#7dd3fc' : '#fde68a'); grd.addColorStop(1, g.wide > 0 ? '#0284c7' : '#d97706');
  ctx.fillStyle = grd; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(g.px - pw / 2, BR_PY, pw, 12, 6); else ctx.rect(g.px - pw / 2, BR_PY, pw, 12); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.35)'; for (let x = g.px - pw / 2 + 6; x < g.px + pw / 2 - 4; x += 8) ctx.fillRect(x, BR_PY + 1, 1, 4);
  for (const b of g.balls) {
    if (g.fire > 0 || g.combo >= 8) { ctx.fillStyle = g.fire > 0 ? 'rgba(251,146,60,.35)' : 'rgba(250,204,21,.35)'; ctx.beginPath(); ctx.arc(b.x - b.vx * 1.5, b.y - b.vy * 1.5, 9, 0, 7); ctx.fill(); }
    ctx.fillStyle = g.fire > 0 ? '#fb923c' : '#fff'; ctx.beginPath(); ctx.arc(b.x, b.y, 6, 0, 7); ctx.fill();
  }
  g.pops = g.pops.filter((p) => p.t < 45);
  ctx.font = 'bold 17px system-ui, sans-serif'; ctx.lineWidth = 3;
  for (const p of g.pops) { p.t++; const px = Math.max(60, Math.min(BR_W - 60, p.x)), py = p.y - p.t * 0.8; ctx.globalAlpha = 1 - p.t / 46; ctx.strokeStyle = '#000'; ctx.strokeText(p.txt, px, py); ctx.fillStyle = p.col; ctx.fillText(p.txt, px, py); }
  ctx.globalAlpha = 1;
  // Anzeige
  ctx.font = 'bold 22px system-ui, sans-serif'; ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.fillText(String(g.score), 12, 30);
  ctx.textAlign = 'center'; ctx.font = 'bold 14px system-ui, sans-serif'; ctx.fillText(`Level ${g.level}`, BR_W / 2, 30);
  ctx.textAlign = 'right'; ctx.fillText('❤️'.repeat(Math.max(0, g.lives)), BR_W - 10, 30);
  if (g.combo >= 4) { ctx.textAlign = 'center'; ctx.fillStyle = g.combo >= 8 ? '#facc15' : '#fda4af'; ctx.font = 'bold 15px system-ui, sans-serif'; ctx.fillText(`🔥 Combo ${g.combo} · ×${g.combo >= 12 ? 4 : g.combo >= 8 ? 3 : 2}`, BR_W / 2, 52); }
  if (g.combo >= 8 || g.fire > 0) { ctx.strokeStyle = g.fire > 0 ? '#fb923c' : '#facc15'; ctx.lineWidth = 5; ctx.strokeRect(2, 2, BR_W - 4, BR_H - 4); }
  ctx.restore();
}
function brickView() {
  const g = sp.game;
  const cv = el('canvas', { id: 'brick-cv', width: BR_W, height: BR_H, class: 'arcade-cv' });
  const move = (e) => { const r = cv.getBoundingClientRect(); if (sp.game === g) g.px = (e.clientX - r.left) * BR_W / r.width; };
  cv.addEventListener('pointermove', move);
  cv.addEventListener('pointerdown', (e) => { e.preventDefault(); move(e); brickLaunch(); });
  cv.style.touchAction = 'none';
  setTimeout(brickDraw, 0);
  return el('div', { class: 'card sp-play' },
    el('p', { class: 'muted small sp-hint' }, sp.best.brick ? `Rekord: ${sp.best.brick} Punkte` : 'Zerschlag alle Kreide-Steine! Fang ↔️ ⚾ 🔥 ❤️ auf.'),
    el('div', { class: 'arcade-wrap' }, cv, g.over ? null : el('div', { class: 'arcade-hint', id: 'brick-hint' }, g.started ? '⏸ Tippen zum Weitermachen' : '👆 Finger bewegt das Lineal, tippen zum Abschießen')));
}
