/* NextClassmate – Flix, der kleine Fuchs, der immer dabei ist.
   Sitzt unten rechts, reagiert auf das, was man macht, und gibt Tipps. Lässt sich ausblenden. */
'use strict';

const FLIX_KEY = 'schulplaner.flix';
const flix = (() => { let s = {}; try { s = JSON.parse(localStorage.getItem(FLIX_KEY)) || {}; } catch (e) { s = {}; } return { on: s.on !== false, side: s.side === 'left' ? 'left' : 'right', lastTalk: 0, pending: null, lastAct: Date.now(), quoteDay: s.quoteDay || '' }; })();
function saveFlix() { localStorage.setItem(FLIX_KEY, JSON.stringify({ on: flix.on, side: flix.side, quoteDay: flix.quoteDay })); }
const flixPick = (a) => a[Math.floor(Math.random() * a.length)];

const FLIX_TIPS = {
  today: ['Pack am Abend schon den Ranzen, dann ist der Morgen entspannt. 🎒', 'Hak eine Hausaufgabe ab, das gibt 10 Münzen! 🪙', 'Tipp: Mit ⇄ trägst du Ausfall oder Vertretung ein.', 'Heute schon gelernt? 15 Minuten Fokus reichen schon. ⏱'],
  timetable: ['Tippe auf eine Stunde, um Fach, Lehrer und Farbe festzulegen. 🎨', 'Für Doppelstunden wählst du bei „Länge“ einfach „Block“.', 'Fällt eine Stunde jede zweite Woche aus? Stell „Regulärer Entfall“ ein.'],
  homework: ['Große Aufgabe? Zerleg sie in kleine Schritte. 🧩', 'Mit dem Fokus-Timer lernst du ungestört und sammelst Münzen.', 'Erst das Schwierigste, dann wird der Rest leicht! 💪'],
  cards: ['Kurz und oft lernen ist besser als einmal lang. 🧠', 'Fotografier deine Vokabelliste, ich mache Karten daraus! 📸', 'Was du schon kannst, kommt seltener dran.'],
  grades: ['Eine schlechte Note ist nur ein Datenpunkt, kein Urteil über dich. 🦊', 'Der Notenrechner zeigt dir, was du für dein Ziel brauchst.'],
  klasse: ['Zusammen lernt es sich leichter! 👥', 'Schreib ein Protokoll für Kranke, das gibt 15 Münzen.'],
  calc: ['Bei Gleichungen zeige ich dir auch den Rechenweg. ✏️', 'Im Graph tippst du auf eine Kurve für genaue Werte.', 'Unter „∫ Analysis“ mache ich die ganze Kurvendiskussion für dich.'],
  font: ['Schreib jeden Buchstaben zweimal, dann wirkt deine Schrift natürlicher. ✍️'],
  music: ['Spiel C, E und G nacheinander, dann erkenne ich den Akkord! 🎶', 'In Deutschland heißt der Ton nach A nicht B, sondern H.'],
  any: ['Du machst das super! ⭐', 'Trink mal einen Schluck Wasser. 💧', 'Kleine Pause? Dein Gehirn sagt danke. 🌿', 'Ich bin Flix! Tipp mich an, wenn du einen Tipp willst.'],
};

