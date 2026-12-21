/* Fächer 7: Französisch, Spanisch und Latein mit großen Wortschätzen und Verb-Trainern; mehr Kunst und Sport */
'use strict';

// Wortlisten: "deutsch=fremd" getrennt mit |
const F7_VOC = {
  fr: {
    schule: 'die Schule=l’école|der Lehrer=le professeur|das Heft=le cahier|der Stift=le stylo|das Buch=le livre|die Klasse=la classe|die Pause=la récréation|die Hausaufgaben=les devoirs|der Radiergummi=la gomme|die Tafel=le tableau|das Fach=la matière|lernen=apprendre',
    essen: 'das Brot=le pain|der Käse=le fromage|der Apfel=la pomme|das Wasser=l’eau|die Milch=le lait|das Fleisch=la viande|der Fisch=le poisson|das Ei=l’œuf|das Gemüse=les légumes|der Kuchen=le gâteau|die Erdbeere=la fraise|essen=manger',
    freizeit: 'spielen=jouer|tanzen=danser|lesen=lire|schwimmen=nager|der Film=le film|das Kino=le cinéma|die Musik=la musique|der Freund=l’ami|das Fahrrad=le vélo|der Sport=le sport|singen=chanter|das Spiel=le jeu',
    stadt: 'die Stadt=la ville|die Straße=la rue|der Bahnhof=la gare|die Kirche=l’église|der Laden=le magasin|die Bäckerei=la boulangerie|das Krankenhaus=l’hôpital|der Park=le parc|die Brücke=le pont|das Rathaus=la mairie|der Platz=la place|die Bank=la banque',
    koerper: 'der Kopf=la tête|die Hand=la main|der Fuß=le pied|das Auge=l’œil|der Mund=la bouche|die Nase=le nez|der Arm=le bras|das Bein=la jambe|das Ohr=l’oreille|der Bauch=le ventre|der Rücken=le dos|die Haare=les cheveux',
    adj: 'groß=grand|klein=petit|schön=beau|alt=vieux|neu=nouveau|gut=bon|schlecht=mauvais|lustig=drôle|müde=fatigué|glücklich=heureux|schnell=rapide|langsam=lent',
  },
  es: {
    schule: 'die Schule=la escuela|der Lehrer=el profesor|das Heft=el cuaderno|der Stift=el bolígrafo|das Buch=el libro|die Klasse=la clase|die Pause=el recreo|die Hausaufgaben=los deberes|der Radiergummi=la goma|die Tafel=la pizarra|das Fach=la asignatura|lernen=aprender',
    essen: 'das Brot=el pan|der Käse=el queso|der Apfel=la manzana|das Wasser=el agua|die Milch=la leche|das Fleisch=la carne|der Fisch=el pescado|das Ei=el huevo|das Gemüse=las verduras|der Kuchen=el pastel|die Erdbeere=la fresa|essen=comer',
    freizeit: 'spielen=jugar|tanzen=bailar|lesen=leer|schwimmen=nadar|der Film=la película|das Kino=el cine|die Musik=la música|der Freund=el amigo|das Fahrrad=la bicicleta|der Strand=la playa|singen=cantar|das Spiel=el juego',
    familie: 'die Mutter=la madre|der Vater=el padre|der Bruder=el hermano|die Schwester=la hermana|die Großmutter=la abuela|der Großvater=el abuelo|der Sohn=el hijo|die Tochter=la hija|der Onkel=el tío|die Tante=la tía|der Cousin=el primo|die Eltern=los padres',
    koerper: 'der Kopf=la cabeza|die Hand=la mano|der Fuß=el pie|das Auge=el ojo|der Mund=la boca|die Nase=la nariz|der Arm=el brazo|das Bein=la pierna|das Ohr=la oreja|der Bauch=la barriga|der Rücken=la espalda|die Haare=el pelo',
    adj: 'groß=grande|klein=pequeño|schön=bonito|alt=viejo|neu=nuevo|gut=bueno|schlecht=malo|lustig=divertido|müde=cansado|glücklich=feliz|schnell=rápido|langsam=lento',
  },
  la: {
    familia: 'der Vater=pater|die Mutter=mater|der Sohn=filius|die Tochter=filia|der Bruder=frater|die Schwester=soror|der Freund=amicus|der Junge=puer|das Mädchen=puella|der Mann=vir|die Frau=femina|der Mensch=homo',
    natura: 'das Wasser=aqua|das Feuer=ignis|die Erde=terra|der Himmel=caelum|das Meer=mare|der Wald=silva|der Berg=mons|der Fluss=flumen|die Sonne=sol|der Mond=luna|der Stern=stella|das Tier=animal',
    verba: 'lieben=amare|sehen=videre|hören=audire|sagen=dicere|kommen=venire|arbeiten=laborare|rufen=vocare|lachen=ridere|schreiben=scribere|lesen=legere|haben=habere|sein=esse',
    urbs: 'die Stadt=urbs|die Straße=via|das Haus=domus|der Tempel=templum|der Markt=forum|die Mauer=murus|das Tor=porta|der Herr=dominus|der Sklave=servus|der Senator=senator|der König=rex|das Volk=populus',
    adi: 'groß=magnus|klein=parvus|gut=bonus|schlecht=malus|viel=multus|neu=novus|alt=vetus|schön=pulcher|frei=liber|glücklich=laetus|stark=fortis|weise=sapiens',
    bellum: 'der Krieg=bellum|der Frieden=pax|der Soldat=miles|die Waffe=arma|der Sieg=victoria|der Feind=hostis|das Lager=castra|der Feldherr=imperator|kämpfen=pugnare|siegen=vincere|die Gefahr=periculum|die Angst=timor',
  },
};
const F7_LANG = { fr: ['Französisch', 'franzoesisch'], es: ['Spanisch', 'spanisch'], la: ['Latein', 'latein'] };
const f7Words = (lang, theme) => F7_VOC[lang][theme].split('|').map((p) => p.split('='));
function f7Vocab(lang, theme) {
  const W = f7Words(lang, theme), name = F7_LANG[lang][0];
  const make = () => {
    const [de, fx] = W[Math.floor(Math.random() * W.length)], toDe = Math.random() < 0.5;
    const others = f3Mix(W.filter((w) => w[0] !== de)).slice(0, 3);
    return toDe
      ? { text: `Was heißt „${fx}“?`, ans: de, opts: f3Mix([de, ...others.map((w) => w[0])]), info: `${fx} = ${de}` }
      : { text: `Wie heißt „${de}“ auf ${name}?`, ans: fx, opts: f3Mix([fx, ...others.map((w) => w[1])]), info: `${de} = ${fx}` };
  };
  return Object.assign(make, { pool: W.length * 2 > 10 ? 10 : W.length * 2 });
}
// Verb-Trainer: regelmäßige Verben konjugieren
const F7_CONJ = {
  fr: { persons: ['je', 'tu', 'il/elle', 'nous', 'vous', 'ils/elles'], groups: [
    ['er', ['e', 'es', 'e', 'ons', 'ez', 'ent'], ['parler', 'jouer', 'danser', 'regarder', 'chanter', 'travailler', 'aimer', 'écouter', 'habiter', 'chercher']],
    ['ir', ['is', 'is', 'it', 'issons', 'issez', 'issent'], ['finir', 'choisir', 'réussir', 'grandir', 'rougir']],
    ['re', ['s', 's', '', 'ons', 'ez', 'ent'], ['vendre', 'attendre', 'répondre', 'entendre', 'perdre']]] },
  es: { persons: ['yo', 'tú', 'él/ella', 'nosotros', 'vosotros', 'ellos'], groups: [
    ['ar', ['o', 'as', 'a', 'amos', 'áis', 'an'], ['hablar', 'bailar', 'cantar', 'trabajar', 'estudiar', 'escuchar', 'mirar', 'nadar', 'tomar', 'comprar']],
    ['er', ['o', 'es', 'e', 'emos', 'éis', 'en'], ['comer', 'beber', 'leer', 'aprender', 'correr', 'vender']],
    ['ir', ['o', 'es', 'e', 'imos', 'ís', 'en'], ['vivir', 'escribir', 'abrir', 'subir', 'decidir']]] },
  la: { persons: ['ich', 'du', 'er/sie/es', 'wir', 'ihr', 'sie (Pl.)'], groups: [
    ['are', ['o', 'as', 'at', 'amus', 'atis', 'ant'], ['amare', 'vocare', 'laudare', 'laborare', 'pugnare', 'clamare', 'portare', 'spectare']],
    ['ēre', ['eo', 'es', 'et', 'emus', 'etis', 'ent'], ['monere', 'habere', 'videre', 'tacere', 'debere', 'timere']],
    ['ire', ['io', 'is', 'it', 'imus', 'itis', 'iunt'], ['audire', 'venire', 'dormire', 'scire', 'sentire']]] },
};
function f7Form(lang, verb, gi, pi) {
  const G = F7_CONJ[lang].groups[gi], cut = lang === 'la' ? 3 : 2;
  let stem = verb.slice(0, -cut);
  if (lang === 'la' && gi === 0 && pi === 0) return `${stem}o`;
  if (lang === 'fr' && gi === 0 && pi === 3 && /g$/.test(stem)) stem += 'e'; // manger -> mangeons
  return stem + G[1][pi];
}
function f7Conj(lang) {
  const C = F7_CONJ[lang];
  return Object.assign(() => {
    const gi = Math.floor(Math.random() * C.groups.length), G = C.groups[gi], verb = G[2][Math.floor(Math.random() * G[2].length)], pi = Math.floor(Math.random() * 6);
    const ans = f7Form(lang, verb, gi, pi);
    const wrong = [0, 1, 2, 3, 4, 5].filter((k) => k !== pi).map((k) => f7Form(lang, verb, gi, k)).filter((w) => w !== ans);
    const opts = f3Mix([ans, ...f3Mix([...new Set(wrong)]).slice(0, 3)]);
    return { text: `${verb}: Welche Form passt zu „${C.persons[pi]}“?`, ans, opts, info: `${C.persons[pi]} → ${ans} (Verben auf -${G[0]})` };
  }, { pool: 10 });
}

