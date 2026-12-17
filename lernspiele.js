/* NextClassmate – Lernspiele nach Klassenstufen (5 bis 12) für Deutsch, Englisch und Mathe.
   Baut auf faecher.js auf: gleiche Runden (10 Fragen), Punkte und Bestenlisten. */
'use strict';

const LS_R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const lsNum = (x) => (Math.round(x * 1e9) / 1e9).toLocaleString('de-DE', { maximumFractionDigits: 9 });
// 4 verschiedene Antworten: richtige + passende falsche (füllt notfalls mit Nachbarzahlen auf)
function lsOpts(ans, wrongs, fill) {
  const s = [ans];
  for (const w of fq.mix(wrongs)) { if (s.length >= 4) break; if (w != null && w !== '' && !s.includes(w)) s.push(w); }
  let k = 1;
  // Ohne eigene Ersatzliste: in der Antwort die erste Zahl etwas verändern (z. B. 16π → 18π)
  const auto = /\d/.test(ans) ? (j) => ans.replace(/\d+/, (n) => String(Number(n) + (j % 2 ? j : -j) * (Number(n) > 20 ? 2 : 1) || j + 1)) : null;
  while (s.length < 4 && (fill || auto) && k < 40) { const w = (fill || auto)(k++); if (!s.includes(w)) s.push(w); }
  return fq.mix(s);
}
const lsNumOpts = (ans, wrongs, unit = '') => lsOpts(lsNum(ans) + unit, wrongs.map((w) => lsNum(w) + unit), (k) => lsNum(ans + (k % 2 ? k : -k)) + unit);
// Bausteine für Fragen aus einer Liste
const lsGap = (bank, o = {}) => Object.assign(() => { const [t, a, w, info] = fq.pick(bank); return { text: t, ans: a, opts: lsOpts(a, w), info: info || `Richtig ist: ${a}`, en: o.en, pre: o.pre, mark: o.mark }; }, { pool: bank.length });
const lsPair = (bank) => Object.assign(() => { const [ok, bad, why] = fq.pick(bank); return { text: 'Welcher Satz ist richtig?', ans: ok, opts: fq.mix([ok, bad]), info: why, long: true }; }, { pool: bank.length });
const lsClass = (bank, list, o = {}) => Object.assign(() => { const [t, a, info] = fq.pick(bank); return { text: t, ans: a, opts: lsOpts(a, list.filter((x) => x !== a)), info: info || `Richtig ist: ${a}`, pre: o.pre, mark: o.mark, en: o.en }; }, { pool: bank.length });
const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '-': '⁻' };
const sup = (n) => String(n).split('').map((c) => SUP[c] || c).join('');
const sgn = (n, first = false) => (n < 0 ? (first ? '−' : ' − ') + Math.abs(n) : (first ? '' : ' + ') + n);

