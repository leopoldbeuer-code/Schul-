/* Geografie 2: Bereiche (Quiz, Entdecken, Sprint, Nachbarn) mit der Europakarte */

// Landgrenzen zwischen den Ländern der Karte
const GEO_NB = {
  Germany: ['Denmark', 'Poland', 'Czechia', 'Austria', 'Switzerland', 'France', 'Luxembourg', 'Belgium', 'Netherlands'],
  France: ['Belgium', 'Luxembourg', 'Germany', 'Switzerland', 'Italy', 'Monaco', 'Andorra', 'Spain'],
  Spain: ['France', 'Andorra', 'Portugal'], Portugal: ['Spain'],
  Italy: ['France', 'Switzerland', 'Austria', 'Slovenia', 'San Marino', 'Vatican'],
  Switzerland: ['Germany', 'France', 'Italy', 'Austria', 'Liechtenstein'],
  Austria: ['Germany', 'Czechia', 'Slovakia', 'Hungary', 'Slovenia', 'Italy', 'Switzerland', 'Liechtenstein'],
  Poland: ['Germany', 'Czechia', 'Slovakia', 'Ukraine', 'Belarus', 'Lithuania', 'Russia'],
  Czechia: ['Germany', 'Poland', 'Slovakia', 'Austria'],
  Slovakia: ['Czechia', 'Poland', 'Ukraine', 'Hungary', 'Austria'],
  Hungary: ['Austria', 'Slovakia', 'Ukraine', 'Romania', 'Serbia', 'Croatia', 'Slovenia'],
  Slovenia: ['Italy', 'Austria', 'Hungary', 'Croatia'],
  Croatia: ['Slovenia', 'Hungary', 'Serbia', 'Bosnia and Herz.', 'Montenegro'],
  'Bosnia and Herz.': ['Croatia', 'Serbia', 'Montenegro'],
  Serbia: ['Hungary', 'Romania', 'Bulgaria', 'Macedonia', 'Montenegro', 'Bosnia and Herz.', 'Croatia'],
  Montenegro: ['Croatia', 'Bosnia and Herz.', 'Serbia', 'Albania'],
  Albania: ['Montenegro', 'Macedonia', 'Greece'],
  Macedonia: ['Serbia', 'Bulgaria', 'Greece', 'Albania'],
  Greece: ['Albania', 'Macedonia', 'Bulgaria'],
  Bulgaria: ['Romania', 'Serbia', 'Macedonia', 'Greece'],
  Romania: ['Hungary', 'Ukraine', 'Moldova', 'Bulgaria', 'Serbia'],
  Moldova: ['Romania', 'Ukraine'],
  Ukraine: ['Poland', 'Slovakia', 'Hungary', 'Romania', 'Moldova', 'Belarus', 'Russia'],
  Belarus: ['Poland', 'Lithuania', 'Latvia', 'Russia', 'Ukraine'],
  Lithuania: ['Latvia', 'Belarus', 'Poland', 'Russia'],
  Latvia: ['Estonia', 'Lithuania', 'Belarus', 'Russia'],
  Estonia: ['Latvia', 'Russia'],
  Russia: ['Norway', 'Finland', 'Estonia', 'Latvia', 'Lithuania', 'Poland', 'Belarus', 'Ukraine'],
  Finland: ['Sweden', 'Norway', 'Russia'], Sweden: ['Norway', 'Finland'], Norway: ['Sweden', 'Finland', 'Russia'],
  Denmark: ['Germany'], Netherlands: ['Belgium', 'Germany'], Belgium: ['Netherlands', 'Germany', 'Luxembourg', 'France'],
  Luxembourg: ['Belgium', 'Germany', 'France'], 'United Kingdom': ['Ireland'], Ireland: ['United Kingdom'],
  Liechtenstein: ['Switzerland', 'Austria'], Monaco: ['France'], Andorra: ['France', 'Spain'], 'San Marino': ['Italy'], Vatican: ['Italy'],
  Iceland: [], Malta: [], Cyprus: [],
};
const geo2C = (id) => GEO_EU.countries.find((c) => c.id === id);
const geo2Put = (node, ...kids) => node.replaceChildren(...kids.filter((k) => k != null && k !== false));
const geo2Best = (k) => Number(localStorage.getItem(`schulplaner.geo2.${k}`) || 0);
const geo2SetBest = (k, v) => { if (v > geo2Best(k)) localStorage.setItem(`schulplaner.geo2.${k}`, String(v)); };
const geo2Flag = (c) => { const a2 = typeof geoEuA2 === 'function' ? geoEuA2(c) : null; return a2 ? geoFlag(a2) : '🏳️'; };