/* Kunst und Sport: mehr Themen */
const F7_Q = {
  kunst: {
    analyse: [
      ['Was beschreibt man bei einer Bildanalyse zuerst?', 'Was auf dem Bild zu sehen ist', ['Was es kostet', 'Wie es riecht', 'Wer es gekauft hat'], 'Erst beschreiben, dann deuten.'],
      ['Was ist der Vordergrund?', 'Der Bereich, der dem Betrachter am nächsten wirkt', ['Der obere Bildrand', 'Der Rahmen', 'Die Signatur'], 'Dahinter: Mittel- und Hintergrund.'],
      ['Was bedeutet „Froschperspektive“?', 'Man sieht etwas von unten', ['Man sieht von oben', 'Man sieht durch Wasser', 'Man sieht ganz nah'], 'Dinge wirken dann groß und mächtig.'],
      ['Was bewirkt eine Diagonale im Bild?', 'Sie bringt Bewegung und Spannung', ['Sie macht es ruhig', 'Sie macht es kleiner', 'Gar nichts'], 'Waagerechte wirken ruhig.'],
      ['Was ist ein Hell-Dunkel-Kontrast?', 'Ein starker Unterschied zwischen hellen und dunklen Stellen', ['Zwei gleiche Farben', 'Ein Farbverlauf in Rot', 'Ein Bild ohne Licht'], 'Caravaggio war ein Meister darin.'],
      ['Was ist der „Goldene Schnitt“?', 'Ein harmonisches Teilungsverhältnis (etwa 1 : 1,618)', ['Ein Schnitt mit goldener Schere', 'Ein Rahmen aus Gold', 'Die Bildmitte'], 'Wichtige Dinge liegen oft auf diesen Linien.'],
      ['Was bedeutet „Atmosphärische Perspektive“?', 'Ferne Dinge wirken heller, bläulicher und unschärfer', ['Alles ist gleich scharf', 'Der Himmel ist rot', 'Es gibt keinen Horizont'], 'So entsteht Tiefe ohne Linien.'],
      ['Was ist ein Porträt?', 'Das Bild eines Menschen', ['Ein Landschaftsbild', 'Eine Skulptur aus Holz', 'Ein Stillleben'], 'Ein Selbstporträt zeigt den Künstler selbst.'],
    ],
    modern: [
      ['Was wollten die Impressionisten malen?', 'Licht und den Augenblick', ['Genaue Fotos', 'Nur Könige', 'Nur Schwarz-Weiß'], 'Oft draußen, mit schnellen Pinselstrichen.'],
      ['Was zeigt der Kubismus?', 'Gegenstände aus mehreren Blickwinkeln gleichzeitig in geometrischen Formen', ['Nur Würfel', 'Fotos', 'Landschaften im Nebel'], 'Picasso und Braque.'],
      ['Was ist typisch für den Expressionismus?', 'Starke, unnatürliche Farben, um Gefühle zu zeigen', ['Genaue Naturtreue', 'Nur Grautöne', 'Goldener Hintergrund'], 'Z. B. Franz Marcs blaue Pferde.'],
      ['Was ist Pop-Art?', 'Kunst mit Motiven aus Werbung, Comics und Alltag', ['Kunst aus dem Mittelalter', 'Musik', 'Höhlenmalerei'], 'Andy Warhol, Roy Lichtenstein.'],
      ['Was ist abstrakte Kunst?', 'Kunst, die nichts Gegenständliches abbildet', ['Kunst mit Tieren', 'Fotografie', 'Comics'], 'Kandinsky gilt als ein Pionier.'],
      ['Was ist Street-Art?', 'Kunst im öffentlichen Raum, z. B. an Hauswänden', ['Kunst nur im Museum', 'Ein Straßenschild', 'Verkehrsregeln'], 'Bekannt: Banksy.'],
      ['Was ist eine Installation?', 'Ein Kunstwerk, das einen Raum gestaltet', ['Ein Computerprogramm', 'Ein Bilderrahmen', 'Ein Pinsel'], 'Man kann oft hineingehen.'],
      ['Was zeigt der Surrealismus?', 'Traumhafte, unlogische Szenen', ['Nur Porträts', 'Genaue Landkarten', 'Werbeplakate'], 'Dalí, Magritte.'],
    ],
    design: [
      ['Was ist ein Logo?', 'Ein Zeichen, an dem man eine Marke erkennt', ['Ein Gedicht', 'Eine Schriftart', 'Ein Foto'], 'Gute Logos sind einfach.'],
      ['Was ist Typografie?', 'Die Gestaltung mit Schrift', ['Fotografieren', 'Bildhauerei', 'Tanz'], 'Serifenschriften haben kleine Füßchen.'],
      ['Was ist die Drittel-Regel beim Fotografieren?', 'Das Motiv auf eine der Drittel-Linien setzen', ['Immer 3 Fotos machen', 'Nur ein Drittel scharf stellen', 'Das Motiv genau in die Mitte'], 'Wirkt spannender als die Mitte.'],
      ['Was bedeutet „Belichtung“ beim Foto?', 'Wie viel Licht auf den Sensor fällt', ['Wie groß das Foto ist', 'Die Farbe des Rahmens', 'Die Anzahl der Pixel'], 'Zu viel: überbelichtet, zu wenig: unterbelichtet.'],
      ['Was ist ein Storyboard?', 'Gezeichnete Szenen als Plan für einen Film', ['Ein Bücherregal', 'Ein Drehbuch ohne Bilder', 'Eine Kamera'], 'Wie ein Comic des Films.'],
      ['Was ist Produktdesign?', 'Die Gestaltung von Gegenständen, die man benutzt', ['Werbung im Radio', 'Malen mit Öl', 'Theaterspielen'], 'Form und Funktion sollen passen.'],
    ],
  },
  sport: {
    ball: [
      ['Wie viele Spieler hat eine Basketball-Mannschaft auf dem Feld?', '5', ['6', '7', '11'], 'Ein Team besteht meist aus 12 Spielern.'],
      ['Was ist beim Fußball „Abseits“?', 'Ein Angreifer steht beim Pass näher am Tor als der vorletzte Verteidiger', ['Der Ball ist im Aus', 'Ein Foul im Strafraum', 'Ein Spieler verlässt das Feld'], 'Nur in der gegnerischen Hälfte.'],
      ['Wie viele Spieler stehen beim Handball pro Team auf dem Feld?', '7', ['5', '6', '11'], '6 Feldspieler und 1 Torwart.'],
      ['Wie oft darf ein Team im Volleyball den Ball berühren, bevor er rüber muss?', '3-mal', ['1-mal', '5-mal', 'beliebig oft'], 'Der Block zählt nicht mit.'],
      ['Was ist ein „Doppel“ beim Basketball?', 'Prellen mit beiden Händen oder nach dem Aufnehmen wieder prellen', ['Zwei Körbe hintereinander', 'Zwei Schiedsrichter', 'Ein Pass zu zweit'], 'Das ist ein Regelverstoß.'],
      ['Wie viele Punkte bekommt man beim Tennis nach dem ersten gewonnenen Ballwechsel?', '15', ['1', '10', '5'], '15, 30, 40, Spiel.'],
      ['Was passiert bei Gleichstand nach 90 Minuten im K.-o.-Spiel (Fußball)?', 'Verlängerung und eventuell Elfmeterschießen', ['Das Spiel wird wiederholt', 'Beide sind raus', 'Münzwurf'], '2 × 15 Minuten Verlängerung.'],
      ['Wie groß ist ein Fußballtor?', '7,32 m breit und 2,44 m hoch', ['5 × 2 m', '10 × 3 m', '3 × 2 m'], 'Das sind 8 Yards mal 8 Fuß.'],
    ],
    leicht: [
      ['Wie lang ist eine Stadionrunde?', '400 m', ['100 m', '200 m', '1000 m'], 'Auf der innersten Bahn.'],
      ['Was ist beim Sprintstart wichtig?', 'Tief starten und explosiv abdrücken', ['Langsam loslaufen', 'Aufrecht stehen', 'Rückwärts starten'], 'Startblöcke helfen dabei.'],
      ['Welche Technik nutzt man heute meist im Hochsprung?', 'Fosbury-Flop', ['Schersprung', 'Bauchsprung', 'Hocksprung'], 'Rücklings über die Latte.'],
      ['Wie viele Disziplinen hat ein Siebenkampf?', '7', ['5', '10', '3'], 'Die Mehrkampf-Disziplin der Frauen.'],
      ['Was wirft man im Kugelstoßen?', 'Eine Metallkugel', ['Einen Speer', 'Einen Diskus', 'Einen Hammer'], 'Man stößt sie aus der Schulter, nicht werfen!'],
      ['Wie lang ist die längste olympische Laufstrecke auf der Bahn?', '10.000 m', ['5.000 m', '42 km', '3.000 m'], 'Der Marathon läuft auf der Straße.'],
      ['Was misst man beim Weitsprung?', 'Vom Absprungbalken bis zum nächsten Abdruck in der Grube', ['Bis zur Fußspitze in der Luft', 'Die Höhe', 'Die Zeit'], 'Übertreten ist ungültig.'],
      ['Was ist eine Staffel?', 'Ein Team, das nacheinander läuft und einen Stab übergibt', ['Ein Lauf mit Hindernissen', 'Ein Sprung', 'Ein Wurf'], 'Z. B. 4 × 100 m.'],
    ],
    gesund: [
      ['Wie viel Bewegung am Tag empfiehlt die WHO für Kinder und Jugendliche?', 'mindestens 60 Minuten', ['10 Minuten', '5 Stunden', 'gar keine'], 'Davon ein Teil richtig anstrengend.'],
      ['Was ist die beste Durstlöscher beim Sport?', 'Wasser oder Saftschorle', ['Energydrinks', 'Cola', 'Milchshake'], 'Schorle bringt auch Mineralstoffe.'],
      ['Warum ist Schlaf wichtig für Sportler?', 'Der Körper erholt sich und Muskeln wachsen', ['Gar nicht', 'Damit man weniger isst', 'Weil es langweilig ist'], 'Jugendliche brauchen 8–10 Stunden.'],
      ['Welche Nährstoffe liefern vor allem Energie?', 'Kohlenhydrate', ['Vitamine', 'Wasser', 'Mineralstoffe'], 'Zum Beispiel Nudeln, Reis, Brot.'],
      ['Wofür braucht der Körper Eiweiß (Protein)?', 'Zum Aufbau von Muskeln und Zellen', ['Nur für Energie', 'Für die Haarfarbe', 'Gar nicht'], 'In Milch, Eiern, Hülsenfrüchten.'],
      ['Was sollte man bei einer Verstauchung tun (PECH-Regel)?', 'Pause, Eis, Compression, Hochlagern', ['Weiterspielen', 'Wärmen und massieren', 'Springen'], 'Und bei starken Schmerzen zum Arzt.'],
      ['Was bedeutet „Cool-down“?', 'Nach dem Sport locker auslaufen und dehnen', ['Kaltes Wasser trinken', 'Duschen', 'Sofort hinlegen'], 'Hilft dem Kreislauf.'],
      ['Wie berechnet man grob den maximalen Puls?', '220 minus Lebensalter', ['100 plus Alter', 'Alter mal 3', 'Immer 180'], 'Eine Faustformel.'],
    ],
  },
};
const F7_SPORT_GEN = [
  ['Puls-Rechner', () => { const age = f5R(10, 17), max = 220 - age, z = fq.pick([[0.6, 0.7, 'Fettverbrennung / lockere Ausdauer'], [0.7, 0.8, 'Ausdauertraining'], [0.8, 0.9, 'intensives Training']]); const lo = Math.round(max * z[0]), hi = Math.round(max * z[1]); const ans = `${lo}–${hi}`;
    return { text: `Du bist ${age}. Maximalpuls ≈ ${max}. In welchem Bereich trainierst du „${z[2]}“ (${z[0] * 100}–${z[1] * 100} %)?`, ans, opts: f5Opts(ans, [`${lo - 20}–${hi - 20}`, `${lo + 20}–${hi + 20}`, `${Math.round(max * 0.5)}–${Math.round(max * 0.6)}`, `${Math.round(max * 0.9)}–${max}`]), info: `${z[0] * 100} % von ${max} = ${lo}, ${z[1] * 100} % = ${hi}` }; }],
  ['Tempo', () => { const km = fq.pick([1, 2, 3, 5, 10]), min = km * fq.pick([4, 5, 6, 8]); const v = Math.round(km / (min / 60) * 10) / 10; const ans = `${f5Num(v)} km/h`;
    return { text: `Du läufst ${km} km in ${min} Minuten. Wie schnell bist du im Schnitt?`, ans, opts: f5Opts(ans, [`${f5Num(v + 2)} km/h`, `${f5Num(Math.max(1, v - 2))} km/h`, `${f5Num(v * 2)} km/h`, `${f5Num(km * 2)} km/h`]), info: `${km} km : ${min / 60 === 1 ? '1 Stunde' : `${f5Num(min / 60)} h`} = ${ans}` }; }],
];

