/* Fächer 5: Französisch, Spanisch, Latein, Kunst, Sport
   + neue Labore (Zuordnen, Reihenfolge, Rechnen) für Physik, Politik, Informatik, Geschichte, Religion */
'use strict';

/* =====================  Bausteine für Labore  ===================== */
// Zuordnen: ein Begriff erscheint, du tippst die richtige Gruppe. sets: [[name, [gruppen], [[begriff, gruppenIndex, erklärung], …]], …]
function f5Sort(key, label, sets) {
  const st = { set: 0, n: 0, right: 0, items: null, fb: null, done: false };
  const card = el('div', { class: 'card en-card f3-card f5-card' });
  const start = () => { const S = sets[st.set]; Object.assign(st, { n: 0, right: 0, fb: null, done: false, items: f3Mix(S[2]).slice(0, 10) }); draw(); };
  const draw = () => {
    const S = sets[st.set], head = el('div', {}, el('h2', {}, `🧩 ${label}`), sets.length > 1 ? f3Seg(sets.map((x, i) => [i, x[0]]), st.set, (k) => { st.set = k; start(); }) : el('p', { class: 'muted small' }, S[0]));
    if (st.done) return f3Result(card, head, st.right, `${key}-${st.set}`, label, start);
    const it = st.items[st.n];
    f3Put(card, head, f3Stats(st.n, st.right, f3Best(`${key}-${st.set}`)),
      el('div', { class: 'f5-item' }, it[0]),
      el('div', { class: `f5-buckets ${S[1].length > 3 ? 'many' : ''}` }, S[1].map((b, i) => el('button', {
        class: `geo-opt ${st.fb ? (i === it[1] ? 'ok' : st.fb.pick === i ? 'bad' : '') : ''}`, disabled: !!st.fb,
        onclick: () => {
          const ok = i === it[1]; st.fb = { pick: i, ok }; if (ok) st.right++;
          if (typeof sfx === 'function') sfx(ok ? 'point' : 'nope'); buzz?.(ok ? 8 : [20, 40, 20]); draw();
          setTimeout(() => { if (!card.isConnected) return; st.fb = null; st.n++; if (st.n >= st.items.length) st.done = true; draw(); }, ok ? 900 : 2200);
        } }, b))),
      st.fb ? el('p', { class: `geo-fb ${st.fb.ok ? 'ok' : 'bad'}` }, `${st.fb.ok ? 'Richtig! ' : `Das gehört zu „${S[1][it[1]]}“. `}${it[2] || ''}`) : null);
  };
  start(); return card;
}
// Reihenfolge: Schritte antippen, bis alles in der richtigen Reihenfolge steht. seqs: [[titel, [schritt1, schritt2, …], info], …]
function f5Order(key, label, seqs, word = 'Schritte') {
  const st = { n: 0, right: 0, list: null, picked: [], wrong: 0, shown: null, done: false };
  const card = el('div', { class: 'card en-card f3-card f5-card' });
  const rounds = Math.min(5, seqs.length);
  const start = () => { Object.assign(st, { n: 0, right: 0, list: f3Mix(seqs).slice(0, rounds), done: false }); next(); };
  const next = () => { const s = st.list[st.n]; Object.assign(st, { picked: [], wrong: 0, shown: f3Mix(s[1].map((t, i) => i)) }); draw(); };
  const draw = () => {
    const head = el('div', {}, el('h2', {}, `🔢 ${label}`), el('p', { class: 'muted small' }, `Tippe die ${word} in der richtigen Reihenfolge an.`));
    if (st.done) return f3Result(card, head, st.right, key, label, start);
    const s = st.list[st.n], complete = st.picked.length === s[1].length;
    f3Put(card, head, el('div', { class: 'nq-stats' }, el('span', {}, `Aufgabe ${st.n + 1}/${rounds}`), el('span', {}, `✓ ${st.right}/10`), el('span', {}, `🏆 Rekord ${f3Best(key)}/10`)),
      el('div', { class: 'f5-item small' }, s[0]),
      el('ol', { class: 'f5-seq' }, st.picked.map((i) => el('li', {}, s[1][i]))),
      complete ? null : el('div', { class: 'f5-steps' }, st.shown.filter((i) => !st.picked.includes(i)).map((i) => el('button', { class: 'd3-chip f5-step', onclick: (e) => {
        if (i === st.picked.length) { st.picked.push(i); if (typeof sfx === 'function') sfx('tap'); }
        else { st.wrong++; e.currentTarget.classList.add('bad'); buzz?.([20, 40, 20]); if (typeof sfx === 'function') sfx('nope'); setTimeout(draw, 350); return; }
        if (st.picked.length === s[1].length) { const pts = st.wrong === 0 ? 2 : st.wrong <= 2 ? 1 : 0; st.right += pts; if (typeof sfx === 'function') sfx(pts === 2 ? 'perfect' : 'point'); if (pts === 2) confetti?.(20); }
        draw();
      } }, s[1][i]))),
      complete ? el('div', {}, el('p', { class: `geo-fb ${st.wrong ? 'bad' : 'ok'}` }, `${st.wrong === 0 ? 'Perfekt! +2' : st.wrong <= 2 ? `${st.wrong} Fehler, +1` : `${st.wrong} Fehler, +0`} · ${s[2] || ''}`),
        el('button', { class: 'btn primary', onclick: () => { st.n++; if (st.n >= rounds) st.done = true; if (st.done) draw(); else next(); } }, st.n + 1 >= rounds ? 'Ergebnis' : 'Weiter ›')) : null);
  };
  start(); return card;
}
// Rechen-/Erzeuger-Labor: gen() liefert { text, ans, opts, info }
function f5Gen(key, label, sub, gens) {
  const st = { kind: 0, n: 0, right: 0, q: null, fb: null, done: false };
  const card = el('div', { class: 'card en-card f3-card f5-card' });
  const start = () => { Object.assign(st, { n: 0, right: 0, q: null, fb: null, done: false }); draw(); };
  const draw = () => {
    const head = el('div', {}, el('h2', {}, label), gens.length > 1 ? f3Seg(gens.map((g, i) => [i, g[0]]), st.kind, (k) => { st.kind = k; start(); }) : el('p', { class: 'muted small' }, sub));
    if (st.done) return f3Result(card, head, st.right, `${key}-${st.kind}`, label, start);
    if (!st.q) { let q, k = 0; do { q = gens[st.kind][1](); k++; } while (k < 30 && st.last === q.text); st.q = q; st.last = q.text; }
    const q = st.q;
    f3Put(card, head, f3Stats(st.n, st.right, f3Best(`${key}-${st.kind}`)),
      q.swatch ? el('div', { class: 'f5-swatches' }, q.swatch.map((c) => el('span', { class: 'f5-sw', style: `background:${c}` }))) : null,
      el('div', { class: 'f5-item small' }, q.text),
      el('div', { class: 'f5-buckets' }, q.opts.map((o) => el('button', {
        class: `geo-opt ${st.fb ? (o === q.ans ? 'ok' : st.fb.pick === o ? 'bad' : '') : ''}`, disabled: !!st.fb,
        style: q.colors ? `background:${o};color:transparent;min-height:54px` : null, 'aria-label': o,
        onclick: () => {
          const ok = o === q.ans; st.fb = { pick: o, ok }; if (ok) st.right++;
          if (typeof sfx === 'function') sfx(ok ? 'point' : 'nope'); buzz?.(ok ? 8 : [20, 40, 20]); draw();
          setTimeout(() => { if (!card.isConnected) return; st.fb = null; st.q = null; st.n++; if (st.n >= 10) st.done = true; draw(); }, ok ? 900 : 2300);
        } }, o))),
      st.fb ? el('p', { class: `geo-fb ${st.fb.ok ? 'ok' : 'bad'}` }, `${st.fb.ok ? 'Richtig! ' : 'Leider nicht. '}${q.info || ''}`) : null);
  };
  start(); return card;
}
const f5R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const f5Opts = (ans, wrong) => f3Mix([ans, ...f3Mix([...new Set(wrong.map(String))].filter((w) => w !== String(ans))).slice(0, 3)]);
const f5Num = (x) => String(Math.round(x * 100) / 100).replace('.', ',');

