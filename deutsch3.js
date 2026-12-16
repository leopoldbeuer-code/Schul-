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

/* --- Bereiche in der Deutsch-Seite --- */
const D3_TABS = [['quiz', '📚 Quiz'], ['wa', '🏷️ Wortarten'], ['sg', '🧩 Satzglieder'], ['komma', '❟ Kommas'], ['rede', '💬 Ind. Rede']];
let d3Tab = localStorage.getItem('schulplaner.d3tab') || 'quiz', d3Force = false;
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
      const make = { wa: () => d3WaCard('wa'), sg: () => d3WaCard('sg'), komma: d3KommaCard, rede: d3RedeCard }[d3Tab];
      if (make) box.append(make());
    }
    return res;
  };
})();