(function f7Add() {
  if (typeof FQ_SUBJECTS === 'undefined' || typeof lsGap !== 'function') return;
  const push = (subj, g, id, icon, name, sub, make) => {
    const S = FQ_SUBJECTS[subj]; if (!S || S.modes.some((m) => m.id === id)) return;
    S.modes.push({ g, id, icon, name, sub, make });
    if (S.grades && !S.grades.includes(g)) S.grades.push(g), S.grades.sort((a, b) => a - b);
  };
  const longify = (f) => Object.assign(() => { const q = f(); if (q.opts.some((o) => o.length > 34)) q.long = true; return q; }, { pool: f.pool });
  const VT = { schule: ['🏫', 'Wörter: Schule', 6], essen: ['🍎', 'Wörter: Essen', 6], freizeit: ['🎾', 'Wörter: Freizeit', 6], stadt: ['🏙️', 'Wörter: In der Stadt', 7], koerper: ['🧍', 'Wörter: Körper', 7], adj: ['✨', 'Wörter: Eigenschaften', 7], familie: ['👨‍👩‍👧', 'Wörter: Familie', 7],
    familia: ['👨‍👩‍👧', 'Vokabeln: Familie', 6], natura: ['🌋', 'Vokabeln: Natur', 6], verba: ['🔤', 'Vokabeln: Verben', 6], urbs: ['🏛️', 'Vokabeln: Stadt Rom', 7], adi: ['✨', 'Vokabeln: Adjektive', 7], bellum: ['⚔️', 'Vokabeln: Krieg und Frieden', 8] };
  for (const lang of ['fr', 'es', 'la']) {
    const subj = F7_LANG[lang][1];
    for (const theme of Object.keys(F7_VOC[lang])) { const [icon, name, g] = VT[theme]; push(subj, lang === 'es' ? g + 1 : g, `voc-${theme}`, icon, name, '12 Wörter, hin und zurück', f7Vocab(lang, theme)); }
    push(subj, lang === 'la' ? 6 : 7, 'konj', '🔁', 'Verben konjugieren', lang === 'fr' ? '-er, -ir, -re' : lang === 'es' ? '-ar, -er, -ir' : 'a-, e-, i-Konjugation', f7Conj(lang));
  }
  for (const [subj, list] of [['kunst', [[7, 'analyse', '🔍', 'Bilder analysieren', 'Perspektive, Komposition'], [8, 'modern', '🌀', 'Moderne Kunst', 'Impressionismus bis Street-Art'], [9, 'design', '📷', 'Design und Foto', 'Logo, Typografie, Drittel-Regel']]],
    ['sport', [[5, 'ball', '🏀', 'Ballsport', 'Fußball, Basketball, Volleyball'], [6, 'leicht', '🏃', 'Leichtathletik', 'Sprint, Sprung, Wurf'], [7, 'gesund', '🥗', 'Gesund und fit', 'Ernährung, Schlaf, Erste Hilfe']]]]) {
    for (const [g, id, icon, name, sub] of list) push(subj, g, id, icon, name, sub, longify(lsGap(F7_Q[subj][id])));
  }
  // Sport: Rechen-Labor
  if (typeof F3_REG !== 'undefined' && F3_REG.sport && !F3_REG.sport.TABS.some((t) => t[0] === 'rechnen')) { F3_REG.sport.TABS.push(['rechnen', '🫀 Puls & Tempo']); F3_REG.sport.make.rechnen = () => f5Gen('sp-gen', '🫀 Puls und Tempo', '', F7_SPORT_GEN); }
})();