/* =====================  🇫🇷 FRANZÖSISCH  ===================== */
const FR_Q = {
  basis: [
    ['Was heißt „Bonjour“?', 'Guten Tag', ['Gute Nacht', 'Tschüss', 'Danke'], 'Bonjour sagt man tagsüber, abends „Bonsoir“.'],
    ['Wie sagt man „Danke“?', 'Merci', ['Pardon', 'Salut', 'S’il te plaît'], 'Merci beaucoup = vielen Dank.'],
    ['Was heißt „Je m’appelle Paul“?', 'Ich heiße Paul', ['Ich wohne bei Paul', 'Ich mag Paul', 'Ich rufe Paul an'], 's’appeler = heißen.'],
    ['Wie fragt man „Wie geht’s?“', 'Ça va ?', ['Qui est-ce ?', 'C’est combien ?', 'Où est-il ?'], 'Antwort: „Ça va bien, merci.“'],
    ['Was heißt „au revoir“?', 'Auf Wiedersehen', ['Herzlich willkommen', 'Bis gleich', 'Guten Appetit'], '„À bientôt“ = bis bald.'],
    ['Welche Zahl ist „quatre-vingts“?', '80', ['24', '48', '84'], 'Wörtlich: vier mal zwanzig.'],
    ['Wie heißt „die Schule“?', 'l’école', ['la maison', 'le collège', 'la classe'], 'Vor Vokalen wird le/la zu l’.'],
    ['Was heißt „le chien“?', 'der Hund', ['die Katze', 'das Pferd', 'der Vogel'], 'die Katze = le chat.'],
    ['Wie sagt man „Ich bin 12 Jahre alt“?', 'J’ai douze ans', ['Je suis douze ans', 'Je fais douze ans', 'J’ai douze années vieux'], 'Im Französischen „hat“ man sein Alter: avoir.'],
  ],
  verben: [
    ['être: „wir sind“', 'nous sommes', ['nous êtes', 'nous avons', 'nous sont'], 'je suis, tu es, il est, nous sommes, vous êtes, ils sont.'],
    ['avoir: „du hast“', 'tu as', ['tu es', 'tu a', 'tu ai'], 'j’ai, tu as, il a, nous avons, vous avez, ils ont.'],
    ['aller: „ich gehe“', 'je vais', ['je va', 'je alle', 'je vas'], 'aller ist unregelmäßig: je vais, tu vas, il va …'],
    ['parler: „ihr sprecht“', 'vous parlez', ['vous parlons', 'vous parle', 'vous parlent'], 'Verben auf -er: -e, -es, -e, -ons, -ez, -ent.'],
    ['faire: „sie machen“ (Plural)', 'ils font', ['ils faisent', 'ils fait', 'ils faient'], 'faire: je fais, nous faisons, ils font.'],
    ['Passé composé: „ich habe gegessen“', 'j’ai mangé', ['je suis mangé', 'j’ai manger', 'je mange'], 'avoir + Partizip (mangé).'],
    ['Passé composé: „sie ist gegangen“', 'elle est allée', ['elle a allé', 'elle est allé', 'elle a allée'], 'Bewegungsverben mit être, Partizip angeglichen.'],
    ['Futur composé: „ich werde spielen“', 'je vais jouer', ['je vais joue', 'je joue aller', 'j’ai joué'], 'aller + Infinitiv.'],
    ['Was ist die Verneinung von „Je mange“?', 'Je ne mange pas', ['Je mange ne pas', 'Je pas mange', 'Ne je mange pas'], 'ne … pas umschließt das Verb.'],
  ],
  alltag: [
    ['„Je voudrais un croissant“ bedeutet …', 'Ich hätte gern ein Croissant', ['Ich backe ein Croissant', 'Ich habe ein Croissant', 'Ich mag keine Croissants'], 'Höflich bestellen mit „je voudrais“.'],
    ['Was heißt „C’est combien ?“', 'Wie viel kostet das?', ['Wie spät ist es?', 'Wer ist das?', 'Wo ist das?'], 'Auf dem Markt sehr nützlich.'],
    ['Wie heißt „links“?', 'à gauche', ['à droite', 'tout droit', 'en face'], 'à droite = rechts, tout droit = geradeaus.'],
    ['Was heißt „la gare“?', 'der Bahnhof', ['die Garage', 'der Garten', 'die Kirche'], 'Vorsicht, falscher Freund!'],
    ['Wie fragt man nach der Uhrzeit?', 'Quelle heure est-il ?', ['Quel âge as-tu ?', 'Quel temps fait-il ?', 'Où habites-tu ?'], 'Il est trois heures = Es ist drei Uhr.'],
    ['„Il fait beau“ bedeutet …', 'Das Wetter ist schön', ['Er ist schön', 'Er macht es schön', 'Es ist kalt'], 'Wetter mit „il fait“: il fait froid = es ist kalt.'],
    ['Was isst man zum „petit-déjeuner“?', 'Frühstück', ['Mittagessen', 'Abendessen', 'Nachtisch'], 'déjeuner = Mittagessen, dîner = Abendessen.'],
    ['Welcher Tag ist „mercredi“?', 'Mittwoch', ['Montag', 'Freitag', 'Donnerstag'], 'lundi, mardi, mercredi, jeudi, vendredi, samedi, dimanche.'],
  ],
  land: [
    ['Wie heißt die Hauptstadt Frankreichs?', 'Paris', ['Lyon', 'Marseille', 'Nizza'], 'Paris hat rund 2 Millionen Einwohner, die Region über 12 Millionen.'],
    ['Welcher Fluss fließt durch Paris?', 'die Seine', ['die Loire', 'die Rhône', 'der Rhein'], 'Die Loire ist der längste Fluss Frankreichs.'],
    ['Was feiert man am 14. Juli?', 'den Nationalfeiertag', ['Weihnachten', 'das Kriegsende', 'Ostern'], 'Erinnert an den Sturm auf die Bastille 1789.'],
    ['In welchem Land ist Französisch auch Amtssprache?', 'Kanada', ['Brasilien', 'Australien', 'Indien'], 'Vor allem in Québec. Auch in Belgien, der Schweiz und vielen Ländern Afrikas.'],
    ['Wie heißt das Radrennen durch Frankreich?', 'Tour de France', ['Giro d’Italia', 'Vuelta', 'Paris-Dakar'], 'Seit 1903, das Ziel ist meist Paris.'],
    ['Welches Motto hat Frankreich?', 'Liberté, Égalité, Fraternité', ['Dieu et mon droit', 'Einigkeit und Recht und Freiheit', 'In God we trust'], 'Freiheit, Gleichheit, Brüderlichkeit.'],
    ['Welches Bauwerk wurde 1889 für die Weltausstellung gebaut?', 'der Eiffelturm', ['Notre-Dame', 'der Louvre', 'der Arc de Triomphe'], 'Er ist 330 m hoch.'],
    ['Wie heißt die deutsch-französische Freundschaftsvereinbarung von 1963?', 'Élysée-Vertrag', ['Versailler Vertrag', 'Maastricht-Vertrag', 'Pariser Frieden'], 'Unterzeichnet von Adenauer und de Gaulle.'],
  ],
};
const FR_SORT = [
  ['le oder la?', ['le', 'la'], [['soleil', 0, 'le soleil = die Sonne'], ['lune', 1, 'la lune = der Mond'], ['maison', 1, 'la maison = das Haus'], ['livre', 0, 'le livre = das Buch'], ['table', 1, 'la table'], ['chat', 0, 'le chat'], ['voiture', 1, 'la voiture = das Auto'], ['vélo', 0, 'le vélo = das Fahrrad'], ['mer', 1, 'la mer = das Meer'], ['pain', 0, 'le pain = das Brot'], ['fenêtre', 1, 'la fenêtre'], ['jardin', 0, 'le jardin'], ['ville', 1, 'la ville'], ['fromage', 0, 'le fromage'], ['musique', 1, 'Wörter auf -ique sind oft weiblich.'], ['problème', 0, 'Ausnahme: le problème ist männlich!']]],
  ['Welche Zeitform?', ['Présent', 'Passé composé', 'Futur composé'], [['je mange', 0], ['j’ai mangé', 1], ['je vais manger', 2], ['nous sommes partis', 1], ['tu vas voir', 2], ['ils dorment', 0], ['elle a fini', 1], ['vous allez danser', 2], ['on joue', 0], ['j’ai eu', 1], ['nous allons partir', 2], ['il est', 0]]],
];
const FR_ORD = [
  ['Bilde den Satz: „Ich gehe heute ins Kino.“', ['Je', 'vais', 'au cinéma', 'aujourd’hui'], 'Zeitangaben stehen oft am Ende.'],
  ['Bilde den Satz: „Ich esse keine Äpfel.“', ['Je', 'ne', 'mange', 'pas', 'de pommes'], 'Nach der Verneinung: de statt des.'],
  ['Bilde die Frage: „Wo wohnst du?“', ['Où', 'est-ce que', 'tu', 'habites', '?'], 'Fragewort + est-ce que + Satz.'],
  ['Bilde den Satz: „Wir haben Fußball gespielt.“', ['Nous', 'avons', 'joué', 'au foot'], 'Passé composé: avoir + Partizip.'],
  ['Bilde den Satz: „Sie ist nach Paris gefahren.“', ['Elle', 'est', 'allée', 'à Paris'], 'Mit être, Partizip weiblich.'],
  ['Bilde den Satz: „Mein Bruder hat einen Hund.“', ['Mon', 'frère', 'a', 'un', 'chien'], 'Mon für männliche Wörter.'],
  ['Bilde den Satz: „Ich werde morgen arbeiten.“', ['Je', 'vais', 'travailler', 'demain'], 'Futur composé: aller + Infinitiv.'],
];

