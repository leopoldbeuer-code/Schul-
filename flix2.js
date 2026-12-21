/* NextClassmate – mehr Gadgets für den Flix-Shop, neue Plätze (Rücken, Hand) und eine Überraschungsbox */
'use strict';
const flixStar = (cx, cy, R, r) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; d += `${i ? 'L' : 'M'}${(cx + Math.cos(a) * q).toFixed(1)} ${(cy + Math.sin(a) * q).toFixed(1)} `; } return `${d}Z`; };
const FLIX_GEAR2 = [
  { id: 'pirat', slot: 'head', name: 'Piratenhut', price: 140, svg: '<path fill="#111827" d="M28 34 Q33 13 60 11 Q87 13 92 34 Q60 26 28 34Z"/><path d="M29 33 Q60 25 91 33" stroke="#facc15" stroke-width="2" fill="none"/><circle cx="60" cy="21" r="4.2" fill="#fff"/><path d="M57 19 l6 4.4 M63 19 l-6 4.4" stroke="#111827" stroke-width="1.4"/>' },
  { id: 'wikinger', slot: 'head', name: 'Wikingerhelm', price: 160, svg: '<path fill="#f5f5f4" stroke="#a8a29e" stroke-width="1" d="M38 27 Q24 23 21 5 Q30 15 41 20 Z M82 27 Q96 23 99 5 Q90 15 79 20 Z"/><path fill="#9ca3af" d="M36 34 Q36 13 60 12 Q84 13 84 34 Z"/><path fill="#6b7280" d="M35 30 h50 v6 h-50z"/><circle cx="45" cy="33" r="1.4" fill="#e5e7eb"/><circle cx="60" cy="33" r="1.4" fill="#e5e7eb"/><circle cx="75" cy="33" r="1.4" fill="#e5e7eb"/>' },
  { id: 'doktor', slot: 'head', name: 'Abschluss-Hut', price: 200, svg: '<path fill="#1f2937" d="M44 25 v9 Q60 40 76 34 v-9 L60 31 Z"/><path fill="#111827" d="M28 22 L60 11 L92 22 L60 32 Z"/><path d="M89 22 v14" stroke="#facc15" stroke-width="2"/><circle cx="89" cy="37.5" r="2.6" fill="#facc15"/>' },
  { id: 'blumen', slot: 'head', name: 'Blumenkranz', price: 90, svg: `<path d="M31 34 Q60 22 89 34" stroke="#16a34a" stroke-width="3" fill="none"/>${[[35, 32, '#f472b6'], [45, 28, '#fde047'], [55, 26, '#fff'], [65, 26, '#f472b6'], [75, 28, '#fde047'], [85, 32, '#fff']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="4.3" fill="${c}" stroke="#e11d48" stroke-width=".6"/><circle cx="${x}" cy="${y}" r="1.6" fill="#f59e0b"/>`).join('')}` },
  { id: 'einhorn', slot: 'head', name: 'Einhorn-Horn', price: 180, svg: '<path fill="#f0abfc" stroke="#c026d3" stroke-width="1" d="M55 31 L60 1 L65 31 Z"/><path d="M55.6 24 L64.4 20.5 M56.8 15.5 L63.2 13 M58 8 L62 6.5" stroke="#c026d3" stroke-width="1.2"/>' },
  { id: 'schein', slot: 'head', name: 'Heiligenschein', price: 300, svg: '<ellipse cx="60" cy="9" rx="21" ry="5.5" fill="none" stroke="#fde047" stroke-width="3.6"/><ellipse cx="60" cy="9" rx="21" ry="5.5" fill="none" stroke="#fff" stroke-width="1" opacity=".7"/>' },
  { id: 'ski', slot: 'eyes', name: 'Skibrille', price: 110, svg: '<path d="M30 48 h60" stroke="#f97316" stroke-width="4"/><rect x="35" y="41" width="50" height="17" rx="8.5" fill="#0ea5e9" stroke="#0f172a" stroke-width="2.5"/><path d="M40 46 h16" stroke="#e0f2fe" stroke-width="2.2" opacity=".85"/>' },
  { id: 'monokel', slot: 'eyes', name: 'Monokel', price: 120, svg: '<circle cx="73" cy="50" r="8.6" fill="rgba(255,255,255,.22)" stroke="#ca8a04" stroke-width="2.4"/><path d="M80 56 Q87 70 80 84" stroke="#ca8a04" stroke-width="1.2" fill="none"/>' },
  { id: 'klappe', slot: 'eyes', name: 'Augenklappe', price: 70, svg: '<path d="M27 39 L93 58" stroke="#111827" stroke-width="2"/><ellipse cx="73" cy="50" rx="8.4" ry="7.4" fill="#111827"/>' },
  { id: 'sterne', slot: 'eyes', name: 'Star-Brille', price: 130, svg: `<path fill="#fde047" stroke="#ca8a04" stroke-width="1.6" stroke-linejoin="round" d="${flixStar(47, 50, 10.5, 5)} ${flixStar(73, 50, 10.5, 5)}" fill-opacity=".85"/><path d="M56 49 h8" stroke="#ca8a04" stroke-width="2"/>` },
  { id: 'dreid', slot: 'eyes', name: '3D-Brille', price: 90, svg: '<rect x="37" y="44" width="19" height="12" rx="3" fill="rgba(239,68,68,.75)" stroke="#111" stroke-width="2"/><rect x="64" y="44" width="19" height="12" rx="3" fill="rgba(59,130,246,.75)" stroke="#111" stroke-width="2"/><path d="M56 48 h8" stroke="#111" stroke-width="2"/>' },
  { id: 'krawatte', slot: 'neck', name: 'Krawatte', price: 60, svg: '<path fill="#1d4ed8" d="M57 82 h6 l-1 4 l5 18 l-7 6 l-7 -6 l5 -18 z"/><path d="M57 82 h6 l-3 4z" fill="#1e3a8a"/><path d="M56 95 l8 -3 M55.5 101 l9 -3" stroke="#93c5fd" stroke-width="1.2"/>' },
  { id: 'kette', slot: 'neck', name: 'Goldkette', price: 150, svg: '<path d="M45 79 Q60 95 75 79" fill="none" stroke="#facc15" stroke-width="2.4" stroke-dasharray="3 1.4"/><circle cx="60" cy="91" r="4.8" fill="#22d3ee" stroke="#facc15" stroke-width="1.6"/><circle cx="58.5" cy="89.5" r="1.3" fill="#fff" opacity=".8"/>' },
  { id: 'bandana', slot: 'neck', name: 'Halstuch', price: 50, svg: '<path fill="#ef4444" d="M43 80 Q60 88 77 80 L60 101 Z"/><circle cx="54" cy="86" r="1.2" fill="#fff"/><circle cx="65" cy="87" r="1.2" fill="#fff"/><circle cx="60" cy="93" r="1.2" fill="#fff"/>' },
  { id: 'umhang', slot: 'back', name: 'Helden-Umhang', price: 180, svg: '<path fill="#dc2626" d="M44 80 Q28 100 24 117 L96 117 Q92 100 76 80 Z"/><path fill="#991b1b" d="M44 80 Q34 100 32 117 L40 117 Q42 98 50 82 Z" opacity=".5"/>' },
  { id: 'fluegel', slot: 'back', name: 'Engelsflügel', price: 250, svg: '<path fill="#fff" stroke="#cbd5e1" stroke-width="1.2" d="M46 88 Q20 68 10 83 Q16 96 29 98 Q20 104 29 109 Q40 107 46 98 Z M74 88 Q100 68 110 83 Q104 96 91 98 Q100 104 91 109 Q80 107 74 98 Z"/><path d="M20 86 Q30 90 40 90 M90 86 Q80 90 80 90" stroke="#e2e8f0" stroke-width="1.2" fill="none"/>' },
  { id: 'jetpack', slot: 'back', name: 'Jetpack', price: 220, svg: '<rect x="28" y="80" width="13" height="25" rx="5" fill="#94a3b8" stroke="#475569"/><rect x="79" y="80" width="13" height="25" rx="5" fill="#94a3b8" stroke="#475569"/><path fill="#f97316" d="M30 105 l4.5 11 l4.5 -11 Z M81 105 l4.5 11 l4.5 -11 Z"><animate attributeName="opacity" values="1;.5;1" dur=".4s" repeatCount="indefinite"/></path><path fill="#fde047" d="M32.5 105 l2 5 l2 -5 Z M83.5 105 l2 5 l2 -5 Z"/>' },
  { id: 'ranzen', slot: 'back', name: 'Schulranzen', price: 80, svg: '<rect x="78" y="82" width="20" height="26" rx="6" fill="#16a34a" stroke="#14532d"/><rect x="81" y="92" width="14" height="9" rx="2.5" fill="#22c55e"/><circle cx="88" cy="96" r="1.4" fill="#fde047"/>' },
  { id: 'stift', slot: 'hand', name: 'Bleistift', price: 40, svg: '<g transform="rotate(-25 78 100)"><rect x="75" y="76" width="6" height="26" fill="#facc15" stroke="#ca8a04" stroke-width=".6"/><path fill="#fde68a" d="M75 102 h6 l-3 7 z"/><path d="M77.2 107 h1.6 l-.8 2z" fill="#111"/><rect x="75" y="72" width="6" height="4.5" fill="#f472b6"/></g>' },
  { id: 'buch', slot: 'hand', name: 'Buch', price: 60, svg: '<rect x="69" y="91" width="20" height="15" rx="1.5" fill="#2563eb"/><rect x="71" y="93" width="16" height="11" fill="#dbeafe"/><path d="M79 93 v11" stroke="#2563eb" stroke-width="1.2"/><path d="M72.5 96 h5 M72.5 99 h5 M80.5 96 h5 M80.5 99 h5" stroke="#93c5fd" stroke-width=".8"/>' },
  { id: 'stab', slot: 'hand', name: 'Zauberstab', price: 170, svg: `<path d="M78 103 L96 80" stroke="#111827" stroke-width="2.6" stroke-linecap="round"/><path d="M93.5 83 L96 80" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><path fill="#fde047" stroke="#ca8a04" stroke-width=".6" d="${flixStar(97, 76, 6, 2.6)}"><animateTransform attributeName="transform" type="rotate" from="0 97 76" to="360 97 76" dur="3s" repeatCount="indefinite"/></path>` },
  { id: 'ball', slot: 'hand', name: 'Fußball', price: 70, svg: '<circle cx="89" cy="108" r="7.5" fill="#fff" stroke="#111" stroke-width="1"/><path fill="#111" d="M89 104.2 l3.2 2.3 -1.2 3.7 h-4 l-1.2-3.7z"/><path d="M89 104.2 v-3.6 M92.2 106.5 l3.6 -1 M91 110.2 l2.2 3.2 M87 110.2 l-2.2 3.2 M85.8 106.5 l-3.6 -1" stroke="#111" stroke-width=".8"/>' },
  { id: 'eis', slot: 'hand', name: 'Eiswaffel', price: 50, svg: '<path fill="#d97706" d="M73 95 L79.5 112 L86 95 Z"/><path d="M75 98 l8 6 M84 98 l-8 6" stroke="#92400e" stroke-width=".7"/><circle cx="79.5" cy="91.5" r="6.4" fill="#f9a8d4"/><circle cx="79.5" cy="86" r="4.6" fill="#a7f3d0"/><circle cx="77" cy="85" r="1.4" fill="#fff" opacity=".7"/>' },
  { id: 'pokal', slot: 'hand', name: 'Siegerpokal', price: 300, svg: '<path fill="#facc15" stroke="#ca8a04" d="M71 85 h17 v4.5 q0 9.5 -8.5 10.5 q-8.5 -1 -8.5 -10.5z"/><path d="M71 87 q-5 0 -4 5 q1 3 5 3 M88 87 q5 0 4 5 q-1 3 -5 3" fill="none" stroke="#ca8a04" stroke-width="1.4"/><rect x="77.5" y="100" width="4" height="5" fill="#ca8a04"/><rect x="73.5" y="105" width="12" height="4" rx="1" fill="#ca8a04"/>' },
];
if (typeof FLIX_GEAR !== 'undefined') for (const g of FLIX_GEAR2) if (!FLIX_GEAR.some((x) => x.id === g.id)) FLIX_GEAR.push(g);

// 🎁 Überraschungsbox: ein zufälliges Gadget, das du noch nicht hast
const FLIX_BOX = 100;
function flixBoxCard() {
  const r = flixGear(), left = FLIX_GEAR.filter((x) => !r.flixOwned.includes(x.id));
  const coins = state?.rewards?.coins || 0;
  return el('div', { class: 'fs-box' },
    el('span', { class: 'fs-box-ic' }, '🎁'),
    el('span', { class: 'grow' }, el('b', {}, 'Überraschungsbox'), el('span', { class: 'muted small' }, left.length ? ` · ${FLIX_BOX} 🪙 für ein zufälliges Gadget, manchmal eins für 300 🪙!` : ' · Du hast schon alle Gadgets! 🏆')),
    el('button', { class: 'btn primary', disabled: !left.length || coins < FLIX_BOX, onclick: (e) => {
      if (!left.length || !spend(FLIX_BOX, 'Überraschungsbox')) return;
      const it = left[Math.floor(Math.random() * left.length)];
      r.flixOwned.push(it.id); r.flixWear[it.slot] = it.id; save();
      const card = e.currentTarget.closest('.fs-box'); card?.classList.add('open');
      if (typeof sfx === 'function') sfx('fever');
      setTimeout(() => { flixRedress(); confetti?.(it.price >= 200 ? 120 : 60); renderFlixShop(); renderCoins?.(); toast?.(`🎁 ${it.name}! ${it.price > FLIX_BOX ? `Wert ${it.price} 🪙, du hast ${it.price - FLIX_BOX} 🪙 gespart!` : ''}`); if (typeof flixSay === 'function') flixSay(`Wow, ${it.name}! 😍`, 'love', { force: true }); }, 650);
    } }, !left.length ? 'Alles gesammelt' : coins >= FLIX_BOX ? 'Öffnen' : `Dir fehlen ${FLIX_BOX - coins} 🪙`));
}
if (typeof flixShopCard === 'function') {
  const orig = flixShopCard;
  flixShopCard = function (...a) {
    const card = orig.apply(this, a), top = card.querySelector('.fs-top');
    const r = flixGear(), n = FLIX_GEAR.length, own = FLIX_GEAR.filter((x) => r.flixOwned.includes(x.id)).length;
    const prog = el('div', { class: 'fs-prog' }, el('span', { class: 'small' }, `🧺 Sammlung: ${own} von ${n} Gadgets`), el('div', { class: 'fq-prog' }, el('i', { style: `width:${Math.round(100 * own / n)}%` })));
    if (top) top.after(prog, flixBoxCard()); else card.prepend(prog, flixBoxCard());
    return card;
  };
}
