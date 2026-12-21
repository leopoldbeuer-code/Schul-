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

// Flix als gezeichneter Fuchs (SVG): Schattierung, Arme, Augenbrauen und viele Gesichter
const FLIX_SVG = `<svg viewBox="0 0 120 120" aria-hidden="true">
  <defs>
    <radialGradient id="fxHead" cx=".45" cy=".35" r=".75"><stop offset="0" stop-color="#ffb066"/><stop offset=".55" stop-color="#f97316"/><stop offset="1" stop-color="#c2410c"/></radialGradient>
    <radialGradient id="fxBody" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#fb923c"/><stop offset="1" stop-color="#c2410c"/></radialGradient>
    <linearGradient id="fxEar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b1406"/><stop offset=".26" stop-color="#5c1f08"/><stop offset=".3" stop-color="#ea580c"/><stop offset="1" stop-color="#f97316"/></linearGradient>
    <linearGradient id="fxTail" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#c2410c"/><stop offset=".6" stop-color="#f97316"/><stop offset="1" stop-color="#fdba74"/></linearGradient>
    <linearGradient id="fxFur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#fde8d4"/></linearGradient>
    <radialGradient id="fxIris" cx=".5" cy=".6" r=".6"><stop offset="0" stop-color="#8a4a1c"/><stop offset=".6" stop-color="#3a1a08"/><stop offset="1" stop-color="#140602"/></radialGradient>
    <radialGradient id="fxGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fde047" stop-opacity=".9"/><stop offset="1" stop-color="#fde047" stop-opacity="0"/></radialGradient>
  </defs>
  <ellipse class="fx-shadow" cx="60" cy="117" rx="30" ry="3.5"/>
  <g class="fx-all"><g class="fx-gear fx-gear-back"></g><g class="fx-tailw"><g class="fx-tail">
    <path fill="url(#fxTail)" d="M76 106 Q100 110 104 86 Q106 70 96 60 Q92 78 78 94 Z"><animate attributeName="d" dur="2.4s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" values="M76 106 Q100 110 104 86 Q106 70 96 60 Q92 78 78 94 Z;M76 106 Q106 104 110 80 Q110 62 101 55 Q99 76 78 94 Z;M76 106 Q100 110 104 86 Q106 70 96 60 Q92 78 78 94 Z"/></path>
    <path fill="url(#fxFur)" d="M104 86 Q106 70 96 60 Q94 70 97 78 Q100 83 104 86 Z"><animate attributeName="d" dur="2.4s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" values="M104 86 Q106 70 96 60 Q94 70 97 78 Q100 83 104 86 Z;M110 80 Q110 62 101 55 Q100 66 102 73 Q106 77 110 80 Z;M104 86 Q106 70 96 60 Q94 70 97 78 Q100 83 104 86 Z"/></path>
  </g></g>
  <g class="fx-body">
    <path fill="url(#fxBody)" d="M40 112 Q35 90 46 80 Q60 73 74 80 Q85 90 80 112 Z"/>
    <path fill="url(#fxFur)" d="M48 82 Q60 77 72 82 Q75 96 66 108 L63 103 L60 110 L57 103 L54 108 Q45 96 48 82 Z"/>
    <ellipse cx="49" cy="113" rx="8.5" ry="4.6" fill="#3b1406"/><ellipse cx="71" cy="113" rx="8.5" ry="4.6" fill="#3b1406"/>
    <ellipse cx="47" cy="111.6" rx="3.5" ry="1.4" fill="#fff" opacity=".18"/><ellipse cx="69" cy="111.6" rx="3.5" ry="1.4" fill="#fff" opacity=".18"/>
    <g class="fx-prop fx-hold"><path fill="#f43f5e" d="M60 104 l-8-8 c-4-5 3-11 8-5 c5-6 12 0 8 5 z"/><ellipse cx="55" cy="93.5" rx="2" ry="1.3" fill="#fff" opacity=".6"/></g>
  </g>
  <g class="fx-head">
    <g class="fx-ear fx-ear-l"><path fill="url(#fxEar)" d="M31 42 L25 7 Q28 4 32 7 L53 30 Z"/><path fill="#fcd9c0" d="M33 36 L29 15 L46 30 Z"/><path fill="#e9a27a" d="M34 34 L31 19 L42 30 Z" opacity=".6"/></g>
    <g class="fx-ear fx-ear-r"><path fill="url(#fxEar)" d="M89 42 L95 7 Q92 4 88 7 L67 30 Z"/><path fill="#fcd9c0" d="M87 36 L91 15 L74 30 Z"/><path fill="#e9a27a" d="M86 34 L89 19 L78 30 Z" opacity=".6"/></g>
    <path fill="url(#fxHead)" d="M28 48 Q28 30 44 27 L60 31 L76 27 Q92 30 92 48 Q93 56 99 60 Q91 62 87 66 Q77 79 60 83 Q43 79 33 66 Q29 62 21 60 Q27 56 28 48 Z"/>
    <path fill="#c2410c" opacity=".45" d="M53 30 Q60 41 67 30 Q60 34 53 30 Z"/>
    <path fill="url(#fxFur)" d="M34 55 Q46 53 54 63 Q58 70 60 83 Q43 79 33 66 Q29 62 22 60 Q30 59 34 55 Z M86 55 Q74 53 66 63 Q62 70 60 83 Q77 79 87 66 Q91 62 98 60 Q90 59 86 55 Z"/>
    <ellipse class="fx-blush" cx="38" cy="63" rx="5.5" ry="3.2"/><ellipse class="fx-blush" cx="82" cy="63" rx="5.5" ry="3.2"/>
    <g class="fx-brows"><path class="fx-brow fx-brow-l" d="M41 40 Q47 36.5 53 39"/><path class="fx-brow fx-brow-r" d="M67 39 Q73 36.5 79 40"/></g>
    <g class="fx-eyes">
      <g class="fx-e fx-e-open"><g class="fx-look">
        <ellipse cx="47" cy="50" rx="5.2" ry="6.4" fill="url(#fxIris)"/><ellipse cx="73" cy="50" rx="5.2" ry="6.4" fill="url(#fxIris)"/>
        <circle cx="49" cy="47.4" r="2" fill="#fff"/><circle cx="75" cy="47.4" r="2" fill="#fff"/>
        <circle cx="45.4" cy="52.6" r=".9" fill="#fff" opacity=".8"/><circle cx="71.4" cy="52.6" r=".9" fill="#fff" opacity=".8"/></g></g>
      <g class="fx-e fx-e-wide"><ellipse cx="47" cy="50" rx="6.4" ry="7.8" fill="#fff"/><ellipse cx="73" cy="50" rx="6.4" ry="7.8" fill="#fff"/>
        <circle cx="47" cy="51" r="4" fill="url(#fxIris)"/><circle cx="73" cy="51" r="4" fill="url(#fxIris)"/><circle cx="48.4" cy="49.4" r="1.4" fill="#fff"/><circle cx="74.4" cy="49.4" r="1.4" fill="#fff"/></g>
      <g class="fx-e fx-e-happy fx-line"><path d="M41.5 52 Q47 44.5 52.5 52"/><path d="M67.5 52 Q73 44.5 78.5 52"/></g>
      <g class="fx-e fx-e-closed fx-line"><path d="M42 50 Q47 54.5 52 50"/><path d="M68 50 Q73 54.5 78 50"/></g>
      <g class="fx-e fx-e-love"><path fill="#f43f5e" d="M47 56 l-6-6 c-3-4 2.5-8.5 6-4 c3.5-4.5 9 0 6 4 z"/><path fill="#f43f5e" d="M73 56 l-6-6 c-3-4 2.5-8.5 6-4 c3.5-4.5 9 0 6 4 z"/><circle cx="44" cy="47.6" r="1.1" fill="#fff"/><circle cx="70" cy="47.6" r="1.1" fill="#fff"/></g>
    </g>
    <ellipse cx="60" cy="66.5" rx="4.8" ry="3.4" fill="#1c0a03"/><ellipse cx="58.5" cy="65.3" rx="1.5" ry=".8" fill="#fff" opacity=".55"/>
    <g class="fx-m fx-m-smile fx-line"><path d="M54 70.5 Q57 73.5 60 70.5 Q63 73.5 66 70.5"/></g>
    <g class="fx-m fx-m-laugh"><path fill="#7f1d1d" d="M53 70 Q60 83 67 70 Q60 72.5 53 70 Z"/><path fill="#fb7185" d="M56 76 Q60 80.5 64 76 Q60 74 56 76 Z"/></g>
    <g class="fx-m fx-m-o"><ellipse cx="60" cy="73.5" rx="3" ry="3.8" fill="#7f1d1d"/></g>
    <g class="fx-m fx-m-sad fx-line"><path d="M55 74.5 Q60 71 65 74.5"/></g>
    <g class="fx-gear fx-gear-eyes"></g><g class="fx-gear fx-gear-head"></g>
  </g>
  <g class="fx-gear fx-gear-neck"></g>
  <g class="fx-arm fx-arm-l"><path fill="#c2410c" d="M46 83 Q39 91 40 101 Q44 105 48 101 Q48 93 51 87 Z"/><circle cx="43.5" cy="102" r="4.8" fill="#3b1406"/></g>
  <g class="fx-arm fx-arm-r"><path fill="#c2410c" d="M74 83 Q81 91 80 101 Q76 105 72 101 Q72 93 69 87 Z"/><circle cx="76.5" cy="102" r="4.8" fill="#3b1406"/></g>
  <g class="fx-gear fx-gear-hand"></g>
  </g>
  <g class="fx-props">
    <g class="fx-prop fx-bulb"><circle cx="100" cy="20" r="13" fill="url(#fxGlow)"/><path fill="#fde047" stroke="#ca8a04" stroke-width="1" d="M100 11 a7 7 0 0 1 4 12.7 v2.3 h-8 v-2.3 A7 7 0 0 1 100 11 z"/><rect x="96.5" y="26.5" width="7" height="3" rx="1" fill="#94a3b8"/><path d="M98 17 q2-3 4 0" stroke="#fff" stroke-width="1.2" fill="none" opacity=".8"/></g>
    <g class="fx-prop fx-q"><text x="94" y="24">?</text></g>
    <text class="fx-prop fx-z" x="88" y="26">z</text><text class="fx-prop fx-z fx-z2" x="97" y="15">Z</text>
    <path class="fx-prop fx-heart" d="M100 30 l-6-6 c-3-4 2.5-8.5 6-4 c3.5-4.5 9 0 6 4 z"/>
    <path class="fx-prop fx-star fx-s1" d="M14 30 l2.4 5.6 6 .6 -4.6 3.8 1.5 5.8 -5.3-3.2 -5.3 3.2 1.5-5.8 -4.6-3.8 6-.6 z"/>
    <path class="fx-prop fx-star fx-s2" d="M104 40 l1.8 4 4.4 .5 -3.3 2.8 1 4.2 -3.9-2.3 -3.9 2.3 1-4.2 -3.3-2.8 4.4-.5 z"/>
    <path class="fx-prop fx-star fx-s3" d="M24 8 l1.4 3.2 3.4 .4 -2.6 2.2 .8 3.3 -3-1.8 -3 1.8 .8-3.3 -2.6-2.2 3.4-.4 z"/>
    <path class="fx-prop fx-sweat" d="M90 34 q4 6 0 8 q-4-2 0-8 z" fill="#7dd3fc"/>
  </g>
</svg>`;
const FLIX_GEAR = [
  { id: 'muetze', slot: 'head', name: 'Mütze', price: 60, svg: '<path fill="#2563eb" d="M35 35 Q36 12 60 11 Q84 12 85 35 Q60 29 35 35Z"/><path d="M44 16 Q60 11 76 16" stroke="#60a5fa" stroke-width="2" fill="none"/><rect x="32" y="29" width="56" height="9" rx="4.5" fill="#1d4ed8"/><circle cx="60" cy="9" r="5.5" fill="#fff"/>' },
  { id: 'cap', slot: 'head', name: 'Basecap', price: 60, svg: '<path fill="#ef4444" d="M37 34 Q39 14 60 13 Q81 14 83 34 Z"/><path fill="#b91c1c" d="M58 31 Q84 27 100 34 Q84 39 58 35 Z"/><circle cx="60" cy="13.5" r="2.2" fill="#b91c1c"/>' },
  { id: 'party', slot: 'head', name: 'Partyhut', price: 70, svg: '<path fill="#ec4899" d="M47 32 L60 2 L73 32 Z"/><path d="M52.5 22 L67.5 22 M56 13.5 L64 13.5" stroke="#fde047" stroke-width="3"/><circle cx="60" cy="3" r="4" fill="#fde047"/>' },
  { id: 'kopfhoerer', slot: 'head', name: 'Kopfhörer', price: 120, svg: '<path d="M26 54 Q24 19 60 17 Q96 19 94 54" fill="none" stroke="#1f2937" stroke-width="5" stroke-linecap="round"/><rect x="18" y="46" width="13" height="19" rx="5.5" fill="#8b5cf6"/><rect x="89" y="46" width="13" height="19" rx="5.5" fill="#8b5cf6"/>' },
  { id: 'zauber', slot: 'head', name: 'Zauberhut', price: 150, svg: '<path fill="#4c1d95" d="M43 31 Q55 19 57 0 Q66 16 77 31 Z"/><ellipse cx="60" cy="31.5" rx="25" ry="5" fill="#5b21b6"/><path fill="#fde047" d="M62 15 l1.3 2.8 3 .3 -2.3 2 .7 3 -2.7-1.6 -2.7 1.6 .7-3 -2.3-2 3-.3z"/>' },
  { id: 'krone', slot: 'head', name: 'Krone', price: 250, svg: '<path fill="#facc15" stroke="#ca8a04" stroke-width="1" stroke-linejoin="round" d="M41 31 L39 11 L50 20 L60 6 L70 20 L81 11 L79 31 Z"/><circle cx="60" cy="18" r="2.6" fill="#ef4444"/><circle cx="48" cy="25.5" r="2" fill="#3b82f6"/><circle cx="72" cy="25.5" r="2" fill="#22c55e"/>' },
  { id: 'sonne', slot: 'eyes', name: 'Sonnenbrille', price: 80, svg: '<path d="M37 45 h19 v6 q0 8 -9.5 8 q-9.5 0 -9.5 -8z M64 45 h19 v6 q0 8 -9.5 8 q-9.5 0 -9.5 -8z" fill="#111827"/><path d="M55 47.5 h10" stroke="#111827" stroke-width="2.5"/><path d="M41 49 l5 -2.5 M68 49 l5 -2.5" stroke="#fff" stroke-width="1.6" opacity=".55" stroke-linecap="round"/>' },
  { id: 'nerd', slot: 'eyes', name: 'Nerd-Brille', price: 50, svg: '<g fill="rgba(255,255,255,.18)" stroke="#1f2937" stroke-width="2.6"><circle cx="47" cy="50" r="8.5"/><circle cx="73" cy="50" r="8.5"/></g><path d="M55.5 48.5 Q60 45.5 64.5 48.5" stroke="#1f2937" stroke-width="2.6" fill="none"/>' },
  { id: 'herz', slot: 'eyes', name: 'Herz-Brille', price: 90, svg: '<path fill="#f472b6" stroke="#be185d" stroke-width="1.5" d="M47 59 l-9-8.5 c-4.5-5.5 3.5-12 9-6 c5.5-6 13.5 .5 9 6z M73 59 l-9-8.5 c-4.5-5.5 3.5-12 9-6 c5.5-6 13.5 .5 9 6z"/><path d="M56 47.5 h8" stroke="#be185d" stroke-width="2"/>' },
  { id: 'fliege', slot: 'neck', name: 'Fliege', price: 40, svg: '<path fill="#dc2626" d="M60 85.5 L47 79 L47 92 Z M60 85.5 L73 79 L73 92 Z"/><circle cx="60" cy="85.5" r="3.4" fill="#991b1b"/>' },
  { id: 'schal', slot: 'neck', name: 'Schal', price: 50, svg: '<path fill="#16a34a" d="M39 77 Q60 90 81 77 L83 85 Q60 98 37 85 Z"/><path fill="#15803d" d="M65 87 L69 106 L77 104 L74 86 Z"/><path d="M45 82 l3 5 M55 85 l2 5 M66 85 l-1 5" stroke="#bbf7d0" stroke-width="2"/>' },
  { id: 'medaille', slot: 'neck', name: 'Goldmedaille', price: 100, svg: '<path d="M49 79 L60 96 L71 79" fill="none" stroke="#2563eb" stroke-width="3.2" stroke-linejoin="round"/><circle cx="60" cy="99" r="6.5" fill="#facc15" stroke="#ca8a04"/><text x="60" y="102" font-size="7.5" text-anchor="middle" fill="#92400e" font-weight="700" font-family="system-ui">1</text>' },
];
const FLIX_SLOTS = { head: 'Kopf', eyes: 'Augen', neck: 'Hals', back: 'Rücken', hand: 'In der Hand' };
function flixEl() {
  let w = $('#flix');
  if (w) return w;
  const fox = el('button', { class: 'flix-fox', 'aria-label': 'Flix, dein Lern-Fuchs. Tippen für einen Tipp' });
  fox.innerHTML = FLIX_SVG; flixDress(fox);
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
      flixSay(flix.side === 'left' ? 'Hier links ist es auch gemütlich! 🦊' : 'Zurück nach rechts! 🦊', 'wave', { force: true });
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
  flixType($('.flix-text', w), text);
  b.hidden = false;
  w.dataset.mood = mood; w.classList.remove('sleepy');
  w.classList.remove('react'); void w.offsetWidth; w.classList.add('react');
  clearTimeout(flixTimer);
  flixTimer = setTimeout(() => { b.hidden = true; w.dataset.mood = ''; }, ms + text.length * 22);
}
// Text erscheint Buchstabe für Buchstabe, wie beim Tippen
let flixTypeT = null;
function flixType(node, text) {
  clearInterval(flixTypeT);
  node.setAttribute('aria-label', text);
  const chars = [...text];
  let n = 0;
  const cur = el('span', { class: 'cur' });
  const step = () => {
    n = Math.min(chars.length, n + 2);
    node.replaceChildren(chars.slice(0, n).join(''), ...(n < chars.length ? [cur] : []));
    if (n >= chars.length) clearInterval(flixTypeT);
  };
  step();
  flixTypeT = setInterval(step, 28);
}
// Nachts (22 bis 6 Uhr) schläft Flix und schickt dich ins Bett
function flixNight(d = new Date()) { const h = d.getHours(); return h >= 22 || h < 6; }
const FLIX_BED = ['Psst … es ist schon spät. Zeit fürs Bett! 😴🌙', 'Gähn … Ich schlaf schon fast. Du solltest auch ins Bett! 🛏️', 'Genug für heute! Ausgeschlafen lernt es sich viel besser. 🌙', 'Handy weg und ab ins Bett. Morgen bist du fit! 💤'];
function flixTap() {
  if (flixNight()) { if (typeof buzz === 'function') buzz(6); flix.wasSleepy = false; return flixSay(flixPick(FLIX_BED), 'stretch', { force: true }); }
  const list = [...(FLIX_TIPS[currentView] || []), ...FLIX_TIPS.any];
  if (typeof buzz === 'function') buzz(6);
  const w = $('#flix'), b = $('#flix .flix-bubble');
  if (b && !b.hidden && Date.now() - flix.lastTalk < 600) return;
  flix.taps = (flix.taps || 0) + 1;
  if (flix.wasSleepy) { flix.wasSleepy = false; return flixSay(flixPick(['Huch! Ich war kurz eingenickt. 😳', 'Bin wach, bin wach! 🦊💨']), 'wow', { force: true }); }
  if (flix.taps % 5 === 0) return flixSay(flixPick(['Hihi, das kitzelt! 😆', 'Hey, nicht so doll! 😄', 'Boop! 👃']), 'giggle', { force: true });
  flixSay(flixPick(list), 'tip', { force: true });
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
      if (left) flixSay(flixPick(['Abgehakt! Weiter so! 🎉', 'Yes! Eine weniger! ✅', 'Stark gemacht! 💪']), 'jump', { force: true });
      else flixSay('Alles erledigt! Ich bin so stolz auf dich! 🥰', 'love', { force: true });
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
  wrap('redeemVoucher', (a, r) => { if (r) flixSay('Wow, so viele Münzen! 🤩🪙', 'wow', { force: true }); });
  wrap('commitCalc', () => { if (Math.random() < 0.12) flixSay(flixPick(['Gerechnet! 🧮', 'Mathe-Profi! ➗', 'Hmm, lass mich mitdenken … 🤔']), 'think'); });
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
    if (flixNight()) { flixSay(`${n ? `${n}, ` : ''}es ist schon spät. Zeit fürs Bett! Ich schlafe jetzt auch. 😴🌙`, 'stretch', { ms: 5000 }); return; }
    // einmal am Tag sagt Flix den Spruch des Tages
    if (flix.quoteDay !== today && typeof dailyQuote === 'function') {
      flix.quoteDay = today; saveFlix();
      flixSay(`${hi} Mein Spruch für heute: „${dailyQuote()}“`, 'wave', { ms: 6000 });
    } else flixSay(hi, 'wave');
  }, 2500);
  // Augen schauen dahin, wo man tippt
  window.addEventListener('pointerdown', (e) => {
    flix.lastAct = Date.now();
    const w = $('#flix'); if (!w || w.hidden) return;
    // Tippen irgendwo anders: Sprechblase sofort weg, damit sie nie im Weg ist
    if (!w.contains(e.target)) { const bb = $('.flix-bubble', w); if (!bb.hidden && Date.now() - flix.lastTalk > 400) { bb.hidden = true; clearTimeout(flixTimer); if (!w.dataset.idle) w.dataset.mood = ''; } }
    if (w.classList.contains('sleepy')) flix.wasSleepy = true;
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
    w.classList.toggle('sleepy', $('.flix-bubble', w).hidden && (flixNight() || Date.now() - flix.lastAct > 60000));
    w.classList.toggle('night', flixNight());
  }, 5000);
  // Einstellungen: Schalter
  const t = $('#flix-toggle');
  if (t) { t.checked = flix.on; t.addEventListener('change', () => { setFlix(t.checked); if (t.checked) flixSay('Da bin ich wieder! 🦊', 'wave', { force: true }); }); }
  // Login, Tutorial usw. beobachten
  new MutationObserver(flixVisible).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  ['#tutorial', '#age-gate', '#login'].forEach((s) => { const n = $(s); if (n) new MutationObserver(flixVisible).observe(n, { attributes: true, attributeFilter: ['hidden'] }); });
})();

