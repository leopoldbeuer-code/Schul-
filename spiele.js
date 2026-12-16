/* NextClassmate – Spiele-Ecke: kleine Spiele zum Runterkommen.
   Bezahlt wird mit Trophäen (🏆), die es nur in den Lernspielen gibt. */
'use strict';

const SP_COST = 1; // 🏆 pro Runde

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
  { id: 'ttt', icon: '⭕', name: 'Drei gewinnt', sub: 'Gegen Flix, drei in einer Reihe' },
  { id: 'memo', icon: '🃏', name: 'Memory', sub: 'Finde alle Paare' },
  { id: 'four', icon: '🔴', name: 'Vier in einer Reihe', sub: 'Steine einwerfen gegen Flix' },
  { id: 'snake', icon: '🐍', name: 'Schlange', sub: 'Sammle Äpfel, stoß nirgends an' },
];
const sp = (() => { let s = {}; try { s = JSON.parse(localStorage.getItem('schulplaner.spiele')) || {}; } catch (e) { s = {}; } return { best: s.best || {}, wins: s.wins || {}, level: s.level || 'leicht', game: null }; })();
function spSave() { localStorage.setItem('schulplaner.spiele', JSON.stringify({ best: sp.best, wins: sp.wins, level: sp.level })); }

function spStart(id) {
  if (spTrophies() < SP_COST) { toast('Dir fehlt 1 🏆. Spiel eine Runde in den Lernspielen!'); buzz?.([30, 40, 30]); return; }
  state.rewards.trophies -= SP_COST; save(); spBadge();
  spStop();
  sp.game = { id, over: false };
  ({ ttt: tttNew, memo: memoNew, four: fourNew, snake: snakeNew })[id]();
  renderSpiele();
}
function spStop() { if (sp.game?.timer) clearInterval(sp.game.timer); if (sp.game?.cleanup) sp.game.cleanup(); sp.game = null; }
function spEnd(text, win) {
  const g = sp.game; if (!g || g.over) return;
  g.over = true; g.result = text;
  if (g.timer) clearInterval(g.timer);
  if (win) { sp.wins[g.id] = (sp.wins[g.id] || 0) + 1; spSave(); confetti?.(60); buzz?.(12); }
  renderSpiele();
}

function renderSpiele() {
  const box = document.getElementById('spiele-main');
  if (!box) return;
  const g = sp.game;
  const head = el('div', { class: 'card geo-intro sp-intro', style: '--c:#f59e0b' }, el('div', { class: 'geo-globe' }, '🕹️'),
    el('div', { class: 'grow' }, el('h2', {}, 'Spiele-Ecke'), el('p', { class: 'muted small' }, 'Zum Runterkommen. Jede Runde kostet 1 🏆. Trophäen bekommst du nur in den Lernspielen: ab 5 richtigen Antworten pro Runde.')),
    el('div', { class: 'sp-bal' }, el('b', {}, String(spTrophies())), el('span', {}, '🏆')));
  if (!g) {
    const cards = SP_GAMES.map((x) => el('button', { class: 'card geo-mode sp-card', onclick: () => spStart(x.id) },
      el('span', { class: 'fq-mi' }, x.icon), el('b', {}, x.name), el('span', { class: 'muted small' }, x.sub),
      el('span', { class: 'sp-cost' }, sp.wins[x.id] ? `${SP_COST} 🏆 · ${sp.wins[x.id]}× gewonnen` : sp.best[x.id] ? `${SP_COST} 🏆 · Rekord ${sp.best[x.id]}` : `${SP_COST} 🏆`)));
    const lvl = el('div', { class: 'segmented sp-level' }, ['leicht', 'schwer'].map((l) => el('button', { class: sp.level === l ? 'active' : '', onclick: () => { sp.level = l; spSave(); renderSpiele(); } }, l === 'leicht' ? '🙂 Flix leicht' : '😈 Flix schwer')));
    const empty = spTrophies() < SP_COST ? el('div', { class: 'card sp-empty' }, el('b', {}, 'Noch keine 🏆?'), el('p', { class: 'muted small' }, 'Spiel eine Runde Mathe, Deutsch, Englisch, Geschichte, Bio, Religion oder Geografie. Mit 5 oder mehr richtigen Antworten bekommst du Trophäen.'),
      el('button', { class: 'btn primary', onclick: () => showView('mathe') }, 'Zu den Lernspielen')) : null;
    box.replaceChildren(head, ...(empty ? [empty] : []), el('p', { class: 'muted small sp-lvl-l' }, 'Wie gut soll Flix spielen?'), lvl, el('div', { class: 'geo-modes sp-grid' }, cards));
    return;
  }
  const info = SP_GAMES.find((x) => x.id === g.id);
  const top = el('div', { class: 'geo-head' }, el('button', { class: 'btn small-btn', onclick: () => { spStop(); renderSpiele(); } }, '‹ Alle Spiele'), el('b', { class: 'grow' }, `${info.icon} ${info.name}`), el('span', { class: 'geo-stats' }, `${spTrophies()} 🏆`));
  const body = ({ ttt: tttView, memo: memoView, four: fourView, snake: snakeView })[g.id]();
  const end = g.over ? el('div', { class: 'card sp-over' }, el('b', {}, g.result),
    el('div', { class: 'sp-over-btns' }, el('button', { class: 'btn', onclick: () => { spStop(); renderSpiele(); } }, 'Fertig'),
      el('button', { class: 'btn primary', disabled: spTrophies() < SP_COST, onclick: () => spStart(g.id) }, spTrophies() < SP_COST ? 'Keine 🏆 mehr' : `Nochmal (${SP_COST} 🏆)`))) : null;
  box.replaceChildren(top, body, ...(end ? [end] : []));
}

