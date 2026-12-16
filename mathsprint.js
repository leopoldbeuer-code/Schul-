/* NextClassmate – Mathe: Kopfrechnen-Sprint (60 Sekunden, Punkte, Bestenliste) */
'use strict';
const SPRINT_LEVELS = [
  { id: 'ein', name: '1×1', sub: 'Kleines Einmaleins' },
  { id: 'pm', name: '+ −', sub: 'Plus und Minus bis 100' },
  { id: 'mix', name: 'Gemischt', sub: 'Alle vier Rechenarten' },
  { id: 'pro', name: 'Profi', sub: 'Großes 1×1, Quadrate, %' },
];
const sprint = (() => { let s = {}; try { s = JSON.parse(localStorage.getItem('schulplaner.sprint')) || {}; } catch (e) { s = {}; } return { level: s.level || 'ein', best: s.best || {}, run: null, result: null }; })();
function sprintSave() { localStorage.setItem('schulplaner.sprint', JSON.stringify({ level: sprint.level, best: sprint.best })); }
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
function sprintTask(level) {
  const L = level === 'mix' ? ['ein', 'pm', 'div'][rnd(0, 2)] : level;
  if (L === 'ein') { const a = rnd(2, 10), b = rnd(2, 10); return { q: `${a} · ${b}`, a: a * b }; }
  if (L === 'div') { const a = rnd(2, 10), b = rnd(2, 10); return { q: `${a * b} : ${a}`, a: b }; }
  if (L === 'pm') { if (Math.random() < 0.5) { const a = rnd(11, 89), b = rnd(2, 99 - a); return { q: `${a} + ${b}`, a: a + b }; } const a = rnd(20, 100), b = rnd(2, a - 1); return { q: `${a} − ${b}`, a: a - b }; }
  const t = rnd(0, 2);
  if (t === 0) { const a = rnd(11, 20), b = rnd(3, 9); return { q: `${a} · ${b}`, a: a * b }; }
  if (t === 1) { const a = rnd(11, 20); return { q: `${a}²`, a: a * a }; }
  const p = [10, 20, 25, 50, 75][rnd(0, 4)], g = [20, 40, 60, 80, 120, 200, 400][rnd(0, 6)]; return { q: `${p} % von ${g}`, a: g * p / 100 };
}
function sprintStart() {
  sprint.result = null;
  sprint.run = { end: Date.now() + 60000, score: 0, right: 0, wrong: 0, streak: 0, task: sprintTask(sprint.level), input: '' };
  renderCalc();
  clearInterval(sprint.timer);
  sprint.timer = setInterval(() => {
    const r = sprint.run; if (!r) return clearInterval(sprint.timer);
    const left = Math.max(0, Math.ceil((r.end - Date.now()) / 1000));
    const t = $('#sp-time'); if (t) { t.textContent = `${left}s`; t.classList.toggle('low', left <= 10); }
    const bar = $('#sp-bar'); if (bar) bar.style.width = `${(r.end - Date.now()) / 600}%`;
    if (left <= 0) sprintEnd();
  }, 200);
}
function sprintEnd() {
  clearInterval(sprint.timer);
  const r = sprint.run; sprint.run = null;
  if (!r) return;
  const old = sprint.best[sprint.level] || 0, record = r.score > old;
  if (record) { sprint.best[sprint.level] = r.score; sprintSave(); }
  sprint.result = { score: r.score, right: r.right, wrong: r.wrong, record, cls: null, clsState: 'none' };
  if (r.score > 0 && typeof earn === 'function') setTimeout(() => earn(Math.min(8, 1 + Math.floor(r.right / 5)), `Kopfrechnen: ${r.score} Punkte`, null), 300);
  if (record && r.score > 0) setTimeout(() => confetti?.(70), 200);
  if (typeof earnTrophy === 'function') earnTrophy(r.right >= 25 ? 3 : r.right >= 15 ? 2 : r.right >= 8 ? 1 : 0, 'Kopfrechnen');
  if (typeof isAccount === 'function' && isAccount() && state.klasse?.cls?.server) {
    const g = `mathe-${sprint.level}`; sprint.result.clsState = 'loading';
    ClassStore.rpc('submit_game_score', { pgame: g, pscore: Math.min(1000, r.score) })
      .then(() => ClassStore.rpc('class_game_top', { pgame: g }))
      .then((top) => { if (sprint.result) { sprint.result.cls = top || []; sprint.result.clsState = 'ok'; if (currentView === 'calc') renderCalc(); } })
      .catch(() => { if (sprint.result) { sprint.result.clsState = 'off'; if (currentView === 'calc') renderCalc(); } });
  }
  if (currentView === 'calc') renderCalc();
}
function sprintKey(k) {
  const r = sprint.run; if (!r) return;
  if (k === '⌫') r.input = r.input.slice(0, -1);
  else if (k === '−') r.input = r.input.startsWith('-') ? r.input.slice(1) : '-' + r.input;
  else if (r.input.length < 6) r.input += k;
  const shown = $('#sp-in'); if (shown) shown.textContent = r.input || '?';
  // sofort prüfen, sobald die Zahl lang genug ist
  const want = String(r.task.a);
  if (r.input === want) {
    r.right++; r.streak++; r.score += 10 + Math.min(10, r.streak * 2);
    buzz?.(6); sprintFlash('ok');
    r.task = sprintTask(sprint.level); r.input = ''; sprintDraw();
  } else if (r.input.replace('-', '').length >= want.replace('-', '').length && r.input !== want) {
    r.wrong++; r.streak = 0; buzz?.([15, 30, 15]); sprintFlash('bad', `${r.task.q} = ${want}`);
    r.task = sprintTask(sprint.level); r.input = ''; setTimeout(sprintDraw, 450);
  }
}
function sprintFlash(cls, text) { const c = $('.sp-task'); if (!c) return; c.classList.remove('ok', 'bad'); void c.offsetWidth; c.classList.add(cls); if (text) { const h = $('#sp-hint'); if (h) h.textContent = `Richtig wäre: ${text}`; } }
function sprintDraw() {
  const r = sprint.run; if (!r) return;
  const q = $('#sp-q'), i = $('#sp-in'), s = $('#sp-score'), st = $('#sp-streak');
  if (q) q.textContent = `${r.task.q} =`; if (i) i.textContent = r.input || '?';
  if (s) s.textContent = `⭐ ${r.score}`; if (st) st.textContent = r.streak >= 2 ? `🔥 ${r.streak} in Folge` : '';
}
function renderSprint() {
  const r = sprint.run;
  if (r) {
    const keys = ['7', '8', '9', '4', '5', '6', '1', '2', '3', '−', '0', '⌫'];
    setTimeout(sprintDraw, 0);
    return el('div', { class: 'card sp-card running' },
      el('div', { class: 'sp-top' }, el('b', { id: 'sp-score' }, '⭐ 0'), el('span', { id: 'sp-streak', class: 'sp-streak' }), el('b', { id: 'sp-time', class: 'sp-time' }, '60s')),
      el('div', { class: 'sp-barw' }, el('i', { id: 'sp-bar' })),
      el('div', { class: 'sp-task' }, el('span', { id: 'sp-q' }), el('span', { id: 'sp-in', class: 'sp-in' }, '?')),
      el('p', { class: 'muted small center', id: 'sp-hint' }, 'Tipp die Lösung. Richtig wird sofort erkannt.'),
      el('div', { class: 'sp-keys' }, keys.map((k) => el('button', { class: `sp-key ${k === '⌫' || k === '−' ? 'fn' : ''}`, onpointerdown: (e) => { e.preventDefault(); sprintKey(k); } }, k))),
      el('button', { class: 'btn small-btn', onclick: () => { sprint.run.end = Date.now(); } }, 'Beenden'));
  }
  const res = sprint.result;
  const lv = SPRINT_LEVELS.find((l) => l.id === sprint.level);
  return [
    res && el('div', { class: 'card sp-result' },
      el('div', { class: 'geo-res-score' }, String(res.score), el('span', {}, ' Punkte')),
      el('p', {}, `${res.right} richtig · ${res.wrong} falsch`, res.record ? el('b', { class: 'geo-rec' }, ' · Neuer Rekord! 🏆') : ''),
      res.clsState !== 'none' && el('div', {}, el('h3', { class: 'mini' }, '🏫 Bestenliste deiner Klasse'),
        res.clsState === 'loading' ? el('p', { class: 'muted small' }, 'Lädt …') : res.clsState === 'off' ? el('p', { class: 'muted small' }, 'Gerade nicht erreichbar.')
          : el('ol', { class: 'rank-list' }, (res.cls || []).map((x, i) => el('li', { class: x.me ? 'me' : '' }, el('span', { class: 'rank-pos' }, ['🥇', '🥈', '🥉'][i] || `${i + 1}.`), el('span', { class: 'grow' }, x.name), el('b', {}, `${x.best} P.`)))))),
    el('div', { class: 'card sp-card' },
      el('div', { class: 'row gap' }, el('h2', { class: 'grow' }, '⚡ Kopfrechnen-Sprint'), el('span', { class: 'geo-pts' }, `🏆 ${sprint.best[sprint.level] || 0}`)),
      el('p', { class: 'muted small' }, 'So viele Aufgaben wie möglich in 60 Sekunden. Mehrere richtige in Folge geben extra Punkte.'),
      el('div', { class: 'sp-levels' }, SPRINT_LEVELS.map((l) => el('button', { class: `sp-level ${sprint.level === l.id ? 'on' : ''}`, onclick: () => { sprint.level = l.id; sprintSave(); renderCalc(); } }, el('b', {}, l.name), el('span', {}, l.sub)))),
      el('button', { class: 'btn primary sp-go', onclick: sprintStart }, `▶ Los geht’s: ${lv.name}`)),
  ];
}
// Tastatur am iPad/Mac
document.addEventListener('keydown', (e) => {
  if (!sprint.run || currentView !== 'calc') return;
  if (/^[0-9]$/.test(e.key)) { e.preventDefault(); sprintKey(e.key); }
  else if (e.key === 'Backspace') { e.preventDefault(); sprintKey('⌫'); }
  else if (e.key === '-') { e.preventDefault(); sprintKey('−'); }
});