// Karte mit Zoom; marks = { ok: [ids], bad: [ids], hi: [ids], label: [ids] }
function geo2Map(onTap, getMarks) {
  const box = el('div', { class: 'geo-map-wrap geo2-map' });
  const zoomBtns = el('div', { class: 'geo-zoom' },
    el('button', { class: 'icon-btn', 'aria-label': 'Vergrößern', onclick: (e) => { e.stopPropagation(); geo.zoom = Math.min(6, geo.zoom * 1.5); draw(); } }, '＋'),
    el('button', { class: 'icon-btn', 'aria-label': 'Verkleinern', onclick: (e) => { e.stopPropagation(); geo.zoom = Math.max(1, geo.zoom / 1.5); if (geo.zoom === 1) geo.cx = geo.cy = null; draw(); } }, '－'));
  const draw = () => {
    const m = getMarks() || {};
    box.innerHTML = geoMapSvg({});
    const svg = box.querySelector('svg');
    for (const [cls, ids] of Object.entries(m)) if (cls !== 'label') (ids || []).forEach((id) => svg.querySelectorAll(`[data-id="${CSS.escape(id)}"]`).forEach((n) => n.classList.add(cls)));
    for (const id of m.label || []) { const c = geo2C(id); if (c) { const t = document.createElementNS('http://www.w3.org/2000/svg', 'text'); t.setAttribute('x', c.cx); t.setAttribute('y', c.cy); t.setAttribute('class', 'geo-label'); t.style.fontSize = `${14 / Math.sqrt(geo.zoom)}px`; t.textContent = c.de; svg.append(t); } }
    box.append(zoomBtns);
  };
  box.addEventListener('click', (e) => { const id = e.target?.dataset?.id; if (id) onTap(id); });
  geoPan(box, draw);
  draw();
  return { box, draw };
}
const geo2ResetZoom = () => { geo.zoom = 1; geo.cx = geo.cy = null; };

/* --- 🗺️ Entdecken --- */
let geo2Sel = localStorage.getItem('schulplaner.geo2.sel') || 'Germany';
function geo2ExploreCard() {
  const card = el('div', { class: 'card geo2-card' });
  const info = el('div', { class: 'geo2-info' });
  const showInfo = () => {
    const c = geo2C(geo2Sel); if (!c) return;
    const nb = (GEO_NB[c.id] || []).map(geo2C).filter(Boolean);
    if (typeof geoFlagFont === 'function') geoFlagFont();
    geo2Put(info, el('div', { class: 'geo2-flag' }, geo2Flag(c)),
      el('div', { class: 'grow' }, el('h3', {}, c.de), el('p', {}, `🏛 Hauptstadt: `, el('b', {}, c.cap)),
        el('p', { class: 'small' }, nb.length ? `🤝 ${nb.length} ${nb.length === 1 ? 'Nachbarland' : 'Nachbarländer'}: ` : '🏝️ Keine Nachbarländer an Land.', ...nb.flatMap((n, i) => [i ? ', ' : '', el('button', { class: 'geo2-link', onclick: () => pick(n.id) }, n.de)]))));
  };
  const map = geo2Map((id) => pick(id), () => ({ hi: [geo2Sel], ok: GEO_NB[geo2Sel] || [], label: [geo2Sel] }));
  function pick(id) { geo2Sel = id; localStorage.setItem('schulplaner.geo2.sel', id); map.draw(); showInfo(); }
  showInfo();
  geo2Put(card, el('h2', {}, '🗺️ Europa entdecken'), el('p', { class: 'muted small' }, 'Tippe ein Land an: Du siehst Flagge, Hauptstadt und Nachbarn (grün). Mit zwei Fingern zoomen.'), map.box, info);
  return card;
}