/* ================= DEUTSCH ================= */
const DE_GROSS = [
  ['Beim Laufen wird mir warm.', 'Beim laufen wird mir warm.', 'Nach „beim“ wird das Verb zum Nomen: groß.'],
  ['Wir haben viel Schönes erlebt.', 'Wir haben viel schönes erlebt.', 'Nach viel, etwas, nichts, alles wird das Adjektiv groß.'],
  ['Am Montag gehen wir schwimmen.', 'Am montag gehen wir Schwimmen.', 'Wochentage sind Nomen, „schwimmen“ ist hier ein Verb.'],
  ['Er kommt heute Abend.', 'Er kommt heute abend.', 'Nach heute, gestern, morgen wird die Tageszeit großgeschrieben.'],
  ['Sie kommt abends nach Hause.', 'Sie kommt Abends nach Hause.', 'Wörter mit -s wie abends, montags sind Adverbien: klein.'],
  ['Ich wünsche dir alles Gute.', 'Ich wünsche dir alles gute.', 'Nach „alles“ wird das Adjektiv zum Nomen.'],
  ['Zum Lesen brauche ich eine Brille.', 'Zum lesen brauche ich eine Brille.', 'Nach „zum“ (zu dem) steht ein Nomen.'],
  ['Wir fahren in die Schweizer Alpen.', 'Wir fahren in die schweizer Alpen.', 'Ableitungen von Ortsnamen auf -er schreibt man groß.'],
  ['Sie spricht gut Englisch.', 'Sie spricht gut englisch.', 'Sprachen als Nomen (Was spricht sie?) schreibt man groß.'],
  ['Ich habe nichts Neues gehört.', 'Ich habe nichts neues gehört.', 'Nach „nichts“ wird das Adjektiv großgeschrieben.'],
  ['Das Rot der Ampel leuchtet.', 'Das rot der Ampel leuchtet.', 'Mit Artikel wird die Farbe zum Nomen.'],
  ["Am Morgen gehe ich joggen.", "Am morgen gehe ich joggen.", "Nach „am“ wird „Morgen“ zum Nomen: groß."],
  ["Heute Abend schauen wir einen Film.", "Heute abend schauen wir einen Film.", "Tageszeiten nach heute, gestern, morgen schreibt man groß."],
  ["Wir gehen montags zum Training.", "Wir gehen Montags zum Training.", "Wochentage mit -s sind Adverbien: klein."],
  ["Das Schwimmen macht mir Spaß.", "Das schwimmen macht mir Spaß.", "Mit Artikel wird das Verb zum Nomen: groß."],
  ["Sie hat etwas Neues gelernt.", "Sie hat etwas neues gelernt.", "Nach „etwas“ wird das Adjektiv zum Nomen: groß."],
  ["Wir fahren in die Schweiz.", "Wir fahren in die schweiz.", "Namen von Ländern schreibt man groß."],
  ["Er kam gestern spät nach Hause.", "Er kam Gestern spät nach Hause.", "„gestern“ ist ein Adverb: klein."],
];
const DE_SATZGLIEDER = ['Subjekt', 'Prädikat', 'Akkusativobjekt', 'Dativobjekt', 'Adverbiale Bestimmung'];
const DE_SATZGLIED = [
  ['*Der Hund* bellt laut.', 'Subjekt'], ['Der Hund *bellt* laut.', 'Prädikat'], ['Lisa liest *ein spannendes Buch*.', 'Akkusativobjekt'],
  ['Ich schenke *meiner Oma* Blumen.', 'Dativobjekt'], ['Wir treffen uns *am Nachmittag*.', 'Adverbiale Bestimmung'], ['*Meine Freunde* spielen Fußball.', 'Subjekt'],
  ['Er hilft *seinem Bruder*.', 'Dativobjekt'], ['Tom sucht *seinen Schlüssel*.', 'Akkusativobjekt'], ['Die Kinder spielen *im Garten*.', 'Adverbiale Bestimmung'],
  ['Morgen *schreiben* wir einen Test.', 'Prädikat'], ['Das Paket gehört *dem Nachbarn*.', 'Dativobjekt'], ['Den Kuchen hat *Mama* gebacken.', 'Subjekt'],
  ['Sie bleibt *wegen des Regens* drinnen.', 'Adverbiale Bestimmung'],
  ["*Meine Schwester* spielt Klavier.", "Subjekt"],
  ["Tom *schenkt* seiner Mutter Blumen.", "Prädikat"],
  ["Tom schenkt *seiner Mutter* Blumen.", "Dativobjekt"],
  ["Tom schenkt seiner Mutter *Blumen*.", "Akkusativobjekt"],
  ["Wir treffen uns *um drei Uhr*.", "Adverbiale Bestimmung"],
  ["*Im Sommer* fahren wir ans Meer.", "Adverbiale Bestimmung"],
  ["Der Lehrer hilft *dem Schüler*.", "Dativobjekt"],
  ["*Die Katze* schläft auf dem Sofa.", "Subjekt"],
];
const DE_ZEITEN = ['Präsens', 'Präteritum', 'Perfekt', 'Plusquamperfekt', 'Futur I'];
const DE_ZEIT = [
  ['Ich spiele Fußball.', 'Präsens'], ['Wir gingen ins Kino.', 'Präteritum'], ['Sie hat ein Buch gelesen.', 'Perfekt'], ['Er hatte schon gegessen.', 'Plusquamperfekt'],
  ['Ich werde dich anrufen.', 'Futur I'], ['Du bist nach Hause gelaufen.', 'Perfekt'], ['Der Zug kam zu spät.', 'Präteritum'], ['Wir waren schon gegangen.', 'Plusquamperfekt'],
  ['Morgen wird es regnen.', 'Futur I'], ['Sie lacht laut.', 'Präsens'], ['Ihr dachtet lange nach.', 'Präteritum'], ['Es hat die ganze Nacht geschneit.', 'Perfekt'],
  ["Morgen werde ich ausschlafen.", "Futur I"],
  ["Er las ein spannendes Buch.", "Präteritum"],
  ["Wir sind nach Hause gelaufen.", "Perfekt"],
  ["Sie hatte den Bus verpasst.", "Plusquamperfekt"],
  ["Die Kinder spielen im Garten.", "Präsens"],
  ["Ich habe meine Hausaufgaben gemacht.", "Perfekt"],
  ["Du wirst das schaffen.", "Futur I"],
  ["Nachdem wir gegessen hatten, gingen wir spazieren. (erster Teil)", "Plusquamperfekt"],
];
const DE_PASSIV = [
  ['Der Hund beißt den Mann.', 'Der Mann wird von dem Hund gebissen.', ['Der Mann wurde von dem Hund gebissen.', 'Der Hund wird von dem Mann gebissen.']],
  ['Die Lehrerin lobt die Schüler.', 'Die Schüler werden von der Lehrerin gelobt.', ['Die Schüler wurden von der Lehrerin gelobt.', 'Die Lehrerin wird von den Schülern gelobt.']],
  ['Der Koch kochte die Suppe.', 'Die Suppe wurde von dem Koch gekocht.', ['Die Suppe wird von dem Koch gekocht.', 'Die Suppe ist von dem Koch gekocht worden.']],
  ['Max repariert das Fahrrad.', 'Das Fahrrad wird von Max repariert.', ['Das Fahrrad wurde von Max repariert.', 'Das Fahrrad ist von Max repariert worden.']],
  ['Die Polizei fing den Dieb.', 'Der Dieb wurde von der Polizei gefangen.', ['Der Dieb wird von der Polizei gefangen.', 'Der Dieb ist von der Polizei gefangen worden.']],
  ['Viele Menschen besuchen das Museum.', 'Das Museum wird von vielen Menschen besucht.', ['Das Museum wurde von vielen Menschen besucht.', 'Das Museum besucht viele Menschen.']],
  ['Der Wind hat den Baum umgeweht.', 'Der Baum ist von dem Wind umgeweht worden.', ['Der Baum wurde von dem Wind umgeweht.', 'Der Baum wird von dem Wind umgeweht.']],
  ['Oma backt einen Kuchen.', 'Ein Kuchen wird von Oma gebacken.', ['Ein Kuchen wurde von Oma gebacken.', 'Ein Kuchen ist von Oma gebacken worden.']],
  ["Die Lehrerin lobt den Schüler.", "Der Schüler wird von der Lehrerin gelobt.", ["Der Schüler wurde von der Lehrerin gelobt.", "Die Lehrerin wird von dem Schüler gelobt.", "Der Schüler ist gelobt."]],
  ["Der Bäcker backte das Brot.", "Das Brot wurde von dem Bäcker gebacken.", ["Das Brot wird von dem Bäcker gebacken.", "Das Brot hat der Bäcker gebacken.", "Der Bäcker wurde gebacken."]],
  ["Die Kinder bemalen die Wand.", "Die Wand wird von den Kindern bemalt.", ["Die Wand wurde von den Kindern bemalt.", "Die Kinder werden bemalt.", "Die Wand ist bemalt worden."]],
  ["Der Hausmeister hat die Tür repariert.", "Die Tür ist von dem Hausmeister repariert worden.", ["Die Tür wurde von dem Hausmeister repariert.", "Die Tür wird repariert.", "Der Hausmeister ist repariert worden."]],
  ["Man schließt die Schule um 17 Uhr.", "Die Schule wird um 17 Uhr geschlossen.", ["Die Schule wurde um 17 Uhr geschlossen.", "Man wird die Schule schließen.", "Die Schule schließt um 17 Uhr."]],
  ["Der Arzt untersuchte das Kind.", "Das Kind wurde von dem Arzt untersucht.", ["Das Kind wird von dem Arzt untersucht.", "Der Arzt wurde untersucht.", "Das Kind hat untersucht."]],
  ["Die Polizei sucht den Dieb.", "Der Dieb wird von der Polizei gesucht.", ["Der Dieb wurde von der Polizei gesucht.", "Die Polizei wird gesucht.", "Der Dieb sucht die Polizei."]],
];
const DE_REDE = [
  ['Sie sagte: „Ich komme morgen.“', 'Sie sagte „Ich komme morgen.“', 'Vor der wörtlichen Rede steht ein Doppelpunkt.'],
  ['„Ich komme morgen“, sagte sie.', '„Ich komme morgen.“, sagte sie.', 'Folgt der Begleitsatz, fällt der Punkt weg und es kommt ein Komma.'],
  ['„Kommst du mit?“, fragte er.', '„Kommst du mit“? fragte er.', 'Frage- und Ausrufezeichen bleiben in den Anführungszeichen, danach ein Komma.'],
  ['„Ich glaube“, sagte Tim, „dass es regnet.“', '„Ich glaube, sagte Tim, dass es regnet.“', 'Ein eingeschobener Begleitsatz steht außerhalb der Anführungszeichen, mit Kommas.'],
  ['Mama rief: „Das Essen ist fertig!“', 'Mama rief, „Das Essen ist fertig!“', 'Vor der wörtlichen Rede: Doppelpunkt, kein Komma.'],
  ['„Pass auf!“, rief der Trainer.', '„Pass auf!“ rief der Trainer.', 'Nach den Anführungszeichen kommt ein Komma, auch nach „!“.'],
  ['Er fragte: „Wie spät ist es?“', 'Er fragte: „Wie spät ist es“?', 'Das Fragezeichen gehört zur wörtlichen Rede, also in die Anführungszeichen.'],
  ["„Ich komme gleich“, rief Mia.", "„Ich komme gleich“ rief Mia.", "Nach der wörtlichen Rede folgt ein Komma vor dem Begleitsatz."],
  ["„Kommst du mit?“, fragte Ben.", "„Kommst du mit?“ fragte Ben.", "Auch nach Frage- oder Ausrufezeichen steht ein Komma."],
  ["Der Lehrer sagte: „Packt eure Sachen ein.“", "Der Lehrer sagte, „Packt eure Sachen ein.“", "Vor der wörtlichen Rede steht ein Doppelpunkt."],
  ["„Morgen“, sagte Oma, „backen wir Kekse.“", "„Morgen“ sagte Oma „backen wir Kekse.“", "Ein eingeschobener Begleitsatz wird von Kommas eingeschlossen."],
  ["Lena rief: „Pass auf!“", "Lena rief „Pass auf!“", "Der Doppelpunkt kündigt die wörtliche Rede an."],
  ["„Das ist toll!“, freute sich Tim.", "„Das ist toll“! freute sich Tim.", "Das Ausrufezeichen gehört in die Anführungszeichen."],
  ["„Wir gewinnen“, sagte der Trainer.", "„Wir gewinnen.“, sagte der Trainer.", "Der Punkt der wörtlichen Rede entfällt, wenn der Begleitsatz folgt."],
];
const DE_KONJ1 = [
  ['Er sagt: „Ich bin krank.“ → Er sagt, er ___ krank.', 'sei', ['ist', 'wäre', 'war']],
  ['Sie sagt: „Ich habe Hunger.“ → Sie sagt, sie ___ Hunger.', 'habe', ['hat', 'hätte', 'hatte']],
  ['Tim sagt: „Ich komme später.“ → Tim sagt, er ___ später.', 'komme', ['kommt', 'käme', 'kam']],
  ['Lea erklärt: „Ich kann nicht schwimmen.“ → Lea erklärt, sie ___ nicht schwimmen.', 'könne', ['kann', 'konnte', 'konnten']],
  ['Der Lehrer sagt: „Der Test wird leicht.“ → Der Lehrer sagt, der Test ___ leicht.', 'werde', ['wird', 'wurde', 'werden']],
  ['Ben meint: „Ich weiß die Antwort.“ → Ben meint, er ___ die Antwort.', 'wisse', ['weiß', 'wusste', 'wissen']],
  ['Sie sagt: „Ich muss gehen.“ → Sie sagt, sie ___ gehen.', 'müsse', ['muss', 'musste', 'müssen']],
  ['Er behauptet: „Ich gehe oft joggen.“ → Er behauptet, er ___ oft joggen.', 'gehe', ['geht', 'ging', 'gegangen']],
  ["Sie sagt: „Ich habe keine Zeit.“ → Sie sagt, sie ___ keine Zeit.", "habe", ["hat", "hätte", "hatte"]],
  ["Er sagt: „Ich kann schwimmen.“ → Er sagt, er ___ schwimmen.", "könne", ["kann", "könnte", "konnte"]],
  ["Der Minister erklärt: „Wir werden helfen.“ → Er erklärt, man ___ helfen.", "werde", ["wird", "würde", "wurde"]],
  ["Lisa sagt: „Ich will Ärztin werden.“ → Lisa sagt, sie ___ Ärztin werden.", "wolle", ["will", "wollte", "würde"]],
  ["Tom meint: „Das Spiel ist spannend.“ → Tom meint, das Spiel ___ spannend.", "sei", ["ist", "wäre", "war"]],
  ["Sie behauptet: „Ich weiß es.“ → Sie behauptet, sie ___ es.", "wisse", ["weiß", "wüsste", "wusste"]],
  ["Er sagt: „Ich muss los.“ → Er sagt, er ___ los.", "müsse", ["muss", "müsste", "musste"]],
  ["Die Zeitung schreibt: „Der Täter kommt aus Berlin.“ → Der Täter ___ aus Berlin.", "komme", ["kommt", "käme", "kam"]],
];
const DE_SATZARTEN = ['Relativsatz', 'Konjunktionalsatz', 'indirekter Fragesatz', 'Hauptsatz'];
const DE_NEBENSATZ = [
  ['Das ist der Junge, *der neben mir wohnt*.', 'Relativsatz'], ['Ich bleibe zu Hause, *weil ich krank bin*.', 'Konjunktionalsatz'],
  ['Ich weiß nicht, *ob sie kommt*.', 'indirekter Fragesatz'], ['*Wir gehen ins Kino*, obwohl es spät ist.', 'Hauptsatz'],
  ['Das Buch, *das ich lese*, ist spannend.', 'Relativsatz'], ['Er fragt, *wann der Bus kommt*.', 'indirekter Fragesatz'],
  ['*Als es dunkel wurde*, gingen wir heim.', 'Konjunktionalsatz'], ['Sie hofft, *dass alles klappt*.', 'Konjunktionalsatz'],
  ['Kennst du die Frau, *die dort steht*?', 'Relativsatz'], ['Ich frage mich, *warum er lacht*.', 'indirekter Fragesatz'], ['Weil es regnet, *bleiben wir drinnen*.', 'Hauptsatz'],
  ["Ich frage mich, *ob es morgen regnet*.", "indirekter Fragesatz"],
  ["Sie weiß nicht, *wann der Zug kommt*.", "indirekter Fragesatz"],
  ["*Obwohl es kalt ist*, gehen wir raus.", "Konjunktionalsatz"],
  ["Das ist das Haus, *in dem ich wohne*.", "Relativsatz"],
  ["*Ich lese gern Comics.*", "Hauptsatz"],
  ["Er lacht, *wenn er sich freut*.", "Konjunktionalsatz"],
  ["Die Frau, *die dort steht*, ist meine Tante.", "Relativsatz"],
  ["Weißt du, *wer das gemacht hat*?", "indirekter Fragesatz"],
];
const DE_FREMDW = [
  ['ambivalent', 'zwiespältig', ['eindeutig', 'gleichgültig', 'begeistert']], ['Konsens', 'Übereinstimmung', ['Streit', 'Vorschlag', 'Mehrheit']],
  ['plausibel', 'einleuchtend', ['unglaubwürdig', 'kompliziert', 'zufällig']], ['Prognose', 'Vorhersage', ['Rückblick', 'Behauptung', 'Beweis']],
  ['subjektiv', 'persönlich gefärbt', ['sachlich', 'allgemein gültig', 'wissenschaftlich']], ['Initiative', 'Anstoß, erster Schritt', ['Abschluss', 'Verbot', 'Wiederholung']],
  ['akzeptieren', 'annehmen', ['ablehnen', 'vergessen', 'übertreiben']], ['Resümee', 'Zusammenfassung', ['Einleitung', 'Frage', 'Gegenargument']],
  ['explizit', 'ausdrücklich', ['angedeutet', 'versteckt', 'ungefähr']], ['relevant', 'bedeutsam', ['unwichtig', 'veraltet', 'geheim']],
  ['ignorieren', 'nicht beachten', ['loben', 'genau prüfen', 'erklären']], ['Hypothese', 'Annahme', ['Tatsache', 'Gesetz', 'Ergebnis']],
  ["Kompetenz", "Fähigkeit, Können", ["Wettbewerb", "Beschwerde", "Zufall"]],
  ["tolerant", "duldsam, offen gegenüber anderen", ["streng", "ängstlich", "neugierig"]],
  ["Dilemma", "Zwangslage zwischen zwei schlechten Möglichkeiten", ["Lösung", "Streit", "Glücksfall"]],
].map(([w, a, x]) => [`Was bedeutet „${w}“?`, a, x]);
const DE_STILE = ['Metapher', 'Vergleich', 'Personifikation', 'Alliteration', 'Anapher', 'rhetorische Frage', 'Hyperbel', 'Ironie'];
const DE_STIL = [
  ['„Er ist ein Fels in der Brandung.“', 'Metapher'], ['„Sie ist schnell wie der Wind.“', 'Vergleich'], ['„Die Sonne lacht vom Himmel.“', 'Personifikation'],
  ['„Milch macht müde Männer munter.“', 'Alliteration'], ['„Ich will lernen. Ich will wachsen. Ich will siegen.“', 'Anapher'], ['„Wer will schon verlieren?“', 'rhetorische Frage'],
  ['„Ich habe dir das schon tausendmal gesagt!“', 'Hyperbel'], ['„Na toll, schon wieder Regen. Super Wetter!“', 'Ironie'], ['„ein Meer von Gefühlen“', 'Metapher'],
  ['„Der Wind flüstert in den Bäumen.“', 'Personifikation'], ['„Seine Augen leuchteten wie Sterne.“', 'Vergleich'], ['„Ich sterbe vor Langeweile.“', 'Hyperbel'], ['„mit Kind und Kegel“', 'Alliteration'],
  ["„Milch macht müde Männer munter.“", "Alliteration"],
  ["„Ich habe dir schon tausendmal gesagt …“", "Hyperbel"],
  ["„Wer will schon Hausaufgaben?“", "rhetorische Frage"],
  ["„Der Wind flüsterte in den Bäumen.“", "Personifikation"],
  ["„Er hat ein Herz aus Stein.“", "Metapher"],
  ["„Super, jetzt regnet es auch noch!“ (bei schlechter Laune)", "Ironie"],
  ["„Sie ist so stark wie ein Bär.“", "Vergleich"],
];
const DE_KONJ2 = [
  ['Wenn ich Zeit ___, würde ich mitkommen.', 'hätte', ['habe', 'hatte', 'hat']], ['Wenn er reich ___, würde er die Welt bereisen.', 'wäre', ['sei', 'war', 'ist']],
  ['Wenn wir schneller ___, würden wir gewinnen.', 'liefen', ['laufen', 'lief', 'gelaufen']], ['Wenn du mich fragen ___, würde ich dir helfen.', 'würdest', ['wirst', 'wurdest', 'werdest']],
  ['Wenn sie das ___, wäre sie froh.', 'wüsste', ['weiß', 'wusste', 'wisse']], ['Ich ___ dir helfen, wenn ich könnte.', 'würde', ['werde', 'wurde', 'wird']],
  ['Wenn es nicht ___, gingen wir raus.', 'regnete', ['regnet', 'regne', 'geregnet']], ['An deiner Stelle ___ ich früher losgehen.', 'würde', ['werde', 'wurde', 'wird']],
  ["Wenn ich fliegen ___, würde ich zu dir kommen.", "könnte", ["kann", "konnte", "könne"]],
  ["Wenn wir mehr Geld ___, würden wir ein Haus kaufen.", "hätten", ["haben", "hatten", "haben würden"]],
  ["Ich ___ gern ein Eis.", "hätte", ["habe", "hatte", "hat"]],
  ["Wenn sie hier ___, wäre alles leichter.", "wäre", ["ist", "sei", "war"]],
  ["Wenn du früher ___, hättest du den Bus erwischt.", "aufgestanden wärst", ["aufgestanden bist", "aufstehst", "aufgestanden warst"]],
  ["___ du mir bitte helfen?", "Könntest", ["Kannst nicht", "Konntest", "Könnest"]],
  ["An deiner Stelle ___ ich das nicht tun.", "würde", ["werde", "wurde", "wird"]],
  ["Wenn er Zeit gehabt ___, wäre er gekommen.", "hätte", ["hat", "hatte", "habe"]],
];
const DE_TEXTSORTEN = ['Inhaltsangabe', 'Erörterung', 'Bericht', 'Kommentar', 'Charakterisierung', 'Interpretation', 'Beschreibung', 'Erzählung'];
const DE_TEXTSORTE = [
  ['Fasst einen Text sachlich im Präsens zusammen, ohne wörtliche Rede.', 'Inhaltsangabe'], ['Wägt Pro- und Kontra-Argumente zu einer Frage ab.', 'Erörterung'],
  ['Informiert sachlich im Präteritum über ein Ereignis (W-Fragen).', 'Bericht'], ['Gibt in der Zeitung eine persönliche Meinung zu einem Thema.', 'Kommentar'],
  ['Stellt Aussehen, Verhalten und Eigenschaften einer Figur dar.', 'Charakterisierung'], ['Deutet einen Text und belegt die Deutung mit Zitaten.', 'Interpretation'],
  ['Stellt einen Gegenstand oder Weg genau und sachlich dar.', 'Beschreibung'], ['Erzählt spannend eine erfundene oder erlebte Geschichte.', 'Erzählung'],
  ["Beschreibt Eigenschaften, Verhalten und Entwicklung einer Figur.", "Charakterisierung"],
  ["Informiert sachlich und knapp über ein Ereignis (W-Fragen).", "Bericht"],
  ["Deutet einen literarischen Text und belegt die Deutung am Text.", "Interpretation"],
  ["Erzählt ein spannendes Erlebnis mit Höhepunkt.", "Erzählung"],
  ["Stellt die persönliche Meinung eines Journalisten zu einem Thema dar.", "Kommentar"],
  ["Gibt genau wieder, wie ein Gegenstand oder Weg aussieht.", "Beschreibung"],
  ["Wird im Präsens geschrieben und enthält keine eigene Wertung des Inhalts.", "Inhaltsangabe"],
  ["Endet mit einem begründeten Fazit nach Pro und Kontra.", "Erörterung"],
];
const DE_EPOCHEN = ['Barock', 'Aufklärung', 'Sturm und Drang', 'Klassik', 'Romantik', 'Realismus', 'Naturalismus', 'Expressionismus', 'Nachkriegsliteratur'];
const DE_EPOCHE = [
  ['Goethe: „Die Leiden des jungen Werthers“ (1774)', 'Sturm und Drang'], ['Lessing: „Nathan der Weise“ (1779)', 'Aufklärung'], ['Schiller: „Die Räuber“ (1781)', 'Sturm und Drang'],
  ['Goethe: „Iphigenie auf Tauris“ (1787)', 'Klassik'], ['Eichendorff: „Aus dem Leben eines Taugenichts“ (1826)', 'Romantik'], ['Fontane: „Effi Briest“ (1895)', 'Realismus'],
  ['Hauptmann: „Die Weber“ (1892)', 'Naturalismus'], ['Gryphius: „Es ist alles eitel“ (1637)', 'Barock'], ['Heym: „Der Gott der Stadt“ (1910)', 'Expressionismus'],
  ['Novalis: „Hymnen an die Nacht“ (1800)', 'Romantik'], ['Schiller: „Wilhelm Tell“ (1804)', 'Klassik'], ['Borchert: „Draußen vor der Tür“ (1947)', 'Nachkriegsliteratur'],
  ["Eichendorff: „Mondnacht“ (1837)", "Romantik"],
  ["Gerhart Hauptmann: „Die Weber“ (1892)", "Naturalismus"],
  ["Theodor Fontane: „Effi Briest“ (1895)", "Realismus"],
  ["Andreas Gryphius: „Es ist alles eitel“ (1637)", "Barock"],
  ["Georg Heym: „Der Gott der Stadt“ (1910)", "Expressionismus"],
  ["Wolfgang Borchert: „Draußen vor der Tür“ (1947)", "Nachkriegsliteratur"],
  ["Goethe: „Prometheus“ (1774)", "Sturm und Drang"],
];
const DE_ARGS = ['Faktenargument', 'Autoritätsargument', 'Normatives Argument', 'Analogieargument', 'Erfahrungsargument'];
const DE_ARG = [
  ['„Laut einer Studie schlafen viele Jugendliche zu wenig.“', 'Faktenargument'], ['„Ein bekannter Kinderarzt sagt, dass Schlaf wichtig ist.“', 'Autoritätsargument'],
  ['„Jeder Mensch hat das Recht auf freie Meinung.“', 'Normatives Argument'], ['„Wie ein Motor Pausen braucht, braucht auch das Gehirn Erholung.“', 'Analogieargument'],
  ['„Ich habe selbst gemerkt, dass ich ausgeruht besser lerne.“', 'Erfahrungsargument'], ['„Messungen zeigen, dass Autos mehr CO₂ ausstoßen als Fahrräder.“', 'Faktenargument'],
  ['„Eine Professorin für Medizin warnt vor zu viel Zucker.“', 'Autoritätsargument'], ['„Meine Schwester hat mit Karteikarten super gelernt.“', 'Erfahrungsargument'],
  ['„So wie Sportler trainieren, müssen auch Musiker täglich üben.“', 'Analogieargument'], ['„Niemand darf wegen seiner Herkunft benachteiligt werden.“', 'Normatives Argument'],
  ["„Ich selbst war nach dem Sport immer konzentrierter.“", "Erfahrungsargument"],
  ["„Alle Menschen haben ein Recht auf Bildung.“", "Normatives Argument"],
  ["„Wie ein Auto Benzin braucht, braucht der Körper gesundes Essen.“", "Analogieargument"],
  ["„Laut Statistik nutzen 95 % der Jugendlichen ein Handy.“", "Faktenargument"],
  ["„Die Weltgesundheitsorganisation empfiehlt täglich eine Stunde Bewegung.“", "Autoritätsargument"],
  ["„Jeder sollte fair behandelt werden, das gebietet der Anstand.“", "Normatives Argument"],
  ["„Meine Klasse hat bei der Projektwoche viel gelernt.“", "Erfahrungsargument"],
  ["„Eine Nobelpreisträgerin warnt vor dem Klimawandel.“", "Autoritätsargument"],
];
const DE_INFKOMMA = [
  ['Sie hat keine Lust, Hausaufgaben zu machen.', 'Sie hat keine Lust Hausaufgaben zu machen.', 'Hängt die Infinitivgruppe von einem Nomen ab (Lust), steht ein Komma.'],
  ['Er ging los, ohne sich zu verabschieden.', 'Er ging los ohne sich zu verabschieden.', 'Bei um, ohne, statt, anstatt, außer, als + zu steht immer ein Komma.'],
  ['Wir fahren in die Stadt, um einzukaufen.', 'Wir fahren in die Stadt um einzukaufen.', 'Bei „um … zu“ steht immer ein Komma.'],
  ['Es ist wichtig, genug zu trinken.', 'Es ist wichtig genug zu trinken.', 'Ein Verweiswort (es) kündigt die Gruppe an: Komma.'],
  ['Ich freue mich darauf, dich zu sehen.', 'Ich freue mich darauf dich zu sehen.', 'Das Verweiswort „darauf“ verlangt ein Komma.'],
  ['Statt zu lernen, spielte er am Handy.', 'Statt zu lernen spielte er am Handy.', 'Bei „statt … zu“ steht immer ein Komma.'],
  ['Der Plan, früher aufzustehen, hat geklappt.', 'Der Plan früher aufzustehen hat geklappt.', 'Die Gruppe hängt vom Nomen „Plan“ ab und wird eingeschlossen.'],
  ["Er ging, ohne sich zu verabschieden.", "Er ging ohne sich zu verabschieden.", "Nach „ohne … zu“ steht immer ein Komma."],
  ["Sie lernt, um eine gute Note zu bekommen.", "Sie lernt um eine gute Note zu bekommen.", "Bei „um … zu“ steht immer ein Komma."],
  ["Statt zu lernen, spielte er.", "Statt zu lernen spielte er.", "Bei „statt … zu“ steht immer ein Komma."],
  ["Es ist schön, Ferien zu haben.", "Es ist schön Ferien zu haben.", "Weist „es“ auf die Infinitivgruppe hin, steht ein Komma."],
  ["Er hatte die Idee, ein Fest zu feiern.", "Er hatte die Idee ein Fest zu feiern.", "Hängt die Infinitivgruppe von einem Nomen ab, steht ein Komma."],
  ["Anstatt zu helfen, schaute sie zu.", "Anstatt zu helfen schaute sie zu.", "Bei „anstatt … zu“ steht immer ein Komma."],
  ["Wir beschlossen, früher loszufahren.", "Wir beschlossen früher loszufahren.", "Das Komma ist hier erlaubt und empfohlen, um Missverständnisse zu vermeiden."],
];
const DE_STIL2 = [
  ['„Die Kunst ist lang, und kurz ist unser Leben.“', 'Chiasmus', ['Klimax', 'Euphemismus', 'Oxymoron']],
  ['„Er weinte, er schrie, er tobte vor Wut.“', 'Klimax', ['Chiasmus', 'Euphemismus', 'Oxymoron']],
  ['„Der Tag ist hell, die Nacht ist finster.“', 'Antithese', ['Chiasmus', 'Klimax', 'Euphemismus']],
  ['„Er ist von uns gegangen.“ (für: gestorben)', 'Euphemismus', ['Oxymoron', 'Antithese', 'Ellipse']],
  ['„bittersüß“', 'Oxymoron', ['Euphemismus', 'Klimax', 'Ellipse']], ['„Ende gut, alles gut.“', 'Ellipse', ['Oxymoron', 'Chiasmus', 'Euphemismus']],
  ['„Ich weiß, dass ich nichts weiß.“', 'Paradoxon', ['Ellipse', 'Klimax', 'Euphemismus']], ['„Wir sind jung, wir sind stark, wir sind frei.“', 'Parallelismus', ['Chiasmus', 'Oxymoron', 'Euphemismus']],
  ['„Je früher, desto besser.“', 'Ellipse', ['Chiasmus', 'Oxymoron', 'Paradoxon']], ['„freigesetzt“ (für: entlassen)', 'Euphemismus', ['Paradoxon', 'Ellipse', 'Chiasmus']],
  ['„Krieg und Frieden“', 'Antithese', ['Klimax', 'Euphemismus', 'Ellipse']],
  ["„bittersüß“, „alter Knabe“", "Oxymoron", ["Chiasmus", "Klimax", "Ellipse"]],
  ["„Er war gut, besser, der Beste.“ (Steigerung)", "Klimax", ["Oxymoron", "Euphemismus", "Antithese"]],
  ["„entschlafen“ statt „sterben“", "Euphemismus", ["Hyperbel", "Litotes", "Metonymie"]],
  ["„Je früher, desto besser.“ (Satz ohne Verb)", "Ellipse", ["Anapher", "Parallelismus", "Klimax"]],
  ["„Das ist nicht schlecht.“ (für „gut“)", "Litotes", ["Ironie", "Euphemismus", "Oxymoron"]],
  ["„Ganz Berlin feierte.“ (Ort für Menschen)", "Metonymie", ["Metapher", "Personifikation", "Synekdoche"]],
  ["„Der Tag ist hell, die Nacht ist dunkel.“ (Gegensatz)", "Antithese", ["Chiasmus", "Klimax", "Ellipse"]],
  ["„Ich kam, ich sah, ich siegte.“ (gleicher Satzbau)", "Parallelismus", ["Chiasmus", "Oxymoron", "Litotes"]],
].map(([t, a, w]) => [`Welches Stilmittel ist das? ${t}`, a, w]);
const DE_AUTOREN = [
  ['Faust', 'Johann Wolfgang von Goethe'], ['Die Räuber', 'Friedrich Schiller'], ['Nathan der Weise', 'Gotthold Ephraim Lessing'], ['Woyzeck', 'Georg Büchner'],
  ['Der Prozess', 'Franz Kafka'], ['Effi Briest', 'Theodor Fontane'], ['Der Schimmelreiter', 'Theodor Storm'], ['Die Physiker', 'Friedrich Dürrenmatt'],
  ['Andorra', 'Max Frisch'], ['Die Blechtrommel', 'Günter Grass'], ['Der Sandmann', 'E. T. A. Hoffmann'], ['Emilia Galotti', 'Gotthold Ephraim Lessing'],
  ['Kabale und Liebe', 'Friedrich Schiller'], ['Der Besuch der alten Dame', 'Friedrich Dürrenmatt'], ['Homo faber', 'Max Frisch'], ['Die Verwandlung', 'Franz Kafka'],
];
const DE_AUTOR_Q = () => { const [w, a] = fq.pick(DE_AUTOREN); return { text: `Wer schrieb „${w}“?`, ans: a, opts: lsOpts(a, [...new Set(DE_AUTOREN.map((x) => x[1]))].filter((x) => x !== a)), info: `„${w}“ ist von ${a}.` }; };
const DE_METRUM = [
  ['Betonung x X x X (unbetont, betont), z. B. „Ver-ˈstand“', 'Jambus', ['Trochäus', 'Daktylus', 'Anapäst']],
  ['Betonung X x X x (betont, unbetont), z. B. „ˈSon-ne“', 'Trochäus', ['Jambus', 'Daktylus', 'Anapäst']],
  ['Betonung X x x (betont, unbetont, unbetont), z. B. „ˈKö-ni-gin“', 'Daktylus', ['Jambus', 'Trochäus', 'Anapäst']],
  ['Betonung x x X (unbetont, unbetont, betont), z. B. „Pa-ra-ˈdies“', 'Anapäst', ['Jambus', 'Trochäus', 'Daktylus']],
  ['Reimschema aabb', 'Paarreim', ['Kreuzreim', 'umarmender Reim', 'Schweifreim']], ['Reimschema abab', 'Kreuzreim', ['Paarreim', 'umarmender Reim', 'Schweifreim']],
  ['Reimschema abba', 'umarmender Reim', ['Paarreim', 'Kreuzreim', 'Schweifreim']], ['Reimschema aabccb', 'Schweifreim', ['Paarreim', 'Kreuzreim', 'umarmender Reim']],
  ['Gedicht aus 14 Versen: zwei Quartette und zwei Terzette', 'Sonett', ['Ballade', 'Ode', 'Haiku']],
  ['Erzählendes Gedicht mit spannender Handlung, z. B. „Erlkönig“', 'Ballade', ['Sonett', 'Elegie', 'Haiku']],
  ["Betonung X x (betont, unbetont), z. B. „ˈSon-ne“", "Trochäus", ["Jambus", "Daktylus", "Anapäst"]],
  ["Betonung X x x, z. B. „ˈKö-ni-ge“", "Daktylus", ["Anapäst", "Jambus", "Trochäus"]],
  ["Satz läuft über das Versende hinaus in den nächsten Vers", "Enjambement", ["Zäsur", "Kadenz", "Refrain"]],
  ["Erzählendes Gedicht mit spannender Handlung, z. B. „Der Erlkönig“", "Ballade", ["Sonett", "Elegie", "Ode"]],
];
const DE_EPOCHE2 = [
  ['„Habe Mut, dich deines eigenen Verstandes zu bedienen!“ (Kant)', 'Aufklärung'], ['Gefühl, Genie und Rebellion gegen starre Regeln', 'Sturm und Drang'],
  ['Harmonie, Humanität und Vorbild Antike', 'Klassik'], ['Sehnsucht, Nacht, Natur und das Unendliche – Symbol: die blaue Blume', 'Romantik'],
  ['Vanitas: Alles ist vergänglich – „Memento mori“', 'Barock'], ['Genaue Abbildung der Wirklichkeit, Elend, Dialekt, „Sekundenstil“', 'Naturalismus'],
  ['Großstadt, Kriegsangst, Ich-Zerfall, grelle Bilder', 'Expressionismus'], ['Die bürgerliche Welt wird glaubwürdig, aber „verklärt“ dargestellt', 'Realismus'],
  ['Trümmerliteratur und „Kahlschlag“ nach 1945', 'Nachkriegsliteratur'],
  ["Sehnsucht, Nacht, Natur, Fernweh und das Wunderbare", "Romantik"],
  ["Harmonie, Humanität und Orientierung an der Antike", "Klassik"],
  ["Genaue Darstellung des Elends, Sekundenstil, Dialekt", "Naturalismus"],
  ["Vergänglichkeit, „Memento mori“, Krieg und Tod", "Barock"],
  ["Großstadt, Zerfall, Weltkrieg, Schrei-Stil", "Expressionismus"],
  ["Trümmerliteratur, Kahlschlag, einfache Sprache nach 1945", "Nachkriegsliteratur"],
  ["Bürgerliches Leben wirklichkeitsnah, aber verklärt dargestellt", "Realismus"],
  ["Vernunft, Toleranz und Erziehung des Menschen", "Aufklärung"],
].map(([t, a]) => [`Welche Epoche passt? ${t}`, a]);
const DE_KOMMU = [
  ['Schulz von Thun: Jede Nachricht hat Sachinhalt, Selbstoffenbarung, Beziehung und …', 'Appell', ['Ausdruck', 'Darstellung', 'Information']],
  ['„Man kann nicht nicht kommunizieren.“ Von wem stammt dieses Axiom?', 'Paul Watzlawick', ['Friedemann Schulz von Thun', 'Karl Bühler', 'Sigmund Freud']],
  ['Das Organon-Modell (Ausdruck, Appell, Darstellung) stammt von …', 'Karl Bühler', ['Paul Watzlawick', 'Friedemann Schulz von Thun', 'Sigmund Freud']],
  ['„Die Ampel ist grün.“ Die Beifahrerin meint: Fahr endlich! Welche Seite ist das?', 'Appell', ['Sachinhalt', 'Selbstoffenbarung', 'Beziehung']],
  ['Was zeigt bei Schulz von Thun die Beziehungsseite?', 'Was ich von dir halte', ['Worüber ich informiere', 'Was ich von mir zeige', 'Wozu ich dich bringen will']],
  ['Watzlawick: Jede Kommunikation hat einen Inhalts- und einen …', 'Beziehungsaspekt', ['Appellaspekt', 'Ausdrucksaspekt', 'Sachaspekt']],
  ['Symmetrische Kommunikation heißt …', 'Die Partner sind gleichgestellt', ['Einer ist überlegen', 'Es wird nur geschwiegen', 'Es geht nur um Fakten']],
  ['Komplementäre Kommunikation heißt …', 'Die Partner ergänzen sich (z. B. Lehrer und Schüler)', ['Die Partner sind gleichgestellt', 'Niemand redet', 'Es geht nur um Fakten']],
  ["Watzlawick: „Man kann nicht nicht …“", "kommunizieren", ["schweigen", "zuhören", "streiten"]],
  ["Wie heißen nach Schulz von Thun die vier „Ohren“ des Empfängers zusammen?", "Vier-Ohren-Modell", ["Eisbergmodell", "Sender-Empfänger-Modell allein", "Organon-Modell"]],
  ["Was beschreibt das Eisbergmodell?", "Der größte Teil der Kommunikation liegt unter der Oberfläche (Gefühle)", ["Kommunikation im Winter", "Nur Sachinformationen zählen", "Gespräche unter Wasser"]],
  ["Was ist symmetrische Kommunikation nach Watzlawick?", "Die Partner sind gleichgestellt", ["Einer ist überlegen", "Niemand spricht", "Nur einer spricht"]],
  ["Was ist nonverbale Kommunikation?", "Verständigung durch Mimik, Gestik und Körpersprache", ["Telefonieren", "Briefe schreiben", "Laut sprechen"]],
  ["Welches Modell beschreibt Sender, Nachricht und Empfänger?", "Das Sender-Empfänger-Modell", ["Das Vier-Ohren-Modell", "Das Eisbergmodell", "Das Stufenmodell"]],
  ["Was ist aktives Zuhören?", "Aufmerksam zuhören und das Gehörte in eigenen Worten wiedergeben", ["Laut dazwischenreden", "Nebenbei aufs Handy schauen", "Schnell das Thema wechseln"]],
];
const DE_ERZAEHL = [
  ['„Ob er das schaffen würde? Morgen war der große Tag.“ (Gedanken, 3. Person, Präteritum)', 'erlebte Rede', ['innerer Monolog', 'direkte Rede', 'auktorialer Erzähler']],
  ['„Ich schaffe das nicht. Morgen ist der große Tag. Warum ich?“ (Gedanken, 1. Person, Präsens)', 'innerer Monolog', ['erlebte Rede', 'indirekte Rede', 'auktorialer Erzähler']],
  ['Der Erzähler weiß alles, kennt die Gedanken aller Figuren und kommentiert.', 'auktorialer Erzähler', ['personaler Erzähler', 'Ich-Erzähler', 'neutraler Erzähler']],
  ['Erzählt in der 3. Person aus der Sicht einer Figur und weiß nur, was sie weiß.', 'personaler Erzähler', ['auktorialer Erzähler', 'Ich-Erzähler', 'neutraler Erzähler']],
  ['Wie eine Kamera: nur was man sieht und hört, keine Gedanken.', 'neutraler Erzähler', ['auktorialer Erzähler', 'personaler Erzähler', 'Ich-Erzähler']],
  ['Die Erzählzeit ist kürzer als die erzählte Zeit („Jahre vergingen.“)', 'Zeitraffung', ['Zeitdehnung', 'zeitdeckendes Erzählen', 'Rückblende']],
  ['Die Erzählzeit ist länger als die erzählte Zeit (eine Sekunde auf einer Seite)', 'Zeitdehnung', ['Zeitraffung', 'Vorausdeutung', 'zeitdeckendes Erzählen']],
  ['Ein früheres Ereignis wird nachträglich erzählt.', 'Rückblende', ['Vorausdeutung', 'Zeitraffung', 'Zeitdehnung']],
  ["Der Erzähler weiß alles, auch Gedanken aller Figuren.", "auktorialer Erzähler", ["personaler Erzähler", "Ich-Erzähler", "neutraler Erzähler"]],
  ["Erzählt wird aus der Sicht einer Figur in der 3. Person.", "personaler Erzähler", ["auktorialer Erzähler", "Ich-Erzähler", "neutraler Erzähler"]],
  ["Die Erzählzeit ist kürzer als die erzählte Zeit.", "Zeitraffung", ["Zeitdehnung", "Zeitdeckung", "Rückblende"]],
  ["„Ich muss hier weg, sofort, keiner darf mich sehen.“ (Gedanken, 1. Person, Präsens)", "innerer Monolog", ["erlebte Rede", "direkte Rede", "indirekte Rede"]],
  ["Erzählzeit und erzählte Zeit sind etwa gleich lang (z. B. Dialog).", "Zeitdeckung", ["Zeitraffung", "Zeitdehnung", "Rückblende"]],
  ["Der Erzähler berichtet nur Äußeres, wie eine Kamera.", "neutraler Erzähler", ["auktorialer Erzähler", "personaler Erzähler", "Ich-Erzähler"]],
  ["Die Erzählzeit ist länger als die erzählte Zeit (z. B. Zeitlupe).", "Zeitdehnung", ["Zeitraffung", "Zeitdeckung", "Vorausdeutung"]],
];