/* =====================  🇪🇸 SPANISCH  ===================== */
const ES_Q = {
  basis: [
    ['Was heißt „Hola“?', 'Hallo', ['Tschüss', 'Danke', 'Bitte'], 'Hola ist die lockere Begrüßung.'],
    ['Wie sagt man „Danke“?', 'Gracias', ['Por favor', 'Perdón', 'De nada'], 'De nada = gern geschehen.'],
    ['Was heißt „Me llamo Ana“?', 'Ich heiße Ana', ['Ich rufe Ana', 'Ich liebe Ana', 'Ich bin bei Ana'], 'llamarse = heißen.'],
    ['Wie fragt man „Wie geht’s?“', '¿Qué tal?', ['¿Qué hora es?', '¿Dónde estás?', '¿Cuánto cuesta?'], 'Fragen beginnen mit ¿ und enden mit ?.'],
    ['Was heißt „el perro“?', 'der Hund', ['die Katze', 'der Vogel', 'das Pferd'], 'die Katze = el gato.'],
    ['Wie heißt die Zahl 15?', 'quince', ['cinco', 'cincuenta', 'catorce'], 'cinco = 5, cincuenta = 50.'],
    ['Wie sagt man „Ich bin 13 Jahre alt“?', 'Tengo trece años', ['Soy trece años', 'Estoy trece años', 'Hago trece años'], 'Wie im Französischen: Man „hat“ sein Alter (tener).'],
    ['Was heißt „hasta luego“?', 'bis später', ['guten Morgen', 'sehr gut', 'bis morgen'], 'hasta mañana = bis morgen.'],
  ],
  verben: [
    ['ser: „wir sind“', 'somos', ['estamos', 'sois', 'son'], 'soy, eres, es, somos, sois, son.'],
    ['estar: „ich bin (müde)“', 'estoy', ['soy', 'está', 'estás'], 'estar für Zustände und Orte.'],
    ['Wann benutzt man „ser“?', 'Für dauerhafte Eigenschaften', ['Für Orte', 'Für Gefühle', 'Für das Wetter'], 'Soy alemán. Aber: Estoy en casa.'],
    ['hablar: „ihr sprecht“', 'habláis', ['hablamos', 'hablan', 'hablas'], '-ar: -o, -as, -a, -amos, -áis, -an.'],
    ['tener: „ich habe“', 'tengo', ['teno', 'tiene', 'tenes'], 'tener ist unregelmäßig: tengo, tienes, tiene …'],
    ['ir: „sie gehen“ (Plural)', 'van', ['vamos', 'ven', 'iran'], 'voy, vas, va, vamos, vais, van.'],
    ['Futur: „ich werde essen“', 'voy a comer', ['voy comer', 'como a ir', 'he comido'], 'ir a + Infinitiv.'],
    ['Pretérito perfecto: „ich habe gegessen“', 'he comido', ['he comer', 'tengo comido', 'soy comido'], 'haber + Partizip.'],
  ],
  land: [
    ['Hauptstadt Spaniens?', 'Madrid', ['Barcelona', 'Sevilla', 'Valencia'], 'Madrid liegt fast genau in der Mitte des Landes.'],
    ['In wie vielen Ländern ist Spanisch Amtssprache (ungefähr)?', '20', ['5', '50', '2'], 'Vor allem in Mittel- und Südamerika.'],
    ['Wie heißt die berühmte Kirche in Barcelona?', 'Sagrada Família', ['Alhambra', 'Prado', 'Mezquita'], 'Von Antoni Gaudí, seit 1882 im Bau.'],
    ['Welche Sprache spricht man in Barcelona neben Spanisch?', 'Katalanisch', ['Portugiesisch', 'Baskisch', 'Galicisch'], 'In Spanien gibt es mehrere Regionalsprachen.'],
    ['Was ist „Paella“?', 'ein Reisgericht', ['ein Tanz', 'ein Fest', 'ein Musikinstrument'], 'Kommt ursprünglich aus Valencia.'],
    ['Welcher Tanz kommt aus Andalusien?', 'Flamenco', ['Tango', 'Salsa', 'Walzer'], 'Tango kommt aus Argentinien.'],
    ['Wie heißt das spanische Mittagsschläfchen?', 'Siesta', ['Fiesta', 'Tapas', 'Plaza'], 'Fiesta = Fest, Tapas = kleine Gerichte.'],
    ['Welches Land in Südamerika spricht NICHT Spanisch?', 'Brasilien', ['Argentinien', 'Chile', 'Peru'], 'In Brasilien spricht man Portugiesisch.'],
  ],
};
const ES_SORT = [
  ['el oder la?', ['el', 'la'], [['casa', 1, 'la casa = das Haus'], ['libro', 0, 'el libro'], ['mesa', 1, 'la mesa'], ['coche', 0, 'el coche = das Auto'], ['playa', 1, 'la playa = der Strand'], ['sol', 0, 'el sol'], ['luna', 1, 'la luna'], ['perro', 0, 'el perro'], ['ciudad', 1, 'Wörter auf -dad sind weiblich.'], ['día', 0, 'Ausnahme: el día!'], ['mano', 1, 'Ausnahme: la mano!'], ['problema', 0, 'Ausnahme: el problema!'], ['canción', 1, 'Wörter auf -ción sind weiblich.'], ['árbol', 0, 'el árbol = der Baum']]],
  ['ser oder estar?', ['ser', 'estar'], [['Yo ___ alemán.', 0, 'Herkunft: ser'], ['Madrid ___ en España.', 1, 'Ort: estar'], ['Hoy ___ cansado.', 1, 'Zustand: estar'], ['Ella ___ profesora.', 0, 'Beruf: ser'], ['La sopa ___ caliente.', 1, 'Zustand gerade: estar'], ['Mi casa ___ grande.', 0, 'Eigenschaft: ser'], ['¿Dónde ___ tú?', 1, 'Ort: estar'], ['___ las tres.', 0, 'Uhrzeit: ser'], ['Nosotros ___ contentos.', 1, 'Gefühl: estar'], ['El examen ___ el lunes.', 0, 'Termin: ser']]],
];
const ES_ORD = [
  ['Bilde den Satz: „Ich gehe morgen an den Strand.“', ['Mañana', 'voy', 'a la', 'playa'], 'a + la playa.'],
  ['Bilde die Frage: „Wie heißt du?“', ['¿', 'Cómo', 'te', 'llamas', '?'], 'Umgedrehtes Fragezeichen am Anfang!'],
  ['Bilde den Satz: „Wir haben Tapas gegessen.“', ['Hemos', 'comido', 'tapas'], 'haber + Partizip.'],
  ['Bilde den Satz: „Ich spreche kein Englisch.“', ['No', 'hablo', 'inglés'], 'no steht vor dem Verb.'],
  ['Bilde den Satz: „Meine Schwester ist sehr nett.“', ['Mi', 'hermana', 'es', 'muy', 'simpática'], 'Eigenschaft: ser.'],
  ['Bilde den Satz: „Ich werde Fußball spielen.“', ['Voy', 'a', 'jugar', 'al fútbol'], 'ir a + Infinitiv.'],
];