/* --- ⏱️ Sprint: 60 Sekunden so viele Länder wie möglich --- */
const gsp = { kind: localStorage.getItem('schulplaner.geo2.sprintKind') || 'land', on: false, end: 0, score: 0, miss: 0, q: null, last: [], timer: null, done: false, flash: null };
const geo2SprintPool = () => GEO_EU.countries.filter((c) => c.area >= 30);
function geo2SprintNext() { const pool = geo2SprintPool().filter((c) => !gsp.last.includes(c.id)); gsp.q = pool[Math.floor(Math.random() * pool.length)]; gsp.last.push(gsp.q.id); if (gsp.last.length > 15) gsp.last.shift(); }
function geo2SprintCard() {
  const card = el('div', { class: 'card nq-card geo2-card' });
  const stop = () => { clearInterval(gsp.timer); gsp.timer = null; };
  const finish = () => {
    stop(); gsp.on = false; gsp.done = true;
    const k = `sprint-${gsp.kind}`; const rec = gsp.score > geo2Best(k); geo2SetBest(k, gsp.score);
    const t = gsp.score >= 15 ? 3 : gsp.score >= 10 ? 2 : gsp.score >= 6 ? 1 : 0;
    if (t && typeof earnTrophy === 'function') earnTrophy(t, 'Europa-Sprint');
    if (typeof earn === 'function') earn(gsp.score >= 10 ? 5 : 2, `Europa-Sprint: ${gsp.score} Länder`, null);
    if (rec && gsp.score >= 5) confetti?.(70);
    gsp.trophies = t; gsp.rec = rec;
    draw();
  };
  let map, timeEl, promptEl;
  const draw = () => {
    const kinds = el('div', { class: 'segmented small-seg' }, [['land', 'Länder'], ['cap', 'Hauptstädte']].map(([k, n]) => el('button', { class: gsp.kind === k ? 'active' : '', onclick: () => { if (gsp.on) return; gsp.kind = k; localStorage.setItem('schulplaner.geo2.sprintKind', k); gsp.done = false; draw(); } }, n)));
    const head = el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '⏱️ Europa-Sprint'), kinds);
    const k = `sprint-${gsp.kind}`;
    if (!gsp.on) {
      geo2Put(card, head,
        gsp.done ? el('div', { class: 'ear-res' }, el('div', { class: 'geo-res-score' }, String(gsp.score), el('span', {}, ' Länder')), el('p', {}, gsp.rec ? '🏆 Neuer Rekord!' : `Rekord: ${geo2Best(k)}`), gsp.miss ? el('p', { class: 'muted small' }, `${gsp.miss} daneben getippt`) : null,
          gsp.trophies ? el('p', { class: 'fq-troph' }, `+${gsp.trophies} 🏆 für die Spiele-Ecke`) : el('p', { class: 'muted small' }, 'Ab 6 Ländern gibt es 🏆.'))
          : el('p', { class: 'muted small' }, gsp.kind === 'land' ? 'Du hast 60 Sekunden. Tippe so viele gesuchte Länder an wie möglich!' : 'Du hast 60 Sekunden. Du siehst eine Hauptstadt und tippst das passende Land an.'),
        el('div', { class: 'ear-play' }, el('button', { class: 'btn primary', onclick: () => { geo2ResetZoom(); gsp.on = true; gsp.done = false; gsp.score = 0; gsp.miss = 0; gsp.last = []; gsp.end = Date.now() + 60000; gsp.flash = null; geo2SprintNext(); draw(); gsp.timer = setInterval(tick, 200); } }, gsp.done ? '↻ Nochmal' : '▶ Los geht’s'),
          el('span', { class: 'muted small' }, `🏆 Rekord ${geo2Best(k)}`)));
      return;
    }
    timeEl = el('b', { class: 'geo2-time' }); promptEl = el('div', { class: 'geo2-prompt' });
    map = geo2Map(tap, () => gsp.flash || {});
    geo2Put(card, head, el('div', { class: 'row gap geo2-bar' }, promptEl, timeEl, el('b', { class: 'geo2-score' }, `✓ ${gsp.score}`)), map.box);
    renderPrompt(); tick();
  };
  const renderPrompt = () => { if (promptEl) promptEl.textContent = gsp.kind === 'land' ? `Finde: ${gsp.q.de}` : `Hauptstadt: ${gsp.q.cap}`; };
  const tick = () => {
    if (!card.isConnected) { stop(); gsp.on = false; return; }
    const left = Math.max(0, Math.ceil((gsp.end - Date.now()) / 1000));
    if (timeEl) { timeEl.textContent = `⏱ ${left}s`; timeEl.classList.toggle('low', left <= 10); }
    if (left <= 0) finish();
  };
  let busy = false;
  function tap(id) {
    if (!gsp.on || busy) return;
    const ok = id === gsp.q.id;
    if (ok) { gsp.score++; buzz?.(6); gsp.flash = { ok: [id] }; } else { gsp.miss++; buzz?.([15, 30, 15]); gsp.flash = { bad: [id], ok: [gsp.q.id], label: [gsp.q.id] }; }
    map.draw(); card.querySelector('.geo2-score').textContent = `✓ ${gsp.score}`;
    busy = true;
    setTimeout(() => { busy = false; if (!gsp.on) return; gsp.flash = null; geo2SprintNext(); renderPrompt(); map.draw(); }, ok ? 350 : 1100);
  }
  draw();
  return card;
}

