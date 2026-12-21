/* Fächer 3: Geschichte (Zeitstrahl, Ordnen, Jahr schätzen) und Religion & Ethik (Weltreligionen, Dilemmas) */

const f3Put = (node, ...kids) => node.replaceChildren(...kids.filter((k) => k != null && k !== false));
const f3Best = (k) => Number(localStorage.getItem(`schulplaner.f3.${k}`) || 0);
const f3Seg = (items, cur, on) => el('div', { class: 'segmented small-seg' }, items.map(([k, n]) => el('button', { class: cur === k ? 'active' : '', onclick: () => on(k) }, n)));
const f3Mix = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
const f3Stats = (n, right, best, word = 'Runde') => el('div', { class: 'nq-stats' }, el('span', {}, `${word} ${Math.min(n + 1, 10)}/10`), el('span', {}, `✓ ${right}`), el('span', {}, `🏆 Rekord ${best}/10`));
function f3Result(card, head, right, key, label, again) {
  if (right > f3Best(key)) localStorage.setItem(`schulplaner.f3.${key}`, String(right));
  const t = right >= 9 ? 3 : right >= 7 ? 2 : right >= 5 ? 1 : 0;
  if (t && typeof earnTrophy === 'function') earnTrophy(t, label);
  if (typeof earn === 'function') earn(right >= 9 ? 6 : right >= 7 ? 4 : 2, `${label}: ${right}/10`, null);
  if (right >= 9) confetti?.(70);
  f3Put(card, head, el('div', { class: 'ear-res' }, el('div', { class: 'geo-res-score' }, `${right}/10`), el('p', {}, right >= 9 ? 'Super gemacht! 🦊' : right >= 6 ? 'Gut gemacht!' : 'Weiter üben, das wird!'),
    el('p', { class: 'muted small' }, `Rekord: ${f3Best(key)}/10`), t ? el('p', { class: 'fq-troph' }, `+${t} 🏆 für die Spiele-Ecke`) : el('p', { class: 'muted small' }, 'Ab 5 richtigen gibt es 🏆.'),
    el('button', { class: 'btn primary', onclick: again }, '↻ Nochmal')));
}
// Bereiche (Tabs) in eine Fach-Seite einbauen
const F3_REG = {}; // weitere Bereiche können später ergänzt werden (F3_REG[fach].TABS / .make)
function f3Tabs(subj, TABS, cls, make) {
  if (typeof renderFach !== 'function') return;
  F3_REG[subj] = { TABS, make };
  const st = { tab: localStorage.getItem(`schulplaner.f3tab.${subj}`) || 'quiz', force: false };
  const orig = renderFach;
  renderFach = function (s, ...a) {
    if (s === subj && !TABS.some(([k]) => k === st.tab)) st.tab = 'quiz';
    if (s === subj && !st.force && st.tab !== 'quiz' && !fqs.mode[subj] && $(`#${subj}-main .f3-card`)) return;
    if (s === subj) st.force = false;
    const res = orig.call(this, s, ...a);
    if (s !== subj || fqs.mode[subj]) return res;
    const box = $(`#${subj}-main`); if (!box) return res;
    const intro = box.querySelector('.geo-intro');
    const tabs = el('div', { class: `segmented mus-tabs en-tabs f3-tabs ${cls}`, role: 'tablist', style: `grid-template-columns: repeat(${TABS.length > 5 ? Math.ceil(TABS.length / 2) : TABS.length}, 1fr)` }, TABS.map(([k, n]) => el('button', { role: 'tab', class: st.tab === k ? 'active' : '', 'aria-selected': st.tab === k ? 'true' : 'false', onclick: () => {
      if (st.tab === k) return; st.tab = k; localStorage.setItem(`schulplaner.f3tab.${subj}`, k); st.force = true; renderFach(subj);
    } }, el('span', { class: 'en-ti' }, n.split(' ')[0]), el('span', { class: 'en-tl' }, n.split(' ').slice(1).join(' ')))));
    if (intro) intro.after(tabs); else box.prepend(tabs);
    if (st.tab !== 'quiz') {
      [...box.children].forEach((c) => { if (c !== intro && c !== tabs) c.hidden = true; });
      const m = make[st.tab]; if (m) box.append(m());
    }
    return res;
  };
}

