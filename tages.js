/* NextClassmate – 🎯 Tages-Challenge: jeden Tag 10 gemischte Fragen aus deinen Fächern, doppelte Trophäen, eigene Serie */
'use strict';

const TC_KEY = 'schulplaner.tages';
const tcState = () => { try { return JSON.parse(localStorage.getItem(TC_KEY)) || {}; } catch (e) { return {}; } };
const tcSave = (s) => localStorage.setItem(TC_KEY, JSON.stringify(s));
const tcToday = () => (typeof todayIso === 'function' ? todayIso() : new Date().toISOString().slice(0, 10));
const tcDoneToday = () => tcState().last === tcToday();
function tcStreak() {
  const s = tcState(); if (!s.last) return 0;
  const d = (a, b) => Math.round((new Date(a) - new Date(b)) / 864e5);
  return d(tcToday(), s.last) <= 1 ? (s.streak || 0) : 0;
}
// Welche Quiz passen zu dir? Alle Fächer, bis zu deiner Klassenstufe
function tcPool() {
  const grade = Number(state?.profile?.grade) || 7, out = [];
  for (const [id, S] of Object.entries(FQ_SUBJECTS)) {
    if (id === 'tages') continue;
    for (const m of S.modes || []) { const g = m.g === 'basics' ? 0 : Number(m.g); if (!m.g || (g <= grade && g >= grade - 3)) out.push([S, m]); }
  }
  return out.length ? out : Object.entries(FQ_SUBJECTS).filter(([id]) => id !== 'tages').flatMap(([, S]) => (S.modes || []).map((m) => [S, m]));
}
(function tcSetup() {
  if (typeof FQ_SUBJECTS === 'undefined') return;
  let lastSubj = null;
  const make = () => {
    const pool = tcPool();
    let S, m, k = 0; do { [S, m] = pool[Math.floor(Math.random() * pool.length)]; k++; } while (k < 10 && S === lastSubj);
    lastSubj = S;
    const q = { ...m.make() }; q.pre = `${S.icon} ${S.title} · ${m.name}${q.pre ? ` · ${q.pre}` : ''}`;
    return q;
  };
  FQ_SUBJECTS.tages = { title: 'Tages-Challenge', icon: '🎯', color: '#f59e0b', grades: [],
    intro: 'Jeden Tag 10 neue Fragen, gemischt aus deinen Fächern. Beim ersten Mal am Tag gibt es doppelte Trophäen 🏆 und deine Challenge-Serie wächst.',
    modes: [{ g: 'basics', id: 'heute', icon: '🎯', name: 'Heutige Challenge', sub: '10 Fragen aus allen Fächern', make }] };
  // Nach der Runde: Serie zählen und Bonus (nur einmal am Tag)
  if (typeof fqFinish === 'function') {
    const orig = fqFinish;
    fqFinish = function (subj, m, ...a) {
      const res = orig.call(this, subj, m, ...a);
      const r = fqs.run;
      if (subj === 'tages' && r && !r.queue && !tcDoneToday()) {
        const s = tcState(), streak = tcStreak() + 1;
        tcSave({ last: tcToday(), streak, best: Math.max(s.best || 0, streak), total: (s.total || 0) + 1 });
        r.result.tagesBonus = true; r.result.tagesStreak = streak;
        const t = r.result.trophies || 0;
        if (t && typeof earnTrophy === 'function') { earnTrophy(t, 'Tages-Bonus ×2'); r.result.trophies = t * 2; }
        if (typeof earn === 'function') setTimeout(() => earn(streak >= 3 ? 8 : 5, `Tages-Challenge · ${streak} ${streak === 1 ? 'Tag' : 'Tage'} in Folge`, null), 1600);
        if (streak % 7 === 0 && typeof earnTrophy === 'function') { earnTrophy(5, `${streak} Tage Challenge-Serie`); confetti?.(120); }
        ncTrack?.('challenge', `day_${streak}`);
      }
      return res;
    };
  }
  if (typeof fqResult === 'function') {
    const orig = fqResult;
    fqResult = function (subj, m, ...a) {
      const box = orig.call(this, subj, m, ...a);
      const res = fqs.run?.result;
      if (subj === 'tages' && box) box.prepend(el('div', { class: 'card tc-res' }, res?.tagesBonus
        ? [el('b', {}, `🔥 ${res.tagesStreak} ${res.tagesStreak === 1 ? 'Tag' : 'Tage'} Challenge-Serie!`), el('p', { class: 'muted small' }, res.trophies ? `Heute doppelte Trophäen: +${res.trophies} 🏆` : 'Morgen wartet die nächste Challenge.')]
        : [el('b', {}, '✓ Die heutige Challenge hast du schon geschafft'), el('p', { class: 'muted small' }, 'Du kannst weiter üben. Den Bonus gibt es morgen wieder.')]));
      return box;
    };
  }
})();

// Karte auf „Heute“
function tcCard() {
  const box = document.getElementById('today-challenge'); if (!box || !FQ_SUBJECTS.tages) return;
  const done = tcDoneToday(), st = tcStreak(), best = tcState().best || 0;
  box.replaceChildren(el('button', { class: `card tc-card ${done ? 'done' : ''}`, onclick: () => { fqs.mode.tages = 'heute'; fqs.run = null; fqSave(); showView('tages'); } },
    el('span', { class: 'tc-ic' }, done ? '✅' : '🎯'),
    el('span', { class: 'grow' }, el('b', {}, done ? 'Tages-Challenge geschafft!' : 'Tages-Challenge'),
      el('span', { class: 'small' }, done ? `Morgen gibt’s eine neue.${st ? ` 🔥 ${st} ${st === 1 ? 'Tag' : 'Tage'} in Folge` : ''}` : `10 Fragen aus deinen Fächern · heute ×2 🏆${st ? ` · 🔥 ${st}` : ''}${best >= 3 ? ` · Rekord ${best}` : ''}`)),
    el('span', { class: 'tc-go' }, done ? '›' : 'Los!')));
}
if (typeof renderToday === 'function') { const orig = renderToday; renderToday = function (...a) { const r = orig.apply(this, a); try { tcCard(); } catch (e) { /* Karte ist nicht wichtig */ } return r; }; }
// Beim Öffnen der Challenge direkt starten
if (typeof showView === 'function') { const orig = showView; showView = function (name, ...a) { if (name === 'tages' && !fqs.mode.tages) { fqs.mode.tages = 'heute'; fqs.run = null; } return orig.call(this, name, ...a); }; }
setTimeout(tcCard, 0);
