/* Deutsch 3: Werkstätten für den Unterricht
   Wortarten und Satzglieder (Klasse 5 bis 7), Komma-Trainer und indirekte Rede (Klasse 8 bis 10) */

const d3Put = (node, ...kids) => node.replaceChildren(...kids.filter((k) => k != null && k !== false));
const d3Best = (k) => Number(localStorage.getItem(`schulplaner.d3.${k}`) || 0);
const d3Seg = (items, cur, on) => el('div', { class: 'segmented small-seg' }, items.map(([k, n]) => el('button', { class: cur === k ? 'active' : '', onclick: () => on(k) }, n)));
function d3Result(card, head, right, key, label, again) {
  if (right > d3Best(key)) localStorage.setItem(`schulplaner.d3.${key}`, String(right));
  const t = right >= 9 ? 3 : right >= 7 ? 2 : right >= 5 ? 1 : 0;
  if (t && typeof earnTrophy === 'function') earnTrophy(t, label);
  if (typeof earn === 'function') earn(right >= 9 ? 6 : right >= 7 ? 4 : 2, `${label}: ${right}/10`, null);
  if (right >= 9) confetti?.(70);
  d3Put(card, head, el('div', { class: 'ear-res' }, el('div', { class: 'geo-res-score' }, `${right}/10`), el('p', {}, right >= 9 ? 'Sprach-Profi! 🦊' : right >= 6 ? 'Gut gemacht!' : 'Weiter üben, das wird!'),
    el('p', { class: 'muted small' }, `Rekord: ${d3Best(key)}/10`), t ? el('p', { class: 'fq-troph' }, `+${t} 🏆 für die Spiele-Ecke`) : el('p', { class: 'muted small' }, 'Ab 5 richtigen gibt es 🏆.'),
    el('button', { class: 'btn primary', onclick: again }, '↻ Nochmal')));
}
const d3Pick = (id, gen, keyOf, seen) => (typeof chPickNew === 'function' ? chPickNew(id, gen, keyOf, seen) : gen());
const d3Stats = (n, right, best, word = 'Satz') => el('div', { class: 'nq-stats' }, el('span', {}, `${word} ${Math.min(n + 1, 10)}/10`), el('span', {}, `✓ ${right}`), el('span', {}, `🏆 Rekord ${best}/10`));

/* =====================  🏷️ WORTARTEN und 🧩 SATZGLIEDER  ===================== */
// Wort/Wortart/Satzglied
const D3_WA = { N: ['Nomen', '#1e88e5'], V: ['Verb', '#e53935'], A: ['Adjektiv', '#43a047'], Ar: ['Artikel', '#8e24aa'], Pro: ['Pronomen', '#f57c00'], Pr: ['Präposition', '#00897b'], Adv: ['Adverb', '#6d4c41'], K: ['Konjunktion', '#546e7a'] };
const D3_SG = { S: ['Subjekt', 'Wer oder was?'], P: ['Prädikat', 'Was tut …?'], O4: ['Akkusativobjekt', 'Wen oder was?'], O3: ['Dativobjekt', 'Wem?'], T: ['Adverbiale der Zeit', 'Wann? Wie lange?'], O: ['Adverbiale des Ortes', 'Wo? Wohin?'], M: ['Adverbiale der Art und Weise', 'Wie? Womit?'], G: ['Adverbiale des Grundes', 'Warum?'] };
const D3_SENT = [
  'Der/Ar/S kleine/A/S Hund/N/S bellt/V/P laut/A/M',
  'Meine/Pro/S Oma/N/S backt/V/P am/Pr/T Sonntag/N/T einen/Ar/O4 leckeren/A/O4 Kuchen/N/O4',
  'Die/Ar/S Kinder/N/S spielen/V/P im/Pr/O Garten/N/O',
  'Lena/N/S schenkt/V/P ihrem/Pro/O3 Bruder/N/O3 ein/Ar/O4 Buch/N/O4',
  'Morgen/Adv/T fahren/V/P wir/Pro/S mit/Pr/M dem/Ar/M Zug/N/M nach/Pr/O Berlin/N/O',
  'Der/Ar/S Lehrer/N/S erklärt/V/P den/Ar/O3 Schülern/N/O3 die/Ar/O4 Aufgabe/N/O4',
  'Wegen/Pr/G des/Ar/G Regens/N/G bleiben/V/P wir/Pro/S heute/Adv/T zu/Pr/O Hause/N/O',
  'Die/Ar/S müde/A/S Katze/N/S schläft/V/P auf/Pr/O dem/Ar/O Sofa/N/O',
  'Tim/N/S und/K/S Anna/N/S lesen/V/P spannende/A/O4 Bücher/N/O4',
  'Er/Pro/S hilft/V/P seiner/Pro/O3 Mutter/N/O3 in/Pr/O der/Ar/O Küche/N/O',
  'Im/Pr/T Winter/N/T fällt/V/P weißer/A/S Schnee/N/S',
  'Das/Ar/S Mädchen/N/S trinkt/V/P schnell/A/M ein/Ar/O4 Glas/N/O4 Wasser/N/O4',
  'Unser/Pro/S Nachbar/N/S repariert/V/P sein/Pro/O4 altes/A/O4 Fahrrad/N/O4',
  'Am/Pr/T Abend/N/T erzählt/V/P der/Ar/S Opa/N/S den/Ar/O3 Enkeln/N/O3 eine/Ar/O4 Geschichte/N/O4',
  'Der/Ar/S Fußballer/N/S schießt/V/P das/Ar/O4 Tor/N/O4 mit/Pr/M dem/Ar/M linken/A/M Fuß/N/M',
  'Wir/Pro/S besuchen/V/P am/Pr/T Wochenende/N/T unsere/Pro/O4 Freunde/N/O4',
  'Der/Ar/S Bäcker/N/S verkauft/V/P frische/A/O4 Brötchen/N/O4',
  'Leise/A/M schleicht/V/P der/Ar/S Fuchs/N/S durch/Pr/O den/Ar/O dunklen/A/O Wald/N/O',
  'Paul/N/S gibt/V/P dem/Ar/O3 Hund/N/O3 einen/Ar/O4 Knochen/N/O4',
  'Wegen/Pr/G der/Ar/G Hitze/N/G schwimmen/V/P die/Ar/S Leute/N/S im/Pr/O See/N/O',
  'Die/Ar/S Schüler/N/S schreiben/V/P morgen/Adv/T eine/Ar/O4 schwierige/A/O4 Arbeit/N/O4',
  'Sie/Pro/S wartet/V/P ungeduldig/A/M an/Pr/O der/Ar/O Haltestelle/N/O',
  'Ich/Pro/S habe/V/P gestern/Adv/T einen/Ar/O4 Film/N/O4 gesehen/V/P',
  'Aus/Pr/G Neugier/N/G öffnet/V/P das/Ar/S Kind/N/S vorsichtig/A/M die/Ar/O4 Tür/N/O4',
  'Nach/Pr/T der/Ar/T Schule/N/T gehen/V/P Mia/N/S und/K/S Ben/N/S ins/Pr/O Kino/N/O',
].map((s) => s.split(' ').map((t) => { const [w, wa, sg] = t.split('/'); return { w, wa, sg }; }));
const d3w = { kind: 'wa', lvl: localStorage.getItem('schulplaner.d3.walvl') || '5', q: null, sel: new Set(), checked: null, n: 0, right: 0, done: false, seen: [], free: null };
function d3WaNew() {
  const levels = d3w.lvl === '5' ? ['N', 'V', 'A', 'Ar'] : Object.keys(D3_WA);
  d3w.q = d3Pick(`d3:${d3w.kind}:${d3w.lvl}`, () => {
    const i = Math.floor(Math.random() * D3_SENT.length), s = D3_SENT[i];
    const pool = d3w.kind === 'wa' ? levels.filter((t) => s.some((x) => x.wa === t)) : [...new Set(s.map((x) => x.sg))];
    const target = pool[Math.floor(Math.random() * pool.length)];
    return { i, s, target };
  }, (x) => `${x.i}:${x.target}`, d3w.seen);
  d3w.sel = new Set(); d3w.checked = null;
}
function d3SentEl(s, opts) {
  return el('div', { class: 'd3-sent' }, s.map((t, i) => el('button', { class: `d3-w ${opts.cls?.(t, i) || ''}`, style: opts.style?.(t, i) || '', onclick: () => opts.tap?.(t, i) }, t.w, opts.tag?.(t, i) ? el('small', {}, opts.tag(t, i)) : null)), el('span', { class: 'd3-dot' }, '.'));
}
function d3WaCard(kind) {
  if (d3w.kind !== kind) Object.assign(d3w, { q: null, n: 0, right: 0, done: false, seen: [], free: null });
  d3w.kind = kind;
  const card = el('div', { class: 'card nq-card en-card d3-card' });
  const reset = () => { Object.assign(d3w, { q: null, n: 0, right: 0, done: false, seen: [] }); };
  const draw = () => {
    const isWa = d3w.kind === 'wa', key = `${d3w.kind}-${d3w.lvl}`;
    const head = el('div', {}, el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, isWa ? '🏷️ Wortarten-Detektiv' : '🧩 Satzglieder bestimmen'),
      isWa ? d3Seg([['5', 'Klasse 5'], ['p', 'Profi (alle Wortarten)']], d3w.lvl, (k) => { d3w.lvl = k; localStorage.setItem('schulplaner.d3.walvl', k); reset(); draw(); }) : null,
      d3Seg([['quiz', '🎯 Üben'], ['all', '🎨 Ganzer Satz']], d3w.free ? 'all' : 'quiz', (k) => { d3w.free = k === 'all' ? { i: 0 } : null; draw(); })));
    if (d3w.free) {
      // Ganzer Satz: alle Wortarten bzw. Satzglieder farbig anzeigen (zum Erklären an der Tafel)
      const s = D3_SENT[d3w.free.i];
      const chunkCol = { S: '#1e88e5', P: '#e53935', O4: '#43a047', O3: '#8e24aa', T: '#f57c00', O: '#00897b', M: '#6d4c41', G: '#546e7a' };
      d3Put(card, head,
        el('p', { class: 'muted small' }, isWa ? 'Jede Wortart hat ihre Farbe. Tippe auf „Nächster Satz“, um weitere Beispiele zu sehen.' : 'Jedes Satzglied hat seine Farbe. Mit der Umstellprobe kannst du prüfen: Was beim Umstellen zusammenbleibt, ist ein Satzglied.'),
        d3SentEl(s, { style: (t) => `--wc:${isWa ? D3_WA[t.wa][1] : chunkCol[t.sg]}`, cls: () => 'col', tag: (t) => (isWa ? D3_WA[t.wa][0] : D3_SG[t.sg][0]) }),
        el('div', { class: 'd3-legend' }, (isWa ? Object.entries(D3_WA).map(([k, v]) => [v[0], v[1], '']) : Object.entries(D3_SG).map(([k, v]) => [v[0], chunkCol[k], v[1]])).map(([n, c, q]) => el('span', { class: 'd3-leg', style: `--wc:${c}` }, n, q ? el('small', {}, ` (${q})`) : null))),
        el('div', { class: 'row gap wrap en-ctrl' }, el('button', { class: 'btn', onclick: () => { d3w.free.i = (d3w.free.i + D3_SENT.length - 1) % D3_SENT.length; draw(); } }, '‹ Voriger Satz'), el('button', { class: 'btn primary', onclick: () => { d3w.free.i = (d3w.free.i + 1) % D3_SENT.length; draw(); } }, 'Nächster Satz ›')));
      return;
    }
    if (d3w.done) return d3Result(card, head, d3w.right, key, isWa ? 'Wortarten' : 'Satzglieder', () => { reset(); draw(); });
    if (!d3w.q || (d3w.q && d3w.q.kind !== d3w.kind)) { d3WaNew(); d3w.q.kind = d3w.kind; }
    const { s, target } = d3w.q, prop = isWa ? 'wa' : 'sg';
    const want = new Set(s.map((t, i) => (t[prop] === target ? i : -1)).filter((i) => i >= 0));
    const fb = el('div', { class: 'nq-fb' });
    const tap = (t, i) => {
      if (d3w.checked) return;
      const idx = isWa ? [i] : s.map((x, k) => (x.sg === t.sg ? k : -1)).filter((k) => k >= 0); // Satzglied: ganze Gruppe markieren
      const on = !d3w.sel.has(i); idx.forEach((k) => (on ? d3w.sel.add(k) : d3w.sel.delete(k))); buzz?.(3); draw();
    };
    const check = () => {
      const ok = want.size === d3w.sel.size && [...want].every((i) => d3w.sel.has(i));
      d3w.checked = { ok }; d3w.n++; if (ok) { d3w.right++; buzz?.(8); } else buzz?.([20, 40, 20]); draw();
      setTimeout(() => { if (!card.isConnected || d3w.free) return; if (d3w.n >= 10) d3w.done = true; else d3w.q = null; draw(); }, ok ? 1500 : 3500);
    };
    const name = isWa ? D3_WA[target][0] : D3_SG[target][0];
    if (d3w.checked) { fb.textContent = d3w.checked.ok ? 'Richtig! ⭐' : `Nicht ganz. Grün = richtig markiert, orange = vergessen, rot = falsch.${isWa ? '' : ` Frage: ${D3_SG[target][1]}`}`; fb.className = `nq-fb ${d3w.checked.ok ? 'ok' : 'bad'}`; }
    const help = isWa ? { N: 'Nomen: Lebewesen, Dinge, Gefühle. Man kann einen Artikel davorsetzen und sie werden großgeschrieben.', V: 'Verben sagen, was jemand tut oder was geschieht. Man kann sie konjugieren (ich gehe, du gehst).', A: 'Adjektive sagen, wie etwas ist. Man kann sie steigern (schnell, schneller, am schnellsten).', Ar: 'Artikel stehen vor Nomen: der, die, das (bestimmt), ein, eine (unbestimmt). Auch zusammengezogen: am, im, ins enthalten einen Artikel, zählen hier aber als Präposition.', Pro: 'Pronomen stehen für ein Nomen (er, sie, wir) oder begleiten es (mein, unser, ihrem).', Pr: 'Präpositionen zeigen Verhältnisse an: Ort, Zeit, Grund (in, auf, mit, wegen, nach, am, im).', Adv: 'Adverbien sagen genauer, wann, wo oder wie etwas passiert (morgen, heute, gestern). Sie werden nicht gebeugt.', K: 'Konjunktionen verbinden Wörter oder Sätze (und, oder, aber, weil).' }[target]
      : `${D3_SG[target][0]}: Frage „${D3_SG[target][1]}“. Tippe ein Wort, dann wird das ganze Satzglied markiert.`;
    d3Put(card, head,
      el('p', { class: 'mq-q center' }, isWa ? `Markiere alle Wörter der Wortart: ${name}` : `Markiere das ${name}`),
      d3SentEl(s, { tap, cls: (t, i) => (d3w.checked ? (want.has(i) && d3w.sel.has(i) ? 'ok' : want.has(i) ? 'miss' : d3w.sel.has(i) ? 'bad' : '') : d3w.sel.has(i) ? 'sel' : ''), tag: (t) => (d3w.checked ? (isWa ? D3_WA[t.wa][0] : D3_SG[t.sg][0]) : '') }),
      el('div', { class: 'row gap wrap en-ctrl' }, el('button', { class: 'btn primary', disabled: d3w.checked ? '' : null, onclick: check }, '✓ Prüfen')),
      el('details', { class: 'd3-help' }, el('summary', {}, '💡 Tipp'), el('p', { class: 'small' }, help)),
      fb, d3Stats(d3w.n - (d3w.checked ? 1 : 0), d3w.right, d3Best(key)));
  };
  draw();
  return card;
}