/* =====================  🏛️ GESCHICHTE  ===================== */
const GE2_EV = [
  [-3300, '🧊', 'Ötzi lebt in den Alpen', 'Die Gletschermumie wurde 1991 in den Ötztaler Alpen gefunden. Ötzi trug ein Kupferbeil bei sich.'],
  [-3200, '✍️', 'Erfindung der Schrift', 'In Mesopotamien entsteht die Keilschrift, in Ägypten bald darauf die Hieroglyphen.'],
  [-2560, '🔺', 'Cheops-Pyramide fertig', 'Die größte Pyramide von Gizeh war fast 4.000 Jahre lang das höchste Bauwerk der Welt.'],
  [-776, '🏅', 'Erste Olympische Spiele', 'Laut Überlieferung fanden sie im griechischen Olympia statt, zu Ehren des Gottes Zeus.'],
  [-753, '🐺', 'Gründung Roms (Sage)', 'Der Sage nach gründeten die Zwillinge Romulus und Remus die Stadt. Eine Wölfin soll sie gesäugt haben.'],
  [-508, '🗳️', 'Demokratie in Athen', 'Durch die Reformen des Kleisthenes bestimmen die freien Bürger Athens in der Volksversammlung mit.'],
  [-44, '🗡️', 'Ermordung Caesars', 'Gaius Julius Caesar wird an den Iden des März im Senat erstochen.'],
  [9, '🌲', 'Varusschlacht', 'Germanen unter Arminius besiegen drei römische Legionen. Rom gibt die Eroberung Germaniens bis zur Elbe auf.'],
  [79, '🌋', 'Vesuv zerstört Pompeji', 'Asche begräbt die Stadt. Ausgrabungen zeigen heute, wie die Römer lebten.'],
  [476, '🏛️', 'Ende des Weströmischen Reiches', 'Der letzte weströmische Kaiser wird abgesetzt. Oft gilt das als Beginn des Mittelalters.'],
  [622, '🕌', 'Hidschra Mohammeds', 'Mohammed zieht von Mekka nach Medina. Mit diesem Jahr beginnt die islamische Zeitrechnung.'],
  [800, '👑', 'Kaiserkrönung Karls des Großen', 'Papst Leo III. krönt den Frankenkönig in Rom zum Kaiser.'],
  [1096, '⚔️', 'Erster Kreuzzug', 'Ritter aus Europa ziehen nach Jerusalem. 1099 erobern sie die Stadt.'],
  [1215, '📜', 'Magna Carta', 'Der englische König muss Rechte des Adels schriftlich anerkennen. Auch der König steht nicht über dem Recht.'],
  [1347, '🐀', 'Pest in Europa', 'Der „Schwarze Tod“ tötet in wenigen Jahren etwa ein Drittel der Menschen in Europa.'],
  [1450, '📖', 'Buchdruck mit beweglichen Lettern', 'Johannes Gutenberg druckt in Mainz. Wissen verbreitet sich viel schneller.'],
  [1492, '⛵', 'Kolumbus erreicht Amerika', 'Er wollte nach Indien und landete auf einer Insel der Karibik.'],
  [1517, '📌', 'Luthers 95 Thesen', 'Martin Luther kritisiert den Ablasshandel. Daraus entsteht die Reformation.'],
  [1618, '💥', 'Dreißigjähriger Krieg beginnt', 'Mit dem Prager Fenstersturz beginnt ein Krieg, der große Teile Deutschlands verwüstet.'],
  [1648, '🕊️', 'Westfälischer Frieden', 'In Münster und Osnabrück wird der Dreißigjährige Krieg beendet.'],
  [1682, '☀️', 'Ludwig XIV. zieht nach Versailles', 'Der „Sonnenkönig“ regiert absolutistisch von seinem prunkvollen Schloss aus.'],
  [1776, '🇺🇸', 'Unabhängigkeitserklärung der USA', 'Die 13 Kolonien sagen sich von Großbritannien los. Sie berufen sich auf Menschenrechte.'],
  [1789, '🇫🇷', 'Sturm auf die Bastille', 'Beginn der Französischen Revolution: Freiheit, Gleichheit, Brüderlichkeit.'],
  [1815, '🎩', 'Wiener Kongress', 'Nach Napoleons Niederlage wird Europa neu geordnet.'],
  [1835, '🚂', 'Erste deutsche Eisenbahn', 'Der „Adler“ fährt von Nürnberg nach Fürth. Die Industrialisierung kommt in Fahrt.'],
  [1848, '🏳️', 'Märzrevolution', 'In der Frankfurter Paulskirche tagt das erste gewählte deutsche Parlament.'],
  [1871, '🦅', 'Gründung des Kaiserreichs', 'Im Spiegelsaal von Versailles wird Wilhelm I. zum Deutschen Kaiser ausgerufen. Bismarck wird Reichskanzler.'],
  [1914, '🪖', 'Erster Weltkrieg beginnt', 'Nach dem Attentat von Sarajevo beginnt ein Krieg, in dem Millionen Menschen sterben.'],
  [1918, '🗳️', 'Frauenwahlrecht in Deutschland', 'Im November 1918 eingeführt. 1919 wählen Frauen zum ersten Mal.'],
  [1923, '💸', 'Hyperinflation', 'Das Geld verliert fast jeden Wert. Ein Brot kostet am Ende Milliarden Mark.'],
  [1929, '📉', 'Weltwirtschaftskrise', 'Nach dem Börsenkrach in New York verlieren weltweit Millionen Menschen ihre Arbeit.'],
  [1933, '⚠️', 'Hitler wird Reichskanzler', 'Die Nationalsozialisten errichten eine Diktatur. Grundrechte werden abgeschafft.'],
  [1939, '💣', 'Zweiter Weltkrieg beginnt', 'Mit dem Überfall auf Polen beginnt der Krieg. Im Holocaust werden sechs Millionen Juden ermordet.'],
  [1945, '🕊️', 'Ende des Zweiten Weltkriegs', 'Deutschland kapituliert im Mai 1945 und wird in vier Besatzungszonen geteilt.'],
  [1949, '🇩🇪', 'Gründung von BRD und DDR', 'Im Westen gilt ab Mai 1949 das Grundgesetz, im Oktober entsteht im Osten die DDR.'],
  [1961, '🧱', 'Bau der Berliner Mauer', 'Die DDR riegelt West-Berlin ab, um die Flucht ihrer Bürger zu stoppen.'],
  [1969, '🌕', 'Mondlandung', 'Neil Armstrong betritt als erster Mensch den Mond.'],
  [1989, '🔨', 'Fall der Berliner Mauer', 'Am 9. November öffnet die DDR die Grenze. Menschen feiern auf der Mauer.'],
  [1990, '🤝', 'Deutsche Wiedervereinigung', 'Am 3. Oktober 1990 tritt die DDR der Bundesrepublik bei.'],
  [1991, '🌐', 'World Wide Web wird öffentlich', 'Tim Berners-Lee am CERN macht das Web für alle zugänglich.'],
  [2002, '💶', 'Euro-Bargeld', 'In vielen Ländern der EU zahlt man nun mit Euro-Münzen und -Scheinen.'],
];
const GE2_EP = [
  ['Urgeschichte', -4000, -3000, '#8d6e63'], ['Antike', -3000, 476, '#c0892b'], ['Mittelalter', 476, 1492, '#5c7cbe'],
  ['Frühe Neuzeit', 1492, 1789, '#3f9b6b'], ['Moderne', 1789, 1918, '#b5527a'], ['Zeitgeschichte', 1918, 2025, '#7a5cc0'],
];
const f3Y = (y) => (y < 0 ? `${-y} v. Chr.` : `${y}`);
// Nicht-lineare Skala: jede Epoche bekommt Platz nach Anzahl der Ereignisse
const GE2_SC = (() => {
  const w = GE2_EP.map(([, a, b]) => Math.max(2, GE2_EV.filter(([y]) => y >= a && (y < b || (b === 2025 && y <= b))).length));
  const tot = w.reduce((p, q) => p + q, 0); let acc = 0;
  return GE2_EP.map(([n, a, b, c], i) => { const s = { n, a, b, c, x0: acc / tot, x1: (acc + w[i]) / tot }; acc += w[i]; return s; });
})();
const ge2X = (y) => { const s = GE2_SC.find((e) => y < e.b) || GE2_SC[GE2_SC.length - 1]; return s.x0 + ((Math.max(s.a, Math.min(y, s.b)) - s.a) / (s.b - s.a)) * (s.x1 - s.x0); };
const ge2Y = (x) => { const s = GE2_SC.find((e) => x <= e.x1) || GE2_SC[GE2_SC.length - 1]; return Math.round(s.a + ((x - s.x0) / (s.x1 - s.x0)) * (s.b - s.a)); };
function ge2Line({ W = 1500, onTap = null, sel = null, marks = [], events = GE2_EV, compact = false } = {}) {
  const H = compact ? 70 : 300, axis = compact ? 40 : H - 46;
  const box = el('div', { class: `ge2-line ${compact ? 'compact' : ''}`, style: `width:${W}px;height:${H}px` });
  GE2_SC.forEach((s) => box.append(el('div', { class: 'ge2-ep', style: `left:${s.x0 * W}px;width:${(s.x1 - s.x0) * W}px;top:${axis}px;--ec:${s.c}` }, el('span', {}, s.n))));
  GE2_SC.forEach((s, i) => box.append(el('div', { class: 'ge2-tick', style: `left:${s.x0 * W}px;top:${axis + 24}px` }, i ? f3Y(s.a) : '')));
  box.append(el('div', { class: 'ge2-tick', style: `left:${W}px;top:${axis + 24}px` }, 'heute'));
  if (!compact) {
    const lanes = []; // Ereignisse auf Ebenen verteilen, damit nichts überlappt
    events.forEach((e) => {
      const x = ge2X(e[0]) * W; let l = 0; while (l < 4 && lanes[l] != null && x - lanes[l] < 68) l++; lanes[l] = x;
      const top = axis - 50 - l * 46;
      box.append(el('div', { class: 'ge2-stem', style: `left:${x}px;top:${top + 36}px;height:${axis - top - 36}px` }),
        el('button', { class: `ge2-ev ${sel === e ? 'on' : ''}`, style: `left:${x}px;top:${top}px`, title: `${f3Y(e[0])}: ${e[2]}`, onclick: () => onTap?.(e) }, el('span', { class: 'ge2-em' }, e[1]), el('small', {}, f3Y(e[0]))));
    });
  }
  marks.forEach(([y, cls, txt]) => box.append(el('div', { class: `ge2-mark ${cls}`, style: `left:${ge2X(y) * W}px;top:${axis - (compact ? 26 : 30)}px` }, el('span', {}, txt))));
  return box;
}
const ge2 = { sel: null, part: 'ordnen', q: null, order: [], guess: 0.5, checked: null, n: 0, right: 0, done: false, seen: [] };
function ge2ZeitCard() {
  const card = el('div', { class: 'card en-card f3-card' });
  const draw = () => {
    const sel = ge2.sel;
    const wrap = el('div', { class: 'ge2-scroll' }, ge2Line({ sel, onTap: (e) => { ge2.sel = e; buzz?.(3); const sl = wrap.scrollLeft; draw(); card.querySelector('.ge2-scroll').scrollLeft = sl; } }));
    const info = sel ? el('div', { class: 'ge2-info' }, el('div', { class: 'ge2-big' }, sel[1]), el('div', {}, el('b', {}, `${f3Y(sel[0])}: ${sel[2]}`), el('p', { class: 'small' }, sel[3]),
      el('p', { class: 'muted small' }, `Epoche: ${(GE2_SC.find((s) => sel[0] < s.b) || GE2_SC[5]).n}. ${sel[0] < 0 ? `Das ist ${2025 - sel[0]} Jahre her (ungefähr).` : `Das ist ${new Date().getFullYear() - sel[0]} Jahre her.`}`)))
      : el('p', { class: 'muted small center' }, '👆 Tippe auf ein Ereignis, um mehr zu erfahren. Wische seitlich durch die Zeit.');
    f3Put(card, el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '⏳ Zeitstrahl'), el('span', { class: 'muted small' }, `${GE2_EV.length} Ereignisse`)),
      el('p', { class: 'muted small' }, 'Jede Epoche hat ihre Farbe. Achtung: Der Zeitstrahl ist gestaucht, sonst wäre die Steinzeit kilometerlang und die letzten 100 Jahre winzig.'),
      wrap, info,
      el('div', { class: 'row gap wrap en-ctrl' }, el('button', { class: 'btn', onclick: () => { const i = sel ? GE2_EV.indexOf(sel) : 1; ge2.sel = GE2_EV[Math.max(0, i - 1)]; draw(); ge2Scroll(card); } }, '‹ Früher'), el('button', { class: 'btn primary', onclick: () => { const i = sel ? GE2_EV.indexOf(sel) : -1; ge2.sel = GE2_EV[Math.min(GE2_EV.length - 1, i + 1)]; draw(); ge2Scroll(card); } }, 'Später ›')),
      el('details', { class: 'd3-help' }, el('summary', {}, '📖 Vor und nach Christus'), el('p', { class: 'small' }, 'Unsere Zeitrechnung zählt ab der Geburt von Jesus Christus. Vor Christus wird rückwärts gezählt: 753 v. Chr. ist früher als 44 v. Chr. Ein Jahr 0 gibt es nicht, auf 1 v. Chr. folgt direkt 1 n. Chr.')));
  };
  draw();
  setTimeout(() => ge2Scroll(card), 60);
  return card;
}
function ge2Scroll(card) {
  const sc = card.querySelector('.ge2-scroll'), on = card.querySelector('.ge2-ev.on'); if (!sc) return;
  if (on) sc.scrollLeft = on.offsetLeft - sc.clientWidth / 2; else sc.scrollLeft = sc.scrollWidth;
}
function ge2Pick(n) {
  for (let t = 0; t < 50; t++) {
    const s = f3Mix(GE2_EV).slice(0, n).sort((a, b) => a[0] - b[0]);
    if (s.every((e, i) => !i || e[0] - s[i - 1][0] >= 3)) return s;
  }
  return f3Mix(GE2_EV).slice(0, n).sort((a, b) => a[0] - b[0]);
}
function ge2OrdCard() {
  const card = el('div', { class: 'card en-card f3-card' });
  const reset = () => Object.assign(ge2, { q: null, n: 0, right: 0, done: false });
  const draw = () => {
    const head = el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '🔢 Ereignisse ordnen'));
    if (ge2.done) return f3Result(card, head, ge2.right, 'ordnen', 'Zeit ordnen', () => { reset(); draw(); });
    if (!ge2.q) { const s = ge2Pick(ge2.n < 4 ? 3 : ge2.n < 8 ? 4 : 5); ge2.q = { sorted: s, shown: f3Mix(s) }; ge2.order = []; ge2.checked = null; }
    const q = ge2.q, done = ge2.checked, fb = el('div', { class: 'nq-fb' });
    const finish = () => {
      const ok = ge2.order.every((e, i) => e[0] === q.sorted[i][0]);
      ge2.checked = { ok }; ge2.n++; if (ok) { ge2.right++; buzz?.(8); } else buzz?.([20, 40, 20]); draw();
      setTimeout(() => { if (!card.isConnected) return; if (ge2.n >= 10) ge2.done = true; else ge2.q = null; draw(); }, ok ? 2600 : 5200);
    };
    const list = el('div', { class: 'ge2-ord' }, ge2.order.map((e, i) => el('div', { class: `ge2-oc ${done ? (e[0] === q.sorted[i][0] ? 'ok' : 'bad') : ''}` }, el('span', { class: 'ge2-num' }, `${i + 1}.`), el('span', { class: 'ge2-em' }, e[1]), el('span', { class: 'grow' }, e[2]), done ? el('b', {}, f3Y(e[0])) : null)),
      !done ? el('div', { class: 'd3-slot muted small' }, ge2.order.length ? 'Was kam danach?' : 'Was war zuerst?') : null);
    const pool = el('div', { class: 'd3-sort' }, q.shown.filter((e) => !ge2.order.includes(e)).map((e) => el('button', { class: 'd3-piece', onclick: () => {
      if (done) return; ge2.order.push(e); buzz?.(3); if (ge2.order.length === q.sorted.length) finish(); else draw();
    } }, `${e[1]} ${e[2]}`)));
    if (done) { fb.replaceChildren(el('b', {}, done.ok ? 'Richtig! ⭐' : 'Nicht ganz.'), ` Richtige Reihenfolge: ${q.sorted.map((e) => `${f3Y(e[0])} ${e[2]}`).join(' → ')}`); fb.className = `nq-fb ${done.ok ? 'ok' : 'bad'}`; }
    f3Put(card, head, el('p', { class: 'mq-q center' }, 'Bringe die Ereignisse in die richtige Reihenfolge: Tippe zuerst das früheste an.'),
      list, pool, done ? el('div', { class: 'ge2-scroll' }, ge2Line({ W: 900, compact: true, marks: q.sorted.map((e, i) => [e[0], '', `${i + 1}`]) })) : null,
      !done && ge2.order.length ? el('div', { class: 'row gap wrap en-ctrl' }, el('button', { class: 'btn', onclick: () => { ge2.order.pop(); draw(); } }, '↶ Zurück')) : null,
      fb, f3Stats(ge2.n - (done ? 1 : 0), ge2.right, f3Best('ordnen')));
  };
  draw();
  return card;
}
const ge3 = { q: null, guess: 0.5, checked: null, n: 0, right: 0, done: false, seen: [], pts: 0 };
const ge3Tol = (y) => (y >= 1800 ? 5 : y >= 1000 ? 25 : y >= 0 ? 50 : 150);
function ge2JahrCard() {
  const card = el('div', { class: 'card en-card f3-card' });
  const reset = () => Object.assign(ge3, { q: null, n: 0, right: 0, done: false, pts: 0 });
  const draw = () => {
    const head = el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '🎯 Jahr schätzen'), el('span', { class: 'muted small' }, `Punkte: ${ge3.pts}`));
    if (ge3.done) return f3Result(card, head, ge3.right, 'jahr', 'Jahr schätzen', () => { reset(); draw(); });
    if (!ge3.q) { ge3.q = typeof chPickNew === 'function' ? chPickNew('f3:jahr', () => GE2_EV[Math.floor(Math.random() * GE2_EV.length)], (e) => e[2], ge3.seen) : GE2_EV[Math.floor(Math.random() * GE2_EV.length)]; ge3.guess = 0.5; ge3.checked = null; }
    const e = ge3.q, done = ge3.checked, fb = el('div', { class: 'nq-fb' });
    const yr = el('b', { class: 'ge3-yr' }, f3Y(ge2Y(ge3.guess)));
    const W = 900;
    const line = el('div', { class: 'ge2-scroll' }, ge2Line({ W, compact: true, marks: done ? [[ge2Y(ge3.guess), 'guess', '🎯'], [e[0], 'real', e[1]]] : [] }));
    const slider = el('input', { type: 'range', min: 0, max: 1, step: 0.001, value: ge3.guess, class: 'b3-range ge3-range', 'aria-label': 'Jahr', disabled: done ? '' : null, oninput: (ev) => { ge3.guess = +ev.target.value; yr.textContent = f3Y(ge2Y(ge3.guess)); } });
    const nudge = (d) => { const y = ge2Y(ge3.guess) + d; ge3.guess = Math.max(0, Math.min(1, ge2X(y))); slider.value = ge3.guess; yr.textContent = f3Y(ge2Y(ge3.guess)); };
    const go = () => {
      const g = ge2Y(ge3.guess), diff = Math.abs(g - e[0]), tol = ge3Tol(e[0]), ok = diff <= tol;
      const p = Math.max(0, Math.round(100 - (diff / (tol * 6)) * 100));
      ge3.pts += p; ge3.checked = { ok, diff, g, p }; ge3.n++; if (ok) { ge3.right++; buzz?.(8); } else buzz?.([20, 40, 20]); draw();
    };
    if (done) { fb.replaceChildren(el('b', {}, done.ok ? 'Treffer! ⭐ ' : 'Daneben. '), `${e[2]}: ${f3Y(e[0])}. Dein Tipp: ${f3Y(done.g)} (${done.diff ? `${done.diff} Jahre daneben` : 'genau richtig!'}). +${done.p} Punkte. ${e[3]}`); fb.className = `nq-fb ${done.ok ? 'ok' : 'bad'}`; }
    f3Put(card, head,
      el('div', { class: 'ge3-q' }, el('span', { class: 'ge2-big' }, e[1]), el('b', {}, e[2])),
      el('p', { class: 'muted small center' }, `Schiebe den Regler auf das Jahr. Als Treffer zählt: ±${ge3Tol(e[0])} Jahre.`),
      el('p', { class: 'center' }, 'Dein Tipp: ', yr),
      line, slider,
      el('div', { class: 'row gap wrap en-ctrl' }, [[-100, '−100'], [-10, '−10'], [-1, '−1'], [1, '+1'], [10, '+10'], [100, '+100']].map(([d, t]) => el('button', { class: 'btn ge3-n', disabled: done ? '' : null, onclick: () => nudge(d) }, t))),
      el('div', { class: 'row gap wrap en-ctrl' }, done ? el('button', { class: 'btn primary', onclick: () => { if (ge3.n >= 10) ge3.done = true; else ge3.q = null; draw(); } }, ge3.n >= 10 ? 'Ergebnis ›' : 'Weiter ›') : el('button', { class: 'btn primary', onclick: go }, '✓ Tipp abgeben')),
      fb, f3Stats(ge3.n - (done ? 1 : 0), ge3.right, f3Best('jahr'), 'Ereignis'));
  };
  draw();
  return card;
}