/* ================= ENGLISCH ================= */
const EN_WORDLIST = {
  days: [['Montag', 'Monday'], ['Dienstag', 'Tuesday'], ['Mittwoch', 'Wednesday'], ['Donnerstag', 'Thursday'], ['Freitag', 'Friday'], ['Samstag', 'Saturday'], ['Sonntag', 'Sunday']],
  months: [['Januar', 'January'], ['Februar', 'February'], ['März', 'March'], ['Mai', 'May'], ['Juni', 'June'], ['Juli', 'July'], ['Oktober', 'October'], ['Dezember', 'December']],
  colours: [['rot', 'red'], ['grün', 'green'], ['gelb', 'yellow'], ['braun', 'brown'], ['lila', 'purple'], ['grau', 'grey'], ['orange', 'orange'], ['schwarz', 'black']],
  family: [['Bruder', 'brother'], ['Schwester', 'sister'], ['Tante', 'aunt'], ['Onkel', 'uncle'], ['Großmutter', 'grandmother'], ['Cousin', 'cousin'], ['Eltern', 'parents'], ['Tochter', 'daughter']],
  numbers: [['dreizehn', 'thirteen'], ['dreißig', 'thirty'], ['vierzig', 'forty'], ['fünfzehn', 'fifteen'], ['fünfzig', 'fifty'], ['zwölf', 'twelve'], ['zwanzig', 'twenty'], ['achtzehn', 'eighteen']],
};
const EN_WORDS_Q = () => { const cat = fq.pick(Object.values(EN_WORDLIST)), [de, en] = fq.pick(cat); return { text: `Was heißt „${de}“ auf Englisch?`, ans: en, opts: lsOpts(en, cat.map((x) => x[1]).filter((x) => x !== en)), info: `${de} = ${en}`, en: true }; };
const EN_QW = ['What', 'Where', 'When', 'Why', 'How', 'Who', 'Whose'];
const EN_QWORDS = [
  ['___ is your name? – My name is Tom.', 'What'], ['___ do you live? – In Berlin.', 'Where'], ['___ is your birthday? – In May.', 'When'],
  ['___ are you sad? – Because I lost my phone.', 'Why'], ['___ are you? – I\'m fine, thanks.', 'How'], ['___ is that boy? – That\'s my brother.', 'Who'],
  ['___ old are you? – I\'m twelve.', 'How'], ['___ bag is this? – It\'s Anna\'s.', 'Whose'], ['___ much is it? – Five pounds.', 'How'], ['___ time is it? – It\'s three o\'clock.', 'What'],
  ["___ is your favourite colour? – Blue.", "What"],
  ["___ is the cinema? – Next to the bank.", "Where"],
  ["___ does the film start? – At eight.", "When"],
  ["___ do you go to school? – By bus.", "How"],
  ["___ is your teacher? – Mrs Smith.", "Who"],
  ["___ shoes are these? – They're Tom's.", "Whose"],
  ["___ do you like football? – Because it's fun.", "Why"],
  ["___ many brothers have you got? – Two.", "How"],
];
const EN_BE = [
  ['I ___ twelve years old.', 'am', ['is', 'are', 'be']], ['She ___ my best friend.', 'is', ['am', 'are', 'be']], ['We ___ in class 5b.', 'are', ['is', 'am', 'be']],
  ['They ___ at home.', 'are', ['is', 'am', 'be']], ['It ___ cold today.', 'is', ['am', 'are', 'be']], ['My parents ___ teachers.', 'are', ['is', 'am', 'be']],
  ['He ___ got a dog.', 'has', ['have', 'is', 'are']], ['I ___ got two sisters.', 'have', ['has', 'am', 'is']], ['Tom ___ got a new bike.', 'has', ['have', 'is', 'are']],
  ['___ you got a pet?', 'Have', ['Has', 'Are', 'Is']],
  ["You ___ my friend.", "are", ["is", "am", "be"]],
  ["The cat ___ under the table.", "is", ["are", "am", "be"]],
  ["___ you hungry?", "Are", ["Is", "Am", "Be"]],
  ["I ___ not tired.", "am", ["is", "are", "be"]],
  ["___ she your sister?", "Is", ["Are", "Am", "Be"]],
  ["The books ___ on the shelf.", "are", ["is", "am", "be"]],
  ["We ___ got a big garden.", "have", ["has", "are", "is"]],
  ["She ___ got blue eyes.", "has", ["have", "is", "are"]],
];
const EN_3S = [
  ['He ___ football every day. (play)', 'plays', ['play', 'playing', 'played']], ['She ___ to school by bike. (go)', 'goes', ['go', 'gos', 'going']],
  ['My dad ___ TV every evening. (watch)', 'watches', ['watch', 'watchs', 'watching']], ['The baby often ___. (cry)', 'cries', ['crys', 'cry', 'crying']],
  ['I ___ pizza. (like)', 'like', ['likes', 'liking', 'liked']], ['Tom always ___ his homework. (do)', 'does', ['do', 'dos', 'doing']],
  ['They ___ in London. (live)', 'live', ['lives', 'living', 'lived']], ['She ___ her teeth twice a day. (brush)', 'brushes', ['brushs', 'brush', 'brushing']],
  ['He ___ a cat. (have)', 'has', ['haves', 'have', 'having']], ['It ___ a lot in autumn. (rain)', 'rains', ['rain', 'raining', 'rainies']],
  ["My sister ___ in a band. (sing)", "sings", ["sing", "singes", "singing"]],
  ["He ___ the dishes after dinner. (wash)", "washes", ["washs", "wash", "washing"]],
  ["The shop ___ at 9 o'clock. (open)", "opens", ["open", "opennes", "opening"]],
  ["She ___ her friends on Fridays. (meet)", "meets", ["meet", "meetes", "meeting"]],
  ["My brother ___ computer games. (play)", "plays", ["plaies", "play", "playing"]],
  ["The bus ___ at the station. (stop)", "stops", ["stop", "stopes", "stoping"]],
  ["She ___ how to swim. (know)", "knows", ["know", "knowes", "knowing"]],
  ["He ___ very fast. (fly – im Flugzeug)", "flies", ["flys", "fly", "flyes"]],
];
const EN_PLURAL = [
  ['child', 'children', ['childs', 'childrens', 'childes']], ['mouse', 'mice', ['mouses', 'mices', 'mousen']], ['man', 'men', ['mans', 'mens', 'manes']],
  ['woman', 'women', ['womans', 'womens', 'womanes']], ['foot', 'feet', ['foots', 'feets', 'footes']], ['tooth', 'teeth', ['tooths', 'teeths', 'toothes']],
  ['box', 'boxes', ['boxs', 'boxies', 'boxen']], ['baby', 'babies', ['babys', 'babyes', 'babis']], ['knife', 'knives', ['knifes', 'knifs', 'knivs']],
  ['city', 'cities', ['citys', 'cityes', 'cites']], ['sheep', 'sheep', ['sheeps', 'sheepes', 'shoop']], ['person', 'people', ['peoples', 'persones', 'personen']],
  ['leaf', 'leaves', ['leafs', 'leafes', 'leavs']],
  ["bus", "buses", ["buss", "busies", "bus"]],
  ["potato", "potatoes", ["potatos", "potatys", "potato"]],
  ["fish", "fish", ["fishs", "fishies", "fishen"]],
  ["wife", "wives", ["wifes", "wifs", "wivs"]],
  ["goose", "geese", ["gooses", "geeses", "goosen"]],
  ["toy", "toys", ["toies", "toyes", "toy"]],
  ["watch", "watches", ["watchs", "watchies", "watch"]],
  ["family", "families", ["familys", "familyes", "familis"]],
].map(([s, p, w]) => [`Plural von „${s}“?`, p, w]);
const EN_PAST = [
  ['Yesterday I ___ my grandma. (visit)', 'visited', ['visit', 'visits', 'visitted']], ['Last week we ___ to Paris. (go)', 'went', ['goed', 'go', 'gone']],
  ['She ___ a letter yesterday. (write)', 'wrote', ['writed', 'written', 'writes']], ['They ___ football after school yesterday. (play)', 'played', ['plaied', 'play', 'plays']],
  ['I ___ a strange noise last night. (hear)', 'heard', ['heared', 'hear', 'hears']], ['He ___ his keys yesterday. (lose)', 'lost', ['losed', 'lose', 'loses']],
  ['We ___ pizza last Friday. (eat)', 'ate', ['eated', 'eaten', 'eats']], ['___ you see Tom yesterday?', 'Did', ['Do', 'Does', 'Were']],
  ['She ___ come to the party last week.', 'didn\'t', ['don\'t', 'doesn\'t', 'wasn\'t']],
  ["I ___ a great film last night. (watch)", "watched", ["watch", "watchd", "watcht"]],
  ["She ___ her bike to school yesterday. (ride)", "rode", ["rided", "ridden", "rides"]],
  ["We ___ our homework in the afternoon. (do)", "did", ["done", "doed", "does"]],
  ["He ___ a new phone last month. (buy)", "bought", ["buyed", "buys", "brought"]],
  ["They ___ at the beach all day. (stay)", "stayed", ["staied", "stay", "stood"]],
  ["I ___ my friend at the station. (meet)", "met", ["meeted", "meet", "mett"]],
  ["___ they win the match?", "Did", ["Do", "Does", "Were"]],
  ["We ___ like the food. (not)", "didn't", ["don't", "doesn't", "wasn't"]],
];
const EN_PROG = [
  ['Look! The dog ___ in the garden.', 'is running', ['runs', 'run', 'ran']], ['I usually ___ to school by bus.', 'go', ['am going', 'goes', 'going']],
  ['Listen! Somebody ___ the piano.', 'is playing', ['plays', 'play', 'played']], ['She ___ her room every Saturday.', 'cleans', ['is cleaning', 'clean', 'cleaning']],
  ['Be quiet! The baby ___.', 'is sleeping', ['sleeps', 'sleep', 'slept']], ['At the moment they ___ dinner.', 'are eating', ['eat', 'eats', 'ate']],
  ['He never ___ coffee.', 'drinks', ['is drinking', 'drink', 'drinking']], ['Right now I ___ a book.', 'am reading', ['read', 'reads', 'reading']],
  ["Look! It ___.", "is snowing", ["snows", "snow", "snowed"]],
  ["We ___ football every Sunday.", "play", ["are playing", "plays", "playing"]],
  ["What ___ you ___ at the moment?", "are … doing", ["do … do", "does … do", "did … do"]],
  ["My dad ___ to work every day.", "drives", ["is driving", "drive", "driving"]],
  ["Shh! I ___ on the phone.", "am talking", ["talk", "talks", "talked"]],
  ["She often ___ her grandparents.", "visits", ["is visiting", "visit", "visiting"]],
  ["They ___ TV now.", "are watching", ["watch", "watches", "watched"]],
  ["Water ___ at 100 degrees.", "boils", ["is boiling", "boil", "boiling"]],
];
const EN_POSS = [
  ['This is Tom. ___ bike is red.', 'His', ['Her', 'Its', 'Their']], ['Anna loves ___ cat.', 'her', ['his', 'its', 'their']], ['We like ___ new teacher.', 'our', ['us', 'we', 'their']],
  ['The dog wags ___ tail.', 'its', ['it\'s', 'his', 'their']], ['My parents sold ___ car.', 'their', ['there', 'they\'re', 'his']], ['Is this ___ pen, Lisa?', 'your', ['you\'re', 'yours', 'you']],
  ['Have you got ___ milk?', 'any', ['some', 'many', 'a']], ['I\'d like ___ water, please.', 'some', ['any', 'many', 'a']], ['There isn\'t ___ bread left.', 'any', ['some', 'many', 'a']],
  ["We love ___ dog.", "our", ["us", "we", "ours"]],
  ["They visited ___ grandma.", "their", ["there", "they're", "them"]],
  ["I forgot ___ keys.", "my", ["me", "mine", "I"]],
  ["The bird built ___ nest.", "its", ["it's", "his", "their"]],
  ["Is this bag ___? – Yes, it's mine.", "yours", ["your", "you", "you're"]],
  ["Can I have ___ apples, please?", "some", ["any", "a", "an"]],
  ["Are there ___ eggs in the fridge?", "any", ["some", "a", "an"]],
  ["Ben and ___ sister go to the same school.", "his", ["her", "its", "he"]],
];
const EN_COMP = [
  ['big → Komparativ?', 'bigger', ['more big', 'biger', 'biggest']], ['beautiful → Komparativ?', 'more beautiful', ['beautifuller', 'most beautiful', 'beautifulest']],
  ['good → Komparativ?', 'better', ['gooder', 'more good', 'best']], ['bad → Komparativ?', 'worse', ['badder', 'worst', 'more bad']],
  ['happy → Komparativ?', 'happier', ['happyer', 'more happy', 'happiest']], ['fast → Superlativ?', 'fastest', ['most fast', 'faster', 'fastes']],
  ['interesting → Superlativ?', 'most interesting', ['interestingest', 'more interesting', 'interestinger']], ['Tom is as tall ___ Ben.', 'as', ['than', 'like', 'then']],
  ['My bag is heavier ___ yours.', 'than', ['then', 'as', 'that']],
  ["small → Komparativ?", "smaller", ["more small", "smallest", "smaler"]],
  ["expensive → Superlativ?", "the most expensive", ["the expensivest", "the more expensive", "expensiver"]],
  ["good → Superlativ?", "the best", ["the goodest", "the better", "the most good"]],
  ["hot → Komparativ?", "hotter", ["hoter", "more hot", "hottest"]],
  ["far → Komparativ?", "further/farther", ["farer", "more far", "farest"]],
  ["bad → Superlativ?", "the worst", ["the baddest", "the worse", "the most bad"]],
  ["easy → Superlativ?", "the easiest", ["the easyest", "the most easy", "the easier"]],
  ["This is the ___ day of my life. (happy)", "happiest", ["happyest", "most happy", "happier"]],
];
const EN_PERF = [
  ['I ___ my homework yet. (not finish)', 'haven\'t finished', ['didn\'t finish', 'don\'t finish', 'hasn\'t finished']], ['We ___ to Spain last summer. (go)', 'went', ['have gone', 'have been going', 'go']],
  ['She ___ in Berlin since 2020. (live)', 'has lived', ['lived', 'lives', 'is living']], ['___ you ever ___ sushi? (eat)', 'Have … eaten', ['Did … eat', 'Do … eat', 'Has … eaten']],
  ['Yesterday he ___ his arm. (break)', 'broke', ['has broken', 'breaks', 'has broke']], ['I ___ him two days ago. (see)', 'saw', ['have seen', 'seen', 'see']],
  ['They ___ just ___. (arrive)', 'have … arrived', ['did … arrive', 'has … arrived', 'are … arrived']], ['He ___ here for three years. (work)', 'has worked', ['works', 'worked', 'is working']],
  ["I ___ never ___ to London. (be)", "have … been", ["did … be", "has … been", "was … been"]],
  ["She ___ already ___ her room. (clean)", "has … cleaned", ["have … cleaned", "did … clean", "is … cleaned"]],
  ["We ___ each other since 2019. (know)", "have known", ["know", "knew", "are knowing"]],
  ["He ___ the film last weekend. (see)", "saw", ["has seen", "have seen", "sees"]],
  ["___ you ever ___ a horse? (ride)", "Have … ridden", ["Did … ride", "Has … ridden", "Have … rode"]],
  ["They ___ to the party yet. (not arrive)", "haven't arrived", ["didn't arrive", "hasn't arrived", "don't arrive"]],
  ["I ___ my phone! I can't find it. (lose)", "have lost", ["lost", "has lost", "lose"]],
  ["When ___ you ___ your bike? (buy)", "did … buy", ["have … bought", "has … bought", "do … buy"]],
];
const EN_FUT = [
  ['Look at those dark clouds! It ___ rain.', 'is going to', ['will', 'is', 'goes to'], 'Man sieht es schon kommen: going to.'],
  ['We have bought tickets. We ___ see a concert tonight.', 'are going to', ['will', 'go', 'are'], 'Fester Plan: going to.'],
  ['The phone is ringing. – I ___ answer it!', 'will', ['am going to', 'answer', 'going to'], 'Spontane Entscheidung: will.'],
  ['Next year she ___ be 15.', 'will', ['is going to', 'is', 'be'], 'Sichere Zukunft (Tatsache): will.'],
  ['He has packed his bags. He ___ travel to Italy.', 'is going to', ['will', 'travels', 'is'], 'Plan, schon vorbereitet: going to.'],
  ['It\'s hot in here. – Wait, I ___ open the window.', 'will', ['am going to', 'open', 'going to'], 'Spontane Entscheidung: will.'],
  ["I think it ___ be sunny tomorrow.", "will", ["is going to", "is", "goes to"], "Vermutung mit „I think“: will."],
  ["I've decided. I ___ learn Spanish.", "am going to", ["will", "am", "go to"], "Fester Plan: going to."],
  ["Maybe I ___ call you later.", "will", ["am going to", "am", "calling"], "Spontan und unsicher: will."],
  ["Watch out! You ___ fall!", "are going to", ["will", "are", "go to"], "Man sieht es kommen: going to."],
  ["I promise I ___ help you.", "will", ["am going to", "am", "helping"], "Versprechen: will."],
  ["We ___ visit our aunt next weekend. It's all planned.", "are going to", ["will", "are", "go to"], "Geplant: going to."],
  ["The train ___ at 7:15 tomorrow. (timetable)", "leaves", ["will leaves", "is leave", "leave"], "Fahrplan: Simple Present."],
  ["Robots ___ do much of our work in the future.", "will", ["are", "goes to", "is going"], "Vorhersage ohne Anzeichen: will."],
];
const EN_ADV = [
  ['She sings ___. (beautiful)', 'beautifully', ['beautiful', 'beautifuly', 'more beautiful']], ['He runs very ___. (fast)', 'fast', ['fastly', 'faster', 'fastily']],
  ['Tom speaks English very ___. (good)', 'well', ['good', 'goodly', 'best']], ['Drive ___! (careful)', 'carefully', ['careful', 'carefuly', 'care']],
  ['The test was ___ easy. (real)', 'really', ['real', 'realy', 'reallly']], ['She works ___. (hard)', 'hard', ['hardly', 'harder', 'hardy']],
  ['He smiled ___. (happy)', 'happily', ['happy', 'happyly', 'happilly']], ['The music is too ___. (loud)', 'loud', ['loudly', 'louder', 'loudy'], 'Nach „is“ steht ein Adjektiv.'],
  ["She answered the question ___. (correct)", "correctly", ["correct", "correctlly", "more correct"]],
  ["He plays the guitar ___. (bad)", "badly", ["bad", "badlly", "worse"]],
  ["The children played ___. (quiet)", "quietly", ["quiet", "quietlly", "quieter"]],
  ["She is a ___ driver. (careful)", "careful", ["carefully", "carefuly", "carefulness"]],
  ["He arrived ___. (late)", "late", ["lately", "later late", "latly"]],
  ["They worked ___ together. (good)", "well", ["good", "goodly", "better well"]],
  ["The soup smells ___. (good)", "good", ["well", "goodly", "best"]],
  ["She speaks ___. (clear)", "clearly", ["clear", "clearlly", "cleary"]],
];
const EN_IF = [
  ['If it rains, we ___ at home.', 'will stay', ['would stay', 'stayed', 'would have stayed'], 'Typ I: if + present, will + Verb.'],
  ['If I were rich, I ___ a big house.', 'would buy', ['will buy', 'bought', 'would have bought'], 'Typ II: if + past, would + Verb.'],
  ['If you had asked me, I ___ you.', 'would have helped', ['would help', 'will help', 'helped'], 'Typ III: if + past perfect, would have + 3. Form.'],
  ['If I ___ you, I would study more.', 'were', ['am', 'will be', 'had been'], 'Typ II: If I were you …'],
  ['If she ___ harder, she will pass.', 'studies', ['studied', 'would study', 'had studied'], 'Typ I: if + simple present.'],
  ['If we had left earlier, we ___ the bus.', 'wouldn\'t have missed', ['won\'t miss', 'wouldn\'t miss', 'didn\'t miss'], 'Typ III.'],
  ['What would you do if you ___ a million euros?', 'won', ['win', 'will win', 'had won'], 'Typ II: if + simple past.'],
  ['If you heat ice, it ___.', 'melts', ['would melt', 'melted', 'would have melted'], 'Typ 0 (immer wahr): present + present.'],
  ["If you study, you ___ the test.", "will pass", ["would pass", "passed", "would have passed"], "Typ I: will + Verb."],
  ["If I had wings, I ___ fly.", "would", ["will", "can", "would have"], "Typ II: would + Verb."],
  ["If she had seen the sign, she ___.", "would have stopped", ["would stop", "will stop", "stopped"], "Typ III: would have + Partizip."],
  ["If it ___ tomorrow, we will go swimming.", "is sunny", ["will be sunny", "were sunny", "would be sunny"], "Im if-Satz kein will."],
  ["If I ___ more time, I would read more.", "had", ["have", "will have", "would have"], "Typ II: if + past."],
  ["If we ___ the map, we wouldn't have got lost.", "had taken", ["took", "take", "would take"], "Typ III: if + past perfect."],
  ["You will feel better if you ___ some sleep.", "get", ["will get", "got", "would get"], "Typ I: if + present."],
  ["If I ___ the president, I would ban homework.", "were", ["am", "will be", "would be"], "Typ II: oft „were“ für alle Personen."],
];
const EN_PASSIVE = [
  ['The house ___ in 1900. (build)', 'was built', ['is built', 'built', 'has build']], ['English ___ all over the world. (speak)', 'is spoken', ['speaks', 'was spoke', 'is speaking']],
  ['The thief ___ by the police yesterday. (catch)', 'was caught', ['is caught', 'caught', 'was catched']], ['The letters ___ every morning. (deliver)', 'are delivered', ['deliver', 'is delivered', 'are deliver']],
  ['The results ___ tomorrow. (publish)', 'will be published', ['will publish', 'are publishing', 'were published']], ['Many photos ___ at the party last night. (take)', 'were taken', ['was taken', 'took', 'were took']],
  ['This song ___ by millions of people. (love)', 'is loved', ['loves', 'is loving', 'are loved']],
  ["The window ___ by the boy yesterday. (break)", "was broken", ["is broken", "broke", "has broke"]],
  ["Cars ___ in this factory. (make)", "are made", ["make", "are making", "were make"]],
  ["The new school ___ next year. (open)", "will be opened", ["will open", "is opened", "was opened"]],
  ["The homework ___ already ___. (do)", "has … been done", ["has … done", "is … doing", "was … do"]],
  ["The Mona Lisa ___ by Leonardo da Vinci. (paint)", "was painted", ["painted", "is painting", "has painted"]],
  ["Rice ___ in many Asian countries. (grow)", "is grown", ["grows", "is growing", "was grow"]],
  ["The winners ___ tomorrow. (announce)", "will be announced", ["will announce", "are announcing", "were announced"]],
  ["The bridge ___ at the moment. (repair)", "is being repaired", ["is repairing", "repairs", "was repaired"]],
];
const EN_REL = [
  ['The girl ___ lives next door is nice.', 'who', ['which', 'whose', 'where']], ['The book ___ I read was great.', 'which', ['who', 'whose', 'where']],
  ['That\'s the man ___ car was stolen.', 'whose', ['who', 'which', 'who\'s']], ['I have a friend ___ speaks five languages.', 'who', ['which', 'whose', 'where']],
  ['This is the town ___ I was born.', 'where', ['which', 'who', 'whose']], ['The dog ___ bit me was huge.', 'which', ['who', 'whose', 'where']],
  ['Do you know the boy ___ mother is a doctor?', 'whose', ['who', 'which', 'who\'s']], ['I remember the day ___ we met.', 'when', ['which', 'where', 'who']],
  ["The man ___ is talking to Mum is our neighbour.", "who", ["which", "whose", "where"]],
  ["The cake ___ you made is delicious.", "which", ["who", "whose", "where"]],
  ["This is the restaurant ___ we had dinner.", "where", ["which", "who", "whose"]],
  ["She is the girl ___ brother plays in a band.", "whose", ["who", "which", "where"]],
  ["The film ___ we watched was boring.", "that", ["who", "whose", "where"]],
  ["A teacher is a person ___ teaches.", "who", ["which", "where", "whose"]],
  ["Summer is the season ___ I like best.", "which", ["who", "whose", "where"]],
  ["I know a shop ___ you can buy cheap books.", "where", ["which", "who", "whose"]],
];
const EN_REPORT = [
  ['„I am tired.“ → She said that she ___ tired.', 'was', ['is', 'has been', 'will be']], ['„I will come.“ → He said that he ___ come.', 'would', ['will', 'is going', 'came']],
  ['„We have finished.“ → They said that they ___ finished.', 'had', ['have', 'has', 'were']], ['„I like pizza.“ → Tom said that he ___ pizza.', 'liked', ['likes', 'like', 'had like']],
  ['„I can swim.“ → She said that she ___ swim.', 'could', ['can', 'could have', 'was able']], ['„I saw him yesterday.“ → He said he had seen him ___.', 'the day before', ['yesterday', 'tomorrow', 'the next day']],
  ['„Where do you live?“ → She asked me where I ___.', 'lived', ['live', 'do live', 'did live']], ['„Close the door!“ → He told me ___ the door.', 'to close', ['close', 'closing', 'closed']],
  ["„I am hungry.“ → He said that he ___ hungry.", "was", ["is", "has been", "were"]],
  ["„We are playing.“ → They said they ___ playing.", "were", ["are", "have been", "was"]],
  ["„I have lost my key.“ → She said she ___ her key.", "had lost", ["has lost", "lost", "have lost"]],
  ["„I don't know.“ → He said he ___ know.", "didn't", ["doesn't", "don't", "hasn't"]],
  ["„Are you ready?“ → She asked me if I ___ ready.", "was", ["am", "were be", "is"]],
  ["„Don't be late!“ → Mum told me ___ late.", "not to be", ["don't be", "not be", "to not being"]],
  ["„I will help.“ → She said she ___ help.", "would", ["will", "can", "shall"]],
  ["„We live here.“ → They said they lived ___.", "there", ["here", "where", "then"]],
];
const EN_GERUND = [
  ['I enjoy ___ books.', 'reading', ['to read', 'read', 'reads']], ['She wants ___ a doctor.', 'to become', ['becoming', 'become', 'became']],
  ['We decided ___ at home.', 'to stay', ['staying', 'stay', 'stayed']], ['He avoids ___ sweets.', 'eating', ['to eat', 'eat', 'ate']],
  ['I\'m looking forward to ___ you.', 'seeing', ['see', 'to see', 'saw']], ['They agreed ___ us.', 'to help', ['helping', 'help', 'helped']],
  ['Do you mind ___ the window?', 'opening', ['to open', 'open', 'opened']], ['She is good at ___.', 'dancing', ['to dance', 'dance', 'danced']],
  ["I hope ___ you soon.", "to see", ["seeing", "see", "saw"]],
  ["He finished ___ his room.", "cleaning", ["to clean", "clean", "cleaned"]],
  ["She is interested in ___ languages.", "learning", ["to learn", "learn", "learned"]],
  ["We need ___ more water.", "to buy", ["buying", "buy", "bought"]],
  ["Stop ___ so loud!", "talking", ["to talk", "talk", "talked"]],
  ["I'd like ___ a new bike.", "to have", ["having", "have", "had"]],
  ["He suggested ___ to the cinema.", "going", ["to go", "go", "went"]],
  ["___ is good for your health.", "Swimming", ["To swimming", "Swim", "Swam"]],
];
const EN_PASTPERF = [
  ['When I arrived, the film ___ already ___.', 'had … started', ['has … started', 'was … started', 'did … start']], ['After she ___ her homework, she watched TV.', 'had done', ['has done', 'does', 'was doing']],
  ['By the time we got there, everyone ___.', 'had left', ['has left', 'leaves', 'is leaving']], ['I ___ never ___ snow before I went to Canada.', 'had … seen', ['have … seen', 'did … see', 'was … seeing']],
  ['She ___ the book before she saw the film.', 'had read', ['has read', 'reads', 'was read']], ['He was hungry because he ___ breakfast.', 'hadn\'t eaten', ['hasn\'t eaten', 'doesn\'t eat', 'isn\'t eating']],
  ["He couldn't pay because he ___ his wallet.", "had lost", ["has lost", "lost", "was losing"]],
  ["The train ___ when we got to the station.", "had left", ["has left", "leaves", "was leave"]],
  ["She was nervous because she ___ never ___ on stage before.", "had … been", ["has … been", "was … been", "did … be"]],
  ["After they ___ dinner, they went for a walk.", "had eaten", ["have eaten", "ate had", "eat"]],
  ["I recognised him because I ___ him before.", "had met", ["have met", "meet", "was meeting"]],
  ["By 2010, she ___ three books.", "had written", ["has written", "writes", "is writing"]],
  ["They were tired because they ___ all day.", "had worked", ["have worked", "work", "are working"]],
  ["Before he went to bed, he ___ his teeth.", "had brushed", ["has brushed", "brushes", "is brushing"]],
];
const EN_STYLES = ['alliteration', 'metaphor', 'simile', 'personification', 'hyperbole', 'rhetorical question', 'anaphora', 'irony'];
const EN_STYLE = [
  ['„Peter Piper picked a peck of pickled peppers.“', 'alliteration'], ['„Time is money.“', 'metaphor'], ['„He is as brave as a lion.“', 'simile'],
  ['„The wind whispered through the trees.“', 'personification'], ['„I\'ve told you a million times!“', 'hyperbole'], ['„Who doesn\'t want to be happy?“', 'rhetorical question'],
  ['„We shall fight on the beaches, we shall fight on the landing grounds …“', 'anaphora'], ['„What lovely weather!“ (during a storm)', 'irony'],
  ['„Her smile was like sunshine.“', 'simile'], ['„The classroom was a zoo.“', 'metaphor'],
  ["„Busy as a bee.“", "simile"],
  ["„The stars danced in the sky.“", "personification"],
  ["„I'm so hungry I could eat a horse.“", "hyperbole"],
  ["„Big brown bears bounce.“", "alliteration"],
  ["„Life is a rollercoaster.“", "metaphor"],
  ["„Isn't it obvious?“", "rhetorical question"],
  ["„Every day, every night, every hour, I think of you.“", "anaphora"],
  ["„Oh great, another Monday!“ (said grumpily)", "irony"],
].map(([t, a]) => [`Which stylistic device is this? ${t}`, a]);
const EN_FALSE = [
  ['become', 'werden', ['bekommen', 'bequem', 'benehmen']], ['gift', 'Geschenk', ['Gift', 'Gabel', 'Geld']], ['chef', 'Koch/Köchin', ['Chef/Chefin', 'Kellner', 'Kunde']],
  ['actual', 'tatsächlich', ['aktuell', 'akut', 'absichtlich']], ['sensible', 'vernünftig', ['sensibel', 'empfindlich', 'sinnlos']], ['brave', 'mutig', ['brav', 'ruhig', 'höflich']],
  ['eventually', 'schließlich', ['eventuell', 'vielleicht', 'ehemals']], ['also', 'auch', ['also', 'deshalb', 'aber']], ['bald', 'kahl', ['bald', 'schnell', 'kalt']],
  ['map', 'Landkarte', ['Mappe', 'Mantel', 'Mappe für Papiere']], ['meaning', 'Bedeutung', ['Meinung', 'Mitte', 'Menge']],
  ["handy", "praktisch", ["Handy", "Hand", "hart"]],
  ["note", "Notiz", ["Note (Schulnote)", "Not", "Nudel"]],
  ["brief", "kurz", ["Brief", "breit", "brav"]],
  ["fast", "schnell", ["fast (beinahe)", "Fasten", "faul"]],
  ["kind", "freundlich", ["Kind", "Kino", "kalt"]],
  ["rock", "Fels", ["Rock (Kleidung)", "Rücken", "Rost"]],
  ["who", "wer", ["wo", "wie", "was"]],
  ["will", "werden (Zukunft)", ["wollen", "Wille", "wild"]],
].map(([w, a, x]) => [`Falscher Freund! Was bedeutet „${w}“?`, a, x]);
const EN_LINK = [
  ['It was raining. ___, we went for a walk.', 'However', ['Therefore', 'Because', 'Although']], ['___ it was cold, she didn\'t wear a jacket.', 'Although', ['However', 'Despite', 'Because of']],
  ['He studied hard. ___, he passed the exam.', 'Therefore', ['However', 'Although', 'Despite']], ['___ the rain, the match took place.', 'Despite', ['Although', 'However', 'Because']],
  ['I stayed at home ___ I was ill.', 'because', ['despite', 'however', 'therefore']], ['She likes tea, ___ her brother prefers coffee.', 'whereas', ['therefore', 'despite', 'because']],
  ['___ addition, the plan is cheap.', 'In', ['On', 'At', 'For']], ['___, I would like to sum up my main points.', 'Finally', ['However', 'Despite', 'Although']],
  ["I like apples ___ bananas.", "and", ["but", "because", "although"]],
  ["She was tired, ___ she went to bed.", "so", ["because", "although", "however"]],
  ["___ of the bad weather, the trip was cancelled.", "Because", ["Although", "Despite", "However"]],
  ["___ he is rich, he isn't happy.", "Although", ["Because", "So", "Therefore"]],
  ["First, mix the eggs. ___, add the flour.", "Then", ["Although", "Because", "Despite"]],
  ["___ being ill, she went to school.", "Despite", ["Although", "Because", "However"]],
  ["___, I think school uniforms are a good idea.", "All in all", ["Despite", "Although", "Because of"]],
  ["He is good at maths. ___, he is good at science.", "Moreover", ["However", "Although", "Despite"]],
];
const EN_PHRASAL = [
  ['Don\'t ___ up! You can do it.', 'give', ['take', 'look', 'put']], ['Can you ___ after my cat this weekend?', 'look', ['take', 'give', 'turn']],
  ['Please ___ off the light.', 'turn', ['give', 'look', 'take']], ['The plane ___ off at 9 a.m.', 'took', ['gave', 'looked', 'turned']],
  ['We have run ___ of milk.', 'out', ['off', 'up', 'down']], ['Can you ___ me up from the station?', 'pick', ['take', 'look', 'give']],
  ['We need to ___ out a solution.', 'figure', ['give', 'turn', 'look']], ['I get ___ well with my sister.', 'on', ['up', 'out', 'off']],
  ["Please ___ down. The lesson is starting.", "sit", ["stand", "look", "give"]],
  ["Can you ___ on the TV?", "turn", ["take", "give", "look"]],
  ["I need to ___ up early tomorrow.", "get", ["give", "look", "take"]],
  ["___ up the word in the dictionary.", "Look", ["Give", "Take", "Put"]],
  ["Please ___ on your jacket, it's cold.", "put", ["take", "give", "look"]],
  ["The fire alarm ___ off during the lesson.", "went", ["gave", "took", "looked"]],
  ["I'm ___ for my glasses. Have you seen them?", "looking", ["giving", "taking", "putting"]],
  ["She ___ up smoking last year.", "gave", ["took", "looked", "put"]],
];
const EN_COLLO = [
  ['to ___ a decision', 'make', ['do', 'say', 'have']], ['to ___ your homework', 'do', ['make', 'take', 'say']], ['to ___ a mistake', 'make', ['do', 'say', 'take']],
  ['to ___ a photo', 'take', ['make', 'do', 'say']], ['to ___ attention', 'pay', ['give', 'make', 'do']], ['to ___ the truth', 'tell', ['say', 'speak', 'talk']],
  ['to ___ an effort', 'make', ['do', 'tell', 'say']], ['to ___ business', 'do', ['make', 'say', 'tell']],
  ["to ___ a party", "have", ["do", "say", "take"]],
  ["to ___ the washing-up", "do", ["make", "take", "give"]],
  ["to ___ a promise", "make", ["do", "say", "take"]],
  ["to ___ a break", "take", ["do", "make", "say"]],
  ["to ___ a joke", "tell", ["say", "do", "speak"]],
  ["to ___ fun", "have", ["make", "do", "take"]],
  ["to ___ an exam", "take", ["make", "do", "give"]],
  ["to ___ sorry", "say", ["tell", "make", "do"]],
].map(([t, a, w]) => [`Which verb fits? ${t}`, a, w]);
const EN_PART = [
  ['___ the letter, she started to cry. (read – vorher)', 'Having read', ['Read', 'Being read', 'Had reading']], ['The girl ___ next to me is my cousin. (sit)', 'sitting', ['sat', 'sits', 'who sitting']],
  ['The cars ___ in Japan are very reliable. (make)', 'made', ['making', 'maked', 'having make']], ['___ tired, he went to bed early. (feel)', 'Feeling', ['Felt', 'Feeled', 'Being feel']],
  ['The books ___ on the table are mine. (lie)', 'lying', ['lain', 'laid', 'lies']], ['___ in 1890, the bridge is very old. (build)', 'Built', ['Building', 'Having build', 'Builded']],
  ['Not ___ what to say, she remained silent. (know)', 'knowing', ['known', 'knew', 'to knowing']],
  ["The boy ___ in the corner is my brother. (stand)", "standing", ["stood", "stands", "stand"]],
  ["The car ___ last week was very expensive. (buy)", "bought", ["buying", "buys", "buyed"]],
  ["___ the bus, we ran to the stop. (see)", "Seeing", ["Seen", "Saw", "Having seeing"]],
  ["___ by the noise, she woke up. (disturb)", "Disturbed", ["Disturbing", "Disturb", "Having disturb"]],
  ["___ her homework, she went out. (finish – vorher)", "Having finished", ["Finished", "Finishing had", "Being finish"]],
  ["The language ___ in Brazil is Portuguese. (speak)", "spoken", ["speaking", "spoke", "speaks"]],
  ["___ the answer, he raised his hand. (know)", "Knowing", ["Known", "Knew", "Having know"]],
  ["People ___ in big cities often feel stressed. (live)", "living", ["lived", "lives", "live"]],
];