/* --- Passiv-aktiv: Flix macht ab und zu von sich aus etwas, ohne zu stören --- */
const FLIX_IDLE = ['look', 'look', 'stretch', 'wave', 'hop', 'peek', 'walk', 'spin', 'scratch'];
let flixScrollAt = 0;
window.addEventListener('scroll', () => { flixScrollAt = Date.now(); }, { passive: true });
function flixBusy(w) {
  return !w || w.hidden || !$('.flix-bubble', w).hidden || w.classList.contains('sleepy') || w.dataset.idle || document.querySelector('dialog[open]') || Date.now() - flixScrollAt < 3000 || document.hidden;
}
function flixIdle(kind) {
  const w = $('#flix');
  if (flixBusy(w)) return;
  kind = kind || flixPick(FLIX_IDLE);
  const fox = $('.flix-fox', w);
  const done = (ms) => setTimeout(() => { delete w.dataset.idle; if ($('.flix-bubble', w).hidden) w.dataset.mood = ''; w.classList.remove('react'); }, ms);
  w.dataset.idle = kind;
  if (kind === 'walk') {
    // läuft unten zur anderen Seite (hinter der Tab-Leiste vorbei, also über keinem Inhalt)
    const toLeft = !w.classList.contains('left');
    const dist = window.innerWidth - fox.offsetWidth - 16;
    w.classList.add('walking', toLeft ? 'walk-l' : 'walk-r');
    fox.style.transition = 'transform 2.6s cubic-bezier(.45,.05,.55,.95)';
    fox.style.transform = `translateX(${toLeft ? -dist : dist}px)`;
    setTimeout(() => {
      fox.style.transition = 'none'; fox.style.transform = '';
      w.classList.toggle('left', toLeft); flix.side = toLeft ? 'left' : 'right'; saveFlix();
      w.classList.remove('walking', 'walk-l', 'walk-r');
      void fox.offsetWidth; fox.style.transition = '';
      w.dataset.mood = 'wave'; done(1600);
    }, 2650);
    return;
  }
  if (kind === 'peek') {
    // duckt sich hinter die Tab-Leiste und schaut dann wieder hervor
    w.classList.add('peek');
    setTimeout(() => { w.classList.remove('peek'); w.dataset.mood = 'wow'; w.classList.add('react'); }, 2200);
    done(3300);
    return;
  }
  const map = { stretch: 'stretch', wave: 'wave', hop: 'happy', spin: 'spin', scratch: 'think', look: 'look' };
  w.dataset.mood = map[kind];
  w.classList.remove('react'); void w.offsetWidth; w.classList.add('react');
  done(kind === 'look' ? 3200 : 1900);
}
(function flixIdleLoop() {
  const next = () => setTimeout(() => { try { flixIdle(); } catch (e) { /* nie stören */ } next(); }, 18000 + Math.random() * 22000);
  next();
})();