/* ---------- Drei gewinnt (gegen Flix) ---------- */
const TTT_LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const tttWin = (b) => { for (const [a, c, d] of TTT_LINES) if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a]; return b.every(Boolean) ? 'draw' : null; };
function tttNew() { sp.game.b = Array(9).fill(''); sp.game.turn = 'X'; sp.game.first = Math.random() < 0.5 ? 'X' : 'O'; if (sp.game.first === 'O') tttAi(); }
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
  const i = sp.level === 'schwer' || Math.random() < 0.45 ? tttBest(g.b, 'O').i : free[Math.floor(Math.random() * free.length)];
  g.b[i] = 'O'; g.turn = 'X';
}
function tttCheck() { const w = tttWin(sp.game.b); if (w) spEnd(w === 'X' ? '🎉 Du hast gewonnen!' : w === 'O' ? '🦊 Flix hat gewonnen.' : '🤝 Unentschieden.', w === 'X'); return !!w; }
function tttView() {
  const g = sp.game;
  return el('div', { class: 'card sp-play' }, el('p', { class: 'muted small sp-hint' }, g.over ? '' : 'Du bist ✕, Flix ist ◯.'),
    el('div', { class: 'ttt' }, g.b.map((v, i) => el('button', { class: `ttt-c ${v ? `on ${v}` : ''}`, 'aria-label': `Feld ${i + 1}`, disabled: !!v || g.over, onclick: () => {
      if (g.over || g.b[i] || g.turn !== 'X') return;
      g.b[i] = 'X'; buzz?.(5);
      if (!tttCheck()) { g.turn = 'O'; renderSpiele(); setTimeout(() => { if (sp.game !== g) return; tttAi(); if (!tttCheck()) renderSpiele(); }, 350); }
    } }, v === 'X' ? '✕' : v === 'O' ? '◯' : ''))));
}

/* ---------- Memory ---------- */
const MEMO_SETS = [['🦊', '🐼', '🐸', '🦁', '🐙', '🦄', '🐝', '🐢'], ['🍕', '🍩', '🍉', '🍔', '🌮', '🍓', '🧁', '🥨'], ['⚽', '🎸', '🚀', '🎨', '🎲', '🏀', '🎧', '🪁']];
function memoNew() {
  const set = MEMO_SETS[Math.floor(Math.random() * MEMO_SETS.length)];
  sp.game.cards = fq.mix([...set, ...set]).map((e) => ({ e, open: false, done: false }));
  sp.game.pick = []; sp.game.moves = 0; sp.game.lock = false;
}
function memoView() {
  const g = sp.game, pairs = g.cards.filter((c) => c.done).length / 2;
  return el('div', { class: 'card sp-play' }, el('p', { class: 'muted small sp-hint' }, `Züge: ${g.moves} · Paare: ${pairs}/8${sp.best.memo ? ` · Rekord: ${sp.best.memo} Züge` : ''}`),
    el('div', { class: 'memo' }, g.cards.map((c, i) => el('button', { class: `memo-c ${c.open || c.done ? 'open' : ''} ${c.done ? 'done' : ''}`, 'aria-label': c.open || c.done ? c.e : 'Verdeckte Karte', onclick: () => {
      if (g.lock || g.over || c.open || c.done) return;
      c.open = true; g.pick.push(i); buzz?.(4);
      if (g.pick.length === 2) {
        g.moves++; const [a, b] = g.pick.map((k) => g.cards[k]);
        if (a.e === b.e) { a.done = b.done = true; g.pick = [];
          if (g.cards.every((x) => x.done)) { const rec = !sp.best.memo || g.moves < sp.best.memo; if (rec) { sp.best.memo = g.moves; spSave(); } spEnd(`🎉 Geschafft in ${g.moves} Zügen!${rec ? ' Neuer Rekord!' : ''}`, true); return; }
        } else { g.lock = true; setTimeout(() => { if (sp.game !== g) return; a.open = b.open = false; g.pick = []; g.lock = false; renderSpiele(); }, 800); }
      }
      renderSpiele();
    } }, el('span', {}, c.open || c.done ? c.e : '?')))));
}