/* =====================  🏺 LATEIN  ===================== */
const LA_Q = {
  woerter: [
    ['Was heißt „amicus“?', 'der Freund', ['der Feind', 'die Liebe', 'der Herr'], 'Davon kommt „amical“ (frz.).'],
    ['Was heißt „aqua“?', 'das Wasser', ['die Luft', 'das Feuer', 'die Erde'], 'Davon: Aquarium.'],
    ['Was heißt „rex“?', 'der König', ['das Recht', 'die Straße', 'das Reich'], 'Genitiv: regis.'],
    ['Was heißt „bellum“?', 'der Krieg', ['schön', 'die Glocke', 'der Hund'], 'Nicht verwechseln mit „bellus“ = hübsch.'],
    ['Was heißt „videre“?', 'sehen', ['siegen', 'wohnen', 'teilen'], 'Davon: Video = ich sehe.'],
    ['Was heißt „servus“?', 'der Sklave', ['der Diener am Tisch', 'der Retter', 'der Bauer'], 'Der Gruß „Servus“ heißt eigentlich „(Ihr) Diener“.'],
    ['Was heißt „magnus, a, um“?', 'groß', ['klein', 'stark', 'schnell'], 'Davon: Magnat, Magnum.'],
    ['Was heißt „et“?', 'und', ['oder', 'aber', 'auch nicht'], 'Davon das Zeichen & (aus e und t).'],
    ['Was heißt „terra“?', 'die Erde, das Land', ['der Schrecken', 'die Terrasse', 'das Meer'], 'Davon: Territorium.'],
  ],
  gramm: [
    ['Welcher Fall antwortet auf „Wen oder was?“', 'Akkusativ', ['Nominativ', 'Dativ', 'Genitiv'], 'Im Lateinischen gibt es zusätzlich den Ablativ.'],
    ['Welchen Fall gibt es im Lateinischen, aber nicht im Deutschen?', 'Ablativ', ['Akkusativ', 'Dativ', 'Genitiv'], 'Er antwortet z. B. auf womit, wann, wo.'],
    ['„amo“ heißt …', 'ich liebe', ['du liebst', 'er liebt', 'wir lieben'], 'Endungen: -o, -s, -t, -mus, -tis, -nt.'],
    ['„laudant“ heißt …', 'sie loben', ['er lobt', 'ihr lobt', 'wir loben'], '-nt = sie (Plural).'],
    ['Welche Form ist Plural von „servus“?', 'servi', ['servo', 'servum', 'servis'], 'o-Deklination: servus, servi.'],
    ['„esse“ heißt …', 'sein', ['essen', 'haben', 'sagen'], 'sum, es, est, sumus, estis, sunt.'],
    ['„puellae“ (Nominativ) heißt …', 'die Mädchen', ['das Mädchen', 'des Mädchens (nur)', 'den Mädchen (nur)'], 'puella, puellae: a-Deklination.'],
    ['Was ist ein Imperativ?', 'Befehlsform', ['Vergangenheit', 'Möglichkeitsform', 'Mittelwort'], 'Lauda! = Lobe!'],
  ],
  rom: [
    ['Wer gründete Rom der Sage nach?', 'Romulus und Remus', ['Caesar und Augustus', 'Asterix und Obelix', 'Aeneas und Dido'], 'Angeblich 753 v. Chr.'],
    ['Wie hieß der erste römische Kaiser?', 'Augustus', ['Caesar', 'Nero', 'Konstantin'], 'Caesar war Diktator, aber nie Kaiser.'],
    ['Wo kämpften Gladiatoren in Rom?', 'im Kolosseum', ['im Forum', 'im Pantheon', 'in den Thermen'], 'Bis zu 50.000 Zuschauer passten hinein.'],
    ['Wie hieß das Zentrum Roms mit Tempeln und Märkten?', 'Forum Romanum', ['Circus Maximus', 'Via Appia', 'Palatin'], 'Hier traf sich die Politik.'],
    ['Was waren Thermen?', 'öffentliche Bäder', ['Tempel', 'Theater', 'Kasernen'], 'Mit Warm-, Lau- und Kaltbad.'],
    ['Welcher Gott war für die Römer der höchste?', 'Jupiter', ['Mars', 'Neptun', 'Merkur'], 'Bei den Griechen: Zeus.'],
    ['Welche Sprache stammt NICHT vom Latein ab?', 'Deutsch', ['Italienisch', 'Französisch', 'Spanisch'], 'Deutsch ist germanisch, hat aber viele Lehnwörter.'],
    ['Was heißt „Veni, vidi, vici“?', 'Ich kam, sah und siegte', ['Ich ging, aß und schlief', 'Ich will, ich kann, ich muss', 'Wein, Weib und Gesang'], 'Ein Ausspruch Caesars.'],
  ],
};
const LA_SORT = [
  ['Welche Deklination?', ['a-Dekl.', 'o-Dekl.', 'konsonantisch'], [['puella', 0], ['villa', 0], ['servus', 1], ['dominus', 1], ['rex', 2], ['templum', 1, 'Neutrum der o-Dekl.'], ['amica', 0], ['consul', 2], ['bellum', 1], ['via', 0], ['homo', 2], ['equus', 1], ['mater', 2], ['aqua', 0]]],
  ['Welche Person?', ['ich', 'du', 'er/sie/es', 'wir', 'ihr', 'sie (Pl.)'], [['vocat', 2], ['vocamus', 3], ['vocas', 1], ['voco', 0], ['vocatis', 4], ['vocant', 5], ['sum', 0], ['estis', 4], ['sunt', 5], ['es', 1], ['est', 2], ['sumus', 3]]],
];
const romanOf = (n) => { const m = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]; let s = ''; for (const [v, r] of m) while (n >= v) { s += r; n -= v; } return s; };
const LA_GEN = [
  ['Zahl → römisch', () => { const n = f5R(1, 60) * (Math.random() < 0.3 ? 30 : 1) % 2000 || 14; const a = romanOf(n); return { text: `Wie schreibt man ${n} in römischen Zahlen?`, ans: a, opts: f5Opts(a, [romanOf(n + 1), romanOf(Math.max(1, n - 1)), romanOf(n + 10), romanOf(Math.max(1, n - 5)), a.split('').reverse().join('')]), info: `${n} = ${a}` }; }],
  ['römisch → Zahl', () => { const n = f5R(4, 2026); const a = String(n); return { text: `Welche Zahl ist ${romanOf(n)}?`, ans: a, opts: f5Opts(a, [n + 10, n - 10, n + 100, n - 1, n + 1].filter((x) => x > 0)), info: `${romanOf(n)} = ${n}` }; }],
];