// Flix als gezeichneter Fuchs (SVG), damit er sich bewegen kann: Schwanz, Ohren, Augen
const FLIX_SVG = `<svg viewBox="0 0 100 100" aria-hidden="true">
  <defs>
    <linearGradient id="fxO" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fb923c"/><stop offset="1" stop-color="#ea580c"/></linearGradient>
    <linearGradient id="fxT" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#ea580c"/><stop offset="1" stop-color="#fb923c"/></linearGradient>
  </defs>
  <ellipse class="fx-shadow" cx="50" cy="98" rx="24" ry="3"/>
  <g class="fx-tail"><path d="M62 90 Q95 94 92 62 Q90 48 79 46 Q86 70 60 80 Z" fill="url(#fxT)"/><path d="M92 62 Q90 48 79 46 Q82 55 85 66 Q89 66 92 62 Z" fill="#fff7ed"/></g>
  <g class="fx-body"><ellipse cx="50" cy="84" rx="20" ry="14" fill="url(#fxO)"/><ellipse cx="50" cy="88" rx="11" ry="9" fill="#fff7ed"/>
    <ellipse class="fx-paw fx-paw-l" cx="40" cy="96" rx="6" ry="3.4" fill="#7c2d12"/><ellipse class="fx-paw fx-paw-r" cx="60" cy="96" rx="6" ry="3.4" fill="#7c2d12"/></g>
  <g class="fx-head">
    <g class="fx-ear fx-ear-l"><path d="M27 35 L21 6 L44 27 Z" fill="url(#fxO)"/><path d="M29 29 L25 14 L37 26 Z" fill="#431407"/></g>
    <g class="fx-ear fx-ear-r"><path d="M73 35 L79 6 L56 27 Z" fill="url(#fxO)"/><path d="M71 29 L75 14 L63 26 Z" fill="#431407"/></g>
    <path d="M20 40 Q21 26 35 25 L50 29 L65 25 Q79 26 80 40 Q80 58 50 71 Q20 58 20 40 Z" fill="url(#fxO)"/>
    <path d="M24 45 Q36 46 44 56 Q48 63 50 71 Q28 63 24 45 Z M76 45 Q64 46 56 56 Q52 63 50 71 Q72 63 76 45 Z" fill="#fff7ed"/>
    <circle class="fx-blush" cx="31" cy="53" r="3.6"/><circle class="fx-blush" cx="69" cy="53" r="3.6"/>
    <g class="fx-eyes">
      <g class="fx-open"><ellipse class="fx-eye" cx="38" cy="43" rx="3.8" ry="4.8"/><ellipse class="fx-eye" cx="62" cy="43" rx="3.8" ry="4.8"/>
        <g class="fx-pupil"><circle cx="39.3" cy="41.2" r="1.4" fill="#fff"/><circle cx="63.3" cy="41.2" r="1.4" fill="#fff"/></g></g>
      <g class="fx-happy"><path d="M33.5 45 Q38 38.5 42.5 45"/><path d="M57.5 45 Q62 38.5 66.5 45"/></g>
      <g class="fx-sleep"><path d="M34 44 Q38 47 42 44"/><path d="M58 44 Q62 47 66 44"/></g>
    </g>
    <ellipse cx="50" cy="61" rx="3.8" ry="2.8" fill="#1c0a03"/>
    <path class="fx-mouth" d="M45.5 64.5 Q50 68.5 54.5 64.5"/>
  </g>
  <g class="fx-fx">
    <text class="fx-z" x="74" y="22">z</text><text class="fx-z fx-z2" x="82" y="12">z</text>
    <path class="fx-heart" d="M82 26 c-3-5-10-2-7 3 l7 7 l7-7 c3-5-4-8-7-3 z"/>
    <path class="fx-star fx-s1" d="M12 20 l2 5 5 .5 -4 3 1.5 5 -4.5-3 -4.5 3 1.5-5 -4-3 5-.5 z"/>
    <path class="fx-star fx-s2" d="M86 30 l1.5 3.5 3.5 .4 -2.7 2.2 1 3.6 -3.3-2 -3.3 2 1-3.6 -2.7-2.2 3.5-.4 z"/>
  </g>
</svg>`;
function flixEl() {
  let w = $('#flix');
  if (w) return w;
  const fox = el('button', { class: 'flix-fox', 'aria-label': 'Flix, dein Lern-Fuchs. Tippen für einen Tipp' });
  fox.innerHTML = FLIX_SVG;
  w = el('div', { id: 'flix', class: 'flix', 'aria-live': 'polite' },
    el('div', { class: 'flix-bubble', hidden: true },
      el('span', { class: 'flix-text' }),
      el('button', { class: 'flix-x', 'aria-label': 'Flix ausblenden', title: 'Flix ausblenden', onclick: (e) => { e.stopPropagation(); setFlix(false); toast('Flix ist ausgeblendet. Unter Einstellungen → Extras holst du ihn zurück.'); } }, '✕')),
    fox);
  if (flix.side === 'left') w.classList.add('left');
  flixDrag(fox, w);
  document.body.append(w);
  return w;
}
// Flix lässt sich auf die andere Seite ziehen, falls er mal im Weg ist
function flixDrag(fox, w) {
  let sx = null, moved = false;
  fox.addEventListener('pointerdown', (e) => { sx = e.clientX; moved = false; });
  fox.addEventListener('pointermove', (e) => {
    if (sx == null) return;
    const dx = e.clientX - sx;
    if (Math.abs(dx) > 8) { moved = true; w.style.setProperty('--drag', `${dx}px`); w.classList.add('dragging'); }
  });
  const end = (e) => {
    if (sx == null) return;
    const dx = e.clientX - sx; sx = null;
    w.classList.remove('dragging'); w.style.removeProperty('--drag');
    if (moved && Math.abs(dx) > 60) {
      flix.side = (dx < 0) ? 'left' : 'right'; saveFlix();
      w.classList.toggle('left', flix.side === 'left');
      flixSay(flix.side === 'left' ? 'Hier links ist es auch gemütlich! 🦊' : 'Zurück nach rechts! 🦊', 'jump', { force: true });
    }
  };
  fox.addEventListener('pointerup', end); fox.addEventListener('pointercancel', end);
  fox.addEventListener('click', (e) => { if (moved) { e.preventDefault(); moved = false; return; } flixTap(); });
}
function setFlix(on) {
  flix.on = on; saveFlix();
  const t = $('#flix-toggle'); if (t) t.checked = on;
  flixVisible();
}
function flixVisible() {
  const w = flixEl();
  const blocked = !flix.on || document.body.classList.contains('logged-out') || !$('#tutorial')?.hidden || $('#dlg-focus')?.open || !$('#age-gate')?.hidden;
  w.hidden = !!blocked;
  document.body.classList.toggle('has-flix', !blocked);
}
let flixTimer = null;
function flixSay(text, mood = 'happy', { force = false, ms = 4200 } = {}) {
  if (!flix.on) return;
  const now = Date.now();
  // nicht nerven: höchstens alle 8 Sekunden etwas sagen (Reaktionen auf Aktionen dürfen immer)
  if (!force && now - flix.lastTalk < 8000) return;
  flix.lastTalk = now; flix.lastAct = now;
  flixVisible();
  const w = flixEl();
  if (w.hidden) return;
  const b = $('.flix-bubble', w);
  $('.flix-text', w).textContent = text;
  b.hidden = false;
  w.dataset.mood = mood; w.classList.remove('sleepy');
  w.classList.remove('react'); void w.offsetWidth; w.classList.add('react');
  clearTimeout(flixTimer);
  flixTimer = setTimeout(() => { b.hidden = true; w.dataset.mood = ''; }, ms);
}
function flixTap() {
  const list = [...(FLIX_TIPS[currentView] || []), ...FLIX_TIPS.any];
  buzz?.(6);
  const b = $('#flix .flix-bubble');
  if (b && !b.hidden && Date.now() - flix.lastTalk < 600) return;
  flixSay(flixPick(list), 'happy', { force: true });
}