/* =====================  ❟ KOMMA-TRAINER  ===================== */
const D3_KOMMA = [
  ['Ich kaufe Äpfel, Birnen, Bananen und Kirschen.', 'Aufzählung: Gleichrangige Wörter trennt man durch Kommas. Vor „und“ und „oder“ steht kein Komma.'],
  ['Wir sangen, tanzten und lachten den ganzen Abend.', 'Aufzählung von Verben: Komma zwischen den Gliedern, aber nicht vor „und“.'],
  ['Das war ein langer, anstrengender Tag.', 'Gleichrangige Adjektive: Wenn „und“ dazwischen passt (lang und anstrengend), setzt man ein Komma.'],
  ['Ich weiß, dass du recht hast.', 'Nebensatz mit „dass“: Haupt- und Nebensatz werden durch ein Komma getrennt.'],
  ['Weil es regnet, bleiben wir drinnen.', 'Der Nebensatz („weil …“) steht vorne. Das Komma steht dort, wo er endet: nach dem Verb.'],
  ['Wir gehen schwimmen, wenn die Sonne scheint.', 'Nebensatz mit „wenn“: Komma vor der Konjunktion.'],
  ['Obwohl er müde war, lernte er weiter.', 'Nebensatz mit „obwohl“ am Satzanfang: Komma nach dem Verb des Nebensatzes.'],
  ['Sie fragte mich, ob ich mitkommen möchte.', 'Indirekter Fragesatz mit „ob“ ist ein Nebensatz: Komma davor.'],
  ['Als wir ankamen, war das Konzert schon vorbei.', 'Temporaler Nebensatz mit „als“: Komma nach dem Nebensatz.'],
  ['Ich glaube, du hast recht.', 'Uneingeleiteter Nebensatz (ohne „dass“): Trotzdem steht ein Komma.'],
  ['Das Buch, das ich gerade lese, ist spannend.', 'Eingeschobener Relativsatz: Komma davor UND danach.'],
  ['Der Mann, der dort steht, ist mein Onkel.', 'Relativsatz in der Mitte: Er wird von zwei Kommas eingeschlossen.'],
  ['Ich habe einen Freund, der in Spanien wohnt.', 'Relativsatz am Ende: Komma vor dem Relativpronomen „der“.'],
  ['Die Stadt, in der ich geboren bin, liegt am Meer.', 'Relativsatz mit Präposition („in der“): Das Komma steht vor der Präposition.'],
  ['Er ging nach Hause, um zu schlafen.', 'Infinitivgruppe mit „um … zu“: Hier muss ein Komma stehen.'],
  ['Sie verließ den Raum, ohne ein Wort zu sagen.', 'Infinitivgruppe mit „ohne … zu“: Komma ist Pflicht.'],
  ['Statt zu lernen, spielte er Computer.', 'Infinitivgruppe mit „statt … zu“: Komma ist Pflicht, auch am Satzanfang.'],
  ['Ich freue mich darauf, dich bald zu sehen.', 'Infinitivgruppe mit Hinweiswort („darauf“): Komma ist Pflicht.'],
  ['Herr Müller, unser Mathelehrer, ist heute krank.', 'Apposition (nachgestellte Erklärung): Sie wird in Kommas eingeschlossen.'],
  ['Berlin, die Hauptstadt Deutschlands, hat viele Museen.', 'Apposition: Die Erklärung „die Hauptstadt Deutschlands“ steht zwischen zwei Kommas.'],
  ['Lisa, kommst du heute mit?', 'Anrede: Der Name der angesprochenen Person wird durch ein Komma abgetrennt.'],
  ['Ach, das ist aber schön!', 'Ausruf (Interjektion) am Satzanfang: Komma danach.'],
  ['Ja, ich habe die Hausaufgaben gemacht.', 'Bekräftigung (ja, nein) am Satzanfang: Komma danach.'],
  ['Das Essen war teuer, aber lecker.', 'Vor entgegensetzenden Konjunktionen (aber, sondern, doch) steht ein Komma.'],
  ['Er kam nicht mit dem Bus, sondern mit dem Fahrrad.', 'Vor „sondern“ steht immer ein Komma.'],
  ['Die Sonne schien, die Vögel sangen.', 'Zwei Hauptsätze ohne „und“: Sie werden durch ein Komma getrennt.'],
  ['Tim und Lea spielen im Garten Fußball.', 'Falle: Hier steht kein Komma. „und“ verbindet nur zwei Namen.'],
  ['Er ist größer als sein Bruder.', 'Falle: Vergleich mit „als“ ohne eigenes Verb, also kein Komma.'],
  ['Wir fahren morgen früh mit dem Zug nach Hamburg.', 'Falle: Ein einfacher Hauptsatz, kein Komma nötig.'],
  ['Wenn du Zeit hast, ruf mich an, damit wir planen können.', 'Zwei Nebensätze („wenn …“, „damit …“) um den Hauptsatz „ruf mich an“: zwei Kommas.'],
  ['Der Hund, den wir gestern gesehen haben, gehört unserer Nachbarin.', 'Eingeschobener Relativsatz mit „den“: Komma davor und danach.'],
  ['Ich hoffe, dass es morgen nicht regnet, weil wir grillen wollen.', 'Hauptsatz und zwei Nebensätze („dass …“, „weil …“): Vor jedem Nebensatz ein Komma.'],
].map(([s, why]) => {
  const words = s.split(' '), commas = new Set();
  const clean = words.map((w, i) => { if (/,$/.test(w)) { commas.add(i); return w.slice(0, -1); } return w; });
  return { s, why, words: clean, commas };
});
const d3k = { q: null, sel: new Set(), checked: null, n: 0, right: 0, done: false, seen: [] };
function d3KommaCard() {
  const card = el('div', { class: 'card nq-card en-card d3-card' });
  const draw = () => {
    const head = el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '❟ Komma-Trainer'), el('span', { class: 'muted small' }, 'Klasse 7 bis 10'));
    if (d3k.done) return d3Result(card, head, d3k.right, 'komma', 'Kommas', () => { Object.assign(d3k, { q: null, n: 0, right: 0, done: false, seen: [] }); draw(); });
    if (!d3k.q) { d3k.q = d3Pick('d3:komma', () => D3_KOMMA[Math.floor(Math.random() * D3_KOMMA.length)], (x) => x.s, d3k.seen); d3k.sel = new Set(); d3k.checked = null; }
    const q = d3k.q, fb = el('div', { class: 'nq-fb' });
    const row = el('div', { class: 'd3-sent d3-komma' });
    q.words.forEach((w, i) => {
      row.append(el('span', { class: 'd3-kw' }, w));
      if (i < q.words.length - 1) {
        const want = q.commas.has(i), has = d3k.sel.has(i);
        const cls = d3k.checked ? (want && has ? 'ok' : want ? 'miss' : has ? 'bad' : '') : has ? 'on' : '';
        row.append(el('button', { class: `d3-gap ${cls}`, 'aria-label': `Komma nach „${w}“`, onclick: () => { if (d3k.checked) return; has ? d3k.sel.delete(i) : d3k.sel.add(i); buzz?.(3); draw(); } }, (has || (d3k.checked && want)) ? ',' : ''));
      }
    });
    const check = () => {
      const ok = q.commas.size === d3k.sel.size && [...q.commas].every((i) => d3k.sel.has(i));
      d3k.checked = { ok }; d3k.n++; if (ok) { d3k.right++; buzz?.(8); } else buzz?.([20, 40, 20]); draw();
      setTimeout(() => { if (!card.isConnected) return; if (d3k.n >= 10) d3k.done = true; else d3k.q = null; draw(); }, ok ? 2600 : 4800);
    };
    if (d3k.checked) { fb.replaceChildren(el('b', {}, d3k.checked.ok ? 'Richtig! ⭐ ' : 'Nicht ganz. '), q.why); fb.className = `nq-fb ${d3k.checked.ok ? 'ok' : 'bad'}`; }
    d3Put(card, head,
      el('p', { class: 'mq-q center' }, 'Setze alle fehlenden Kommas.'),
      el('p', { class: 'muted small center' }, 'Tippe zwischen zwei Wörter, um ein Komma zu setzen oder wieder zu entfernen. Manchmal ist auch gar kein Komma nötig!'),
      row,
      el('div', { class: 'row gap wrap en-ctrl' }, el('button', { class: 'btn primary', disabled: d3k.checked ? '' : null, onclick: check }, d3k.sel.size ? '✓ Prüfen' : '✓ Prüfen (kein Komma)')),
      el('details', { class: 'd3-help' }, el('summary', {}, '📖 Die wichtigsten Komma-Regeln'), el('ul', { class: 'small' },
        el('li', {}, 'Aufzählungen: Komma zwischen den Gliedern, nicht vor „und“/„oder“.'),
        el('li', {}, 'Nebensätze (dass, weil, wenn, obwohl, ob, als, damit): immer abtrennen.'),
        el('li', {}, 'Relativsätze (der, die, das, welcher …): abtrennen, eingeschobene mit zwei Kommas.'),
        el('li', {}, 'Infinitivgruppen mit um, ohne, statt, anstatt, außer, als oder mit Hinweiswort: Komma ist Pflicht.'),
        el('li', {}, 'Appositionen, Anreden und Ausrufe: abtrennen.'),
        el('li', {}, 'Vor aber, sondern, doch: Komma.'))),
      fb, d3Stats(d3k.n - (d3k.checked ? 1 : 0), d3k.right, d3Best('komma')));
  };
  draw();
  return card;
}