/* =====================  🎨 KUNST  ===================== */
const KU_Q = {
  farbe: [
    ['Was sind die drei Grundfarben beim Malen (Farbkreis nach Itten)?', 'Gelb, Rot, Blau', ['Grün, Rot, Blau', 'Schwarz, Weiß, Grau', 'Orange, Grün, Violett'], 'Aus ihnen mischt man alle anderen Farben.'],
    ['Welche Farbe entsteht aus Gelb und Blau?', 'Grün', ['Orange', 'Violett', 'Braun'], 'Eine Sekundärfarbe.'],
    ['Was ist die Komplementärfarbe zu Rot?', 'Grün', ['Blau', 'Orange', 'Gelb'], 'Komplementärfarben liegen sich im Farbkreis gegenüber.'],
    ['Welche Farben gelten als „warm“?', 'Rot, Orange, Gelb', ['Blau, Grün, Violett', 'Schwarz und Weiß', 'Grau und Braun'], 'Kalte Farben wirken ruhig und weit weg.'],
    ['Was macht eine Farbe heller?', 'Weiß dazumischen', ['Schwarz dazumischen', 'Die Komplementärfarbe dazumischen', 'Wasser weglassen'], 'Mit Schwarz wird sie dunkler.'],
    ['Was ist ein Farbkontrast?', 'Ein deutlicher Unterschied zwischen Farben', ['Eine Farbmischung', 'Eine Farbe ohne Glanz', 'Ein Pinsel'], 'z. B. Hell-Dunkel- oder Komplementärkontrast.'],
    ['Aus welchen Farben mischt man Violett?', 'Rot und Blau', ['Rot und Gelb', 'Blau und Grün', 'Gelb und Blau'], 'Je mehr Blau, desto kühler.'],
    ['Was entsteht, wenn man Komplementärfarben mischt?', 'Ein trübes Grau oder Braun', ['Weiß', 'Leuchtendes Gelb', 'Grün'], 'Sie „löschen“ sich fast aus.'],
  ],
  kuenstler: [
    ['Wer malte die „Mona Lisa“?', 'Leonardo da Vinci', ['Michelangelo', 'Raffael', 'Picasso'], 'Sie hängt im Louvre in Paris.'],
    ['Wer malte „Die Sternennacht“?', 'Vincent van Gogh', ['Claude Monet', 'Paul Cézanne', 'Edvard Munch'], 'Gemalt 1889 in Südfrankreich.'],
    ['Wer gilt als Begründer des Kubismus?', 'Pablo Picasso', ['Salvador Dalí', 'Andy Warhol', 'Albrecht Dürer'], 'Zusammen mit Georges Braque.'],
    ['Wer malte „Der Schrei“?', 'Edvard Munch', ['Gustav Klimt', 'Franz Marc', 'Frida Kahlo'], 'Ein Hauptwerk des Expressionismus.'],
    ['Wer malte „Die Seerosen“?', 'Claude Monet', ['Rembrandt', 'Caspar David Friedrich', 'Joan Miró'], 'Monet ist ein Hauptvertreter des Impressionismus.'],
    ['Wer schuf die Decke der Sixtinischen Kapelle?', 'Michelangelo', ['Leonardo da Vinci', 'Botticelli', 'Tizian'], '1508 bis 1512 in Rom.'],
    ['Wer malte die „Suppendosen“ und Marilyn Monroe?', 'Andy Warhol', ['Roy Lichtenstein', 'Keith Haring', 'Banksy'], 'Pop-Art aus den USA.'],
    ['Welcher deutsche Maler malte den „Wanderer über dem Nebelmeer“?', 'Caspar David Friedrich', ['Albrecht Dürer', 'Franz Marc', 'Max Ernst'], 'Ein Bild der Romantik.'],
    ['Wer malte „Die zerrinnende Zeit“ mit schmelzenden Uhren?', 'Salvador Dalí', ['René Magritte', 'Pablo Picasso', 'Paul Klee'], 'Surrealismus: Bilder wie aus Träumen.'],
  ],
  technik: [
    ['Was ist eine Collage?', 'Ein Bild aus aufgeklebten Materialien', ['Eine Zeichnung mit Kohle', 'Eine Skulptur aus Stein', 'Ein Druck auf Stoff'], 'Von frz. coller = kleben.'],
    ['Was ist der Fluchtpunkt?', 'Der Punkt, in dem parallele Linien in der Ferne zusammenlaufen', ['Der hellste Punkt im Bild', 'Die Bildmitte', 'Der Rand des Papiers'], 'Wichtig für die Zentralperspektive.'],
    ['Was ist ein Aquarell?', 'Ein Bild mit Wasserfarben', ['Ein Ölbild', 'Ein Bild aus Mosaiksteinen', 'Eine Bleistiftskizze'], 'Typisch: durchscheinende Farben.'],
    ['Was ist ein Linoldruck?', 'Ein Hochdruck, bei dem man in eine Platte schneidet', ['Ein Foto', 'Ein Bild mit Spraydosen', 'Eine Tonfigur'], 'Was stehen bleibt, druckt.'],
    ['Was bedeutet „Komposition“ in der Kunst?', 'Der Aufbau und die Anordnung im Bild', ['Die Farbe des Rahmens', 'Das Alter des Bildes', 'Der Preis des Bildes'], 'z. B. Goldener Schnitt, Diagonalen.'],
    ['Was ist eine Skulptur?', 'Ein dreidimensionales Kunstwerk', ['Ein Wandbild', 'Ein Gedicht', 'Ein Farbton'], 'Aus Stein, Holz, Metall …'],
    ['Was ist Schraffur?', 'Schatten durch viele feine Linien', ['Eine Farbe', 'Ein Radiergummi', 'Ein Rahmen'], 'Kreuzschraffur macht es dunkler.'],
    ['Was zeigt ein Stillleben?', 'Unbewegte Gegenstände wie Obst oder Blumen', ['Eine Landschaft', 'Ein Porträt', 'Eine Schlacht'], 'Beliebt im Barock.'],
  ],
};
const KU_SORT = [
  ['Welche Epoche?', ['Renaissance', 'Barock', 'Impressionismus', 'Moderne'], [['Leonardo da Vinci', 0], ['Michelangelo', 0], ['Rembrandt', 1], ['Rubens', 1], ['Claude Monet', 2], ['Auguste Renoir', 2], ['Pablo Picasso', 3], ['Andy Warhol', 3], ['Raffael', 0], ['Vermeer', 1, '„Das Mädchen mit dem Perlenohrring“'], ['Edgar Degas', 2, 'Malte gern Tänzerinnen.'], ['Salvador Dalí', 3], ['Albrecht Dürer', 0, 'Deutsche Renaissance.'], ['Caravaggio', 1, 'Starke Hell-Dunkel-Kontraste.']]],
  ['Warm oder kalt?', ['warm', 'kalt'], [['Rot', 0], ['Blau', 1], ['Orange', 0], ['Türkis', 1], ['Gelb', 0], ['Violett (bläulich)', 1], ['Ocker', 0], ['Eisblau', 1], ['Zinnober', 0], ['Grünblau', 1]]],
];
const KU_HUE = [['Gelb', 0], ['Gelborange', 1], ['Orange', 2], ['Rotorange', 3], ['Rot', 4], ['Rotviolett', 5], ['Violett', 6], ['Blauviolett', 7], ['Blau', 8], ['Blaugrün', 9], ['Grün', 10], ['Gelbgrün', 11]];
const KU_HEX = ['#f7e11d', '#f9b21c', '#f28a1b', '#ea5b1d', '#e1261c', '#b8247a', '#7b2a8e', '#4b3594', '#1f4fa0', '#108c8a', '#2e9f45', '#93c01f'];
const KU_GEN = [
  ['Komplementär', () => { const i = f5R(0, 11), j = (i + 6) % 12; const ans = KU_HEX[j]; return { text: `Welche Farbe ist die Komplementärfarbe zu ${KU_HUE[i][0]}?`, swatch: [KU_HEX[i]], colors: true, ans, opts: f5Opts(ans, [KU_HEX[(i + 1) % 12], KU_HEX[(i + 3) % 12], KU_HEX[(i + 5) % 12], KU_HEX[(i + 8) % 12], KU_HEX[(i + 11) % 12]]), info: `Gegenüber im Farbkreis: ${KU_HUE[j][0]}.` }; }],
  ['Mischen', () => { const mixes = [[0, 8, 10, 'Gelb + Blau = Grün'], [0, 4, 2, 'Gelb + Rot = Orange'], [4, 8, 6, 'Rot + Blau = Violett'], [0, 10, 11, 'Gelb + Grün = Gelbgrün'], [8, 10, 9, 'Blau + Grün = Blaugrün'], [4, 2, 3, 'Rot + Orange = Rotorange'], [4, 6, 5, 'Rot + Violett = Rotviolett'], [8, 6, 7, 'Blau + Violett = Blauviolett']]; const [a, b, c, info] = fq.pick(mixes); const ans = KU_HEX[c]; return { text: `Was entsteht, wenn du ${KU_HUE[a][0]} und ${KU_HUE[b][0]} mischst?`, swatch: [KU_HEX[a], KU_HEX[b]], colors: true, ans, opts: f5Opts(ans, KU_HEX.filter((x, k) => k !== c && k !== a && k !== b)), info }; }],
];
// Farbmischer: drei Regler, Licht (RGB) mischt anders als Farbe
function kuMixCard() {
  const st = { r: 255, g: 200, b: 40, goal: null, tries: 0, score: 0, n: 0 };
  const card = el('div', { class: 'card en-card f3-card f5-card' });
  const newGoal = () => { st.goal = [f5R(0, 5) * 51, f5R(0, 5) * 51, f5R(0, 5) * 51]; st.tries = 0; };
  newGoal();
  const draw = () => {
    const d = Math.round(Math.sqrt((st.r - st.goal[0]) ** 2 + (st.g - st.goal[1]) ** 2 + (st.b - st.goal[2]) ** 2) / 4.41);
    const sl = (k, name, col) => el('label', { class: 'b3-slider' }, el('span', {}, `${name}: ${st[k]}`), el('input', { type: 'range', min: 0, max: 255, step: 17, value: st[k], style: `accent-color:${col}`, oninput: (e) => { st[k] = Number(e.target.value); draw(); } }));
    f3Put(card, el('h2', {}, '🎨 Farbmischer (Licht)'), el('p', { class: 'muted small' }, 'Bildschirme mischen Licht aus Rot, Grün und Blau. Triff die Zielfarbe so genau wie möglich!'),
      el('div', { class: 'f5-mix' }, el('div', {}, el('div', { class: 'f5-big', style: `background:rgb(${st.goal})` }), el('span', { class: 'small muted' }, 'Ziel')),
        el('div', {}, el('div', { class: 'f5-big', style: `background:rgb(${st.r},${st.g},${st.b})` }), el('span', { class: 'small muted' }, 'Deine Farbe'))),
      sl('r', 'Rot', '#ef4444'), sl('g', 'Grün', '#22c55e'), sl('b', 'Blau', '#3b82f6'),
      el('div', { class: 'f5-meter' }, el('i', { style: `width:${Math.max(0, 100 - d)}%;background:${d < 8 ? '#22c55e' : d < 25 ? '#f59e0b' : '#ef4444'}` })),
      el('p', { class: 'small' }, d < 8 ? '🎯 Fast perfekt!' : d < 25 ? '🔥 Ganz nah dran!' : d < 50 ? 'Wärmer …' : 'Noch weit weg.', el('span', { class: 'muted' }, ` · Treffer: ${st.score}`)),
      el('div', { class: 'row gap wrap' }, el('button', { class: 'btn primary', onclick: () => {
        if (d < 8) { st.score++; confetti?.(30); if (typeof sfx === 'function') sfx('perfect'); if (st.score % 3 === 0 && typeof earnTrophy === 'function') earnTrophy(1, 'Farbmischer'); newGoal(); }
        else { st.tries++; if (typeof sfx === 'function') sfx('nope'); toast?.(d < 25 ? 'Knapp! Noch ein bisschen.' : 'Noch nicht. Tipp: Gelb = Rot + Grün, Lila = Rot + Blau.'); }
        draw();
      } }, 'Prüfen'), el('button', { class: 'btn', onclick: () => { newGoal(); draw(); } }, 'Neue Farbe')),
      el('p', { class: 'muted small' }, 'Alle 3 Treffer gibt es 1 🏆. Gut zu wissen: Rot + Grün = Gelb, Grün + Blau = Cyan, alle drei = Weiß.'));
  };
  draw(); return card;
}