/* --- 🤝 Nachbarn finden --- */
const gnb = { n: 0, miss: 0, found: [], wrong: [], q: null, seen: [], done: false, revealed: false, total: 0 };
const GNB_ROUND = 5;
function geo2NbNext() {
  const pool = Object.keys(GEO_NB).filter((k) => GEO_NB[k].length >= 2 && !gnb.seen.includes(k) && geo2C(k));
  gnb.q = pool[Math.floor(Math.random() * pool.length)]; gnb.seen.push(gnb.q); gnb.found = []; gnb.wrong = []; gnb.revealed = false;
}
function geo2NbCard() {
  const card = el('div', { class: 'card nq-card geo2-card' });
  const restart = () => { gnb.n = 0; gnb.miss = 0; gnb.seen = []; gnb.done = false; gnb.q = null; gnb.total = 0; geo2ResetZoom(); draw(); };
  const draw = () => {
    const head = el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '🤝 Nachbarn finden'));
    if (gnb.done) {
      const t = gnb.miss <= 2 ? 3 : gnb.miss <= 5 ? 2 : gnb.miss <= 9 ? 1 : 0;
      const score = Math.max(0, gnb.total * 10 - gnb.miss * 5);
      const rec = score > geo2Best('nb'); geo2SetBest('nb', score);
      if (!gnb.rewarded) { gnb.rewarded = true; if (t && typeof earnTrophy === 'function') earnTrophy(t, 'Nachbarn finden'); if (typeof earn === 'function') earn(t >= 2 ? 5 : 2, 'Nachbarn finden', null); if (t === 3) confetti?.(70); }
      geo2Put(card, head, el('div', { class: 'ear-res' }, el('div', { class: 'geo-res-score' }, String(score), el('span', {}, ' Punkte')),
        el('p', {}, `${gnb.total} Nachbarn gefunden · ${gnb.miss} Fehler`), el('p', { class: 'muted small' }, rec ? '🏆 Neuer Rekord!' : `Rekord: ${geo2Best('nb')}`),
        t ? el('p', { class: 'fq-troph' }, `+${t} 🏆 für die Spiele-Ecke`) : el('p', { class: 'muted small' }, 'Mit höchstens 9 Fehlern gibt es 🏆.'),
        el('button', { class: 'btn primary', onclick: restart }, '↻ Nochmal')));
      return;
    }
    if (!gnb.q) { gnb.rewarded = false; geo2NbNext(); }
    const c = geo2C(gnb.q), nbs = GEO_NB[gnb.q], fb = el('div', { class: 'nq-fb' });
    const allFound = nbs.every((x) => gnb.found.includes(x));
    const map = geo2Map((id) => {
      if (allFound || gnb.revealed || id === gnb.q || gnb.found.includes(id) || gnb.wrong.includes(id)) return;
      if (nbs.includes(id)) { gnb.found.push(id); gnb.total++; buzz?.(6); } else { gnb.wrong.push(id); gnb.miss++; buzz?.([15, 30, 15]); }
      draw();
    }, () => ({ hi: [gnb.q], ok: gnb.revealed ? nbs : gnb.found, bad: gnb.wrong, label: [gnb.q, ...(gnb.revealed ? nbs.filter((x) => !gnb.found.includes(x)) : [])] }));
    const nextBtn = el('button', { class: 'btn primary', onclick: () => { gnb.n++; if (gnb.n >= GNB_ROUND) gnb.done = true; else { geo2NbNext(); geo2ResetZoom(); } draw(); } }, gnb.n + 1 >= GNB_ROUND ? 'Ergebnis ›' : 'Nächstes Land ›');
    if (allFound || gnb.revealed) {
      fb.textContent = allFound && !gnb.revealed ? `Super! Alle ${nbs.length} Nachbarn von ${c.de} gefunden. 🎉` : `Die fehlenden Nachbarn sind jetzt grün beschriftet.`;
      fb.className = `nq-fb ${allFound && !gnb.revealed ? 'ok' : ''}`;
    }
    geo2Put(card, head,
      el('p', { class: 'mq-q' }, `Tippe alle Nachbarländer von ${c.de} an`),
      el('div', { class: 'row gap geo2-bar' }, el('span', {}, `Gefunden: ${gnb.found.length} von ${nbs.length}`), el('span', { class: 'muted' }, `Fehler: ${gnb.miss}`), el('span', { class: 'muted' }, `Land ${gnb.n + 1}/${GNB_ROUND}`)),
      map.box, fb,
      el('div', { class: 'row gap wrap en-ctrl' }, allFound || gnb.revealed ? nextBtn : el('button', { class: 'btn', onclick: () => { gnb.revealed = true; gnb.miss += nbs.length - gnb.found.length; draw(); } }, '🏳️ Auflösen')));
  };
  draw();
  return card;
}