/* =====================  💬 INDIREKTE REDE / KONJUNKTIV  ===================== */
const D3_PERS = ['ich', 'du', 'er/sie/es', 'wir', 'ihr', 'sie/Sie'];
const D3_VERBS = {
  sein: { ind: ['bin', 'bist', 'ist', 'sind', 'seid', 'sind'], k1: ['sei', 'seist', 'sei', 'seien', 'seiet', 'seien'], k2: ['wäre', 'wärst', 'wäre', 'wären', 'wärt', 'wären'], prt: ['war', 'warst', 'war', 'waren', 'wart', 'waren'] },
  haben: { ind: ['habe', 'hast', 'hat', 'haben', 'habt', 'haben'], k1: ['habe', 'habest', 'habe', 'haben', 'habet', 'haben'], k2: ['hätte', 'hättest', 'hätte', 'hätten', 'hättet', 'hätten'], prt: ['hatte', 'hattest', 'hatte', 'hatten', 'hattet', 'hatten'] },
  werden: { ind: ['werde', 'wirst', 'wird', 'werden', 'werdet', 'werden'], k1: ['werde', 'werdest', 'werde', 'werden', 'werdet', 'werden'], k2: ['würde', 'würdest', 'würde', 'würden', 'würdet', 'würden'], prt: ['wurde', 'wurdest', 'wurde', 'wurden', 'wurdet', 'wurden'] },
  können: { ind: ['kann', 'kannst', 'kann', 'können', 'könnt', 'können'], k1: ['könne', 'könnest', 'könne', 'können', 'könnet', 'können'], k2: ['könnte', 'könntest', 'könnte', 'könnten', 'könntet', 'könnten'], prt: ['konnte', 'konntest', 'konnte', 'konnten', 'konntet', 'konnten'] },
  müssen: { ind: ['muss', 'musst', 'muss', 'müssen', 'müsst', 'müssen'], k1: ['müsse', 'müssest', 'müsse', 'müssen', 'müsset', 'müssen'], k2: ['müsste', 'müsstest', 'müsste', 'müssten', 'müsstet', 'müssten'], prt: ['musste', 'musstest', 'musste', 'mussten', 'musstet', 'mussten'] },
  kommen: { ind: ['komme', 'kommst', 'kommt', 'kommen', 'kommt', 'kommen'], k1: ['komme', 'kommest', 'komme', 'kommen', 'kommet', 'kommen'], k2: ['käme', 'kämest', 'käme', 'kämen', 'kämet', 'kämen'], prt: ['kam', 'kamst', 'kam', 'kamen', 'kamt', 'kamen'] },
  gehen: { ind: ['gehe', 'gehst', 'geht', 'gehen', 'geht', 'gehen'], k1: ['gehe', 'gehest', 'gehe', 'gehen', 'gehet', 'gehen'], k2: ['ginge', 'gingest', 'ginge', 'gingen', 'ginget', 'gingen'], prt: ['ging', 'gingst', 'ging', 'gingen', 'gingt', 'gingen'] },
  wissen: { ind: ['weiß', 'weißt', 'weiß', 'wissen', 'wisst', 'wissen'], k1: ['wisse', 'wissest', 'wisse', 'wissen', 'wisset', 'wissen'], k2: ['wüsste', 'wüsstest', 'wüsste', 'wüssten', 'wüsstet', 'wüssten'], prt: ['wusste', 'wusstest', 'wusste', 'wussten', 'wusstet', 'wussten'] },
  geben: { ind: ['gebe', 'gibst', 'gibt', 'geben', 'gebt', 'geben'], k1: ['gebe', 'gebest', 'gebe', 'geben', 'gebet', 'geben'], k2: ['gäbe', 'gäbest', 'gäbe', 'gäben', 'gäbet', 'gäben'], prt: ['gab', 'gabst', 'gab', 'gaben', 'gabt', 'gaben'] },
  sagen: { ind: ['sage', 'sagst', 'sagt', 'sagen', 'sagt', 'sagen'], k1: ['sage', 'sagest', 'sage', 'sagen', 'saget', 'sagen'], k2: ['sagte', 'sagtest', 'sagte', 'sagten', 'sagtet', 'sagten'], prt: ['sagte', 'sagtest', 'sagte', 'sagten', 'sagtet', 'sagten'] },
  machen: { ind: ['mache', 'machst', 'macht', 'machen', 'macht', 'machen'], k1: ['mache', 'machest', 'mache', 'machen', 'machet', 'machen'], k2: ['machte', 'machtest', 'machte', 'machten', 'machtet', 'machten'], prt: ['machte', 'machtest', 'machte', 'machten', 'machtet', 'machten'] },
};
const WUERDE = ['würde', 'würdest', 'würde', 'würden', 'würdet', 'würden'];
function d3IndForm(v, i) {
  const V = D3_VERBS[v];
  if (V.k1[i] !== V.ind[i]) return { f: V.k1[i], why: 'Konjunktiv I' };
  if (V.k2[i] !== V.prt[i]) return { f: V.k2[i], why: 'Konjunktiv II (Ersatzform, weil Konjunktiv I = Indikativ)' };
  return { f: `${WUERDE[i]} ${v}`, why: '„würde“-Form (Konjunktiv II wäre gleich dem Präteritum)' };
}
// Aufgaben: direkte Rede → indirekte Rede
const D3_IR = [
  ['Tim sagt: „Ich habe keine Zeit.“', 'Tim sagt, er habe keine Zeit.', ['Tim sagt, er hat keine Zeit.', 'Tim sagt, ich habe keine Zeit.', 'Tim sagt, er hätte keine Zeit gehabt.']],
  ['Lea sagt: „Ich bin müde.“', 'Lea sagt, sie sei müde.', ['Lea sagt, sie ist müde.', 'Lea sagt, ich sei müde.', 'Lea sagt, sie war müde.']],
  ['Der Lehrer sagt: „Die Arbeit ist schwer.“', 'Der Lehrer sagt, die Arbeit sei schwer.', ['Der Lehrer sagt, die Arbeit ist schwer.', 'Der Lehrer sagt, die Arbeit wäre gewesen schwer.', 'Der Lehrer sagt, die Arbeit seien schwer.']],
  ['Die Kinder sagen: „Wir haben Hunger.“', 'Die Kinder sagen, sie hätten Hunger.', ['Die Kinder sagen, sie haben Hunger.', 'Die Kinder sagen, wir hätten Hunger.', 'Die Kinder sagen, sie habe Hunger.']],
  ['Mia erzählt: „Ich kann gut schwimmen.“', 'Mia erzählt, sie könne gut schwimmen.', ['Mia erzählt, sie kann gut schwimmen.', 'Mia erzählt, ich könne gut schwimmen.', 'Mia erzählt, sie konnte gut schwimmen.']],
  ['Paul meint: „Ich komme morgen.“', 'Paul meint, er komme morgen.', ['Paul meint, er kommt morgen.', 'Paul meint, ich komme morgen.', 'Paul meint, er kam morgen.']],
  ['Die Eltern sagen: „Wir kommen später.“', 'Die Eltern sagen, sie kämen später.', ['Die Eltern sagen, sie kommen später.', 'Die Eltern sagen, wir kämen später.', 'Die Eltern sagen, sie komme später.']],
  ['Der Arzt sagt: „Sie müssen sich ausruhen.“', 'Der Arzt sagt, ich müsse mich ausruhen.', ['Der Arzt sagt, ich muss mich ausruhen.', 'Der Arzt sagt, Sie müssen sich ausruhen.', 'Der Arzt sagt, ich musste mich ausruhen.']],
  ['Ben behauptet: „Ich weiß die Antwort.“', 'Ben behauptet, er wisse die Antwort.', ['Ben behauptet, er weiß die Antwort.', 'Ben behauptet, ich wisse die Antwort.', 'Ben behauptet, er wusste die Antwort.']],
  ['Die Schüler sagen: „Wir machen die Hausaufgaben.“', 'Die Schüler sagen, sie würden die Hausaufgaben machen.', ['Die Schüler sagen, sie machen die Hausaufgaben.', 'Die Schüler sagen, sie machten die Hausaufgaben.', 'Die Schüler sagen, wir würden die Hausaufgaben machen.']],
  ['Anna fragt: „Kommst du mit?“', 'Anna fragt, ob ich mitkäme.', ['Anna fragt, kommst du mit.', 'Anna fragt, dass ich mitkäme.', 'Anna fragt, ob du mitkämest.']],
  ['Der Trainer ruft: „Lauft schneller!“', 'Der Trainer ruft, wir sollten schneller laufen.', ['Der Trainer ruft, lauft schneller.', 'Der Trainer ruft, wir laufen schneller.', 'Der Trainer ruft, ihr sollt schneller.']],
  ['Die Zeitung schreibt: „Der Minister tritt zurück.“', 'Die Zeitung schreibt, der Minister trete zurück.', ['Die Zeitung schreibt, der Minister tritt zurück.', 'Die Zeitung schreibt, der Minister trat zurück.', 'Die Zeitung schreibt, der Minister treten zurück.']],
  ['Oma sagt: „Ich habe gestern Kuchen gebacken.“', 'Oma sagt, sie habe gestern Kuchen gebacken.', ['Oma sagt, sie hat gestern Kuchen gebacken.', 'Oma sagt, sie backe gestern Kuchen.', 'Oma sagt, ich habe gestern Kuchen gebacken.']],
  ['Max sagt: „Es wird morgen regnen.“', 'Max sagt, es werde morgen regnen.', ['Max sagt, es wird morgen regnen.', 'Max sagt, es wurde morgen regnen.', 'Max sagt, es werden morgen regnen.']],
];
const d3r = { part: localStorage.getItem('schulplaner.d3.irpart') || 'quiz', verb: 'haben', q: null, opts: null, picked: null, n: 0, right: 0, done: false, seen: [] };
function d3RedeCard() {
  const card = el('div', { class: 'card nq-card en-card d3-card' });
  const draw = () => {
    const head = el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '💬 Indirekte Rede'), d3Seg([['quiz', '🎯 Umformen'], ['table', '📋 Konjunktiv-Tabelle']], d3r.part, (k) => { d3r.part = k; localStorage.setItem('schulplaner.d3.irpart', k); draw(); }));
    if (d3r.part === 'table') {
      const V = D3_VERBS[d3r.verb];
      const sel = el('select', { class: 'song-sel', onchange: (e) => { d3r.verb = e.target.value; draw(); } }, Object.keys(D3_VERBS).map((v) => el('option', { value: v, selected: v === d3r.verb ? '' : null }, v)));
      const t = el('table', { class: 'd3-table' }, el('tr', {}, ...['Person', 'Indikativ', 'Konjunktiv I', 'Konjunktiv II', '→ für die indirekte Rede'].map((h) => el('th', {}, h))),
        ...D3_PERS.map((p, i) => { const r = d3IndForm(d3r.verb, i); return el('tr', {}, el('td', { class: 'muted' }, p), el('td', {}, V.ind[i]), el('td', { class: V.k1[i] === V.ind[i] ? 'same' : 'k1' }, V.k1[i]), el('td', { class: V.k2[i] === V.prt[i] ? 'same' : '' }, V.k2[i]), el('td', { class: 'use', title: r.why }, el('b', {}, r.f), el('small', {}, r.why.split(' (')[0]))); }));
      d3Put(card, head, el('div', { class: 'row gap wrap' }, el('span', { class: 'small muted' }, 'Verb:'), sel),
        el('div', { class: 'd3-table-wrap' }, t),
        el('div', { class: 'b3-rules' },
          el('div', {}, el('b', {}, '1. Konjunktiv I'), el('p', { class: 'small' }, 'In der indirekten Rede nimmt man den Konjunktiv I: er sei, sie habe, er komme. So zeigt man: Das hat jemand anderes gesagt.')),
          el('div', {}, el('b', {}, '2. Ersatzform Konjunktiv II'), el('p', { class: 'small' }, 'Ist der Konjunktiv I gleich dem Indikativ (orange markiert, z. B. „sie haben“), nimmt man den Konjunktiv II: „sie hätten“.')),
          el('div', {}, el('b', {}, '3. würde-Form'), el('p', { class: 'small' }, 'Ist auch der Konjunktiv II gleich dem Präteritum (z. B. „sie sagten“), nimmt man „würde“ + Infinitiv: „sie würden sagen“.'))),
        el('p', { class: 'small ch-fact' }, '💡 Außerdem ändern sich die Pronomen (ich → er/sie) und Zeitangaben (morgen → am nächsten Tag). Fragen werden mit „ob“ oder einem Fragewort eingeleitet, Aufforderungen mit „sollen“ oder „mögen“.'));
      return;
    }
    if (d3r.done) return d3Result(card, head, d3r.right, 'rede', 'Indirekte Rede', () => { Object.assign(d3r, { q: null, n: 0, right: 0, done: false, seen: [] }); draw(); });
    if (!d3r.q) { d3r.q = d3Pick('d3:rede', () => D3_IR[Math.floor(Math.random() * D3_IR.length)], (x) => x[0], d3r.seen); d3r.opts = fq.mix([d3r.q[1], ...d3r.q[2]]); d3r.picked = null; }
    const [dir, ans] = d3r.q, fb = el('div', { class: 'nq-fb' });
    if (d3r.picked) { const ok = d3r.picked === ans; fb.textContent = ok ? 'Richtig! ⭐' : `Richtig ist: ${ans}`; fb.className = `nq-fb ${ok ? 'ok' : 'bad'}`; }
    d3Put(card, head, el('p', { class: 'muted small center' }, 'Wie lautet der Satz in indirekter Rede?'), el('p', { class: 'mq-q center d3-direct' }, dir),
      el('div', { class: 'geo-opts d3-opts' }, d3r.opts.map((o) => el('button', { class: `geo-opt ${d3r.picked ? (o === ans ? 'ok' : o === d3r.picked ? 'bad' : '') : ''}`, onclick: () => {
        if (d3r.picked) return; d3r.picked = o; d3r.n++; const ok = o === ans; if (ok) { d3r.right++; buzz?.(8); } else buzz?.([20, 40, 20]); draw();
        setTimeout(() => { if (!card.isConnected || d3r.part !== 'quiz') return; if (d3r.n >= 10) d3r.done = true; else d3r.q = null; draw(); }, ok ? 1600 : 3600);
      } }, o))), fb, d3Stats(d3r.n - (d3r.picked ? 1 : 0), d3r.right, d3Best('rede')));
  };
  draw();
  return card;
}