/* =====================  ⚽ SPORT  ===================== */
const SP_Q = {
  regeln: [
    ['Wie viele Spieler hat eine Fußballmannschaft auf dem Feld?', '11', ['9', '10', '12'], 'Inklusive Torwart.'],
    ['Wie viele Punkte zählt ein Korb von außerhalb der Dreierlinie?', '3', ['1', '2', '4'], 'Freiwürfe zählen 1 Punkt.'],
    ['Wie viele Spieler stehen beim Volleyball pro Team auf dem Feld?', '6', ['5', '7', '11'], 'Nach jedem Aufschlagwechsel wird rotiert.'],
    ['Wie lange dauert ein Fußballspiel (ohne Verlängerung)?', '90 Minuten', ['60 Minuten', '80 Minuten', '120 Minuten'], '2 × 45 Minuten.'],
    ['Was ist beim Handball verboten?', 'Mehr als drei Schritte mit dem Ball ohne Prellen', ['Den Ball prellen', 'Den Ball passen', 'Aufs Tor werfen'], 'Schrittfehler!'],
    ['Wie viele Ringe hat das Olympia-Symbol?', '5', ['4', '6', '7'], 'Sie stehen für die fünf Kontinente.'],
    ['Wie lang ist ein Marathon?', 'etwa 42,2 km', ['etwa 21 km', 'etwa 10 km', 'etwa 50 km'], 'Ein Halbmarathon ist halb so lang.'],
    ['Wie viele Sätze muss man im Volleyball gewinnen (meist)?', '3', ['2', '4', '5'], 'Gespielt wird „best of five“.'],
    ['Was zeigt im Fußball die Rote Karte an?', 'Platzverweis', ['Verwarnung', 'Elfmeter', 'Abseits'], 'Gelb = Verwarnung.'],
  ],
  koerper: [
    ['Warum wärmt man sich vor dem Sport auf?', 'Damit Muskeln und Gelenke bereit sind und man sich nicht verletzt', ['Damit man schneller müde wird', 'Weil es Pflicht ist', 'Damit man weniger trinken muss'], 'Der Puls steigt langsam an.'],
    ['Welches Organ pumpt das Blut durch den Körper?', 'das Herz', ['die Lunge', 'die Leber', 'der Magen'], 'In Ruhe etwa 60 bis 80 Mal pro Minute.'],
    ['Was trainiert man vor allem beim Joggen?', 'Ausdauer', ['Beweglichkeit', 'Maximalkraft', 'Reaktion'], 'Herz und Lunge werden stärker.'],
    ['Was ist Muskelkater?', 'Winzige Risse in den Muskelfasern nach ungewohnter Belastung', ['Eine Katzenallergie', 'Ein gebrochener Knochen', 'Zu viel Milchsäure im Blut für Wochen'], 'Er heilt von selbst in ein paar Tagen.'],
    ['Wie viel sollte man an einem Sporttag ungefähr trinken?', 'mehr als sonst, vor allem Wasser', ['gar nichts', 'nur Energydrinks', 'nur nach dem Sport'], 'Beim Schwitzen verliert man Wasser und Salze.'],
    ['Welche Fähigkeit trainiert man beim Dehnen?', 'Beweglichkeit', ['Schnelligkeit', 'Ausdauer', 'Kraft'], 'Auch Koordination ist wichtig.'],
    ['Was bedeutet „Fair Play“?', 'Sich an Regeln halten und den Gegner respektieren', ['Immer gewinnen', 'Laut jubeln', 'Nur mit Freunden spielen'], 'Fair Play ist wichtiger als jeder Sieg.'],
    ['Was misst der Puls?', 'Wie oft das Herz pro Minute schlägt', ['Wie schnell man läuft', 'Wie viel man wiegt', 'Wie groß die Lunge ist'], 'Fühlbar am Handgelenk oder Hals.'],
  ],
};
const SP_SORT = [
  ['Was wird trainiert?', ['Ausdauer', 'Kraft', 'Beweglichkeit', 'Koordination'], [['Langstreckenlauf', 0], ['Liegestütze', 1], ['Spagat', 2], ['Jonglieren', 3], ['Radfahren (lang)', 0], ['Klimmzüge', 1], ['Yoga', 2], ['Seilspringen mit Tricks', 3], ['Schwimmen (30 min)', 0], ['Kniebeugen mit Gewicht', 1], ['Dehnübungen', 2], ['Balancieren auf dem Balken', 3]]],
  ['Welche Sportart?', ['Ballsport', 'Wassersport', 'Leichtathletik', 'Turnen'], [['Basketball', 0], ['Rudern', 1], ['Hochsprung', 2], ['Reck', 3], ['Handball', 0], ['Wasserball', 1, 'Mit Ball, aber im Wasser.'], ['Kugelstoßen', 2], ['Bodenturnen', 3], ['Hürdenlauf', 2], ['Segeln', 1], ['Volleyball', 0], ['Barren', 3]]],
];
const SP_ORD = [
  ['Weitsprung', ['Anlauf', 'Absprung vom Balken', 'Flugphase', 'Landung in der Grube'], 'Der Absprung muss vor der Linie sein.'],
  ['Aufwärmen', ['Lockeres Einlaufen', 'Mobilisation der Gelenke', 'Kurze Steigerungsläufe', 'Sportartspezifische Übungen'], 'Vom Allgemeinen zum Speziellen.'],
  ['Handstand an der Wand', ['Hände schulterbreit aufsetzen', 'Arme durchstrecken', 'Ein Bein schwingt hoch', 'Körper gestreckt halten'], 'Körperspannung ist alles!'],
  ['Basketball-Korbleger', ['Ball prellen im Anlauf', 'Ball aufnehmen', 'Rechts-links-Schritt', 'Absprung und Ball ans Brett legen'], 'Der Zwei-Schritt-Rhythmus.'],
  ['Brustschwimmen (Armzug)', ['Arme nach vorn strecken', 'Hände nach außen ziehen', 'Hände unter der Brust zusammenführen', 'Arme wieder nach vorn schieben'], 'Dazu kommt der Froschbeinschlag.'],
];