/* ---------- Flix-Shop: Gadgets für Flix, mit Münzen kaufen und anziehen ---------- */
function flixGear() {
  const r = (typeof state !== 'undefined' && state.rewards) || {};
  if (!Array.isArray(r.flixOwned)) r.flixOwned = [];
  if (!r.flixWear || typeof r.flixWear !== 'object') r.flixWear = {};
  return r;
}
// Zieht Flix die Gadgets an (auf dem echten Flix und in Vorschauen)
function flixDress(root, wear) {
  const w = wear || flixGear().flixWear;
  for (const slot of Object.keys(FLIX_SLOTS)) {
    const g = root.querySelector(`.fx-gear-${slot}`);
    if (!g) continue;
    const item = FLIX_GEAR.find((x) => x.id === w[slot]);
    g.innerHTML = item ? item.svg : '';
  }
}
function flixRedress() { const f = document.querySelector('#flix .flix-fox'); if (f) flixDress(f); }
let flixShopTry = null; // Vorschau: { slot, id }
function flixShopCard() {
  const r = flixGear();
  const wear = { ...r.flixWear };
  if (flixShopTry) wear[flixShopTry.slot] = flixShopTry.id;
  const pv = el('div', { class: 'fs-preview', role: 'img', 'aria-label': 'Flix mit deinen Gadgets' });
  pv.innerHTML = FLIX_SVG; flixDress(pv, wear);
  const tryItem = flixShopTry && FLIX_GEAR.find((x) => x.id === flixShopTry.id);
  const items = Object.keys(FLIX_SLOTS).map((slot) => el('div', { class: 'fs-slot' },
    el('h3', { class: 'mini' }, FLIX_SLOTS[slot]),
    el('div', { class: 'fs-grid' }, FLIX_GEAR.filter((x) => x.slot === slot).map((it) => {
      const owned = r.flixOwned.includes(it.id), worn = r.flixWear[slot] === it.id, trying = flixShopTry?.id === it.id;
      const ico = el('span', { class: 'fs-ico' }); ico.innerHTML = `<svg viewBox="${slot === 'neck' ? '30 70 60 40' : slot === 'eyes' ? '30 35 60 30' : slot === 'back' ? '8 66 104 52' : slot === 'hand' ? '62 70 44 44' : '14 -2 92 42'}">${it.svg}</svg>`;
      return el('button', { class: `fs-item ${worn ? 'worn' : ''} ${trying ? 'trying' : ''}`, 'aria-pressed': worn ? 'true' : 'false', onclick: () => {
        if (owned) { flixShopTry = null; r.flixWear[slot] = worn ? null : it.id; save(); flixRedress(); buzz?.(6); renderFlixShop(); return; }
        flixShopTry = trying ? null : { slot, id: it.id }; renderFlixShop();
      } }, ico, el('b', {}, it.name), el('span', { class: 'fs-price' }, worn ? '✓ an' : owned ? 'anziehen' : `${it.price} 🪙`));
    }))));
  const bar = tryItem ? el('div', { class: 'fs-try' },
    el('span', { class: 'grow' }, el('b', {}, `${tryItem.name} anprobiert`), el('span', { class: 'muted small' }, ` · ${tryItem.price} 🪙, du hast ${state.rewards.coins} 🪙`)),
    el('button', { class: 'btn', onclick: () => { flixShopTry = null; renderFlixShop(); } }, 'Zurück'),
    el('button', { class: 'btn primary', disabled: state.rewards.coins < tryItem.price, onclick: () => {
      if (!spend(tryItem.price, tryItem.name)) return;
      r.flixOwned.push(tryItem.id); r.flixWear[tryItem.slot] = tryItem.id; flixShopTry = null; save();
      flixRedress(); confetti?.(40); renderFlixShop(); renderCoins?.();
      if (typeof flixSay === 'function') flixSay(`Danke! Wie sehe ich aus? 😎`, 'love', { force: true });
    } }, state.rewards.coins >= tryItem.price ? 'Kaufen' : `Dir fehlen ${tryItem.price - state.rewards.coins} 🪙`)) : null;
  return el('div', { class: 'card flix-shop', id: 'flix-shop-card' },
    el('div', { class: 'fs-top' }, pv,
      el('div', { class: 'grow' }, el('h2', {}, '🦊 Flix-Shop'),
        el('p', { class: 'muted small' }, 'Kauf Flix Mützen, Brillen und mehr. Tipp ein Gadget an, um es anzuprobieren. Gekaufte Sachen kannst du jederzeit an- und ausziehen.'),
        el('p', { class: 'fs-coins' }, `🪙 ${state.rewards.coins}`))),
    bar, items);
}
function renderFlixShop() { const b = document.getElementById('flix-shop'); if (b) b.replaceChildren(flixShopCard()); }
(function hookFlixShop() {
  if (typeof renderRewards !== 'function') return;
  const orig = renderRewards;
  window.renderRewards = renderRewards = function (...a) { const r = orig.apply(this, a); try { renderFlixShop(); } catch (e) { console.error(e); } return r; };
  if (typeof showView === 'function') {
    const sv = showView;
    window.showView = showView = function (name, ...a) { if (name !== 'rewards') flixShopTry = null; return sv.call(this, name, ...a); };
  }
  setTimeout(flixRedress, 0);
})();