/* =====================  ✏️ FEHLERJAGD (Rechtschreibung)  ===================== */
// [Satz mit *falschem* Wort, richtig, [Ablenker, Ablenker], Regel, Stufe]
const D3_FJ = [
  ['Ich hoffe, *das* du morgen kommst.', 'dass', ['daß', 'dahs'], '„dass“ leitet einen Nebensatz ein. Probe: Passt „dieses“ oder „welches“, schreibst du „das“, sonst „dass“.', '8'],
  ['Das Buch, *dass* ich gerade lese, ist spannend.', 'das', ['daß', 'dahs'], 'Hier ist „das“ ein Relativpronomen: „welches“ passt (das Buch, welches ich lese).', '8'],
  ['Wir hatten im Urlaub viel *spass*.', 'Spaß', ['Spass', 'Spahs'], 'Nomen schreibt man groß. Nach langem Vokal steht ß.', '5'],
  ['Nach dem Regen war die Wiese ganz *nas*.', 'nass', ['naß', 'nahs'], 'Kurzer Vokal: danach wird der Konsonant verdoppelt (nass, die Nässe).', '5'],
  ['Am *abend* schauen wir einen Film.', 'Abend', ['Abendt', 'Abent'], 'Nach „am“ (an dem) steht ein Nomen, also groß: am Abend.', '5'],
  ['Beim *lesen* vergesse ich die Zeit.', 'Lesen', ['Leesen', 'Lehsen'], 'Nominalisierung: „beim“ (bei dem) macht das Verb zum Nomen, also groß.', '8'],
  ['Ich wünsche dir alles *gute*.', 'Gute', ['Guhte', 'Gutte'], 'Nach „alles, etwas, nichts, viel“ wird ein Adjektiv zum Nomen und großgeschrieben.', '8'],
  ['*Seit* ihr schon fertig?', 'Seid', ['Seidt', 'Said'], '„seid“ kommt vom Verb „sein“ (ihr seid). „seit“ ist zeitlich (seit gestern).', '8'],
  ['Ich warte *seid* einer Stunde.', 'seit', ['seitt', 'seith'], '„seit“ gibt einen Zeitpunkt an: seit einer Stunde. „seid“ gehört zu „sein“.', '8'],
  ['Meine Katze *schlieft* den ganzen Tag.', 'schläft', ['schleft', 'schläfft'], 'Ableiten: schlafen → sie schläft. Kommt das Wort von „a“, schreibt man „ä“.', '5'],
  ['Die Kinder waschen sich die *Hende*.', 'Hände', ['Hänte', 'Hännde'], 'Ableiten: die Hand → die Hände.', '5'],
  ['Mein *Fahrad* hat einen Platten.', 'Fahrrad', ['Farrad', 'Fahrrat'], 'Zusammengesetztes Wort: fahren + Rad. Beide r bleiben.', '5'],
  ['Unser *Hunt* bellt laut.', 'Hund', ['Hundt', 'Hunnd'], 'Verlängern: die Hunde. Dann hörst du das d.', '5'],
  ['Im *Walt* wachsen Pilze.', 'Wald', ['Waldt', 'Wahld'], 'Verlängern: die Wälder. Dann hörst du das d.', '5'],
  ['Wir wandern auf den *Berk*.', 'Berg', ['Bergk', 'Berck'], 'Verlängern: die Berge. Dann hörst du das g.', '5'],
  ['Die Kuh hat ein *Kalp* bekommen.', 'Kalb', ['Kalbp', 'Kallb'], 'Verlängern: die Kälber. Dann hörst du das b.', '5'],
  ['Ich fahre mit dem *Zuck* nach Hamburg.', 'Zug', ['Zugk', 'Zuhg'], 'Verlängern: die Züge. Dann hörst du das g.', '5'],
  ['Mein Bruder *list* jeden Abend ein Buch.', 'liest', ['ließt', 'lihst'], 'lesen → er liest. Der Stamm „lies“ bleibt, dazu kommt die Endung -t.', '5'],
  ['Der Junge *rent* zum Bus.', 'rennt', ['rehnt', 'rännt'], 'rennen → er rennt. Der Doppelkonsonant aus dem Stamm bleibt.', '5'],
  ['Die Lehrerin *erklährt* die Aufgabe.', 'erklärt', ['erklert', 'erkläret'], 'Ableiten: klar → erklären. Ein Dehnungs-h gibt es hier nicht.', '5'],
  ['Ich habe heute *fiel* gelernt.', 'viel', ['vil', 'vihl'], '„viel“ (Menge) schreibt man mit v. „fiel“ kommt von „fallen“.', '5'],
  ['Sie *fahrt* morgen nach Berlin.', 'fährt', ['fehrt', 'fährtt'], 'fahren → sie fährt. Kommt von „a“, also „ä“.', '5'],
  ['Die Kinder spielen *Fusball*.', 'Fußball', ['Fussball', 'Fuhsball'], 'Fuß hat einen langen Vokal, deshalb ß: Fuß + Ball.', '5'],
  ['Ich habe mir den *Fuss* verletzt.', 'Fuß', ['Fuhs', 'Fus'], 'Langer Vokal (u wie in „gut“) → ß.', '5'],
  ['Ich *weis* die Antwort.', 'weiß', ['weißt', 'weihs'], 'wissen → ich weiß. Nach „ei“, „au“, „eu“ steht ß, wenn man ein scharfes s hört.', '5'],
  ['Ich *muß* jetzt los.', 'muss', ['mus', 'muhs'], 'Kurzer Vokal → ss. (Das ß nach kurzem Vokal ist alte Rechtschreibung.)', '5'],
  ['Wir besichtigen ein altes *Schloß*.', 'Schloss', ['Schlos', 'Schlohs'], 'Kurzer Vokal → ss (das Schloss, die Schlösser).', '5'],
  ['Das Pferd steht im *Stahl*.', 'Stall', ['Stal', 'Stalll'], 'Kurzes a → Doppelkonsonant: der Stall. „Stahl“ ist ein Metall.', '5'],
  ['Das *essen* steht auf dem Tisch.', 'Essen', ['Esen', 'Eßen'], 'Mit Artikel („das“) wird das Verb zum Nomen, also groß.', '5'],
  ['Er *hatt* keine Zeit.', 'hat', ['hadt', 'haht'], 'haben → er hat. Nur mit einem t.', '5'],
  ['Die Ferien sind *entlich* da.', 'endlich', ['ändlich', 'endtlich'], 'Wortfamilie: das Ende → endlich.', '5'],
  ['Das Echo hallt von den Bergen *wieder*.', 'wider', ['wiedder', 'wihder'], '„wider“ heißt „gegen, zurück“ (widerhallen, widersprechen). „wieder“ heißt „noch einmal“.', '8'],
  ['Der Käfer ist schon *tod*.', 'tot', ['todt', 'tott'], 'Das Adjektiv „tot“ schreibt man mit t, das Nomen „der Tod“ mit d.', '8'],
  ['Im Musikunterricht klatschen wir den *Rytmus*.', 'Rhythmus', ['Rhytmus', 'Rythmus'], 'Fremdwort aus dem Griechischen: Rh-y-th-mus.', '8'],
  ['Morgen gehen wir ins *Teater*.', 'Theater', ['Theatre', 'Thäter'], 'Fremdwort aus dem Griechischen, mit „Th“.', '8'],
  ['Ich bin sehr *interressiert* an Musik.', 'interessiert', ['intressiert', 'interessirt'], 'Von „Interesse“: nur ein r, dafür ss.', '8'],
  ['Wir haben heute *garkeine* Hausaufgaben.', 'gar keine', ['gar-keine', 'gaar keine'], '„gar kein“, „gar nicht“ und „gar nichts“ schreibt man immer getrennt.', '8'],
  ['Ich *wiederhohle* die Vokabeln.', 'wiederhole', ['widerhole', 'wiederhoole'], '„wieder“ = noch einmal; „holen“ hat kein h nach dem o.', '8'],
  ['Ich komme nicht, ich bin *nähmlich* krank.', 'nämlich', ['nemlich', 'nämmlich'], 'Kommt von „Name“ und hat kein Dehnungs-h.', '8'],
  ['Hast du *Ihn* gesehen?', 'ihn', ['ien', 'ihhn'], 'Pronomen schreibt man klein. Groß nur die höfliche Anrede (Sie, Ihnen).', '8'],
  ['Liebe Frau Weber, können *sie* mir helfen?', 'Sie', ['Ihr', 'Ihnen'], 'Höflichkeitsform: „Sie“ und „Ihnen“ schreibt man groß.', '8'],
  ['Zum Nachtisch gibt es etwas *süßes*.', 'Süßes', ['Süsses', 'Süses'], 'Nach „etwas“ wird das Adjektiv zum Nomen, also groß.', '8'],
  ['Ich habe *wärend* der Stunde geträumt.', 'während', ['wehrend', 'währent'], '„während“ mit ä und Dehnungs-h, am Ende d.', '8'],
  ['Das war *eigendlich* ganz leicht.', 'eigentlich', ['eigentlig', 'eigenlich'], '„eigentlich“ mit t: eigen + t + lich.', '8'],
  ['Wir haben *Morgen* Sport.', 'morgen', ['moorgen', 'morgän'], 'Zeitadverbien (heute, morgen, gestern) schreibt man klein. Aber: am Morgen.', '8'],
  ['Er kam erst *Abends* nach Hause.', 'abends', ['abents', 'abendts'], 'Zeitadverbien mit -s schreibt man klein: abends, montags, morgens.', '8'],
];
const d3f = { lvl: localStorage.getItem('schulplaner.d3.fjlvl') || '5', q: null, tapped: null, picked: null, opts: null, n: 0, right: 0, done: false, seen: [] };
function d3FjCard() {
  const card = el('div', { class: 'card nq-card en-card d3-card' });
  const reset = () => Object.assign(d3f, { q: null, n: 0, right: 0, done: false, seen: [] });
  const draw = () => {
    const key = `fj-${d3f.lvl}`;
    const head = el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '🔎 Fehlerjagd'),
      d3Seg([['5', 'Klasse 5 bis 7'], ['8', 'Klasse 8 bis 10']], d3f.lvl, (k) => { d3f.lvl = k; localStorage.setItem('schulplaner.d3.fjlvl', k); reset(); draw(); }));
    if (d3f.done) return d3Result(card, head, d3f.right, key, 'Fehlerjagd', () => { reset(); draw(); });
    if (!d3f.q) {
      const pool = D3_FJ.filter((x) => x[4] === d3f.lvl);
      d3f.q = d3Pick(`d3:fj${d3f.lvl}`, () => pool[Math.floor(Math.random() * pool.length)], (x) => x[0], d3f.seen);
      d3f.tapped = null; d3f.picked = null; d3f.opts = [d3f.q[1], ...d3f.q[2]].sort(() => Math.random() - 0.5);
    }
    const [s, fix, , why] = d3f.q;
    const toks = s.split(' ').map((t) => { const m = t.match(/^([^*]*)\*([^*]+)\*(.*)$/); return m ? { pre: m[1], w: m[2], post: m[3], bad: true } : { pre: '', w: t.replace(/[.,!?;:]+$/, ''), post: t.slice(t.replace(/[.,!?;:]+$/, '').length), bad: false }; });
    const badI = toks.findIndex((t) => t.bad), fb = el('div', { class: 'nq-fb' });
    const finish = (ok) => {
      d3f.n++; if (ok) { d3f.right++; buzz?.(8); } else buzz?.([20, 40, 20]); draw();
      setTimeout(() => { if (!card.isConnected) return; if (d3f.n >= 10) d3f.done = true; else d3f.q = null; draw(); }, ok ? 2600 : 4800);
    };
    const row = el('div', { class: 'd3-sent d3-fj' }, toks.map((t, i) => {
      let cls = '';
      if (d3f.tapped != null) cls = i === badI ? (d3f.picked ? (d3f.picked === fix && d3f.tapped === badI ? 'ok' : 'fix') : d3f.tapped === badI ? 'sel' : 'miss') : i === d3f.tapped ? 'bad' : '';
      const word = d3f.picked && i === badI ? fix : t.w;
      return el('span', { class: 'd3-fjt' }, t.pre, el('button', { class: `d3-w ${cls}`, onclick: () => {
        if (d3f.tapped != null) return; d3f.tapped = i; buzz?.(i === badI ? 5 : [20, 40, 20]); draw();
      } }, word, d3f.picked && i === badI ? el('small', {}, `statt „${t.w}“`) : null), t.post);
    }));
    let ask = 'Finde das falsch geschriebene Wort und tippe darauf.', body = null;
    if (d3f.tapped != null && !d3f.picked) {
      ask = d3f.tapped === badI ? 'Gefunden! 🎯 Wie schreibt man es richtig?' : `Das war es nicht. Der Fehler steckt in „${toks[badI].w}“. Wie schreibt man es richtig?`;
      body = el('div', { class: 'geo-opts d3-opts' }, d3f.opts.map((o) => el('button', { class: 'geo-opt', onclick: () => { d3f.picked = o; finish(o === fix && d3f.tapped === badI); } }, o)));
    }
    if (d3f.picked) {
      const ok = d3f.picked === fix && d3f.tapped === badI;
      fb.replaceChildren(el('b', {}, ok ? 'Richtig! ⭐ ' : d3f.picked === fix ? 'Richtig verbessert, aber das Wort hast du nicht gleich gefunden. ' : `Richtig ist „${fix}“. `), why);
      fb.className = `nq-fb ${ok ? 'ok' : 'bad'}`;
      ask = ok ? 'Super, Fehler gefunden und verbessert!' : 'So schreibt man es richtig:';
    }
    d3Put(card, head,
      el('p', { class: 'mq-q center' }, ask),
      el('p', { class: 'muted small center' }, 'In jedem Satz steckt genau ein Rechtschreibfehler.'),
      row, body,
      el('details', { class: 'd3-help' }, el('summary', {}, '📖 Die wichtigsten Rechtschreib-Tricks'), el('ul', { class: 'small' },
        el('li', {}, 'Verlängern: Hund → Hunde, Berg → Berge. So hörst du, ob d oder t, g oder k, b oder p.'),
        el('li', {}, 'Ableiten: Hand → Hände, schlafen → schläft. So weißt du, ob ä oder e.'),
        el('li', {}, 'Kurzer Vokal → doppelter Konsonant (Stall, nass). Langer Vokal → einfacher Konsonant oder ß (Fuß, Spaß).'),
        el('li', {}, 'Großschreibung: Nomen, Nominalisierungen (das Lesen, etwas Gutes) und die Anrede „Sie“.'),
        el('li', {}, 'das oder dass: Passt „dieses“ oder „welches“, dann „das“.'))),
      fb, d3Stats(d3f.n - (d3f.picked ? 1 : 0), d3f.right, d3Best(key)));
  };
  draw();
  return card;
}