/* =====================  Neue Labore für bestehende Fächer  ===================== */
const PH_SORT = [
  ['Leiter oder Isolator?', ['Leiter', 'Isolator'], [['Kupfer', 0], ['Gummi', 1], ['Eisen', 0], ['Glas', 1], ['Aluminium', 0], ['Holz (trocken)', 1], ['Graphit (Bleistiftmine)', 0, 'Graphit leitet, obwohl es kein Metall ist.'], ['Kunststoff', 1], ['Salzwasser', 0, 'Gelöste Ionen leiten den Strom.'], ['Luft', 1], ['Gold', 0], ['Porzellan', 1], ['Silber', 0, 'Der beste Leiter überhaupt.'], ['destilliertes Wasser', 1, 'Ganz reines Wasser leitet kaum.']]],
  ['Welche Energieform?', ['Bewegung', 'Lage', 'Wärme', 'elektrisch', 'chemisch'], [['ein rollender Ball', 0], ['ein Apfel oben am Baum', 1], ['heißer Tee', 2], ['Strom aus der Steckdose', 3], ['eine volle Batterie', 4, 'In der Batterie steckt chemische Energie.'], ['ein fahrendes Auto', 0], ['Wasser im Stausee', 1], ['Benzin', 4], ['eine warme Heizung', 2], ['ein Blitz', 3], ['ein Butterbrot', 4, 'Nahrung ist chemische Energie für den Körper.'], ['eine gespannte Feder', 1, 'Spannenergie gehört zur potenziellen Energie.']]],
];
const PH_GEN = [
  ['Ohm', () => { const R = fq.pick([2, 5, 10, 20, 50, 100]), I = fq.pick([0.1, 0.2, 0.5, 1, 2, 3]), U = R * I, t = f5R(0, 2);
    if (t === 0) return { text: `R = ${R} Ω, I = ${f5Num(I)} A. Wie groß ist die Spannung U?`, ans: `${f5Num(U)} V`, opts: f5Opts(`${f5Num(U)} V`, [`${f5Num(R + I)} V`, `${f5Num(R / I)} V`, `${f5Num(U * 10)} V`, `${f5Num(U / 2)} V`]), info: `U = R · I = ${R} · ${f5Num(I)} = ${f5Num(U)} V` };
    if (t === 1) return { text: `U = ${f5Num(U)} V, R = ${R} Ω. Wie groß ist die Stromstärke I?`, ans: `${f5Num(I)} A`, opts: f5Opts(`${f5Num(I)} A`, [`${f5Num(U * R)} A`, `${f5Num(I * 10)} A`, `${f5Num(I * 2)} A`, `${f5Num(R / U)} A`]), info: `I = U / R = ${f5Num(U)} / ${R} = ${f5Num(I)} A` };
    return { text: `U = ${f5Num(U)} V, I = ${f5Num(I)} A. Wie groß ist der Widerstand R?`, ans: `${R} Ω`, opts: f5Opts(`${R} Ω`, [`${f5Num(U * I)} Ω`, `${R * 10} Ω`, `${R * 2} Ω`, `${f5Num(R / 2)} Ω`]), info: `R = U / I = ${R} Ω` }; }],
  ['km/h ↔ m/s', () => { const v = fq.pick([10, 15, 20, 25, 30, 5, 40]); if (Math.random() < 0.5) { const kmh = v * 3.6; return { text: `${v} m/s sind wie viel km/h?`, ans: `${f5Num(kmh)} km/h`, opts: f5Opts(`${f5Num(kmh)} km/h`, [`${f5Num(v / 3.6)} km/h`, `${v * 6} km/h`, `${v * 10} km/h`, `${f5Num(kmh + 10)} km/h`]), info: `m/s · 3,6 = km/h` }; }
    const kmh = fq.pick([36, 54, 72, 90, 108, 18]); return { text: `${kmh} km/h sind wie viel m/s?`, ans: `${kmh / 3.6} m/s`, opts: f5Opts(`${kmh / 3.6} m/s`, [`${f5Num(kmh * 3.6)} m/s`, `${kmh / 6} m/s`, `${kmh / 2} m/s`, `${kmh / 3.6 + 5} m/s`]), info: `km/h : 3,6 = m/s` }; }],
  ['Dichte', () => { const [n, rho] = fq.pick([['Holz', 0.6], ['Eis', 0.92], ['Eisen', 7.9], ['Aluminium', 2.7], ['Kork', 0.25], ['Gold', 19.3], ['Stein', 2.6], ['Kerzenwachs', 0.9], ['Gummi', 1.2], ['Styropor', 0.03]]); const ans = rho < 1 ? 'Schwimmt' : 'Geht unter';
    return { text: `${n} hat eine Dichte von ${f5Num(rho)} g/cm³. Was passiert in Wasser (1 g/cm³)?`, ans, opts: ['Schwimmt', 'Geht unter'], info: rho < 1 ? 'Dichte kleiner als Wasser: schwimmt.' : 'Dichte größer als Wasser: geht unter.' }; }],
];
const PO_SORT = [
  ['Gewaltenteilung', ['Legislative', 'Exekutive', 'Judikative'], [['Bundestag beschließt ein Gesetz', 0], ['Polizei kontrolliert den Verkehr', 1], ['Bundesverfassungsgericht prüft ein Gesetz', 2], ['Bundesregierung', 1], ['Ein Richter fällt ein Urteil', 2], ['Landtag', 0], ['Bundeskanzler', 1], ['Amtsgericht', 2], ['Bundesrat stimmt über ein Gesetz ab', 0], ['Finanzamt verschickt einen Steuerbescheid', 1], ['Ministerium plant ein Projekt', 1], ['Staatsanwalt erhebt Anklage', 2, 'Gehört zur Justiz.']]],
  ['Wer ist zuständig?', ['Bund', 'Land', 'Gemeinde'], [['Bundeswehr', 0], ['Schulen und Lehrpläne', 1, 'Bildung ist Ländersache.'], ['Müllabfuhr', 2], ['Außenpolitik', 0], ['Polizei (meist)', 1], ['Kindergärten vor Ort', 2], ['Währung (zusammen mit der EU)', 0], ['Spielplätze', 2], ['Universitäten', 1], ['Pässe und Ausweise ausstellen', 2, 'Das Bürgeramt deiner Stadt.'], ['Autobahnen', 0], ['Kultur und Theater des Landes', 1]]],
  ['Grundrecht oder Pflicht?', ['Grundrecht', 'Pflicht'], [['Meinungsfreiheit', 0], ['Schulpflicht', 1], ['Glaubensfreiheit', 0], ['Steuern zahlen', 1], ['Versammlungsfreiheit', 0], ['Gesetze einhalten', 1], ['Pressefreiheit', 0], ['Gleichheit vor dem Gesetz', 0], ['Sich ausweisen können (ab 16)', 1, 'Ausweispflicht ab 16.'], ['Unverletzlichkeit der Wohnung', 0]]],
];
const PO_ORD = [
  ['Der Weg eines Gesetzes', ['Gesetzentwurf (z. B. von der Regierung)', 'Lesungen und Abstimmung im Bundestag', 'Beratung im Bundesrat', 'Unterschrift des Bundespräsidenten', 'Veröffentlichung im Bundesgesetzblatt'], 'Erst dann tritt das Gesetz in Kraft.'],
  ['Von der Wahl zur Regierung', ['Bundestagswahl', 'Koalitionsverhandlungen', 'Bundestag wählt den Kanzler', 'Kanzler schlägt Minister vor', 'Bundespräsident ernennt die Minister'], 'Der Kanzler bestimmt die Richtlinien der Politik.'],
  ['Wie entsteht ein Preis am Markt?', ['Ein Produkt wird angeboten', 'Käufer fragen es nach', 'Viel Nachfrage, wenig Angebot', 'Der Preis steigt', 'Mehr Anbieter kommen dazu'], 'Angebot und Nachfrage pendeln sich ein.'],
  ['Bürgerantrag in der Gemeinde', ['Idee haben (z. B. neuer Spielplatz)', 'Unterschriften sammeln', 'Antrag beim Gemeinderat einreichen', 'Gemeinderat berät', 'Abstimmung und Umsetzung'], 'So kann man auch als Jugendlicher mitwirken.'],
  ['Wahltag', ['Wahlbenachrichtigung kommt per Post', 'Ins Wahllokal gehen', 'Ausweis zeigen', 'In der Kabine ankreuzen', 'Stimmzettel in die Urne werfen'], 'Die Wahl ist geheim.'],
];
const IF_SORT = [
  ['Eingabe, Verarbeitung, Ausgabe', ['Eingabe', 'Verarbeitung', 'Ausgabe', 'Speicher'], [['Tastatur', 0], ['Prozessor (CPU)', 1], ['Monitor', 2], ['Festplatte', 3], ['Maus', 0], ['Drucker', 2], ['Arbeitsspeicher (RAM)', 3, 'RAM speichert kurzzeitig.'], ['Mikrofon', 0], ['Lautsprecher', 2], ['Grafikkarte (GPU)', 1], ['USB-Stick', 3], ['Webcam', 0]]],
  ['Hardware oder Software?', ['Hardware', 'Software'], [['Browser', 1], ['Mainboard', 0], ['Betriebssystem', 1], ['Bildschirm', 0], ['App', 1], ['Router', 0], ['Virenscanner', 1], ['Grafikkarte', 0], ['Textverarbeitung', 1], ['Netzteil', 0]]],
];
const GE_SORT = [
  ['Welche Epoche?', ['Antike', 'Mittelalter', 'Neuzeit', 'Moderne'], [['Pyramiden von Gizeh', 0], ['Ritterburgen', 1], ['Entdeckung Amerikas', 2], ['Erster Weltkrieg', 3], ['Römisches Reich', 0], ['Karl der Große', 1], ['Reformation durch Luther', 2], ['Mondlandung', 3], ['Olympische Spiele in Griechenland', 0], ['Kreuzzüge', 1], ['Französische Revolution', 2], ['Mauerfall', 3], ['Pest in Europa (1347)', 1], ['Buchdruck', 2, 'Um 1450, Übergang zur Neuzeit.']]],
];
const RE_SORT = [
  ['Welche Religion?', ['Christentum', 'Islam', 'Judentum', 'Buddhismus', 'Hinduismus'], [['Ostern', 0], ['Ramadan', 1], ['Pessach', 2], ['Erleuchtung', 3], ['Diwali', 4], ['Kirche', 0], ['Moschee', 1], ['Synagoge', 2], ['Tempel mit Buddha-Statue', 3], ['Koran', 1], ['Tora', 2], ['Bibel', 0], ['Wiedergeburt und Karma', 4, 'Auch im Buddhismus wichtig.'], ['Ganesha', 4], ['Davidstern', 2]]],
];