/* ================= MATHE (Aufgaben werden jedes Mal neu erzeugt) ================= */
const lsGcd = (x, y) => (y ? lsGcd(y, x % y) : Math.abs(x));
const lsM = (n) => String(n).replace('-', '−');
// Bruch als Text, gekürzt (z. B. 7/6, −1/4, 3)
function lsFr(p, q) { if (q < 0) { p = -p; q = -q; } const g = lsGcd(p, q) || 1; p /= g; q /= g; return q === 1 ? lsM(p) : `${p < 0 ? '−' : ''}${Math.abs(p)}/${q}`; }
const MA = {
  // Klasse 5
  bruchteil() {
    const t = LS_R(0, 2);
    if (t === 0) { let p, q; do { p = LS_R(1, 8); q = LS_R(p + 1, 12); } while (lsGcd(p, q) !== 1); const k = LS_R(3, 15), G = q * k, A = p * k; return { text: `Wie viel sind ${p}/${q} von ${G} €?`, ans: `${A} €`, opts: lsOpts(`${A} €`, [G / q, G - A, A + k, Math.round(G * q / p)].map((x) => `${lsNum(x)} €`)), info: `${G} : ${q} · ${p} = ${A} €` }; }
    if (t === 1) { let p, q; do { p = LS_R(1, 7); q = LS_R(p + 1, 9); } while (lsGcd(p, q) !== 1); const k = LS_R(2, 6), N = q * k; return { text: `Erweitere ${p}/${q} auf den Nenner ${N}.`, ans: `${p * k}/${N}`, opts: lsOpts(`${p * k}/${N}`, [`${p + k}/${N}`, `${p * k + 1}/${N}`, `${p}/${N}`, `${p * (k + 1)}/${N}`]), info: `Zähler und Nenner mal ${k}.` }; }
    let p, q; do { p = LS_R(1, 9); q = LS_R(p + 1, 13); } while (lsGcd(p, q) !== 1); const k = LS_R(2, 9);
    return { text: `Kürze ${p * k}/${q * k} vollständig.`, ans: `${p}/${q}`, opts: lsOpts(`${p}/${q}`, [`${q}/${p}`, `${p + 1}/${q}`, `${p}/${q + 1}`, `${p * 2}/${q * 2 + 1}`]), info: `Zähler und Nenner durch ${k} teilen.` };
  },
  kopf() {
    const t = LS_R(0, 3);
    if (t === 0) { const a = LS_R(23, 189), b = LS_R(12, 79), r = a * b; return { text: `${a} · ${b} = ?`, ans: lsNum(r), opts: lsNumOpts(r, [r + 10 * b, r - a, r + 100, a * (b + 1)]), info: `${a} · ${b} = ${lsNum(r)}` }; }
    if (t === 1) { const b = LS_R(3, 9), c = LS_R(12, 40), a = LS_R(10, 99), r = a + b * c; return { text: `${a} + ${b} · ${c} = ?`, ans: lsNum(r), opts: lsNumOpts(r, [(a + b) * c, r + b, r - c]), info: 'Punkt vor Strich!' }; }
    if (t === 2) { const a = LS_R(12, 60), b = LS_R(5, 40), c = LS_R(3, 9), r = (a - b) * c; return { text: `(${a} − ${b}) · ${c} = ?`, ans: lsM(r), opts: lsOpts(lsM(r), [a - b * c, r + c, r - c, (a + b) * c].map(lsM)), info: 'Klammern zuerst!' }; }
    const b = LS_R(12, 25), r = LS_R(12, 60), a = b * r; return { text: `${lsNum(a)} : ${b} = ?`, ans: String(r), opts: lsOpts(String(r), [r + 1, r - 1, r + 10, r * 2].map(String)), info: `${b} · ${r} = ${lsNum(a)}` };
  },
  teil() {
    const t = LS_R(0, 2);
    if (t === 0) { const g = LS_R(2, 12), a = g * LS_R(2, 9), b0 = () => { let x; do x = LS_R(2, 9); while (lsGcd(x, a / g) !== 1); return g * x; }, b = b0(); return { text: `ggT von ${a} und ${b}?`, ans: String(lsGcd(a, b)), opts: lsOpts(String(lsGcd(a, b)), [lsGcd(a, b) * 2, Math.max(1, lsGcd(a, b) / 2), a * b / lsGcd(a, b), lsGcd(a, b) + 1].map(String)), info: `größter gemeinsamer Teiler: ${lsGcd(a, b)}` }; }
    if (t === 1) { const a = LS_R(4, 15); let b; do b = LS_R(4, 15); while (b === a); const k = a * b / lsGcd(a, b); return { text: `kgV von ${a} und ${b}?`, ans: String(k), opts: lsOpts(String(k), [a * b, k * 2, lsGcd(a, b), a + b].map(String)), info: `kleinstes gemeinsames Vielfaches: ${k}` }; }
    const primes = [53, 59, 61, 67, 71, 73, 79, 83, 89, 97, 101, 103, 107, 109, 113], comp = [51, 57, 87, 91, 93, 111, 117, 119, 121, 133, 143, 161, 169, 187];
    const p = fq.pick(primes); return { text: 'Welche Zahl ist eine Primzahl?', ans: String(p), opts: lsOpts(String(p), comp.map(String)), info: `${p} ist nur durch 1 und sich selbst teilbar. Fallen gern rein: 91 = 7 · 13, 119 = 7 · 17.` };
  },
  // Klasse 6
  brueche() {
    const t = LS_R(0, 3), f = () => { let p, q; do { p = LS_R(1, 7); q = LS_R(2, 9); } while (lsGcd(p, q) !== 1 || p >= q); return [p, q]; };
    const [a, b] = f(); let c, d; do [c, d] = f(); while (d === b);
    if (t === 0) { const r = lsFr(a * d + c * b, b * d); return { text: `${a}/${b} + ${c}/${d} = ?`, ans: r, opts: lsOpts(r, [lsFr(a + c, b + d), `${a * d + c * b}/${b * d + 1}`, lsFr(a * c, b * d), lsFr(a * d + c * b + 1, b * d)]), info: `Hauptnenner ${b * d / lsGcd(b, d)}: Ergebnis ${r}` }; }
    if (t === 1) { const r = lsFr(a * d - c * b, b * d); return { text: `${a}/${b} − ${c}/${d} = ?`, ans: r, opts: lsOpts(r, [lsFr(a - c, b - d || 1), lsFr(c * b - a * d, b * d), lsFr(a * c, b * d), lsFr(a * d - c * b + 1, b * d)]), info: `Erst gleichnamig machen: ${r}` }; }
    if (t === 2) { const r = lsFr(a * c, b * d); return { text: `${a}/${b} · ${c}/${d} = ?`, ans: r, opts: lsOpts(r, [lsFr(a * d, b * c), lsFr(a + c, b + d), lsFr(a * c, b + d), lsFr(a * d + c * b, b * d)]), info: 'Zähler mal Zähler, Nenner mal Nenner.' }; }
    const r = lsFr(a * d, b * c); return { text: `${a}/${b} : ${c}/${d} = ?`, ans: r, opts: lsOpts(r, [lsFr(a * c, b * d), lsFr(b * c, a * d), lsFr(a + d, b + c), lsFr(a * d + 1, b * c)]), info: 'Durch einen Bruch teilen = mit dem Kehrwert malnehmen.' };
  },
  dezimal() {
    const t = LS_R(0, 2);
    if (t === 0) { const a = LS_R(2, 9) / 10, b = LS_R(2, 9) / 10, r = a * b; return { text: `${lsNum(a)} · ${lsNum(b)} = ?`, ans: lsNum(r), opts: lsOpts(lsNum(r), [r * 10, r * 100, a + b, r / 10].map(lsNum)), info: 'Kommastellen zusammenzählen: 1 + 1 = 2 Stellen.' }; }
    if (t === 1) { const b = LS_R(2, 9) / 10, r = LS_R(2, 15), a = Math.round(b * r * 100) / 100; return { text: `${lsNum(a)} : ${lsNum(b)} = ?`, ans: lsNum(r), opts: lsOpts(lsNum(r), [r / 10, r * 10, r + 1, a * b].map(lsNum)), info: `Beide Zahlen mal 10: ${lsNum(a * 10)} : ${lsNum(b * 10)} = ${r}` }; }
    const a = LS_R(11, 49) / 10, b = LS_R(2, 9), r = Math.round(a * b * 10) / 10; return { text: `${lsNum(a)} · ${b} = ?`, ans: lsNum(r), opts: lsOpts(lsNum(r), [r * 10, r / 10, r + b, Math.round((a + 1) * b * 10) / 10].map(lsNum)), info: `${lsNum(a)} · ${b} = ${lsNum(r)}` };
  },
  koerper() {
    const a = LS_R(2, 12), b = LS_R(2, 9), c = LS_R(2, 8), V = a * b * c, O = 2 * (a * b + a * c + b * c);
    if (Math.random() < 0.5) return { text: `Quader mit a = ${a} cm, b = ${b} cm, c = ${c} cm. Volumen?`, ans: `${V} cm³`, opts: lsOpts(`${V} cm³`, [O, a + b + c, a * b + c, V * 2].map((x) => `${x} cm³`)), info: `V = a · b · c = ${V} cm³` };
    return { text: `Quader mit a = ${a} cm, b = ${b} cm, c = ${c} cm. Oberfläche?`, ans: `${O} cm²`, opts: lsOpts(`${O} cm²`, [V, O / 2, a * b + a * c + b * c + a, 4 * (a + b + c)].map((x) => `${x} cm²`)), info: `O = 2 · (ab + ac + bc) = ${O} cm²` };
  },
  // Klasse 7
  prozent() {
    const t = LS_R(0, 3), p = fq.pick([4, 5, 8, 12, 15, 20, 25, 35, 40, 60, 75]), G = 25 * LS_R(2, 40), W = p * G / 100;
    if (t === 0) return { text: `${p} % sind ${lsNum(W)} €. Wie groß ist der Grundwert?`, ans: `${lsNum(G)} €`, opts: lsOpts(`${lsNum(G)} €`, [W * p, G / 2, G + W, W * 100 / (p + 5)].map((x) => `${lsNum(Math.round(x * 100) / 100)} €`)), info: `G = W · 100 : p = ${lsNum(G)} €` };
    if (t === 1) { const n = fq.pick([20, 25, 40, 50]), k = n * fq.pick([0.2, 0.4, 0.6, 0.8, 0.35, 0.15].filter((x) => Number.isInteger(n * x))); const pp = k / n * 100; return { text: `${k} von ${n} Schülern fahren mit dem Rad. Wie viel Prozent sind das?`, ans: `${lsNum(pp)} %`, opts: lsOpts(`${lsNum(pp)} %`, [k, 100 - pp, pp / 2, pp + 10].map((x) => `${lsNum(x)} %`)), info: `${k} : ${n} = ${lsNum(k / n)} = ${lsNum(pp)} %` }; }
    if (t === 2) { const K = 100 * LS_R(2, 30), z = fq.pick([1.5, 2, 2.5, 3, 4]), Z = K * z / 100; return { text: `${lsNum(K)} € liegen ein Jahr lang zu ${lsNum(z)} % Zinsen auf der Bank. Wie viele Zinsen gibt es?`, ans: `${lsNum(Z)} €`, opts: lsOpts(`${lsNum(Z)} €`, [Z * 10, K + Z, Z / 10, K * z / 10].map((x) => `${lsNum(x)} €`)), info: `${lsNum(K)} € · ${lsNum(z)} : 100 = ${lsNum(Z)} €` }; }
    return { text: `Ein Handy kostet ${lsNum(G)} €. Der Preis steigt um ${p} %. Neuer Preis?`, ans: `${lsNum(G + W)} €`, opts: lsOpts(`${lsNum(G + W)} €`, [G - W, G + p, W, G * (1 + p / 10)].map((x) => `${lsNum(Math.round(x * 100) / 100)} €`)), info: `${lsNum(G)} € · ${lsNum(1 + p / 100)} = ${lsNum(G + W)} €` };
  },
  negativ() {
    const t = LS_R(0, 2);
    if (t === 0) { const a = LS_R(-9, -2), b = LS_R(2, 8), c = LS_R(-12, -3), r = a * b - c; return { text: `(${lsM(a)}) · ${b} − (${lsM(c)}) = ?`, ans: lsM(r), opts: lsOpts(lsM(r), [a * b + c, -r, a * (b - c), r + 2].map(lsM)), info: `${lsM(a * b)} + ${-c} = ${lsM(r)}` }; }
    if (t === 1) { const a = LS_R(1, 5), b = fq.pick([2, 4]), c = LS_R(1, 5), d = fq.pick([3, 6]), r = lsFr(-a * d + c * b, b * d); return { text: `−${a}/${b} + ${c}/${d} = ?`, ans: r, opts: lsOpts(r, [lsFr(a * d - c * b, b * d), lsFr(c - a, d + b), lsFr(-a * d - c * b, b * d)]), info: `Hauptnenner bilden: ${r}` }; }
    const a = LS_R(-30, -5) / 10, b = LS_R(-8, -2), r = Math.round(a * b * 100) / 100; return { text: `(${lsNum(a).replace('-', '−')}) · (${lsM(b)}) = ?`, ans: lsNum(r), opts: lsOpts(lsNum(r), [-r, r * 10, a + b].map((x) => lsNum(Math.round(x * 100) / 100).replace('-', '−'))), info: 'Minus mal Minus ergibt Plus.' };
  },
  terme() {
    const t = LS_R(0, 3), a = LS_R(2, 9), b = LS_R(2, 9), c = LS_R(2, 9);
    if (t === 0) return { text: `${a}a · ${b}b = ?`, ans: `${a * b}ab`, opts: lsOpts(`${a * b}ab`, [`${a + b}ab`, `${a * b}a + b`, `${a}${b}ab`, `${a * b}a²b`]), info: 'Zahlen malnehmen, Variablen dahinter schreiben.' };
    if (t === 1) return { text: `Löse auf: −${a}(x − ${b})`, ans: `−${a}x + ${a * b}`, opts: lsOpts(`−${a}x + ${a * b}`, [`−${a}x − ${a * b}`, `−${a}x + ${b}`, `${a}x − ${a * b}`]), info: 'Minus vor der Klammer dreht beide Vorzeichen.' };
    if (t === 2) return { text: `Vereinfache: ${a}x − (${b}x − ${c})`, ans: `${lsM(a - b)}x + ${c}`.replace(/^1x/, 'x').replace(/^−1x/, '−x').replace(/^0x \+ /, ''), opts: lsOpts(`${lsM(a - b)}x + ${c}`.replace(/^1x/, 'x').replace(/^−1x/, '−x').replace(/^0x \+ /, ''), [`${lsM(a - b)}x − ${c}`, `${a + b}x + ${c}`, `${lsM(a - b - c)}x`]), info: 'Minusklammer: alle Vorzeichen in der Klammer umdrehen.' };
    return { text: `${a}x · ${b}x = ?`, ans: `${a * b}x²`, opts: lsOpts(`${a * b}x²`, [`${a * b}x`, `${a + b}x²`, `${a * b}x³`]), info: 'x · x = x²' };
  },
  // Klasse 8
  gleich() {
    const x = LS_R(-8, 12) || 3, a = LS_R(3, 9), c = LS_R(1, a - 1), b = LS_R(-15, 15), d = (a - c) * x + b;
    if (Math.random() < 0.6) return { text: `Löse: ${a}x${sgn(b)} = ${c}x${sgn(d)}`, ans: `x = ${lsM(x)}`, opts: lsOpts(`x = ${lsM(x)}`, [-x, x + 1, x - 2, x * 2].map((v) => `x = ${lsM(v)}`)), info: `${a - c}x = ${lsM(d - b)} → x = ${lsM(x)}` };
    const k = LS_R(2, 6), m = LS_R(-6, 6) || 2, r = k * (x + m);
    return { text: `Löse: ${k}(x${sgn(m)}) = ${lsM(r)}`, ans: `x = ${lsM(x)}`, opts: lsOpts(`x = ${lsM(x)}`, [r / k + m, -x, x + 1, r - m].filter(Number.isInteger).map((v) => `x = ${lsM(v)}`), (q) => `x = ${lsM(x + q + 1)}`), info: `x${sgn(m)} = ${lsM(r / k)} → x = ${lsM(x)}` };
  },
  binom() {
    const k = LS_R(2, 5), a = LS_R(1, 7), t = LS_R(0, 2);
    if (t === 0) return { text: `(${k}x + ${a})² = ?`, ans: `${k * k}x² + ${2 * k * a}x + ${a * a}`, opts: lsOpts(`${k * k}x² + ${2 * k * a}x + ${a * a}`, [`${k * k}x² + ${a * a}`, `${k}x² + ${2 * k * a}x + ${a * a}`, `${k * k}x² + ${k * a}x + ${a * a}`]), info: '(a + b)² = a² + 2ab + b²' };
    if (t === 1) return { text: `(${k}x − ${a})² = ?`, ans: `${k * k}x² − ${2 * k * a}x + ${a * a}`, opts: lsOpts(`${k * k}x² − ${2 * k * a}x + ${a * a}`, [`${k * k}x² − ${a * a}`, `${k * k}x² − ${2 * k * a}x − ${a * a}`, `${k * k}x² + ${2 * k * a}x + ${a * a}`]), info: '(a − b)² = a² − 2ab + b²' };
    return { text: `Faktorisiere: ${k * k}x² − ${a * a}`, ans: `(${k}x + ${a})(${k}x − ${a})`, opts: lsOpts(`(${k}x + ${a})(${k}x − ${a})`, [`(${k}x − ${a})²`, `(${k}x + ${a})²`, `(${k * k}x + ${a})(x − ${a})`]), info: 'a² − b² = (a + b)(a − b)' };
  },
  lgs() {
    const x = LS_R(-5, 8), y = LS_R(-5, 8), a = LS_R(1, 4), b = LS_R(1, 4), s = a * x + b * y, d = x - y, P = (u, v) => `x = ${lsM(u)}, y = ${lsM(v)}`;
    return { text: `Löse: ${a === 1 ? '' : a}x + ${b === 1 ? '' : b}y = ${lsM(s)}  und  x − y = ${lsM(d)}`, ans: P(x, y), opts: lsOpts(P(x, y), [P(y, x), P(-x, y), P(x, -y), P(x + 1, y + 1)]), info: `Probe: ${a}·${lsM(x)} + ${b}·${lsM(y)} = ${lsM(s)}` };
  },
  // Klasse 9
  pyth() {
    const [a, b, c] = fq.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25], [12, 16, 20], [20, 21, 29], [9, 40, 41], [15, 20, 25]]);
    if (Math.random() < 0.4) return { text: `Rechtwinkliges Dreieck: a = ${a} cm, b = ${b} cm. Hypotenuse c?`, ans: `${c} cm`, opts: lsOpts(`${c} cm`, [`${a + b} cm`, `${c + 1} cm`, `${c - 2} cm`, `${a * a + b * b} cm`]), info: `c² = ${a * a} + ${b * b} = ${c * c}` };
    if (Math.random() < 0.5) return { text: `Hypotenuse c = ${c} cm, Kathete a = ${a} cm. Wie lang ist b?`, ans: `${b} cm`, opts: lsOpts(`${b} cm`, [`${c - a} cm`, `${b + 1} cm`, `${b + 3} cm`, `${c + a} cm`]), info: `b² = ${c * c} − ${a * a} = ${b * b}` };
    const s = fq.pick([2, 3, 4, 5, 6]); return { text: `Wie lang ist die Diagonale eines Quadrats mit Seite ${s} cm?`, ans: `${s}√2 cm`, opts: lsOpts(`${s}√2 cm`, [`${2 * s} cm`, `${s}√3 cm`, `${s * s} cm`, `√${s} cm`]), info: `d = √(${s}² + ${s}²) = ${s}√2` };
  },
  wurzel() {
    const [n, k, r] = fq.pick([[8, 2, 2], [12, 2, 3], [18, 3, 2], [20, 2, 5], [27, 3, 3], [32, 4, 2], [45, 3, 5], [48, 4, 3], [50, 5, 2], [72, 6, 2], [75, 5, 3], [98, 7, 2], [200, 10, 2]]);
    if (Math.random() < 0.6) return { text: `Vereinfache √${n}`, ans: `${k}√${r}`, opts: lsOpts(`${k}√${r}`, [`${r}√${k}`, `${k * r}√2`, `${n / 2}`, `${k + 1}√${r}`]), info: `√${n} = √(${k * k} · ${r}) = ${k}√${r}` };
    const [a, b] = fq.pick([[2, 8], [3, 12], [2, 18], [5, 20], [3, 27], [2, 32], [6, 24]]); const v = Math.sqrt(a * b);
    return { text: `√${a} · √${b} = ?`, ans: String(v), opts: lsOpts(String(v), [`√${a + b}`, String(v * 2), String(a * b), `${a}√${b}`]), info: `√${a * b} = ${v}` };
  },
  potenz() {
    const t = LS_R(0, 2);
    if (t === 0) { const m = LS_R(11, 99) / 10, e = LS_R(3, 7), neg = Math.random() < 0.5, val = neg ? m / 10 ** e : m * 10 ** e;
      const sci = (x, y) => `${lsNum(x)} · 10${sup(y)}`;
      return { text: `${lsNum(val)} in wissenschaftlicher Schreibweise?`, ans: sci(m, neg ? -e : e), opts: lsOpts(sci(m, neg ? -e : e), [sci(m, neg ? e : -e), sci(m, neg ? -e + 1 : e + 1), sci(m, neg ? -e - 1 : e - 1), sci(m * 10, neg ? -e : e)]), info: `Komma ${e} Stellen ${neg ? 'nach rechts' : 'nach links'} verschieben.` }; }
    if (t === 1) { const m = LS_R(2, 5), n = LS_R(2, 4); return { text: `(x${sup(m)})${sup(n)} = ?`, ans: `x${sup(m * n)}`, opts: lsOpts(`x${sup(m * n)}`, [`x${sup(m + n)}`, `x${sup(m ** n)}`, `${n}x${sup(m)}`]), info: 'Potenz einer Potenz: Exponenten malnehmen.' }; }
    const m = LS_R(6, 12), n = LS_R(2, 5); return { text: `a${sup(m)} : a${sup(n)} = ?`, ans: `a${sup(m - n)}`, opts: lsOpts(`a${sup(m - n)}`, [`a${sup(m + n)}`, `a${sup(Math.round(m / n))}`, `a${sup(m * n)}`]), info: 'Gleiche Basis teilen: Exponenten abziehen.' };
  },
  zylinder() {
    const r = LS_R(2, 6), h = LS_R(3, 12);
    if (Math.random() < 0.5) return { text: `Zylinder mit r = ${r} cm, h = ${h} cm. Volumen (in π)?`, ans: `${r * r * h}π cm³`, opts: lsOpts(`${r * r * h}π cm³`, [2 * r * h, r * h, 2 * r * r * h, r * r + h].map((x) => `${x}π cm³`)), info: `V = π · r² · h = ${r * r * h}π cm³` };
    return { text: `Kreis mit r = ${r} cm. Flächeninhalt (in π)?`, ans: `${r * r}π cm²`, opts: lsOpts(`${r * r}π cm²`, [2 * r, r, 4 * r * r].map((x) => `${x}π cm²`)), info: `A = π · r² = ${r * r}π cm²` };
  },
  // Klasse 10
  quad() {
    let r1, r2; do { r1 = LS_R(-6, 7); r2 = LS_R(-6, 7); } while (r1 === r2 || r1 === 0 || r2 === 0 || r1 === -r2);
    const k = LS_R(1, 3), p = -(r1 + r2) * k, q = r1 * r2 * k;
    const eq = `${k === 1 ? '' : k}x²${p ? sgn(p) + 'x' : ''}${sgn(q)} = 0`.replace(/ ([+−]) 1x/, ' $1 x');
    const L = (a, b) => { const [x, y] = [a, b].sort((u, v) => u - v); return `x₁ = ${lsM(x)}, x₂ = ${lsM(y)}`; };
    return { text: `Löse: ${eq}`, ans: L(r1, r2), opts: lsOpts(L(r1, r2), [L(-r1, -r2), L(r1, -r2), L(-r1, r2), L(r1 * k, r2 * k)]), info: `${k > 1 ? `Erst durch ${k} teilen, dann ` : ''}p-q-Formel: x = ${lsM(r1)} oder x = ${lsM(r2)}` };
  },
  expo() {
    const t = LS_R(0, 2);
    if (t === 0) { const s = fq.pick([25, 50, 100, 300]), n = LS_R(3, 6), r = s * 2 ** n; return { text: `Bakterien verdoppeln sich jede Stunde. Am Anfang sind es ${s}. Wie viele nach ${n} Stunden?`, ans: lsNum(r), opts: lsNumOpts(r, [s * 2 * n, s * n, r / 2, r * 2]), info: `${s} · 2${sup(n)} = ${lsNum(r)}` }; }
    if (t === 1) { const K = fq.pick([1000, 2000, 5000]), p = fq.pick([10, 20]), r = K * (1 + p / 100) ** 2; return { text: `${lsNum(K)} € wachsen jedes Jahr um ${p} %. Wie viel nach 2 Jahren?`, ans: `${lsNum(r)} €`, opts: lsOpts(`${lsNum(r)} €`, [K * (1 + 2 * p / 100), K * (1 + p / 100), r + K * p / 100].map((x) => `${lsNum(x)} €`)), info: `${lsNum(K)} · ${lsNum(1 + p / 100)}² = ${lsNum(r)} €` }; }
    const s = fq.pick([800, 1600, 3200]), n = LS_R(2, 4), r = s / 2 ** n; return { text: `Ein Stoff halbiert sich jeden Tag. Heute ${s} g, wie viel nach ${n} Tagen?`, ans: `${lsNum(r)} g`, opts: lsOpts(`${lsNum(r)} g`, [s / (2 * n), s - 100 * n, r * 2, r / 2].map((x) => `${lsNum(x)} g`)), info: `${s} · (1/2)${sup(n)} = ${lsNum(r)} g` };
  },
  trig() {
    const t = LS_R(0, 2);
    if (t === 0) { const c = 2 * LS_R(2, 10); return { text: `Rechtwinkliges Dreieck, Hypotenuse c = ${c} cm, α = 30°. Wie lang ist die Gegenkathete a?`, ans: `${c / 2} cm`, opts: lsOpts(`${c / 2} cm`, [`${c} cm`, `${c / 2}√3 cm`, `${c * 2} cm`, `${c / 2}√2 cm`]), info: `a = c · sin(30°) = ${c} · 0,5 = ${c / 2} cm` }; }
    if (t === 1) { const [f, w, a] = fq.pick([['sin', 30, '1/2'], ['cos', 60, '1/2'], ['tan', 45, '1'], ['sin', 60, '½√3'], ['cos', 30, '½√3'], ['sin', 45, '½√2'], ['cos', 45, '½√2'], ['tan', 60, '√3'], ['tan', 30, '⅓√3'], ['sin', 90, '1'], ['cos', 90, '0']]);
      return { text: `${f}(${w}°) = ? (exakt)`, ans: a, opts: lsOpts(a, ['1/2', '½√2', '½√3', '√3', '⅓√3', '1', '0'].filter((x) => x !== a)), info: `${f}(${w}°) = ${a}` }; }
    const k = LS_R(2, 5); return { text: `Gegenkathete ${3 * k} cm, Ankathete ${4 * k} cm. tan(α) = ?`, ans: '3/4', opts: lsOpts('3/4', ['4/3', '3/5', '4/5']), info: `tan(α) = Gegenkathete : Ankathete = ${3 * k} : ${4 * k} = 3/4` };
  },
  // Klasse 11
  ableit() {
    if (Math.random() < 0.5) {
      const a = LS_R(2, 5), b = LS_R(1, 6), c = LS_R(1, 9), n = LS_R(3, 5);
      const fx = `${a}x${sup(n)} − ${b}x² + ${c}x`, ans = `${a * n}x${sup(n - 1)} − ${2 * b}x + ${c}`;
      return { text: `f(x) = ${fx}. f′(x) = ?`, ans, opts: lsOpts(ans, [`${a * n}x${sup(n - 1)} − ${2 * b}x`, `${a}x${sup(n - 1)} − ${b}x + ${c}`, `${a * n}x${sup(n)} − ${2 * b}x² + ${c}`, `${a * n}x${sup(n - 1)} − ${b}x + ${c}`]), info: 'Summenregel und Potenzregel: (xⁿ)′ = n · xⁿ⁻¹' };
    }
    const [f, a, w] = fq.pick([
      ['(2x + 1)³', '6(2x + 1)²', ['3(2x + 1)²', '6(2x + 1)³', '(2x + 1)²']], ['e^(3x)', '3e^(3x)', ['e^(3x)', '3x · e^(3x−1)', 'e^(3x) / 3']],
      ['sin(2x)', '2cos(2x)', ['cos(2x)', '−2cos(2x)', '2sin(2x)']], ['(x² + 1)⁴', '8x(x² + 1)³', ['4(x² + 1)³', '4x(x² + 1)³', '8(x² + 1)³']],
      ['x · eˣ', '(x + 1)eˣ', ['eˣ', 'x · eˣ', 'x²eˣ']], ['ln(x)', '1/x', ['x', 'eˣ', 'ln(x)/x']], ['√x', '1/(2√x)', ['2√x', '1/√x', '½x²']], ['cos(x)', '−sin(x)', ['sin(x)', '−cos(x)', 'cos(x)']]]);
    return { text: `f(x) = ${f}. f′(x) = ?`, ans: a, opts: lsOpts(a, w), info: `f′(x) = ${a} (Ketten- bzw. Produktregel)` };
  },
  extrem() {
    if (Math.random() < 0.5) { const d = LS_R(-5, 6) || 2, e = LS_R(-8, 8), b = -2 * d, c = d * d + e;
      return { text: `f(x) = x²${b ? sgn(b) + 'x' : ''}${sgn(c)}. Wo liegt der Tiefpunkt?`, ans: `T(${lsM(d)}|${lsM(e)})`, opts: lsOpts(`T(${lsM(d)}|${lsM(e)})`, [`T(${lsM(-d)}|${lsM(e)})`, `T(${lsM(d)}|${lsM(c)})`, `T(${lsM(b)}|${lsM(e)})`, `T(${lsM(d)}|${lsM(-e)})`]), info: `f′(x) = 2x${sgn(b)} = 0 → x = ${lsM(d)}, f(${lsM(d)}) = ${lsM(e)}` }; }
    const a = LS_R(1, 4); return { text: `f(x) = x³ − ${3 * a * a}x. Wo hat f Extremstellen?`, ans: `x = −${a} und x = ${a}`, opts: lsOpts(`x = −${a} und x = ${a}`, [`x = 0 und x = ${3 * a * a}`, `x = −${3 * a} und x = ${3 * a}`, `nur x = ${a}`, `x = −${a * a} und x = ${a * a}`]), info: `f′(x) = 3x² − ${3 * a * a} = 0 → x² = ${a * a}` };
  },
  log() {
    if (Math.random() < 0.5) { const b = fq.pick([2, 3, 5, 10]), x = b === 2 ? LS_R(3, 9) : LS_R(2, 4), s = LS_R(0, 2), v = b ** x;
      return { text: `Löse: ${b}^${s ? `(x + ${s})` : 'x'} = ${lsNum(v)}`, ans: `x = ${x - s}`, opts: lsOpts(`x = ${x - s}`, [x, x - s + 1, v / b, x + s].map((n) => `x = ${n}`)), info: `${b}${sup(x)} = ${lsNum(v)} → x${s ? ` + ${s}` : ''} = ${x}` }; }
    const [q, a, w] = fq.pick([['lg(100) + lg(1000)', '5', ['6', '1100', '3']], ['log₂(8) · log₃(9)', '6', ['5', '72', '17']], ['log₂(64) − log₂(4)', '4', ['60', '16', '2']], ['ln(e³)', '3', ['e³', '1', '3e']], ['log₅(1/25)', '−2', ['2', '1/2', '−1/2']], ['log₂(√2)', '1/2', ['2', '√2', '1']]]);
    return { text: `${q} = ?`, ans: a, opts: lsOpts(a, w), info: `Richtig ist ${a}.` };
  },
  // Klasse 12
  integral() {
    const n = LS_R(1, 2), k = LS_R(1, 3), a = LS_R(0, 2), b = a + LS_R(1, 3), c = k * (n + 1), r = k * (b ** (n + 1) - a ** (n + 1));
    const fx = `${c === 1 ? '' : c}x${n === 1 ? '' : sup(n)}`;
    return { text: `∫ von ${a} bis ${b} von ${fx} dx = ?`, ans: String(r), opts: lsOpts(String(r), [c * (b ** n - a ** n), r * 2, k * b ** (n + 1), c * (b - a)].map(String)), info: `Stammfunktion ${k === 1 ? '' : k}x${sup(n + 1)}: ${k * b ** (n + 1)} − ${k * a ** (n + 1)} = ${r}` };
  },
  wahrsch() {
    const t = LS_R(0, 2);
    if (t === 0) { const n = fq.pick([3, 4]), k = LS_R(1, n - 1), C = n === 3 ? [1, 3, 3, 1][k] : [1, 4, 6, 4, 1][k], r = lsFr(C, 2 ** n);
      return { text: `Eine Münze wird ${n}-mal geworfen. P(genau ${k}-mal Kopf) = ?`, ans: r, opts: lsOpts(r, [lsFr(1, 2 ** n), lsFr(k, n), lsFr(k, 2 ** n), lsFr(C + 1, 2 ** n)]), info: `Binomialverteilung: (${n} über ${k}) · (1/2)${sup(n)} = ${r}` }; }
    if (t === 1) { const r = LS_R(2, 5), b = LS_R(2, 5), g = r + b, res = lsFr(r * (r - 1), g * (g - 1));
      return { text: `Urne: ${r} rote, ${b} blaue Kugeln. Zwei Kugeln ohne Zurücklegen. P(beide rot) = ?`, ans: res, opts: lsOpts(res, [lsFr(r * r, g * g), lsFr(r, g), lsFr(r - 1, g - 1), lsFr(2 * r, g)]), info: `${r}/${g} · ${r - 1}/${g - 1} = ${res}` }; }
    const n = fq.pick([20, 50, 100]), p = fq.pick([0.1, 0.2, 0.3, 0.4]), E = n * p;
    return { text: `X ist binomialverteilt mit n = ${n} und p = ${lsNum(p)}. Erwartungswert E(X)?`, ans: lsNum(E), opts: lsOpts(lsNum(E), [n * (1 - p), E / 2, n, Math.round(Math.sqrt(n * p * (1 - p)) * 100) / 100].map(lsNum)), info: `E(X) = n · p = ${lsNum(E)}` };
  },
  vektor() {
    const t = LS_R(0, 2);
    if (t === 0) { const [dx, dy, dz, d] = fq.pick([[2, 3, 6, 7], [1, 2, 2, 3], [4, 4, 2, 6], [2, 6, 9, 11], [3, 4, 12, 13], [6, 2, 3, 7]]), A = [LS_R(-3, 3), LS_R(-3, 3), LS_R(-3, 3)], B = [A[0] + dx, A[1] - dy, A[2] + dz], P = (v) => `(${v.map(lsM).join('|')})`;
      return { text: `Abstand der Punkte A${P(A)} und B${P(B)}?`, ans: String(d), opts: lsOpts(String(d), [dx + dy + dz, d * d, d + 1, d - 1].map(String)), info: `√(${dx}² + ${dy}² + ${dz}²) = ${d}` }; }
    if (t === 1) { const a = [LS_R(-4, 4), LS_R(-4, 4), LS_R(-4, 4)], b = [LS_R(-4, 4), LS_R(-4, 4), LS_R(-4, 4)], d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2], s = (v) => `(${v.map(lsM).join('|')})`;
      return { text: `Skalarprodukt ${s(a)} · ${s(b)} = ?`, ans: lsM(d), opts: lsOpts(lsM(d), [-d, d + 2, d - 3, a[0] * b[0]].map(lsM)), info: `${a.map((x, i) => `${lsM(x)}·${lsM(b[i])}`).join(' + ')} = ${lsM(d)}` }; }
    const a = [LS_R(1, 4), LS_R(-3, 3), LS_R(1, 3)], y = LS_R(-3, 3), z = LS_R(-3, 3), num = -(a[1] * y + a[2] * z); const ok = num % a[0] === 0;
    const x = ok ? num / a[0] : 0, s = (v) => `(${v.map(lsM).join('|')})`;
    let b = ok ? [x, y, z] : [-a[1], a[0], 0];
    if (Math.random() < 0.5) b = [b[0] + 1, b[1], b[2] + (a[2] > 0 ? 1 : 0)];
    const dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2], ans = dot === 0 ? 'Ja, Skalarprodukt = 0' : 'Nein, Skalarprodukt ≠ 0';
    return { text: `Stehen ${s(a)} und ${s(b)} senkrecht aufeinander?`, ans, opts: ['Ja, Skalarprodukt = 0', 'Nein, Skalarprodukt ≠ 0'], info: `${a.map((v, i) => `${lsM(v)}·${lsM(b[i])}`).join(' + ')} = ${lsM(dot)}` };
  },
};