/* =====================  🎭 GEDICHT-WERKSTATT  ===================== */
const D3_REIM = [
  ['Heinrich Heine, Die Loreley', ['Ich weiß nicht, was soll es bedeuten,', 'Dass ich so traurig bin;', 'Ein Märchen aus alten Zeiten,', 'Das kommt mir nicht aus dem Sinn.'], 'abab'],
  ['Johann Wolfgang von Goethe, Erlkönig', ['Wer reitet so spät durch Nacht und Wind?', 'Es ist der Vater mit seinem Kind;', 'Er hat den Knaben wohl in dem Arm,', 'Er fasst ihn sicher, er hält ihn warm.'], 'aabb'],
  ['Eduard Mörike, Er ist’s', ['Frühling lässt sein blaues Band', 'Wieder flattern durch die Lüfte;', 'Süße, wohlbekannte Düfte', 'Streifen ahnungsvoll das Land.'], 'abba'],
  ['Rainer Maria Rilke, Der Panther', ['Sein Blick ist vom Vorübergehn der Stäbe', 'so müd geworden, dass er nichts mehr hält.', 'Ihm ist, als ob es tausend Stäbe gäbe', 'und hinter tausend Stäben keine Welt.'], 'abab'],
  ['Theodor Fontane, Herr von Ribbeck', ['Herr von Ribbeck auf Ribbeck im Havelland,', 'Ein Birnbaum in seinem Garten stand,', 'Und kam die goldene Herbsteszeit', 'Und die Birnen leuchteten weit und breit,'], 'aabb'],
  ['Wilhelm Busch, Max und Moritz', ['Ach, was muss man oft von bösen', 'Kindern hören oder lesen!', 'Wie zum Beispiel hier von diesen,', 'Welche Max und Moritz hießen;'], 'aabb'],
  ['Johann Wolfgang von Goethe, Der Zauberlehrling', ['Hat der alte Hexenmeister', 'Sich doch einmal wegbegeben!', 'Und nun sollen seine Geister', 'Auch nach meinem Willen leben.'], 'abab'],
  ['Andreas Gryphius, Es ist alles eitel', ['Du siehst, wohin du siehst, nur Eitelkeit auf Erden.', 'Was dieser heute baut, reißt jener morgen ein;', 'Wo jetzt noch Städte stehn, wird eine Wiese sein,', 'Auf der ein Schäferskind wird spielen mit den Herden.'], 'abba'],
  ['Joachim Ringelnatz, Die Ameisen', ['In Hamburg lebten zwei Ameisen,', 'Die wollten nach Australien reisen.', 'Bei Altona auf der Chaussee', 'Da taten ihnen die Beine weh,'], 'aabb'],
  ['Johann Wolfgang von Goethe, Willkommen und Abschied', ['Es schlug mein Herz, geschwind zu Pferde!', 'Es war getan fast eh gedacht.', 'Der Abend wiegte schon die Erde,', 'Und an den Bergen hing die Nacht;'], 'abab'],
  ['Friedrich Schiller, Das Lied von der Glocke', ['Fest gemauert in der Erden', 'Steht die Form, aus Lehm gebrannt.', 'Heute muss die Glocke werden!', 'Frisch, Gesellen, seid zur Hand!'], 'abab'],
];
const D3_RNAME = { aabb: 'Paarreim', abab: 'Kreuzreim', abba: 'umarmender Reim' };
// Silben mit | getrennt, Betonung als 1/0
const D3_METRUM = [
  ['so|müd|ge|wor|den,|dass|er|nichts|mehr|hält.', '0101010101', 'J', 'Rilke, Der Panther'],
  ['Es|schlug|mein|Herz,|ge|schwind|zu|Pfer|de!', '010101010', 'J', 'Goethe, Willkommen und Abschied'],
  ['Du|siehst,|wo|hin|du|siehst,|nur|Ei|tel|keit|auf|Er|den.', '0101010101010', 'J', 'Gryphius, Es ist alles eitel'],
  ['Der|A|bend|wieg|te|schon|die|Er|de,', '010101010', 'J', 'Goethe, Willkommen und Abschied'],
  ['Früh|ling|lässt|sein|blau|es|Band', '1010101', 'T', 'Mörike, Er ist’s'],
  ['Wie|der|flat|tern|durch|die|Lüf|te;', '10101010', 'T', 'Mörike, Er ist’s'],
  ['Ach,|was|muss|man|oft|von|bö|sen', '10101010', 'T', 'Busch, Max und Moritz'],
  ['Hat|der|al|te|He|xen|meis|ter', '10101010', 'T', 'Goethe, Der Zauberlehrling'],
  ['Fest|ge|mau|ert|in|der|Er|den', '10101010', 'T', 'Schiller, Die Glocke'],
  ['Ü|ber|die|Wie|sen|und|Fel|der', '10010010', 'D', 'Übungsvers'],
  ['Fröh|li|che|Kin|der|im|Gar|ten', '10010010', 'D', 'Übungsvers'],
  ['Wan|dern|wir|fröh|lich|durch|Wäl|der', '10010010', 'D', 'Übungsvers'],
  ['Und|es|rauscht|in|der|Nacht|und|es|weht|durch|das|Land.', '001001001001', 'A', 'Übungsvers'],
  ['Mit|dem|Wind|in|dem|Haar|zu|dem|Meer.', '001001001', 'A', 'Übungsvers'],
];
const D3_MNAME = { J: ['Jambus', 'x X (unbetont, betont)'], T: ['Trochäus', 'X x (betont, unbetont)'], D: ['Daktylus', 'X x x'], A: ['Anapäst', 'x x X'] };
const d3l = { part: localStorage.getItem('schulplaner.d3.lyr') || 'reim', q: null, marks: [], name: null, checked: null, n: 0, right: 0, done: false, seen: [] };
const d3Norm = (a) => { const m = {}; let c = 0; return a.map((x) => (x ? (m[x] ??= 'abc'[c++]) : '?')).join(''); };
function d3LyrikCard() {
  const card = el('div', { class: 'card nq-card en-card d3-card' });
  const reset = () => Object.assign(d3l, { q: null, n: 0, right: 0, done: false, seen: [] });
  const draw = () => {
    const reim = d3l.part === 'reim', key = reim ? 'reim' : 'metrum';
    const head = el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '🎭 Gedicht-Werkstatt'),
      d3Seg([['reim', '🔔 Reimschema'], ['metrum', '🥁 Metrum']], d3l.part, (k) => { d3l.part = k; localStorage.setItem('schulplaner.d3.lyr', k); reset(); draw(); }));
    if (d3l.done) return d3Result(card, head, d3l.right, key, reim ? 'Reimschema' : 'Metrum', () => { reset(); draw(); });
    if (!d3l.q || d3l.q.part !== d3l.part) {
      const pool = reim ? D3_REIM : D3_METRUM;
      d3l.q = { part: d3l.part, x: d3Pick(`d3:${key}`, () => pool[Math.floor(Math.random() * pool.length)], (x) => x[0], d3l.seen) };
      d3l.marks = reim ? [null, null, null, null] : d3l.q.x[0].split('|').map(() => 0); d3l.name = null; d3l.checked = null;
    }
    const x = d3l.q.x, fb = el('div', { class: 'nq-fb' });
    const done = d3l.checked;
    const finish = () => {
      let ok;
      if (reim) ok = d3Norm(d3l.marks) === x[2] && d3l.name === x[2];
      else ok = d3l.name === x[2];
      d3l.checked = { ok }; d3l.n++; if (ok) { d3l.right++; buzz?.(8); } else buzz?.([20, 40, 20]); draw();
      setTimeout(() => { if (!card.isConnected) return; if (d3l.n >= 10) d3l.done = true; else d3l.q = null; draw(); }, ok ? 2600 : 5200);
    };
    let main;
    if (reim) {
      const cols = { a: '#1e88e5', b: '#f57c00', c: '#43a047' };
      main = el('div', { class: 'd3-poem' }, el('div', { class: 'muted small d3-src' }, x[0]), x[1].map((line, i) => {
        const want = x[2][i], have = d3l.marks[i];
        const lastW = line.replace(/[.,;:!?’]+$/, '').split(' ').pop();
        const pre = line.slice(0, line.lastIndexOf(lastW));
        return el('div', { class: 'd3-line' }, el('span', { class: 'd3-ltxt' }, pre, el('b', { class: 'd3-rw', style: done || have ? `--wc:${cols[done ? want : d3Norm(d3l.marks)[i]] || 'var(--muted)'}` : '' }, lastW), line.slice(pre.length + lastW.length)),
          el('span', { class: 'd3-abc' }, ['a', 'b', 'c'].map((l) => el('button', { class: `d3-ab ${have === l ? 'on' : ''} ${done ? (want === l ? 'ok' : have === l ? 'bad' : '') : ''}`, style: `--wc:${cols[l]}`, onclick: () => { if (done) return; d3l.marks[i] = l; buzz?.(3); draw(); } }, l))));
      }));
    } else {
      const syl = x[0].split('|');
      main = el('div', {}, el('div', { class: 'muted small d3-src center' }, x[3]), el('div', { class: 'd3-sent d3-met' }, syl.map((s, i) => {
        const want = x[1][i] === '1', has = d3l.marks[i] === 1;
        return el('button', { class: `d3-syl ${has ? 'on' : ''} ${done ? (want ? 'ok' : has ? 'bad' : '') : ''}`, onclick: () => { if (done) return; d3l.marks[i] = has ? 0 : 1; buzz?.(3); draw(); } },
          el('span', { class: 'd3-acc' }, done ? (want ? '´' : '◡') : has ? '´' : ''), s);
      })), done ? el('p', { class: 'center d3-pat' }, x[1].split('').map((c) => (c === '1' ? 'X' : 'x')).join(' ')) : null);
    }
    const names = reim ? Object.entries(D3_RNAME) : Object.entries(D3_MNAME).map(([k, v]) => [k, `${v[0]} (${v[1]})`]);
    const ready = reim ? d3l.marks.every(Boolean) : true;
    if (done) {
      const right = reim ? `${D3_RNAME[x[2]]} (${x[2]})` : `${D3_MNAME[x[2]][0]}: ${D3_MNAME[x[2]][1]}`;
      fb.replaceChildren(el('b', {}, done.ok ? 'Richtig! ⭐ ' : 'Nicht ganz. '), `Lösung: ${right}.`, reim ? '' : ` Betonungen richtig gesetzt: ${x[1].split('').filter((c, i) => (c === '1') === (d3l.marks[i] === 1)).length}/${x[1].length}.`);
      fb.className = `nq-fb ${done.ok ? 'ok' : 'bad'}`;
    }
    d3Put(card, head,
      el('p', { class: 'mq-q center' }, reim ? 'Welche Zeilen reimen sich? Gib jeder Zeile einen Buchstaben.' : 'Tippe die betonten Silben an. Lies dazu den Vers laut und klopfe mit.'),
      el('p', { class: 'muted small center' }, reim ? 'Gleiche Reimklänge bekommen den gleichen Buchstaben (a, b …). Danach: Wie heißt das Reimschema?' : 'Danach wählst du das Versmaß. Es zählt das richtige Versmaß, die Betonungen helfen dir dabei.'),
      main,
      el('div', { class: 'geo-opts d3-opts' }, names.map(([k, n]) => el('button', { class: `geo-opt ${done ? (k === x[2] ? 'ok' : d3l.name === k ? 'bad' : '') : ''}`, disabled: !ready && !done ? '' : null, onclick: () => { if (done) return; d3l.name = k; finish(); } }, n))),
      !ready && !done ? el('p', { class: 'muted small center' }, 'Erst alle vier Zeilen markieren.') : null,
      el('details', { class: 'd3-help' }, el('summary', {}, reim ? '📖 Reimschemata' : '📖 Versmaße'), reim
        ? el('ul', { class: 'small' }, el('li', {}, 'Paarreim (aabb): zwei Zeilen hintereinander reimen sich.'), el('li', {}, 'Kreuzreim (abab): jede zweite Zeile reimt sich.'), el('li', {}, 'Umarmender Reim (abba): ein Paarreim wird von einem Reim umschlossen.'), el('li', {}, 'Es zählt der Klang, nicht die Schreibung: „Lüfte“ und „Düfte“, „bösen“ und „lesen“ reimen sich.'))
        : el('ul', { class: 'small' }, el('li', {}, 'Jambus: x X, wie in „Ge|DICHT“. Beginnt unbetont.'), el('li', {}, 'Trochäus: X x, wie in „SON|ne“. Beginnt betont.'), el('li', {}, 'Daktylus: X x x, wie in „KÖ|ni|gin“.'), el('li', {}, 'Anapäst: x x X, wie in „Pa|ra|DIES“.'), el('li', {}, 'Tipp: Sprich das Wort übertrieben falsch betont aus. Klingt es komisch, war die Betonung falsch.'))),
      fb, d3Stats(d3l.n - (done ? 1 : 0), d3l.right, d3Best(key), reim ? 'Strophe' : 'Vers'));
  };
  draw();
  return card;
}