/* =====================  Einbau  ===================== */
(function f5Faecher() {
  if (typeof FQ_SUBJECTS === 'undefined' || typeof lsGap !== 'function') return;
  const mk = (list, bank) => list.map(([g, id, icon, name, sub]) => ({ g, id, icon, name, sub, make: ((f) => Object.assign(() => { const q = f(); if (q.opts.some((o) => o.length > 34)) q.long = true; return q; }, { pool: f.pool }))(lsGap(bank[id])) }));
  FQ_SUBJECTS.franzoesisch = { title: 'Französisch', icon: '🇫🇷', color: '#2563eb', grades: [6, 7, 8, 9],
    intro: 'Wörter, Verben, Alltag und Frankreich. Dazu: le oder la, Zeitformen und Sätze bauen.',
    modes: mk([[6, 'basis', '👋', 'Erste Wörter', 'Begrüßen, Zahlen, Tiere'], [7, 'verben', '🔤', 'Verben', 'être, avoir, aller, passé composé'], [7, 'alltag', '🥐', 'Im Alltag', 'Einkaufen, Weg, Wetter'], [8, 'land', '🗼', 'Frankreich', 'Land und Leute']], FR_Q) };
  FQ_SUBJECTS.spanisch = { title: 'Spanisch', icon: '🇪🇸', color: '#dc2626', grades: [7, 8, 9],
    intro: 'Wörter, Verben und Spanien. Dazu: el oder la, ser oder estar und Sätze bauen.',
    modes: mk([[7, 'basis', '👋', 'Erste Wörter', 'Begrüßen, Zahlen, Tiere'], [8, 'verben', '🔤', 'Verben', 'ser, estar, tener, ir'], [9, 'land', '💃', 'Spanien und mehr', 'Kultur, Essen, Länder']], ES_Q) };
  FQ_SUBJECTS.latein = { title: 'Latein', icon: '🏺', color: '#a16207', grades: [6, 7, 8],
    intro: 'Vokabeln, Grammatik und das alte Rom. Dazu: Deklinationen sortieren und römische Zahlen.',
    modes: mk([[6, 'woerter', '📜', 'Vokabeln', 'Grundwortschatz'], [7, 'gramm', '🏛️', 'Grammatik', 'Fälle, Personen, Formen'], [6, 'rom', '⚔️', 'Das alte Rom', 'Kaiser, Götter, Alltag']], LA_Q) };
  FQ_SUBJECTS.kunst = { title: 'Kunst', icon: '🎨', color: '#db2777', grades: [5, 7, 9],
    intro: 'Farben, Künstler und Techniken. Dazu ein Farbmischer, ein Farbkreis-Spiel und Epochen sortieren.',
    modes: mk([[5, 'farbe', '🌈', 'Farbenlehre', 'Grundfarben, Mischen, Kontraste'], [7, 'technik', '✏️', 'Techniken', 'Perspektive, Druck, Collage'], [9, 'kuenstler', '🖼️', 'Berühmte Werke', 'Von da Vinci bis Warhol']], KU_Q) };
  FQ_SUBJECTS.sport = { title: 'Sport', icon: '⚽', color: '#ea580c', grades: [5, 7],
    intro: 'Regeln, Körper und Training. Dazu: Übungen zuordnen und Bewegungsabläufe ordnen.',
    modes: mk([[5, 'regeln', '📏', 'Regeln', 'Fußball, Basketball, Olympia'], [7, 'koerper', '❤️', 'Körper und Training', 'Herz, Muskeln, Fair Play']], SP_Q) };
})();
if (typeof f3Tabs === 'function') {
  f3Tabs('franzoesisch', [['quiz', '📚 Quiz'], ['sort', '🧩 Sortieren'], ['satz', '🔢 Sätze bauen']], 'fr-tabs', { sort: () => f5Sort('fr-sort', 'Französisch sortieren', FR_SORT), satz: () => f5Order('fr-satz', 'Sätze bauen', FR_ORD, 'Wörter') });
  f3Tabs('spanisch', [['quiz', '📚 Quiz'], ['sort', '🧩 Sortieren'], ['satz', '🔢 Sätze bauen']], 'es-tabs', { sort: () => f5Sort('es-sort', 'Spanisch sortieren', ES_SORT), satz: () => f5Order('es-satz', 'Sätze bauen', ES_ORD, 'Wörter') });
  f3Tabs('latein', [['quiz', '📚 Quiz'], ['sort', '🧩 Formen'], ['zahl', 'Ⅻ Römische Zahlen']], 'la-tabs', { sort: () => f5Sort('la-sort', 'Formen bestimmen', LA_SORT), zahl: () => f5Gen('la-zahl', 'Ⅻ Römische Zahlen', '', LA_GEN) });
  f3Tabs('kunst', [['quiz', '📚 Quiz'], ['mix', '🎨 Farbmischer'], ['kreis', '🌈 Farbkreis'], ['sort', '🖼️ Epochen']], 'ku-tabs', { mix: kuMixCard, kreis: () => f5Gen('ku-kreis', '🌈 Farbkreis', '', KU_GEN), sort: () => f5Sort('ku-sort', 'Kunst sortieren', KU_SORT) });
  f3Tabs('sport', [['quiz', '📚 Quiz'], ['sort', '🧩 Zuordnen'], ['ablauf', '🔢 Bewegungsabläufe']], 'spo-tabs', { sort: () => f5Sort('sp-sort', 'Sport zuordnen', SP_SORT), ablauf: () => f5Order('sp-ablauf', 'Bewegungsabläufe', SP_ORD) });
}
// Mehr Bereiche für die vorhandenen Fächer
(function f5MoreTabs() {
  if (typeof F3_REG === 'undefined') return;
  const add = (subj, tabs) => { const R = F3_REG[subj]; if (!R) return; for (const [k, n, f] of tabs) { if (R.TABS.some((t) => t[0] === k)) continue; R.TABS.push([k, n]); R.make[k] = f; } };
  add('physik', [['sort', '🧩 Zuordnen', () => f5Sort('ph-sort', 'Physik zuordnen', PH_SORT)], ['rechnen', '🧮 Rechnen', () => f5Gen('ph-gen', '🧮 Physik rechnen', '', PH_GEN)]]);
  add('politik', [['sort', '🧩 Zuordnen', () => f5Sort('po-sort', 'Politik zuordnen', PO_SORT)], ['ablauf', '🔢 Abläufe', () => f5Order('po-ablauf', 'Wie läuft das ab?', PO_ORD)]]);
  add('informatik', [['zuord', '🧩 Zuordnen', () => f5Sort('if-sort', 'Informatik zuordnen', IF_SORT)]]);
  add('geschichte', [['epoche', '🧩 Epochen', () => f5Sort('ge-sort', 'Epochen zuordnen', GE_SORT)]]);
  add('religion', [['sort', '🧩 Zuordnen', () => f5Sort('re-sort', 'Religionen zuordnen', RE_SORT)]]);
})();