/* ================= Spiele den Klassenstufen zuordnen ================= */
(function lernspieleEinbauen() {
  if (typeof FQ_SUBJECTS === 'undefined') return;
  const D = FQ_SUBJECTS.deutsch, E = FQ_SUBJECTS.englisch;
  const grade = { dass: 6, komma: 7, wortart: 5, faelle: 5, rs: 5, irr: 'basics', tense: 7, signal: 7 };
  for (const m of [...D.modes, ...E.modes]) m.g = grade[m.id];
  D.modes.push(
    { g: 5, id: 'gross', icon: '🔠', name: 'Groß oder klein?', sub: 'Nomen, Nominalisierung, Tageszeiten', make: lsPair(DE_GROSS) },
    { g: 6, id: 'satzglied', icon: '🧩', name: 'Satzglieder', sub: 'Subjekt, Prädikat, Objekte', tip: 'Umstellprobe: Was zusammen bleibt, ist ein Satzglied. Wer/Was? = Subjekt, Wem? = Dativobjekt, Wen/Was? = Akkusativobjekt.', make: lsClass(DE_SATZGLIED, DE_SATZGLIEDER, { mark: true, pre: 'Welches Satzglied ist markiert?' }) },
    { g: 6, id: 'dezeit', icon: '⏰', name: 'Zeitformen', sub: 'Präsens bis Futur', make: lsClass(DE_ZEIT, DE_ZEITEN, { pre: 'In welcher Zeitform steht der Satz?' }) },
    { g: 7, id: 'passiv', icon: '🔄', name: 'Aktiv → Passiv', sub: 'Sätze umformen', tip: 'Passiv: werden + Partizip II. Die Zeitform bleibt gleich!', make: () => { const [a, ans, w] = fq.pick(DE_PASSIV); return { pre: 'Wie heißt der Satz im Passiv (gleiche Zeitform)?', text: a, ans, opts: lsOpts(ans, w), info: ans, long: true }; } },
    { g: 7, id: 'rede', icon: '💬', name: 'Wörtliche Rede', sub: 'Doppelpunkt, Komma, Anführungszeichen', make: lsPair(DE_REDE) },
    { g: 8, id: 'konj1', icon: '🗣', name: 'Indirekte Rede', sub: 'Konjunktiv I', tip: 'Konjunktiv I: Stamm + e (er sei, er habe, er komme).', make: lsGap(DE_KONJ1) },
    { g: 8, id: 'nebensatz', icon: '🔗', name: 'Satzarten', sub: 'Relativsatz, Konjunktionalsatz …', make: lsClass(DE_NEBENSATZ, DE_SATZARTEN, { mark: true, pre: 'Was für ein Satz ist markiert?' }) },
    { g: 8, id: 'fremdw', icon: '📚', name: 'Fremdwörter', sub: 'Was bedeutet das?', make: lsGap(DE_FREMDW) },
    { g: 9, id: 'stil', icon: '🎭', name: 'Stilmittel', sub: 'Metapher, Vergleich, Anapher …', make: lsClass(DE_STIL, DE_STILE, { pre: 'Welches Stilmittel ist das?' }) },
    { g: 9, id: 'konj2', icon: '💭', name: 'Konjunktiv II', sub: 'Wünsche und Unwirkliches', make: lsGap(DE_KONJ2) },
    { g: 9, id: 'textsorte', icon: '📝', name: 'Textsorten', sub: 'Erörterung, Inhaltsangabe …', make: lsClass(DE_TEXTSORTE, DE_TEXTSORTEN, { pre: 'Welche Textsorte ist gemeint?' }) },
    { g: 10, id: 'epoche', icon: '🏛', name: 'Literaturepochen', sub: 'Welches Werk passt wohin?', make: lsClass(DE_EPOCHE, DE_EPOCHEN, { pre: 'Zu welcher Epoche gehört das Werk?' }) },
    { g: 10, id: 'arg', icon: '⚖️', name: 'Argumente', sub: 'Fakten, Autorität, Erfahrung …', make: lsClass(DE_ARG, DE_ARGS, { pre: 'Welche Art von Argument ist das?' }) },
    { g: 10, id: 'infkomma', icon: '❟', name: 'Komma bei „zu“', sub: 'Infinitivgruppen', make: lsPair(DE_INFKOMMA) },
    { g: 11, id: 'stil2', icon: '🎨', name: 'Rhetorik für Profis', sub: 'Chiasmus, Oxymoron, Klimax …', make: lsGap(DE_STIL2) },
    { g: 11, id: 'autor', icon: '✒️', name: 'Autoren und Werke', sub: 'Wer schrieb was?', make: DE_AUTOR_Q },
    { g: 11, id: 'metrum', icon: '🎼', name: 'Lyrik', sub: 'Metrum, Reimschema, Gedichtform', make: lsGap(DE_METRUM) },
    { g: 12, id: 'epoche2', icon: '🕰', name: 'Epochen erkennen', sub: 'An den Merkmalen', make: lsClass(DE_EPOCHE2, DE_EPOCHEN) },
    { g: 12, id: 'kommu', icon: '📡', name: 'Kommunikationsmodelle', sub: 'Schulz von Thun, Watzlawick', make: lsGap(DE_KOMMU) },
    { g: 12, id: 'erzaehl', icon: '🎬', name: 'Erzähltechnik', sub: 'Erzähler, erlebte Rede, Zeit', make: lsGap(DE_ERZAEHL) },
  );
  E.modes.push(
    { g: 'basics', id: 'words', icon: '🔤', name: 'Wichtige Wörter', sub: 'Tage, Monate, Farben, Familie', make: EN_WORDS_Q },
    { g: 'basics', id: 'qwords', icon: '❓', name: 'Question Words', sub: 'What, Where, When …', make: lsClass(EN_QWORDS, EN_QW, { en: true }) },
    { g: 5, id: 'be', icon: '👋', name: 'to be & have got', sub: 'am, is, are, has, have', make: lsGap(EN_BE, { en: true }) },
    { g: 5, id: 's3', icon: '🐍', name: 'He, she, it – das s', sub: 'Simple Present', tip: 'He, she, it – das „s“ muss mit! Nach s, sh, ch, x, o: -es. Konsonant + y → -ies.', make: lsGap(EN_3S, { en: true }) },
    { g: 5, id: 'plural', icon: '👥', name: 'Plural', sub: 'child → children', make: lsGap(EN_PLURAL, { en: true }) },
    { g: 6, id: 'past', icon: '⏪', name: 'Simple Past', sub: 'Yesterday, last week …', make: lsGap(EN_PAST, { en: true }) },
    { g: 6, id: 'prog', icon: '▶️', name: 'Present Progressive', sub: 'oder Simple Present?', tip: 'Gerade jetzt (now, look!, listen!) → Progressive. Gewohnheit (usually, every day, never) → Simple Present.', make: lsGap(EN_PROG, { en: true }) },
    { g: 6, id: 'poss', icon: '👜', name: 'my, his, some, any', sub: 'Possessivbegleiter', make: lsGap(EN_POSS, { en: true }) },
    { g: 7, id: 'comp', icon: '📏', name: 'Steigerung', sub: 'bigger, more beautiful', make: lsGap(EN_COMP, { en: true }) },
    { g: 8, id: 'perf', icon: '✅', name: 'Present Perfect', sub: 'oder Simple Past?', tip: 'Zeitpunkt genannt (yesterday, ago, last …) → Simple Past. Bis jetzt (since, for, ever, never, just, yet) → Present Perfect.', make: lsGap(EN_PERF, { en: true }) },
    { g: 8, id: 'future', icon: '🔮', name: 'will oder going to?', sub: 'Die Zukunft', make: lsGap(EN_FUT, { en: true }) },
    { g: 8, id: 'adv', icon: '🏃', name: 'Adverbs', sub: 'quick → quickly', make: lsGap(EN_ADV, { en: true }) },
    { g: 9, id: 'if', icon: '🔀', name: 'If-Clauses', sub: 'Typ I, II und III', make: lsGap(EN_IF, { en: true }) },
    { g: 9, id: 'passive', icon: '🔄', name: 'Passive Voice', sub: 'is built, was made', make: lsGap(EN_PASSIVE, { en: true }) },
    { g: 9, id: 'rel', icon: '🔗', name: 'Relative Clauses', sub: 'who, which, whose', make: lsGap(EN_REL, { en: true }) },
    { g: 10, id: 'report', icon: '🗞', name: 'Reported Speech', sub: 'She said that …', tip: 'Backshift: am/is → was, will → would, have done → had done, can → could.', make: lsGap(EN_REPORT, { en: true }) },
    { g: 10, id: 'gerund', icon: '🧷', name: 'Gerund oder to-Infinitiv', sub: 'enjoy reading, want to go', make: lsGap(EN_GERUND, { en: true }) },
    { g: 10, id: 'pastperf', icon: '⏮', name: 'Past Perfect', sub: 'had done', make: lsGap(EN_PASTPERF, { en: true }) },
    { g: 11, id: 'style', icon: '🎭', name: 'Stylistic Devices', sub: 'metaphor, simile …', make: lsClass(EN_STYLE, EN_STYLES, { en: true }) },
    { g: 11, id: 'false', icon: '🪤', name: 'False Friends', sub: 'become ≠ bekommen', make: lsGap(EN_FALSE) },
    { g: 11, id: 'link', icon: '🧱', name: 'Linking Words', sub: 'however, although, despite', make: lsGap(EN_LINK, { en: true }) },
    { g: 12, id: 'phrasal', icon: '🧩', name: 'Phrasal Verbs', sub: 'give up, look after', make: lsGap(EN_PHRASAL, { en: true }) },
    { g: 12, id: 'collo', icon: '🤝', name: 'Collocations', sub: 'make a decision, do homework', make: lsGap(EN_COLLO, { en: true }) },
    { g: 12, id: 'part', icon: '🎓', name: 'Participle Constructions', sub: 'Having read …, Built in …', make: lsGap(EN_PART, { en: true }) },
  );
  FQ_SUBJECTS.mathe = {
    title: 'Mathe', icon: '➗', color: '#3b82f6', intro: 'Von Brüchen bis Integrale, nach Klassenstufe. Dazu zum Ausprobieren: Bruch-Pizza, Gleichungs-Waage, Pythagoras, Körper in 3D, Trigonometrie, Funktionen-Plotter und Zufallsexperimente.',
    extra: () => el('button', { class: 'card fq-vocab', onclick: () => { if (typeof calc !== 'undefined') { calc.mode = 'sprint'; saveCalc?.(); } showView('calc'); } },
      el('span', { class: 'fq-mi' }, '⚡'), el('span', { class: 'grow' }, el('b', {}, 'Kopfrechnen-Sprint'), el('span', { class: 'muted small' }, '60 Sekunden, so viele Aufgaben wie möglich')), el('span', { class: 'chat-go' }, '›')),
    modes: [
      { g: 5, id: 'bruchteil', icon: '🍕', name: 'Brüche', sub: 'Kürzen, erweitern, Anteile', make: MA.bruchteil },
      { g: 5, id: 'kopf', icon: '🧮', name: 'Rechnen mit Köpfchen', sub: 'Punkt vor Strich, Klammern', make: MA.kopf },
      { g: 5, id: 'teil', icon: '🔢', name: 'Teiler & Primzahlen', sub: 'ggT, kgV, Primzahlen', tip: 'ggT: größte Zahl, die beide teilt. kgV: kleinste Zahl, die in beiden Reihen vorkommt.', make: MA.teil },
      { g: 6, id: 'brueche', icon: '➗', name: 'Bruchrechnen', sub: 'Plus, minus, mal, geteilt', make: MA.brueche },
      { g: 6, id: 'dezimal', icon: '🔟', name: 'Dezimalzahlen', sub: 'Mal und geteilt mit Komma', make: MA.dezimal },
      { g: 6, id: 'koerper', icon: '📦', name: 'Quader', sub: 'Volumen und Oberfläche', make: MA.koerper },
      { g: 7, id: 'prozent', icon: '💯', name: 'Prozent & Zinsen', sub: 'Grundwert, Prozentsatz, Zinsen', make: MA.prozent },
      { g: 7, id: 'negativ', icon: '➖', name: 'Rationale Zahlen', sub: 'Negative Brüche und Kommazahlen', make: MA.negativ },
      { g: 7, id: 'terme', icon: '🔣', name: 'Terme', sub: 'Minusklammern, Produkte', make: MA.terme },
      { g: 8, id: 'gleich', icon: '⚖️', name: 'Gleichungen', sub: 'x auf beiden Seiten', make: MA.gleich },
      { g: 8, id: 'binom', icon: '🧷', name: 'Binomische Formeln', sub: 'Ausmultiplizieren, faktorisieren', make: MA.binom },
      { g: 8, id: 'lgs', icon: '✖️', name: 'Gleichungssysteme', sub: 'Zwei Gleichungen, zwei Unbekannte', make: MA.lgs },
      { g: 9, id: 'pyth', icon: '📐', name: 'Pythagoras', sub: 'a² + b² = c²', make: MA.pyth },
      { g: 9, id: 'wurzel', icon: '√', name: 'Wurzeln', sub: 'Vereinfachen, √50 = 5√2', make: MA.wurzel },
      { g: 9, id: 'potenz', icon: '⁵', name: 'Potenzen', sub: 'Regeln, 10-er Schreibweise', make: MA.potenz },
      { g: 9, id: 'zylinder', icon: '🥫', name: 'Kreis & Zylinder', sub: 'Mit π rechnen', make: MA.zylinder },
      { g: 10, id: 'quad', icon: '🎯', name: 'Quadratische Gleichungen', sub: 'p-q-Formel', make: MA.quad },
      { g: 10, id: 'expo', icon: '📈', name: 'Wachstum', sub: 'Exponentielles Wachstum und Zerfall', make: MA.expo },
      { g: 10, id: 'trig', icon: '📐', name: 'Trigonometrie', sub: 'sin, cos, tan exakt', make: MA.trig },
      { g: 11, id: 'ableit', icon: '📉', name: 'Ableitungen', sub: 'Summen-, Ketten-, Produktregel', make: MA.ableit },
      { g: 11, id: 'extrem', icon: '⛰', name: 'Extrempunkte', sub: 'f′(x) = 0', make: MA.extrem },
      { g: 11, id: 'log', icon: '🪵', name: 'Logarithmen', sub: 'Gleichungen und Regeln', make: MA.log },
      { g: 12, id: 'integral', icon: '∫', name: 'Integrale', sub: 'Bestimmte Integrale', make: MA.integral },
      { g: 12, id: 'wahrsch', icon: '🎲', name: 'Stochastik', sub: 'Binomialverteilung, Urnen', make: MA.wahrsch },
      { g: 12, id: 'vektor', icon: '➡️', name: 'Vektoren', sub: 'Abstände, Skalarprodukt', make: MA.vektor },
    ],
  };
  D.intro = 'Grammatik, Rechtschreibung und Literatur nach Klassenstufe. Dazu Werkstätten: Wortarten, Satzglieder, indirekte Rede, Fehlerjagd, Kommas, Gedichte (Reimschema, Metrum) und Erörterung.';
  E.intro = 'Von den Basics bis zum Abi: Grammatik, Wörter und Stil nach Klassenstufe. Deine Vokabeln findest du unter Tools → Vokabeltraining.';
  D.grades = [5, 6, 7, 8, 9, 10, 11, 12]; E.grades = ['basics', 5, 6, 7, 8, 9, 10, 11, 12]; FQ_SUBJECTS.mathe.grades = [5, 6, 7, 8, 9, 10, 11, 12];
})();