/* =====================  ⚖️ ERÖRTERUNG-BAUKASTEN  ===================== */
// je Thema: Frage, [These, Begründung, Beispiel] pro und contra
const D3_ER = [
  { t: 'Handyverbot an Schulen', f: 'Sollte die private Handynutzung an Schulen verboten werden?', pro: [
    ['Ohne Handy können sich Schüler besser konzentrieren.', 'Benachrichtigungen lenken ab und unterbrechen das Lernen.', 'Wer im Unterricht eine Nachricht bekommt, braucht oft Minuten, um wieder in die Aufgabe zu finden.'],
    ['Ein Verbot schützt vor Cybermobbing in der Schule.', 'Fotos und Videos können nicht mehr heimlich gemacht und verbreitet werden.', 'Peinliche Bilder aus der Umkleide landen dann nicht in Klassenchats.'],
    ['In den Pausen reden und spielen die Schüler mehr miteinander.', 'Wer nicht aufs Display schaut, sucht Kontakt zu anderen.', 'An Schulen mit Handyverbot sieht man in der Pause wieder mehr Fußball- und Tischtennisspiele.']], con: [
    ['Das Handy ist ein nützliches Lernwerkzeug.', 'Man kann damit schnell Informationen nachschlagen oder Lern-Apps nutzen.', 'Im Englischunterricht lässt sich ein unbekanntes Wort sofort im Online-Wörterbuch finden.'],
    ['Schüler müssen einen verantwortungsvollen Umgang mit dem Handy lernen.', 'Ein Verbot verschiebt das Problem nur in die Freizeit.', 'Wer in der Schule gelernt hat, das Handy bewusst wegzulegen, schafft das auch bei den Hausaufgaben.'],
    ['Im Notfall sind Schüler erreichbar.', 'Eltern wollen ihr Kind bei Problemen schnell kontaktieren können.', 'Fällt der Bus aus, kann das Kind sofort zu Hause Bescheid sagen.']] },
  { t: 'Hausaufgaben abschaffen', f: 'Sollten Hausaufgaben abgeschafft werden?', pro: [
    ['Schüler hätten mehr Freizeit zur Erholung.', 'Nach einem langen Schultag braucht das Gehirn Pausen.', 'Wer bis 16 Uhr Unterricht hat, sitzt mit Hausaufgaben oft bis zum Abend am Schreibtisch.'],
    ['Hausaufgaben sind ungerecht.', 'Nicht alle Kinder bekommen zu Hause gleich viel Hilfe.', 'Manche Eltern können bei Mathe helfen, andere haben keine Zeit dafür.'],
    ['Es gäbe weniger Streit in den Familien.', 'Hausaufgaben sind oft ein Anlass für Konflikte zwischen Eltern und Kindern.', 'In vielen Familien wird abends darüber gestritten, ob die Aufgaben schon erledigt sind.']], con: [
    ['Hausaufgaben festigen das Gelernte.', 'Durch Wiederholung bleibt der Stoff besser im Gedächtnis.', 'Vokabeln, die man zu Hause noch einmal übt, sitzen im Test viel sicherer.'],
    ['Schüler lernen, selbstständig zu arbeiten.', 'Sie müssen sich ihre Zeit einteilen und ohne Lehrkraft zurechtkommen.', 'Wer sich seine Wochenaufgaben selbst einteilt, hat es später in der Ausbildung leichter.'],
    ['Lehrkräfte erkennen, wo es noch Probleme gibt.', 'An den Hausaufgaben sehen sie, was die Klasse schon kann.', 'Wenn viele dieselbe Matheaufgabe falsch haben, kann sie am nächsten Tag noch einmal erklärt werden.']] },
  { t: 'Schuluniform', f: 'Sollte an Schulen eine einheitliche Schulkleidung eingeführt werden?', pro: [
    ['Schulkleidung verringert Mobbing wegen Kleidung.', 'Wenn alle gleich gekleidet sind, fallen teure Marken nicht mehr auf.', 'Niemand wird mehr ausgelacht, weil er keine Markenschuhe trägt.'],
    ['Sie stärkt das Gemeinschaftsgefühl.', 'Die gleiche Kleidung zeigt, dass alle zu einer Schule gehören.', 'Bei Sportfesten erkennt man die eigene Schule sofort an den Pullovern.'],
    ['Der Morgen wird stressfreier.', 'Man muss nicht lange überlegen, was man anzieht.', 'Statt zehn Minuten vor dem Schrank zu stehen, greift man einfach zur Schulkleidung.']], con: [
    ['Schulkleidung schränkt die persönliche Freiheit ein.', 'Kleidung ist für viele Jugendliche ein Weg, ihre Persönlichkeit zu zeigen.', 'Wer gern bunte Sachen trägt, muss sich dann jeden Tag gleich anziehen.'],
    ['Schulkleidung kostet zusätzlich Geld.', 'Familien müssen sie kaufen, obwohl schon genug Kleidung im Schrank liegt.', 'Ein Satz mit Pullover, Hose und Shirts kann über hundert Euro kosten.'],
    ['Mobbing verschwindet dadurch nicht.', 'Wer andere ärgern will, findet andere Gründe.', 'Dann wird eben über Frisuren, Handys oder Schultaschen gelästert.']] },
  { t: 'Schulbeginn um 9 Uhr', f: 'Sollte die Schule erst um 9 Uhr beginnen?', pro: [
    ['Jugendliche wären ausgeschlafener.', 'In der Pubertät verschiebt sich der Schlafrhythmus nach hinten.', 'Viele Jugendliche werden abends erst spät müde und sind um 7 Uhr noch kaum wach.'],
    ['Die Leistungen in den ersten Stunden würden besser.', 'Wer wach ist, kann sich besser konzentrieren.', 'Eine Mathearbeit in der ersten Stunde fällt müden Schülern besonders schwer.'],
    ['Der Schulweg wäre im Winter sicherer.', 'Um 9 Uhr ist es auch im Winter schon hell.', 'Radfahrer werden im Hellen von Autofahrern viel früher gesehen.']], con: [
    ['Der Unterricht würde später enden.', 'Die Stunden müssen ja trotzdem stattfinden.', 'Wer bis 16 Uhr Schule hat, hat weniger Zeit für Sport und Hobbys.'],
    ['Viele Eltern müssen früh zur Arbeit.', 'Jüngere Kinder können nicht allein zu Hause warten.', 'Wenn die Eltern um 7 Uhr losfahren, bleiben Kinder zwei Stunden ohne Betreuung.'],
    ['Busse und Bahnen müssten umgeplant werden.', 'Die Fahrpläne sind auf den bisherigen Schulbeginn abgestimmt.', 'Auf dem Land fährt oft nur ein einziger Schulbus am Morgen.']] },
];
const D3_PART = ['Behauptung (These)', 'Begründung', 'Beispiel'];
const d3e = { q: null, sel: {}, order: [], picked: null, checked: null, n: 0, right: 0, done: false, view: null };
function d3ErNew() {
  const topic = D3_ER[Math.floor(Math.random() * D3_ER.length)];
  const kind = ['sort', 'order', 'bsp'][d3e.n % 3];
  if (kind === 'sort') {
    const pro = fq.mix ? fq.mix(topic.pro.slice()) : topic.pro.slice().sort(() => Math.random() - 0.5), con = topic.con.slice().sort(() => Math.random() - 0.5);
    const k = 1 + Math.floor(Math.random() * 3);
    const items = [...pro.slice(0, k).map((a) => [a[0], 'pro']), ...con.slice(0, 4 - k).map((a) => [a[0], 'con'])].sort(() => Math.random() - 0.5);
    return { kind, topic, items };
  }
  const side = Math.random() < 0.5 ? 'pro' : 'con', arg = topic[side][Math.floor(Math.random() * 3)];
  if (kind === 'order') return { kind, topic, side, arg, shuf: [0, 1, 2].sort(() => Math.random() - 0.5) };
  const others = [...topic.pro, ...topic.con].filter((a) => a !== arg).sort(() => Math.random() - 0.5).slice(0, 2).map((a) => a[2]);
  return { kind, topic, side, arg, opts: [arg[2], ...others].sort(() => Math.random() - 0.5) };
}
function d3ErCard() {
  const card = el('div', { class: 'card nq-card en-card d3-card' });
  const reset = () => Object.assign(d3e, { q: null, n: 0, right: 0, done: false });
  const draw = () => {
    const head = el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '⚖️ Erörterung-Baukasten'),
      d3Seg([['play', '🎯 Üben'], ['plan', '🧱 Bauplan']], d3e.view ? 'plan' : 'play', (k) => { d3e.view = k === 'plan' ? { t: 0 } : null; draw(); }));
    if (d3e.view) {
      const tp = D3_ER[d3e.view.t];
      const argEl = (a, i, side) => el('div', { class: `d3-arg ${side}` }, el('b', {}, `${i + 1}. ${a[0]}`), el('p', { class: 'small' }, el('span', { class: 'd3-tag' }, 'weil'), a[1]), el('p', { class: 'small' }, el('span', { class: 'd3-tag' }, 'z. B.'), a[2]));
      return d3Put(card, head,
        el('div', { class: 'row gap wrap' }, D3_ER.map((x, i) => el('button', { class: `d3-chip ${i === d3e.view.t ? 'active' : ''}`, onclick: () => { d3e.view.t = i; draw(); } }, x.t))),
        el('p', { class: 'mq-q' }, `❓ ${tp.f}`),
        el('ol', { class: 'd3-plan small' },
          el('li', {}, el('b', {}, 'Einleitung: '), 'Anlass nennen (z. B. eine Schlagzeile oder ein Erlebnis) und zur Streitfrage hinführen.'),
          el('li', {}, el('b', {}, 'Hauptteil, Gegenseite: '), 'Argumente der Seite, die du nicht vertrittst. Vom stärksten zum schwächsten.'),
          el('li', {}, el('b', {}, 'Überleitung: '), '„Dagegen spricht jedoch …“, „Andererseits muss man bedenken …“'),
          el('li', {}, el('b', {}, 'Hauptteil, eigene Seite: '), 'Deine Argumente. Vom schwächsten zum stärksten, das beste kommt zuletzt.'),
          el('li', {}, el('b', {}, 'Schluss: '), 'Fazit, eigene Meinung begründet, eventuell ein Kompromiss oder Ausblick.')),
        el('div', { class: 'd3-cols' }, el('div', {}, el('h3', {}, '👍 Pro'), tp.pro.map((a, i) => argEl(a, i, 'pro'))), el('div', {}, el('h3', {}, '👎 Contra'), tp.con.map((a, i) => argEl(a, i, 'con')))),
        el('p', { class: 'muted small' }, 'Gute Verknüpfungen: weil, da, denn, deshalb, außerdem, darüber hinaus, zum Beispiel, beispielsweise, jedoch, allerdings, trotzdem, folglich, abschließend.'));
    }
    if (d3e.done) return d3Result(card, head, d3e.right, 'eroert', 'Erörterung', () => { reset(); draw(); });
    if (!d3e.q) { d3e.q = d3ErNew(); d3e.sel = {}; d3e.order = []; d3e.picked = null; d3e.checked = null; }
    const q = d3e.q, done = d3e.checked, fb = el('div', { class: 'nq-fb' });
    const finish = (ok) => {
      d3e.checked = { ok }; d3e.n++; if (ok) { d3e.right++; buzz?.(8); } else buzz?.([20, 40, 20]); draw();
      setTimeout(() => { if (!card.isConnected || d3e.view) return; if (d3e.n >= 10) d3e.done = true; else d3e.q = null; draw(); }, ok ? 2400 : 4800);
    };
    let ask, main, ctrl = null;
    if (q.kind === 'sort') {
      ask = 'Spricht das Argument dafür (Pro) oder dagegen (Contra)?';
      main = el('div', { class: 'd3-sort' }, q.items.map(([txt, side], i) => el('div', { class: `d3-srow ${done ? (d3e.sel[i] === side ? 'ok' : 'bad') : ''}` }, el('span', { class: 'grow' }, txt),
        el('span', { class: 'd3-pc' }, [['pro', '👍 Pro'], ['con', '👎 Contra']].map(([k, n]) => el('button', { class: `d3-chip ${d3e.sel[i] === k ? 'active' : ''} ${done && side === k ? 'right' : ''}`, onclick: () => { if (done) return; d3e.sel[i] = k; buzz?.(3); draw(); } }, n))))));
      const ready = q.items.every((x, i) => d3e.sel[i]);
      ctrl = el('div', { class: 'row gap wrap en-ctrl' }, el('button', { class: 'btn primary', disabled: !ready || done ? '' : null, onclick: () => finish(q.items.every(([, s], i) => d3e.sel[i] === s)) }, '✓ Prüfen'));
      if (done) { fb.replaceChildren(el('b', {}, done.ok ? 'Richtig sortiert! ⭐' : 'Nicht ganz.'), ' Pro-Argumente stützen die Frage, Contra-Argumente sprechen dagegen.'); }
    } else if (q.kind === 'order') {
      ask = 'Baue das Argument richtig zusammen: Tippe die Teile der Reihe nach an.';
      const next = D3_PART[d3e.order.length];
      main = el('div', {},
        el('div', { class: 'd3-built' }, d3e.order.map((p, i) => el('div', { class: `d3-arg ${q.side} ${done ? (p === i ? 'ok' : 'bad') : ''}` }, el('span', { class: 'd3-tag' }, D3_PART[i]), q.arg[p])),
          !done && next ? el('div', { class: 'd3-slot muted small' }, `Als Nächstes: ${next}`) : null),
        el('div', { class: 'd3-sort' }, q.shuf.filter((p) => !d3e.order.includes(p)).map((p) => el('button', { class: 'd3-piece', onclick: () => {
          if (done) return; d3e.order.push(p); buzz?.(3);
          if (d3e.order.length === 3) finish(d3e.order.every((x, i) => x === i)); else draw();
        } }, q.arg[p]))));
      if (done) fb.replaceChildren(el('b', {}, done.ok ? 'Perfekt aufgebaut! ⭐' : 'Nicht ganz.'), ' Ein Argument besteht aus Behauptung, Begründung (weil …) und Beispiel (zum Beispiel …).');
    } else {
      ask = 'Welches Beispiel passt zu diesem Argument?';
      main = el('div', {}, el('div', { class: `d3-arg ${q.side}` }, el('b', {}, q.arg[0]), el('p', { class: 'small' }, el('span', { class: 'd3-tag' }, 'weil'), q.arg[1])),
        el('div', { class: 'geo-opts d3-opts' }, q.opts.map((o) => el('button', { class: `geo-opt ${done ? (o === q.arg[2] ? 'ok' : d3e.picked === o ? 'bad' : '') : ''}`, onclick: () => { if (done) return; d3e.picked = o; finish(o === q.arg[2]); } }, o))));
      if (done) fb.replaceChildren(el('b', {}, done.ok ? 'Passt! ⭐' : 'Nicht ganz.'), ' Ein gutes Beispiel macht genau diese Begründung anschaulich.');
    }
    if (done) fb.className = `nq-fb ${done.ok ? 'ok' : 'bad'}`;
    d3Put(card, head,
      el('p', { class: 'muted small center' }, `Thema: ${q.topic.f}`),
      el('p', { class: 'mq-q center' }, ask), main, ctrl, fb,
      d3Stats(d3e.n - (done ? 1 : 0), d3e.right, d3Best('eroert'), 'Aufgabe'));
  };
  draw();
  return card;
}