/* --- Reaktionen auf Aktionen: bestehende Funktionen sanft erweitern --- */
(function hookFlix() {
  const wrap = (name, after) => {
    const orig = window[name];
    if (typeof orig !== 'function') return;
    window[name] = function (...args) { const r = orig.apply(this, args); try { after(args, r); } catch (e) { /* Flix darf nie stören */ } return r; };
  };
  wrap('toggleHomework', ([id]) => {
    const h = state.homework.find((x) => x.id === id);
    if (h && h.done) {
      const left = state.homework.filter((x) => !x.done).length;
      flixSay(left ? flixPick(['Abgehakt! Weiter so! 🎉', 'Yes! Eine weniger! ✅', 'Stark gemacht! 💪']) : 'Alles erledigt! Zeit für Freizeit! 🥳', 'jump', { force: true });
    }
  });
  wrap('startFocus', ([min]) => { flix.pending = { text: flixPick([`${min} Minuten, du schaffst das! 💪`, 'Handy weg, Kopf an. Los geht’s! 🚀', 'Ich drück dir die Pfoten! 🐾']), mood: 'cheer' }; });
  wrap('addGrade', ([v]) => {
    const scale = gradeScale(), g = goodness(Number(v), scale);
    flix.pending = g >= 0.75 ? { text: flixPick(['Wow, super Note! 🌟', 'Das hast du dir verdient! 🏆']), mood: 'jump' }
      : g >= 0.45 ? { text: 'Solide! Mit etwas Übung wird es noch besser. 👍', mood: 'happy' }
      : { text: flixPick(['Kopf hoch! Eine Note sagt nicht, wer du bist. 🦊💛', 'Nicht schlimm. Schau mit dem Notenrechner, was du brauchst. Wir schaffen das zusammen!']), mood: 'comfort' };
  });
  wrap('buyFreeze', () => flixSay('Serien-Schutz gekauft! Jetzt bist du abgesichert. 🛡️', 'happy', { force: true }));
  wrap('commitCalc', () => { if (Math.random() < 0.12) flixSay(flixPick(['Gerechnet! 🧮', 'Mathe-Profi! ➗']), 'happy'); });
  // Nachricht zeigen, sobald ein Fenster (Dialog, Fokus) wieder zu ist
  document.addEventListener('close', () => {
    setTimeout(() => {
      flixVisible();
      if (flix.pending) { const p = flix.pending; flix.pending = null; flixSay(p.text, p.mood, { force: true }); }
    }, 250);
  }, true);
  // Fokus fertig
  const fd = $('#focus-done');
  if (fd) new MutationObserver(() => { if (!fd.hidden) flix.pending = { text: 'Fokus geschafft! Ich bin stolz auf dich! 🎉', mood: 'jump' }; }).observe(fd, { attributes: true, attributeFilter: ['hidden'] });
})();