/* ---------- Vier in einer Reihe ---------- */
const F_W = 7, F_H = 6;
function fourNew() { sp.game.b = Array.from({ length: F_H }, () => Array(F_W).fill(0)); sp.game.turn = 1; sp.game.last = null; }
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
    if (sp.level === 'leicht' && Math.random() < 0.5) col = cols[Math.floor(Math.random() * cols.length)];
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
  const r = fourDrop(g.b, col, 2); g.last = [r, col]; g.turn = 1;
}
function fourCheck() {
  const b = sp.game.b;
  if (fourWin(b, 1)) { spEnd('🎉 Vier in einer Reihe! Du hast gewonnen!', true); return true; }
  if (fourWin(b, 2)) { spEnd('🦊 Flix hat vier in einer Reihe.', false); return true; }
  if (b[0].every(Boolean)) { spEnd('🤝 Unentschieden, das Feld ist voll.', false); return true; }
  return false;
}
function fourView() {
  const g = sp.game;
  const play = (c) => {
    if (g.over || g.turn !== 1 || g.b[0][c]) return;
    const r = fourDrop(g.b, c, 1); g.last = [r, c]; buzz?.(6);
    if (!fourCheck()) { g.turn = 2; renderSpiele(); setTimeout(() => { if (sp.game !== g) return; fourAi(); if (!fourCheck()) renderSpiele(); }, 450); }
  };
  return el('div', { class: 'card sp-play' }, el('p', { class: 'muted small sp-hint' }, g.over ? '' : g.turn === 1 ? 'Du bist 🔴. Tipp auf eine Spalte.' : 'Flix überlegt …'),
    el('div', { class: 'four', style: `--w:${F_W}` }, [...Array(F_W).keys()].map((c) => el('button', { class: 'four-col', 'aria-label': `Spalte ${c + 1}`, disabled: g.over || g.turn !== 1 || !!g.b[0][c], onclick: () => play(c) },
      g.b.map((row, r) => el('span', { class: `four-c ${row[c] === 1 ? 'p1' : row[c] === 2 ? 'p2' : ''} ${g.last && g.last[0] === r && g.last[1] === c ? 'last' : ''}` }))))));
}

/* ---------- Schlange ---------- */
const SN = 16;
function snakeNew() {
  const g = sp.game;
  Object.assign(g, { snake: [[8, 8], [7, 8], [6, 8]], dir: [1, 0], next: [1, 0], apple: null, score: 0, started: false, speed: sp.level === 'schwer' ? 95 : 150 });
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
    buzz?.([30, 40, 30]); spEnd(`${rec && g.score ? '🎉 Neuer Rekord: ' : '🍎 Äpfel: '}${g.score}`, rec && g.score > 0); return;
  }
  g.snake.unshift(h);
  if (h[0] === g.apple[0] && h[1] === g.apple[1]) { g.score++; buzz?.(5); snakeApple(); } else g.snake.pop();
  snakeDraw();
}
function snakeDraw() {
  const g = sp.game, cv = document.getElementById('snake-cv'); if (!cv) return;
  const ctx = cv.getContext('2d'), n = cv.width / SN, dark = document.documentElement.dataset.theme === 'dark';
  ctx.fillStyle = dark ? '#1c1b29' : '#f3f1fb'; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.font = `${n * 0.85}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🍎', g.apple[0] * n + n / 2, g.apple[1] * n + n / 2 + 1);
  g.snake.forEach((s, i) => { ctx.fillStyle = i ? '#22c55e' : '#15803d'; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(s[0] * n + 1, s[1] * n + 1, n - 2, n - 2, n / 3); else ctx.rect(s[0] * n + 1, s[1] * n + 1, n - 2, n - 2); ctx.fill(); });
  const sc = document.getElementById('snake-score'); if (sc) sc.textContent = `🍎 ${g.score}${sp.best.snake ? ` · Rekord ${sp.best.snake}` : ''}`;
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