/* --- Bereiche in der Deutsch-Seite --- */
const D3_TABS = [['quiz', '📚 Quiz'], ['gram', '🏷️ Grammatik'], ['recht', '✏️ Rechtschreibung'], ['lyrik', '🎭 Gedichte'], ['eroert', '⚖️ Erörterung']];
const D3_SUB = { gram: [['wa', '🏷️ Wortarten'], ['sg', '🧩 Satzglieder'], ['rede', '💬 Indirekte Rede']], recht: [['fj', '🔎 Fehlerjagd'], ['komma', '❟ Kommas']] };
const D3_OLD = { wa: 'gram', sg: 'gram', rede: 'gram', komma: 'recht' };
let d3Tab = localStorage.getItem('schulplaner.d3tab') || 'quiz', d3Force = false;
if (D3_OLD[d3Tab]) { localStorage.setItem(`schulplaner.d3sub.${D3_OLD[d3Tab]}`, d3Tab); d3Tab = D3_OLD[d3Tab]; }
if (!D3_TABS.some(([k]) => k === d3Tab)) d3Tab = 'quiz';
(() => {
  if (typeof renderFach !== 'function') return;
  const orig = renderFach;
  renderFach = function (subj, ...a) {
    if (subj === 'deutsch' && !d3Force && d3Tab !== 'quiz' && !fqs.mode.deutsch && $('#deutsch-main .d3-card')) return;
    d3Force = false;
    const res = orig.call(this, subj, ...a);
    if (subj !== 'deutsch' || fqs.mode.deutsch) return res;
    const box = $('#deutsch-main'); if (!box) return res;
    const intro = box.querySelector('.geo-intro');
    const tabs = el('div', { class: 'segmented mus-tabs en-tabs d3-tabs', role: 'tablist' }, D3_TABS.map(([k, n]) => el('button', { role: 'tab', class: d3Tab === k ? 'active' : '', 'aria-selected': d3Tab === k ? 'true' : 'false', onclick: () => {
      if (d3Tab === k) return; d3Tab = k; localStorage.setItem('schulplaner.d3tab', k); d3Force = true; renderFach('deutsch');
    } }, el('span', { class: 'en-ti' }, n.split(' ')[0]), el('span', { class: 'en-tl' }, n.split(' ').slice(1).join(' ')))));
    if (intro) intro.after(tabs); else box.prepend(tabs);
    if (d3Tab !== 'quiz') {
      [...box.children].forEach((c) => { if (c !== intro && c !== tabs) c.hidden = true; });
      const subs = D3_SUB[d3Tab];
      let sub = subs ? localStorage.getItem(`schulplaner.d3sub.${d3Tab}`) : null;
      if (subs && !subs.some(([k]) => k === sub)) sub = subs[0][0];
      if (subs) box.append(el('div', { class: 'd3-sub' }, d3Seg(subs, sub, (k) => { localStorage.setItem(`schulplaner.d3sub.${d3Tab}`, k); d3Force = true; renderFach('deutsch'); })));
      const make = { wa: () => d3WaCard('wa'), sg: () => d3WaCard('sg'), komma: d3KommaCard, rede: d3RedeCard, fj: d3FjCard, lyrik: d3LyrikCard, eroert: d3ErCard }[sub || d3Tab];
      if (make) box.append(make());
    }
    return res;
  };
})();