/* =====================  🕊️ RELIGION & ETHIK  ===================== */
const REL = [
  { k: 'ju', n: 'Judentum', i: '✡️', c: '#2f6fd6', alt: 'vor rund 3.000 Jahren im Nahen Osten', wer: 'Stammvater Abraham, Mose', buch: 'Tanach (darin die Tora)', haus: 'Synagoge', sym: 'Davidstern, Menora (siebenarmiger Leuchter)', fest: 'Pessach, Jom Kippur, Chanukka', gott: 'Ein einziger Gott', zahl: 'ca. 15 Millionen', tag: 'Sabbat (Samstag)' },
  { k: 'ch', n: 'Christentum', i: '✝️', c: '#c0392b', alt: 'vor rund 2.000 Jahren im heutigen Israel/Palästina', wer: 'Jesus Christus', buch: 'Bibel (Altes und Neues Testament)', haus: 'Kirche', sym: 'Kreuz, Fisch', fest: 'Weihnachten, Ostern, Pfingsten', gott: 'Ein Gott in drei Personen: Vater, Sohn, Heiliger Geist', zahl: 'ca. 2,4 Milliarden', tag: 'Sonntag' },
  { k: 'is', n: 'Islam', i: '☪️', c: '#1f8a5b', alt: 'vor rund 1.400 Jahren (7. Jahrhundert) in Arabien', wer: 'Prophet Mohammed', buch: 'Koran', haus: 'Moschee', sym: 'Halbmond und Stern', fest: 'Ramadan mit Fest des Fastenbrechens, Opferfest', gott: 'Ein einziger Gott (Allah)', zahl: 'ca. 1,9 Milliarden', tag: 'Freitag (Freitagsgebet)' },
  { k: 'hi', n: 'Hinduismus', i: '🕉️', c: '#e67e22', alt: 'vor über 3.000 Jahren in Indien', wer: 'kein einzelner Gründer', buch: 'Veden, Bhagavad Gita', haus: 'Tempel (Mandir)', sym: 'Om-Zeichen', fest: 'Diwali (Lichterfest), Holi (Farbenfest)', gott: 'Viele Gottheiten, oft als Formen des einen Göttlichen (Brahman)', zahl: 'ca. 1,2 Milliarden', tag: 'kein fester Ruhetag' },
  { k: 'bu', n: 'Buddhismus', i: '☸️', c: '#8e44ad', alt: 'vor rund 2.500 Jahren in Indien', wer: 'Siddhartha Gautama, der Buddha', buch: 'Tipitaka (Pali-Kanon)', haus: 'Tempel, Kloster, Stupa', sym: 'Rad der Lehre (Dharma-Rad)', fest: 'Vesakh (Geburt, Erleuchtung und Tod Buddhas)', gott: 'Kein Schöpfergott: ein Weg zur Erleuchtung (Nirwana)', zahl: 'ca. 500 Millionen', tag: 'kein fester Ruhetag' },
];
const REL_ATTR = [['alt', '⏳ Entstehung'], ['wer', '👤 Gründer/Person'], ['buch', '📖 Heilige Schrift'], ['haus', '🏠 Gotteshaus'], ['sym', '🔣 Symbol'], ['fest', '🎉 Feste'], ['gott', '✨ Gottesbild'], ['tag', '📅 Wichtiger Tag'], ['zahl', '👥 Anhänger']];
const REL_FACTS = [
  ['ju', 'Mit 13 Jahren feiern Jungen Bar Mizwa (Mädchen mit 12 Bat Mizwa).'], ['ju', 'Viele Gläubige essen koscher: Fleisch und Milch werden getrennt.'], ['ju', 'Männer tragen beim Gebet oft eine Kippa.'],
  ['ju', 'Beim Pessachfest erinnert man sich an den Auszug aus Ägypten.'],
  ['ch', 'Mit der Taufe wird man in die Gemeinschaft aufgenommen.'], ['ch', 'Beim Abendmahl wird an das letzte Essen von Jesus erinnert.'], ['ch', 'An Ostern feiert man die Auferstehung von Jesus.'], ['ch', 'Das Oberhaupt der katholischen Kirche ist der Papst.'],
  ['is', 'Die fünf Säulen: Glaubensbekenntnis, Gebet, Almosen, Fasten, Pilgerfahrt.'], ['is', 'Einmal im Leben soll man, wenn möglich, nach Mekka pilgern (Hadsch).'], ['is', 'Gläubige beten fünfmal am Tag in Richtung Mekka.'], ['is', 'Im Fastenmonat wird von Sonnenaufgang bis Sonnenuntergang nicht gegessen.'],
  ['hi', 'Der Fluss Ganges gilt als heilig, viele baden darin.'], ['hi', 'Bekannte Gottheiten sind Brahma, Vishnu und Shiva.'], ['hi', 'Kühe gelten als heilig und werden nicht gegessen.'],
  ['bu', 'Die Vier Edlen Wahrheiten erklären, wie Leid entsteht und endet.'], ['bu', 'Der Achtfache Pfad zeigt den Weg aus dem Leid.'], ['bu', 'Mönche tragen oft orangefarbene oder rote Gewänder und meditieren viel.'], ['bu', 'Der Gründer war ein Prinz, der seinen Palast verließ.'],
];
const ETH = { F: ['Folgenethik', 'Was bringt das beste Ergebnis für alle Beteiligten?', '#257de0'], P: ['Pflichtethik (Kant)', 'Welche Regel sollte immer und für alle gelten?', '#f47230'], T: ['Tugendethik', 'Was würde ein guter, kluger Mensch tun?', '#1f9d45'], G: ['Goldene Regel', 'Behandle andere so, wie du selbst behandelt werden willst.', '#8e44ad'] };
const DIL = [
  { t: 'Abschreiben', s: 'Deine beste Freundin flüstert dir in der Mathearbeit zu, ob sie bei dir abschreiben darf. Sie hat nichts gelernt.', o: ['Ja, ich lasse sie abschreiben', 'Nein, ich lasse es nicht zu'], r: [
    ['Wird sie erwischt, bekommen wir beide eine Sechs.', 'F', 1], ['Sie lernt nichts dabei und hat später größere Probleme.', 'F', 1], ['Wenn alle abschreiben würden, wären Noten nichts mehr wert.', 'P', 1], ['Ein ehrlicher Mensch betrügt nicht, auch nicht für Freunde.', 'T', 1],
    ['Ich würde mir auch wünschen, dass sie mir hilft.', 'G', 0], ['Eine gute Freundin hält in schwierigen Momenten zu einem.', 'T', 0]] },
  { t: 'Geldbörse', s: 'Du findest auf dem Schulweg eine Geldbörse mit 50 Euro und einem Ausweis. Niemand hat dich gesehen.', o: ['Ich bringe sie zum Fundbüro', 'Ich behalte das Geld'], r: [
    ['Ich wäre froh, wenn jemand meine Geldbörse zurückgibt.', 'G', 0], ['Fremdes Eigentum muss man zurückgeben, egal wie viel es ist.', 'P', 0], ['Ohne Ausweis und Karten hat der Besitzer viel Ärger.', 'F', 0], ['Ehrlichkeit gehört zu einem guten Charakter.', 'T', 0],
    ['Niemand merkt es, und ich kann das Geld gut gebrauchen.', 'F', 1]] },
  { t: 'Notlüge', s: 'Deine Oma hat dir einen Pullover gestrickt. Er gefällt dir überhaupt nicht. Sie fragt: „Gefällt er dir?“', o: ['Ich sage ehrlich, dass er mir nicht gefällt', 'Ich sage, dass er mir gefällt (Notlüge)'], r: [
    ['Lügen ist immer falsch, auch eine kleine Lüge.', 'P', 0], ['Oma wäre traurig, und das bringt niemandem etwas.', 'F', 1], ['Ein freundlicher Mensch achtet auf die Gefühle anderer.', 'T', 1], ['Ich möchte auch nicht verletzt werden, wenn ich mir Mühe gebe.', 'G', 1],
    ['Wenn ich ehrlich bin, strickt sie mir nächstes Mal etwas, das mir gefällt.', 'F', 0]] },
  { t: 'Die Weiche', s: 'Eine Straßenbahn rast auf fünf Gleisarbeiter zu. Du stehst an einer Weiche. Stellst du sie um, fährt die Bahn auf ein anderes Gleis und trifft dort einen Arbeiter.', o: ['Ich stelle die Weiche um', 'Ich tue nichts'], r: [
    ['Fünf Leben zu retten ist besser als eines.', 'F', 0], ['Ich darf keinen Menschen opfern, um andere zu retten.', 'P', 1], ['Ein mutiger Mensch übernimmt Verantwortung.', 'T', 0], ['Wäre ich einer der fünf, würde ich hoffen, dass jemand handelt.', 'G', 0],
    ['Wäre ich der eine Arbeiter, würde ich nicht geopfert werden wollen.', 'G', 1]] },
  { t: 'Zivilcourage', s: 'Im Klassenchat wird ein Mitschüler ausgelacht. Wenn du etwas dagegen schreibst, wirst du vielleicht selbst zum Ziel.', o: ['Ich schreite ein', 'Ich halte mich raus'], r: [
    ['Wenn niemand etwas sagt, wird es immer schlimmer.', 'F', 0], ['Man muss Menschen helfen, deren Würde verletzt wird.', 'P', 0], ['Zivilcourage zeigt einen guten Charakter.', 'T', 0], ['Ich würde mir wünschen, dass mir jemand beisteht.', 'G', 0],
    ['Wenn ich selbst gemobbt werde, hilft das am Ende niemandem.', 'F', 1]] },
  { t: 'Heinz-Dilemma', s: 'Die Frau von Heinz ist schwer krank. Ein Apotheker verlangt für das rettende Medikament viel mehr Geld, als Heinz je bezahlen kann. Soll Heinz einbrechen und das Medikament stehlen?', o: ['Ja, er soll es stehlen', 'Nein, er soll es nicht stehlen'], r: [
    ['Ein Menschenleben ist mehr wert als der Gewinn des Apothekers.', 'F', 0], ['Wäre ich krank, würde ich mir wünschen, dass man mir hilft.', 'G', 0], ['Ein liebender Ehemann tut alles für seine Frau.', 'T', 0],
    ['Stehlen ist verboten. Gesetze müssen für alle gelten.', 'P', 1], ['Wenn er ins Gefängnis kommt, kann er seiner Frau gar nicht mehr helfen.', 'F', 1]] },
];
const rel = { attr: 'buch', q: null, picked: null, n: 0, right: 0, done: false, part: 'cmp' };
function relQuestion() {
  if (Math.random() < 0.45) { const [k, t] = REL_FACTS[Math.floor(Math.random() * REL_FACTS.length)]; return { text: t, ans: k, info: '' }; }
  for (;;) {
    const [a, n] = REL_ATTR[Math.floor(Math.random() * REL_ATTR.length)], r = REL[Math.floor(Math.random() * REL.length)];
    if (REL.filter((x) => x[a] === r[a]).length > 1) continue;
    return { text: `${n.split(' ').slice(1).join(' ')}: ${r[a]}`, ans: r.k };
  }
}
function relCard() {
  const card = el('div', { class: 'card en-card f3-card' });
  const reset = () => Object.assign(rel, { q: null, n: 0, right: 0, done: false });
  const draw = () => {
    const head = el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '🌍 Weltreligionen'),
      f3Seg([['cmp', '🔍 Vergleichen'], ['quiz', '🎯 Üben']], rel.part, (k) => { rel.part = k; draw(); }));
    if (rel.part === 'cmp') {
      return f3Put(card, head,
        el('p', { class: 'muted small' }, 'Die fünf großen Weltreligionen im Vergleich. Wähle aus, was du vergleichen möchtest.'),
        el('div', { class: 'm4-shapes' }, REL_ATTR.map(([k, n]) => el('button', { class: `d3-chip ${rel.attr === k ? 'active' : ''}`, onclick: () => { rel.attr = k; draw(); } }, n))),
        el('div', { class: 'rel-grid' }, REL.map((r) => el('div', { class: 'rel-c', style: `--rc:${r.c}` }, el('div', { class: 'rel-i' }, r.i), el('b', {}, r.n), el('p', {}, r[rel.attr])))),
        el('p', { class: 'small ch-fact' }, '💡 Judentum, Christentum und Islam heißen abrahamitische Religionen: Alle drei berufen sich auf Abraham und glauben an einen einzigen Gott. Hinduismus und Buddhismus kommen aus Indien und kennen die Idee der Wiedergeburt.'),
        el('details', { class: 'd3-help' }, el('summary', {}, '📋 Alles in einer Tabelle'), el('div', { class: 'd3-table-wrap' }, el('table', { class: 'd3-table rel-table' },
          el('tr', {}, el('th', {}, ''), REL.map((r) => el('th', {}, `${r.i} ${r.n}`))),
          REL_ATTR.map(([k, n]) => el('tr', {}, el('th', {}, n), REL.map((r) => el('td', {}, r[k]))))))));
    }
    if (rel.done) return f3Result(card, head, rel.right, 'relig', 'Weltreligionen', () => { reset(); draw(); });
    if (!rel.q) { rel.q = relQuestion(); rel.picked = null; }
    const q = rel.q, done = rel.picked, fb = el('div', { class: 'nq-fb' });
    const R = REL.find((r) => r.k === q.ans);
    if (done) { const ok = done === q.ans; fb.replaceChildren(el('b', {}, ok ? 'Richtig! ⭐ ' : 'Nicht ganz. '), `Das gehört zum ${R.n}.`); fb.className = `nq-fb ${ok ? 'ok' : 'bad'}`; }
    f3Put(card, head, el('p', { class: 'muted small center' }, 'Zu welcher Religion gehört das?'), el('p', { class: 'mq-q center' }, q.text),
      el('div', { class: 'geo-opts rel-opts' }, REL.map((r) => el('button', { class: `geo-opt ${done ? (r.k === q.ans ? 'ok' : done === r.k ? 'bad' : '') : ''}`, onclick: () => {
        if (done) return; rel.picked = r.k; rel.n++; const ok = r.k === q.ans; if (ok) { rel.right++; buzz?.(8); } else buzz?.([20, 40, 20]); draw();
        setTimeout(() => { if (!card.isConnected || rel.part !== 'quiz') return; if (rel.n >= 10) rel.done = true; else rel.q = null; draw(); }, ok ? 1500 : 3200);
      } }, `${r.i} ${r.n}`))), fb, f3Stats(rel.n - (done ? 1 : 0), rel.right, f3Best('relig'), 'Frage'));
  };
  draw();
  return card;
}
const dil = { part: 'dil', i: 0, ch: null, reason: null, q: null, picked: null, n: 0, right: 0, done: false };
function dilCard() {
  const card = el('div', { class: 'card en-card f3-card' });
  const reset = () => Object.assign(dil, { q: null, n: 0, right: 0, done: false });
  const ethBox = (k) => el('span', { class: 'eth-tag', style: `--ec:${ETH[k][2]}` }, ETH[k][0]);
  const draw = () => {
    const head = el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '⚖️ Dilemma-Werkstatt'),
      f3Seg([['dil', '🤔 Dilemmas'], ['quiz', '🎯 Welche Ethik?']], dil.part, (k) => { dil.part = k; draw(); }));
    const theory = el('details', { class: 'd3-help' }, el('summary', {}, '📖 Vier Arten, moralisch zu urteilen'), el('ul', { class: 'small' }, Object.keys(ETH).map((k) => el('li', {}, ethBox(k), ' ', ETH[k][1]))));
    if (dil.part === 'dil') {
      const d = DIL[dil.i];
      const nav = el('div', { class: 'm4-shapes' }, DIL.map((x, i) => el('button', { class: `d3-chip ${i === dil.i ? 'active' : ''}`, onclick: () => { dil.i = i; dil.ch = null; dil.reason = null; draw(); } }, x.t)));
      let body;
      if (dil.ch == null) body = el('div', {}, el('p', { class: 'mq-q center' }, 'Wie würdest du entscheiden?'), el('div', { class: 'geo-opts d3-opts' }, d.o.map((o, i) => el('button', { class: 'geo-opt', onclick: () => { dil.ch = i; buzz?.(4); draw(); } }, o))));
      else if (dil.reason == null) body = el('div', {}, el('p', { class: 'mq-q center' }, `Du hast gewählt: ${d.o[dil.ch]}. Was ist dein wichtigster Grund?`),
        el('div', { class: 'd3-sort' }, f3Mix(d.r.filter((r) => r[2] === dil.ch)).map((r) => el('button', { class: 'd3-piece', onclick: () => { dil.reason = r; buzz?.(6); draw(); } }, r[0]))));
      else {
        const r = dil.reason;
        body = el('div', {}, el('div', { class: 'eth-res', style: `--ec:${ETH[r[1]][2]}` }, el('p', {}, 'Dein Grund: ', el('b', {}, `„${r[0]}“`)), el('p', {}, 'So denkt die ', ethBox(r[1]), `: ${ETH[r[1]][1]}`)),
          el('p', { class: 'small muted' }, 'Alle Argumente zu diesem Dilemma, sortiert nach Denkweise:'),
          el('div', { class: 'd3-cols' }, d.o.map((o, i) => el('div', {}, el('h3', {}, o), d.r.filter((x) => x[2] === i).map((x) => el('div', { class: 'd3-arg', style: `--wc:${ETH[x[1]][2]}` }, el('span', { class: 'd3-tag' }, ETH[x[1]][0]), x[0]))))),
          el('p', { class: 'small ch-fact' }, '💡 Bei einem Dilemma gibt es keine einfache richtige Lösung. Wichtig ist, dass du deine Entscheidung gut begründen kannst und die Gegenseite verstehst.'),
          el('div', { class: 'row gap wrap en-ctrl' }, el('button', { class: 'btn', onclick: () => { dil.ch = null; dil.reason = null; draw(); } }, '↻ Neu entscheiden'), el('button', { class: 'btn primary', onclick: () => { dil.i = (dil.i + 1) % DIL.length; dil.ch = null; dil.reason = null; draw(); } }, 'Nächstes Dilemma ›')));
      }
      return f3Put(card, head, nav, el('div', { class: 'dil-s' }, el('b', {}, `🤔 ${d.t}`), el('p', {}, d.s)), body, theory);
    }
    if (dil.done) return f3Result(card, head, dil.right, 'ethik', 'Ethik', () => { reset(); draw(); });
    if (!dil.q) { const all = DIL.flatMap((d) => d.r.map((r) => [d.t, ...r])); dil.q = all[Math.floor(Math.random() * all.length)]; dil.picked = null; }
    const q = dil.q, done = dil.picked, fb = el('div', { class: 'nq-fb' });
    if (done) { const ok = done === q[2]; fb.replaceChildren(el('b', {}, ok ? 'Richtig! ⭐ ' : 'Nicht ganz. '), `Das ist ${ETH[q[2]][0]}: ${ETH[q[2]][1]}`); fb.className = `nq-fb ${ok ? 'ok' : 'bad'}`; }
    f3Put(card, head, el('p', { class: 'muted small center' }, `Dilemma „${q[0]}“: Welche Denkweise steckt hinter diesem Argument?`), el('p', { class: 'mq-q center' }, `„${q[1]}“`),
      el('div', { class: 'geo-opts d3-opts' }, Object.keys(ETH).map((k) => el('button', { class: `geo-opt ${done ? (k === q[2] ? 'ok' : done === k ? 'bad' : '') : ''}`, onclick: () => {
        if (done) return; dil.picked = k; dil.n++; const ok = k === q[2]; if (ok) { dil.right++; buzz?.(8); } else buzz?.([20, 40, 20]); draw();
        setTimeout(() => { if (!card.isConnected || dil.part !== 'quiz') return; if (dil.n >= 10) dil.done = true; else dil.q = null; draw(); }, ok ? 1800 : 3800);
      } }, el('b', {}, ETH[k][0]), el('br'), el('small', {}, ETH[k][1])))), theory, fb, f3Stats(dil.n - (done ? 1 : 0), dil.right, f3Best('ethik'), 'Argument'));
  };
  draw();
  return card;
}

f3Tabs('geschichte', [['quiz', '📚 Quiz'], ['zeit', '⏳ Zeitstrahl'], ['ordnen', '🔢 Ordnen'], ['jahr', '🎯 Jahr schätzen']], 'ge-tabs', { zeit: ge2ZeitCard, ordnen: ge2OrdCard, jahr: ge2JahrCard });
f3Tabs('religion', [['quiz', '📚 Quiz'], ['welt', '🌍 Weltreligionen'], ['dilemma', '⚖️ Dilemmas']], 're-tabs', { welt: relCard, dilemma: dilCard });