/* --- Bereiche in der Geografie-Seite --- */
const GEO2_TABS = [['quiz', '🎯 Quiz'], ['explore', '🗺️ Entdecken'], ['sprint', '⏱️ Sprint'], ['nb', '🤝 Nachbarn']];
let geo2Tab = localStorage.getItem('schulplaner.geotab') || 'quiz', geo2Force = false;
(() => {
  if (typeof renderGeografie !== 'function') return;
  const orig = renderGeografie;
  renderGeografie = function (...a) {
    if (!geo2Force && geo2Tab !== 'quiz' && !geo.mode && $('#geo-main .geo2-card')) return;
    geo2Force = false;
    const res = orig.apply(this, a);
    if (geo.mode || typeof GEO_EU === 'undefined') return res;
    const box = $('#geo-main'); if (!box) return res;
    const intro = box.querySelector('.geo-intro');
    const tabs = el('div', { class: 'segmented mus-tabs en-tabs ch-tabs', role: 'tablist' }, GEO2_TABS.map(([k, n]) => el('button', { role: 'tab', class: geo2Tab === k ? 'active' : '', 'aria-selected': geo2Tab === k ? 'true' : 'false', onclick: () => {
      if (geo2Tab === k) return; geo2Tab = k; localStorage.setItem('schulplaner.geotab', k); clearInterval(gsp.timer); gsp.on = false; geo2ResetZoom(); geo2Force = true; renderGeografie();
    } }, el('span', { class: 'en-ti' }, n.split(' ')[0]), el('span', { class: 'en-tl' }, n.split(' ').slice(1).join(' ')))));
    if (intro) intro.after(tabs); else box.prepend(tabs);
    if (geo2Tab !== 'quiz') {
      [...box.children].forEach((c) => { if (c !== intro && c !== tabs) c.hidden = true; });
      geo2ResetZoom();
      const make = { explore: geo2ExploreCard, sprint: geo2SprintCard, nb: geo2NbCard }[geo2Tab];
      if (make) box.append(make());
    }
    return res;
  };
})();