// Beim Scrollen kurz zur Seite, damit nichts verdeckt wird
let flixScroll = null;
window.addEventListener('scroll', () => {
  const w = $('#flix'); if (!w) return;
  w.classList.add('away');
  clearTimeout(flixScroll); flixScroll = setTimeout(() => w.classList.remove('away'), 900);
}, { passive: true });

// Begrüßung und gelegentlich ein Tipp beim Wechseln der Seite
(function flixStart() {
  flixEl(); flixVisible();
  const origShow = window.showView;
  if (typeof origShow === 'function') {
    window.showView = function (name) {
      const r = origShow.apply(this, arguments);
      flixVisible();
      if (Math.random() < 0.18 && FLIX_TIPS[name]) setTimeout(() => flixSay(flixPick(FLIX_TIPS[name]), 'happy'), 900);
      return r;
    };
  }
  setTimeout(() => {
    const h = new Date().getHours(), n = state.profile?.name;
    const hi = `${h < 11 ? 'Guten Morgen' : h < 17 ? 'Hey' : 'Guten Abend'}${n ? `, ${n}` : ''}! 🦊`;
    const today = new Date().toDateString();
    // einmal am Tag sagt Flix den Spruch des Tages
    if (flix.quoteDay !== today && typeof dailyQuote === 'function') {
      flix.quoteDay = today; saveFlix();
      flixSay(`${hi} Mein Spruch für heute: „${dailyQuote()}“`, 'jump', { ms: 7500 });
    } else flixSay(hi, 'jump');
  }, 2500);
  // Augen schauen dahin, wo man tippt
  window.addEventListener('pointerdown', (e) => {
    flix.lastAct = Date.now();
    const w = $('#flix'); if (!w || w.hidden) return;
    w.classList.remove('sleepy');
    const r = $('.flix-fox', w).getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * 0.4);
    const len = Math.hypot(dx, dy) || 1;
    w.style.setProperty('--ex', `${(dx / len) * 1.6}px`); w.style.setProperty('--ey', `${(dy / len) * 1.4}px`);
    clearTimeout(flix.lookT); flix.lookT = setTimeout(() => { w.style.setProperty('--ex', '0px'); w.style.setProperty('--ey', '0px'); }, 2500);
  }, { passive: true, capture: true });
  // Nach einer Weile ohne Tippen wird Flix müde und schläft ein
  setInterval(() => {
    const w = $('#flix'); if (!w) return;
    w.classList.toggle('sleepy', Date.now() - flix.lastAct > 60000 && $('.flix-bubble', w).hidden);
  }, 5000);
  // Einstellungen: Schalter
  const t = $('#flix-toggle');
  if (t) { t.checked = flix.on; t.addEventListener('change', () => { setFlix(t.checked); if (t.checked) flixSay('Da bin ich wieder! 🦊', 'jump', { force: true }); }); }
  // Login, Tutorial usw. beobachten
  new MutationObserver(flixVisible).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  ['#tutorial', '#age-gate', '#login'].forEach((s) => { const n = $(s); if (n) new MutationObserver(flixVisible).observe(n, { attributes: true, attributeFilter: ['hidden'] }); });
})();
