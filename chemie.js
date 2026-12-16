/* Chemie: Quiz nach Klassenstufe + Bereiche (Periodensystem, Moleküle bauen, Element-Spiele) */

/* --- Elemente: Symbol, Name, Masse --- */
const CH_SYM = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ');
const CH_NAME = 'Wasserstoff Helium Lithium Beryllium Bor Kohlenstoff Stickstoff Sauerstoff Fluor Neon Natrium Magnesium Aluminium Silicium Phosphor Schwefel Chlor Argon Kalium Calcium Scandium Titan Vanadium Chrom Mangan Eisen Cobalt Nickel Kupfer Zink Gallium Germanium Arsen Selen Brom Krypton Rubidium Strontium Yttrium Zirconium Niob Molybdän Technetium Ruthenium Rhodium Palladium Silber Cadmium Indium Zinn Antimon Tellur Iod Xenon Caesium Barium Lanthan Cer Praseodym Neodym Promethium Samarium Europium Gadolinium Terbium Dysprosium Holmium Erbium Thulium Ytterbium Lutetium Hafnium Tantal Wolfram Rhenium Osmium Iridium Platin Gold Quecksilber Thallium Blei Bismut Polonium Astat Radon Francium Radium Actinium Thorium Protactinium Uran Neptunium Plutonium Americium Curium Berkelium Californium Einsteinium Fermium Mendelevium Nobelium Lawrencium Rutherfordium Dubnium Seaborgium Bohrium Hassium Meitnerium Darmstadtium Roentgenium Copernicium Nihonium Flerovium Moscovium Livermorium Tenness Oganesson'.split(' ');
const CH_MASS = '1.008 4.003 6.94 9.012 10.81 12.01 14.01 16.00 19.00 20.18 22.99 24.31 26.98 28.09 30.97 32.06 35.45 39.95 39.10 40.08 44.96 47.87 50.94 52.00 54.94 55.85 58.93 58.69 63.55 65.38 69.72 72.63 74.92 78.97 79.90 83.80 85.47 87.62 88.91 91.22 92.91 95.95 (98) 101.1 102.9 106.4 107.9 112.4 114.8 118.7 121.8 127.6 126.9 131.3 132.9 137.3 138.9 140.1 140.9 144.2 (145) 150.4 152.0 157.3 158.9 162.5 164.9 167.3 168.9 173.0 175.0 178.5 180.9 183.8 186.2 190.2 192.2 195.1 197.0 200.6 204.4 207.2 209.0 (209) (210) (222) (223) (226) (227) 232.0 231.0 238.0 (237) (244) (243) (247) (247) (251) (252) (257) (258) (259) (266) (267) (268) (269) (270) (277) (278) (281) (282) (285) (286) (289) (290) (293) (294) (294)'.split(' ');
const CH_CATS = {
  alkali: { n: 'Alkalimetall', c: '#ff8a65', z: [3, 11, 19, 37, 55, 87] },
  erdalkali: { n: 'Erdalkalimetall', c: '#ffb74d', z: [4, 12, 20, 38, 56, 88] },
  uebergang: { n: 'Übergangsmetall', c: '#f48fb1', z: [] },
  metall: { n: 'Metall', c: '#b0bec5', z: [13, 31, 49, 50, 81, 82, 83, 84, 113, 114, 115, 116] },
  halbmetall: { n: 'Halbmetall', c: '#aed581', z: [5, 14, 32, 33, 51, 52] },
  nichtmetall: { n: 'Nichtmetall', c: '#81d4fa', z: [1, 6, 7, 8, 15, 16, 34] },
  halogen: { n: 'Halogen', c: '#fff176', z: [9, 17, 35, 53, 85, 117] },
  edelgas: { n: 'Edelgas', c: '#ce93d8', z: [2, 10, 18, 36, 54, 86, 118] },
  lanthanoid: { n: 'Lanthanoid', c: '#80cbc4', z: [] },
  actinoid: { n: 'Actinoid', c: '#a5d6a7', z: [] },
};
const CH_FACTS = {
  1: 'Das häufigste Element im Universum. Die Sonne verschmilzt es zu Helium.', 2: 'Leichter als Luft, darum steigen Heliumballons. Es reagiert mit nichts.', 3: 'Steckt in fast jedem Handy-Akku.',
  6: 'Grundlage allen Lebens. Diamant und Graphit (Bleistift) sind beide reiner Kohlenstoff.', 7: 'Luft besteht zu etwa 78 % aus Stickstoff.', 8: 'Etwa 21 % der Luft. Ohne Sauerstoff keine Atmung und kein Feuer.',
  9: 'Das reaktionsfreudigste Element überhaupt. Fluorid steckt in Zahnpasta.', 10: 'Leuchtet in Leuchtreklamen rot-orange.', 11: 'Reagiert heftig mit Wasser. Zusammen mit Chlor bildet es Kochsalz.',
  12: 'Brennt mit grellweißem Licht, darum steckt es in Wunderkerzen.', 13: 'Das häufigste Metall der Erdkruste: Alufolie, Dosen, Fahrräder.', 14: 'Aus Silicium sind Computerchips. Daher der Name „Silicon Valley“.',
  16: 'Riecht in Verbindungen nach faulen Eiern (Schwefelwasserstoff).', 17: 'Ein giftiges grünes Gas. Es desinfiziert Schwimmbadwasser.', 18: 'Füllt Glühlampen und schützt beim Schweißen.',
  19: 'Bananen enthalten viel Kalium.', 20: 'Baustein von Knochen und Zähnen. Kalk ist Calciumcarbonat.', 26: 'Das wichtigste Gebrauchsmetall. Stahl ist Eisen mit wenig Kohlenstoff.',
  29: 'Leitet Strom sehr gut, darum sind Kabel aus Kupfer.', 30: 'Schützt Eisen vor Rost (verzinkt).', 47: 'Leitet Strom und Wärme am besten von allen Metallen.', 50: 'Früher für Teller und Becher; heute in Lötzinn.',
  53: 'Wird Speisesalz zugesetzt, damit die Schilddrüse gesund bleibt.', 74: 'Hat den höchsten Schmelzpunkt aller Metalle (über 3400 °C).', 78: 'Steckt im Autokatalysator.',
  79: 'Rostet nie und ist sehr gut formbar. Ein Gramm kann man zu einem 3 km langen Draht ziehen.', 80: 'Das einzige Metall, das bei Zimmertemperatur flüssig ist.', 82: 'Schwer und giftig. Früher in Wasserleitungen.',
  86: 'Ein radioaktives Gas, das aus dem Boden kommen kann.', 92: 'Brennstoff in Kernkraftwerken.', 110: 'Benannt nach Darmstadt, wo es 1994 entdeckt wurde.', 118: 'Das schwerste bekannte Element. Es zerfällt in Millisekunden.',
};
const CH_EL = CH_SYM.map((s, i) => {
  const z = i + 1;
  let cat = Object.keys(CH_CATS).find((k) => CH_CATS[k].z.includes(z));
  if (!cat) cat = (z >= 57 && z <= 71) ? 'lanthanoid' : (z >= 89 && z <= 103) ? 'actinoid' : 'uebergang';
  // Platz im Periodensystem
  let row, col;
  if (z === 1) { row = 1; col = 1; } else if (z === 2) { row = 1; col = 18; }
  else if (z <= 18) { const b = z <= 10 ? 2 : 10; row = z <= 10 ? 2 : 3; const k = z - b; col = k <= 2 ? k : k + 10; }
  else if (z <= 54) { row = z <= 36 ? 4 : 5; col = z - (z <= 36 ? 18 : 36); }
  else { const b = z <= 86 ? 54 : 86; row = z <= 86 ? 6 : 7; const k = z - b; if (k <= 2) col = k; else if (k <= 17) { row = z <= 86 ? 9 : 10; col = k + 1; } else col = k - 14; }
  return { z, s, name: CH_NAME[i], m: CH_MASS[i], cat, row, col, period: row >= 9 ? row - 3 : row, group: row >= 9 ? null : col };
});
const chEl = (s) => CH_EL.find((e) => e.s === s);
// Elektronen auf den Schalen (Hauptgruppen-Schema bis Calcium)
function chShells(z) { if (z > 20) return null; const out = []; let r = z; for (const cap of [2, 8, 8, 2]) { if (r <= 0) break; out.push(Math.min(cap, r)); r -= cap; } return out; }
const chMainGroup = (e) => (e.group === 1 || e.group === 2) ? e.group : (e.group >= 13 ? e.group - 10 : null);

/* --- Quizfragen nach Klassenstufe: [Frage, richtig, [falsch], Erklärung] --- */
const CH_Q = {
  stoffe: [
    ['Wie nennt man ein Gemisch aus Sand und Wasser?', 'Suspension', ['Emulsion', 'Lösung', 'Legierung'], 'Feste Teilchen schweben in einer Flüssigkeit.'],
    ['Wie nennt man ein Gemisch aus Öl und Wasser, wenn man es schüttelt?', 'Emulsion', ['Suspension', 'Lösung', 'Rauch'], 'Zwei Flüssigkeiten, die sich nicht lösen.'],
    ['Mit welchem Verfahren trennt man Sand von Wasser am einfachsten?', 'Filtrieren', ['Destillieren', 'Eindampfen', 'Magnetscheiden'], 'Der Filter hält den Sand zurück.'],
    ['Wie gewinnt man Salz aus Salzwasser zurück?', 'Eindampfen', ['Filtrieren', 'Dekantieren', 'Sieben'], 'Das Wasser verdampft, das Salz bleibt.'],
    ['Mit welchem Verfahren trennt man Alkohol von Wasser?', 'Destillation', ['Filtration', 'Sedimentation', 'Magnettrennung'], 'Alkohol siedet bei 78 °C, Wasser bei 100 °C.'],
    ['Wie trennt man Eisenspäne von Schwefelpulver?', 'Mit einem Magneten', ['Durch Filtrieren', 'Durch Destillieren', 'Durch Eindampfen'], 'Nur Eisen wird angezogen.'],
    ['Wie heißt der Übergang von fest zu flüssig?', 'Schmelzen', ['Erstarren', 'Verdampfen', 'Kondensieren'], 'Eis schmilzt zu Wasser.'],
    ['Wie heißt der Übergang von gasförmig zu flüssig?', 'Kondensieren', ['Verdampfen', 'Sublimieren', 'Schmelzen'], 'Wasserdampf beschlägt den Spiegel.'],
    ['Wie heißt der direkte Übergang von fest zu gasförmig?', 'Sublimieren', ['Resublimieren', 'Verdunsten', 'Schmelzen'], 'Trockeneis sublimiert.'],
    ['Bei welcher Temperatur siedet Wasser (auf Meereshöhe)?', '100 °C', ['0 °C', '78 °C', '120 °C'], 'Und bei 0 °C gefriert es.'],
    ['Was beschreibt die Dichte eines Stoffs?', 'Masse pro Volumen', ['Volumen pro Masse', 'Wärme pro Zeit', 'Kraft pro Fläche'], 'Formel: ρ = m / V.'],
    ['Welche Dichte hat Wasser ungefähr?', '1 g/cm³', ['10 g/cm³', '0,1 g/cm³', '7,9 g/cm³'], 'Darum schwimmt Holz (unter 1) und Eisen geht unter.'],
    ['Was ist Luft?', 'Ein Gemisch aus Gasen', ['Ein Element', 'Eine Verbindung', 'Reiner Sauerstoff'], 'Vor allem Stickstoff und Sauerstoff.'],
    ['Was ist das Teilchenmodell?', 'Alle Stoffe bestehen aus winzigen Teilchen', ['Stoffe bestehen aus Wasser', 'Nur Gase haben Teilchen', 'Teilchen sind mit bloßem Auge sichtbar'], 'In Gasen bewegen sie sich frei, in Feststoffen sind sie fest angeordnet.'],
    ['Wie nennt man eine Mischung aus zwei Metallen, z. B. Bronze?', 'Legierung', ['Emulsion', 'Suspension', 'Verbindung'], 'Bronze = Kupfer + Zinn.'],
  ],
  reaktion: [
    ['Woran erkennt man eine chemische Reaktion?', 'Es entstehen neue Stoffe mit neuen Eigenschaften', ['Der Stoff wird nur kleiner', 'Der Stoff schmilzt', 'Der Stoff ändert seine Form'], 'Schmelzen ist nur eine Zustandsänderung.'],
    ['Was braucht ein Feuer? (Verbrennungsdreieck)', 'Brennstoff, Sauerstoff, Zündtemperatur', ['Holz, Wasser, Wind', 'Licht, Wärme, Luft', 'Kohle, Stickstoff, Funken'], 'Fehlt eines, geht das Feuer aus.'],
    ['Warum löscht eine Decke ein kleines Feuer?', 'Sie nimmt dem Feuer den Sauerstoff', ['Sie kühlt es ab', 'Sie nimmt den Brennstoff weg', 'Sie ist nass'], 'Ohne Sauerstoff keine Verbrennung.'],
    ['Warum darf man brennendes Fett nie mit Wasser löschen?', 'Das Wasser verdampft explosionsartig und schleudert Fett hoch', ['Wasser macht das Fett kälter', 'Wasser ist brennbar', 'Es passiert nichts'], 'Stattdessen Deckel drauf!'],
    ['Was entsteht, wenn Kohlenstoff vollständig verbrennt?', 'Kohlenstoffdioxid', ['Kohlenstoffmonoxid', 'Wasser', 'Methan'], 'C + O₂ → CO₂'],
    ['Was entsteht, wenn Wasserstoff verbrennt?', 'Wasser', ['Kohlenstoffdioxid', 'Sauerstoff', 'Rauch'], '2 H₂ + O₂ → 2 H₂O'],
    ['Was ist eine exotherme Reaktion?', 'Eine Reaktion, die Energie abgibt', ['Eine Reaktion, die Energie aufnimmt', 'Eine Reaktion ohne Energie', 'Eine Reaktion nur bei Kälte'], 'Zum Beispiel eine Verbrennung.'],
    ['Was ist eine endotherme Reaktion?', 'Eine Reaktion, die ständig Energie braucht', ['Eine Reaktion, die Wärme abgibt', 'Eine Explosion', 'Eine Reaktion ohne Produkte'], 'Hört man auf zu heizen, stoppt sie.'],
    ['Was macht ein Katalysator?', 'Er beschleunigt eine Reaktion, ohne verbraucht zu werden', ['Er stoppt jede Reaktion', 'Er wird bei der Reaktion verbraucht', 'Er macht Stoffe schwerer'], 'Er senkt die Aktivierungsenergie.'],
    ['Was besagt das Gesetz von der Erhaltung der Masse?', 'Die Masse der Ausgangsstoffe ist gleich der Masse der Produkte', ['Bei Reaktionen geht Masse verloren', 'Gase haben keine Masse', 'Produkte sind immer schwerer'], 'Atome gehen nicht verloren, sie werden nur neu verbunden.'],
    ['Wie heißen die Stoffe links vom Reaktionspfeil?', 'Edukte (Ausgangsstoffe)', ['Produkte', 'Katalysatoren', 'Lösungen'], 'Rechts stehen die Produkte.'],
    ['Was ist Rost?', 'Eisenoxid', ['Eisensulfid', 'Kupferoxid', 'Eisen und Wasser gemischt'], 'Eisen reagiert mit Sauerstoff und Wasser.'],
    ['Was braucht Eisen, um zu rosten?', 'Sauerstoff und Wasser', ['Nur Wärme', 'Nur Licht', 'Stickstoff'], 'Darum rostet Eisen in trockener Luft kaum.'],
    ['Was ist eine Oxidation (einfache Definition)?', 'Eine Reaktion mit Sauerstoff', ['Eine Reaktion mit Wasser', 'Das Schmelzen eines Metalls', 'Das Lösen von Salz'], 'Später: Abgabe von Elektronen.'],
    ['Welches Gas weist man mit der Glimmspanprobe nach?', 'Sauerstoff', ['Wasserstoff', 'Kohlenstoffdioxid', 'Stickstoff'], 'Ein glimmender Span flammt wieder auf.'],
    ['Welches Gas weist man mit der Knallgasprobe nach?', 'Wasserstoff', ['Sauerstoff', 'Chlor', 'Helium'], 'Es gibt einen pfeifenden Knall.'],
    ['Womit weist man Kohlenstoffdioxid nach?', 'Kalkwasser wird trüb', ['Ein Glimmspan flammt auf', 'Es knallt', 'Es riecht nach Ei'], 'Es entsteht weißer Kalk.'],
  ],
  atom: [
    ['Woraus besteht ein Atomkern?', 'Aus Protonen und Neutronen', ['Aus Elektronen', 'Aus Protonen und Elektronen', 'Nur aus Neutronen'], 'Die Elektronen sind in der Hülle.'],
    ['Welche Ladung hat ein Elektron?', 'Negativ', ['Positiv', 'Keine', 'Mal so, mal so'], 'Protonen sind positiv, Neutronen neutral.'],
    ['Was gibt die Ordnungszahl an?', 'Die Anzahl der Protonen', ['Die Anzahl der Neutronen', 'Die Masse des Atoms', 'Die Anzahl der Schalen'], 'Im neutralen Atom gleich der Elektronenzahl.'],
    ['Wie viele Protonen hat ein Kohlenstoffatom?', '6', ['12', '4', '8'], 'Ordnungszahl 6.'],
    ['Wie viele Elektronen passen auf die erste Schale?', '2', ['8', '18', '4'], 'Darum hat Helium eine volle Schale.'],
    ['Wie viele Elektronen passen (in der Schule) auf die zweite Schale?', '8', ['2', '6', '18'], 'Neon hat 2 + 8 Elektronen.'],
    ['Wie nennt man die Elektronen auf der äußersten Schale?', 'Valenzelektronen (Außenelektronen)', ['Kernelektronen', 'Neutronen', 'Ionen'], 'Sie bestimmen, wie ein Element reagiert.'],
    ['Was verrät die Hauptgruppe eines Elements?', 'Die Zahl der Außenelektronen', ['Die Zahl der Schalen', 'Die Masse', 'Die Farbe'], 'Hauptgruppe I: 1 Außenelektron.'],
    ['Was verrät die Periode eines Elements?', 'Die Zahl der Elektronenschalen', ['Die Zahl der Außenelektronen', 'Die Zahl der Neutronen', 'Ob es ein Metall ist'], 'Natrium (3. Periode) hat 3 Schalen.'],
    ['Was sind Isotope?', 'Atome eines Elements mit verschieden vielen Neutronen', ['Atome mit verschieden vielen Protonen', 'Geladene Atome', 'Verschiedene Elemente mit gleicher Masse'], 'Zum Beispiel C-12 und C-14.'],
    ['Was ist ein Ion?', 'Ein elektrisch geladenes Atom', ['Ein Atom ohne Kern', 'Ein sehr großes Atom', 'Ein Molekül aus zwei Atomen'], 'Es hat Elektronen abgegeben oder aufgenommen.'],
    ['Wer entwickelte das Atommodell mit Kern und Schalen (1913)?', 'Niels Bohr', ['Albert Einstein', 'Marie Curie', 'Isaac Newton'], 'Das Bohrsche Atommodell.'],
    ['Was zeigte Rutherfords Goldfolienversuch?', 'Atome sind fast leer und haben einen winzigen Kern', ['Atome sind massive Kugeln', 'Gold ist radioaktiv', 'Elektronen sind positiv'], 'Die meisten Teilchen flogen einfach durch.'],
    ['Warum reagieren Edelgase kaum?', 'Ihre äußerste Schale ist voll besetzt', ['Sie sind zu schwer', 'Sie haben keine Elektronen', 'Sie sind flüssig'], 'Diesen Zustand (Edelgaskonfiguration) wollen andere Atome auch erreichen.'],
  ],
  pse: [
    ['Wie heißen die Elemente der 1. Hauptgruppe (ohne Wasserstoff)?', 'Alkalimetalle', ['Erdalkalimetalle', 'Halogene', 'Edelgase'], 'Lithium, Natrium, Kalium …'],
    ['Wie heißen die Elemente der 7. Hauptgruppe?', 'Halogene', ['Edelgase', 'Alkalimetalle', 'Chalkogene'], 'Fluor, Chlor, Brom, Iod. „Salzbildner“.'],
    ['Wie heißen die Elemente der 8. Hauptgruppe?', 'Edelgase', ['Halogene', 'Metalle', 'Erdalkalimetalle'], 'Helium, Neon, Argon …'],
    ['Wie heißen die Elemente der 2. Hauptgruppe?', 'Erdalkalimetalle', ['Alkalimetalle', 'Halogene', 'Übergangsmetalle'], 'Beryllium, Magnesium, Calcium …'],
    ['Wer gilt als Erfinder des Periodensystems (1869)?', 'Dmitri Mendelejew', ['Marie Curie', 'Niels Bohr', 'John Dalton'], 'Er ließ sogar Lücken für noch unbekannte Elemente.'],
    ['Wie viele Elemente kennt man heute?', '118', ['92', '100', '150'], 'Das letzte ist Oganesson.'],
    ['Wie reagieren Alkalimetalle mit Wasser?', 'Heftig, es entsteht Wasserstoff und eine Lauge', ['Gar nicht', 'Sie lösen sich still auf', 'Sie werden zu Gold'], 'Je weiter unten, desto heftiger.'],
    ['Warum bewahrt man Natrium unter Öl auf?', 'Damit es nicht mit Luft und Wasser reagiert', ['Damit es nicht schmilzt', 'Damit es glänzt', 'Weil es sonst verdampft'], 'Natrium reagiert sehr schnell.'],
    ['Was haben alle Elemente einer Hauptgruppe gemeinsam?', 'Gleich viele Außenelektronen', ['Gleiche Masse', 'Gleiche Farbe', 'Gleich viele Neutronen'], 'Darum reagieren sie ähnlich.'],
    ['Wo stehen die Metalle im Periodensystem?', 'Vor allem links und in der Mitte', ['Nur rechts oben', 'Nur in der letzten Spalte', 'Nur ganz oben'], 'Nichtmetalle stehen rechts oben.'],
    ['Welches chemische Symbol hat Gold?', 'Au', ['Go', 'Gd', 'Ag'], 'Von lateinisch „aurum“.'],
    ['Welches chemische Symbol hat Eisen?', 'Fe', ['Ei', 'Ir', 'E'], 'Von lateinisch „ferrum“.'],
    ['Welches chemische Symbol hat Natrium?', 'Na', ['N', 'Nt', 'So'], 'Von „natrium“, englisch sodium.'],
    ['Welches Element hat das Symbol K?', 'Kalium', ['Kupfer', 'Kohlenstoff', 'Krypton'], 'Von „kalium“, englisch potassium.'],
    ['Welches Element hat das Symbol Hg?', 'Quecksilber', ['Wasserstoff', 'Helium', 'Hafnium'], 'Von griechisch „hydrargyrum“ (Wassersilber).'],
  ],
  bindung: [
    ['Wie entsteht eine Ionenbindung?', 'Ein Metall gibt Elektronen an ein Nichtmetall ab', ['Zwei Nichtmetalle teilen Elektronen', 'Metallatome teilen ein Elektronengas', 'Zwei Edelgase verbinden sich'], 'Beispiel: Natriumchlorid.'],
    ['Wie entsteht eine Elektronenpaarbindung?', 'Nichtmetallatome teilen sich Elektronenpaare', ['Ein Metall gibt Elektronen ab', 'Protonen werden getauscht', 'Durch Magnetismus'], 'Auch Atombindung oder kovalente Bindung.'],
    ['Welche Bindung gibt es in Kochsalz (NaCl)?', 'Ionenbindung', ['Elektronenpaarbindung', 'Metallbindung', 'Wasserstoffbrücke'], 'Na⁺ und Cl⁻ ziehen sich an.'],
    ['Welche Bindung gibt es im Wassermolekül?', 'Polare Elektronenpaarbindung', ['Ionenbindung', 'Metallbindung', 'Keine'], 'Sauerstoff zieht die Elektronen stärker an.'],
    ['Warum leiten Metalle Strom?', 'Sie haben frei bewegliche Elektronen', ['Sie enthalten Wasser', 'Sie sind kalt', 'Sie sind magnetisch'], 'Das „Elektronengas“.'],
    ['Warum leitet eine Salzlösung Strom, festes Salz aber nicht?', 'In der Lösung können sich die Ionen bewegen', ['Wasser ist ein Metall', 'Festes Salz hat keine Ionen', 'Strom braucht Wärme'], 'Im Kristall sitzen die Ionen fest.'],
    ['Wie viele Bindungen geht ein Kohlenstoffatom meist ein?', '4', ['1', '2', '3'], 'Er hat 4 Außenelektronen.'],
    ['Wie viele Bindungen geht ein Sauerstoffatom meist ein?', '2', ['1', '3', '4'], 'Ihm fehlen 2 Elektronen zur vollen Schale.'],
    ['Was ist die Elektronegativität?', 'Wie stark ein Atom Bindungselektronen anzieht', ['Die Ladung eines Elektrons', 'Die Zahl der Elektronen', 'Die Masse eines Atoms'], 'Fluor hat den höchsten Wert.'],
    ['Welche Ladung hat ein Chlorid-Ion?', '1−', ['1+', '2−', '2+'], 'Chlor nimmt ein Elektron auf.'],
    ['Welche Ladung hat ein Magnesium-Ion?', '2+', ['1+', '2−', '3+'], 'Magnesium gibt 2 Elektronen ab.'],
    ['Was sind Wasserstoffbrücken?', 'Anziehungen zwischen Molekülen, z. B. zwischen Wassermolekülen', ['Bindungen im Atomkern', 'Eine Ionenbindung', 'Brücken aus Wasserstoffgas'], 'Darum hat Wasser einen hohen Siedepunkt.'],
  ],
  saeure: [
    ['Welchen pH-Wert hat reines Wasser?', '7', ['0', '1', '14'], 'pH 7 ist neutral.'],
    ['Ein pH-Wert von 2 ist …', 'stark sauer', ['neutral', 'stark basisch', 'leicht basisch'], 'Unter 7 sauer, über 7 basisch.'],
    ['Ein pH-Wert von 12 ist …', 'basisch (alkalisch)', ['sauer', 'neutral', 'giftig'], 'Zum Beispiel Natronlauge.'],
    ['Welche Farbe zeigt Universalindikator bei einer Säure?', 'Rot', ['Blau', 'Grün', 'Gelb'], 'Neutral grün, basisch blau.'],
    ['Welche Teilchen machen eine Lösung sauer?', 'Oxonium-Ionen (H₃O⁺)', ['Hydroxid-Ionen (OH⁻)', 'Natrium-Ionen', 'Elektronen'], 'Säuren geben Protonen ab.'],
    ['Welche Teilchen machen eine Lösung basisch?', 'Hydroxid-Ionen (OH⁻)', ['Oxonium-Ionen (H₃O⁺)', 'Chlorid-Ionen', 'Protonen'], 'Laugen enthalten OH⁻.'],
    ['Was entsteht bei einer Neutralisation?', 'Wasser und ein Salz', ['Nur Gas', 'Eine stärkere Säure', 'Metall'], 'Säure + Lauge → Salz + Wasser.'],
    ['Welche Säure ist im Magen?', 'Salzsäure', ['Schwefelsäure', 'Essigsäure', 'Zitronensäure'], 'Sie hilft bei der Verdauung.'],
    ['Welche Säure ist in Essig?', 'Essigsäure', ['Salzsäure', 'Kohlensäure', 'Milchsäure'], 'Formel: CH₃COOH.'],
    ['Welche Säure ist in Mineralwasser mit Sprudel?', 'Kohlensäure', ['Salzsäure', 'Phosphorsäure', 'Essigsäure'], 'CO₂ löst sich in Wasser.'],
    ['Wie heißt die Formel von Salzsäure (gelöst)?', 'HCl', ['H₂SO₄', 'NaOH', 'HNO₃'], 'Chlorwasserstoff in Wasser.'],
    ['Wie heißt die Formel von Schwefelsäure?', 'H₂SO₄', ['HCl', 'H₂CO₃', 'NaCl'], 'Eine starke Säure, z. B. in Autobatterien.'],
    ['Was ist eine Säure nach Brønsted?', 'Ein Protonendonator', ['Ein Protonenakzeptor', 'Ein Elektronendonator', 'Ein Metall'], 'Basen nehmen Protonen auf.'],
    ['Was macht man, wenn Säure auf die Haut kommt?', 'Mit viel Wasser abspülen', ['Mit Lauge neutralisieren', 'Abwischen und weitermachen', 'Mit Öl einreiben'], 'Und der Lehrkraft Bescheid sagen.'],
  ],
  organik: [
    ['Was untersucht die organische Chemie?', 'Kohlenstoffverbindungen', ['Nur Metalle', 'Nur Gase', 'Nur Salze'], 'Fast alle Stoffe des Lebens.'],
    ['Wie heißt das einfachste Alkan?', 'Methan', ['Ethan', 'Propan', 'Butan'], 'CH₄, Hauptbestandteil von Erdgas.'],
    ['Welche Formel hat Ethan?', 'C₂H₆', ['C₂H₄', 'CH₄', 'C₃H₈'], 'Alkane: CₙH₂ₙ₊₂.'],
    ['Wie heißt die allgemeine Formel der Alkane?', 'CₙH₂ₙ₊₂', ['CₙH₂ₙ', 'CₙH₂ₙ₋₂', 'CₙHₙ'], 'Nur Einfachbindungen.'],
    ['Was haben Alkene, das Alkane nicht haben?', 'Eine C=C-Doppelbindung', ['Ein Sauerstoffatom', 'Eine Dreifachbindung', 'Ein Metallatom'], 'Zum Beispiel Ethen.'],
    ['Welche funktionelle Gruppe haben Alkohole?', 'Hydroxygruppe (–OH)', ['Carboxygruppe (–COOH)', 'Aminogruppe (–NH₂)', 'Doppelbindung'], 'Zum Beispiel Ethanol.'],
    ['Welche funktionelle Gruppe haben Carbonsäuren?', 'Carboxygruppe (–COOH)', ['Hydroxygruppe (–OH)', 'Estergruppe', 'Aldehydgruppe'], 'Zum Beispiel Essigsäure.'],
    ['Was entsteht aus einem Alkohol und einer Carbonsäure?', 'Ein Ester (und Wasser)', ['Ein Alkan', 'Ein Salz', 'Ein Metall'], 'Ester riechen oft fruchtig.'],
    ['Wie heißt der Alkohol in Getränken?', 'Ethanol', ['Methanol', 'Propanol', 'Glycerin'], 'Methanol ist sehr giftig.'],
    ['Was entsteht bei der Gärung von Zucker durch Hefe?', 'Ethanol und Kohlenstoffdioxid', ['Methan und Wasser', 'Essig und Sauerstoff', 'Stärke'], 'So entstehen Bier, Wein und lockerer Brotteig.'],
    ['Was sind Isomere?', 'Stoffe mit gleicher Summenformel, aber anderer Struktur', ['Stoffe mit gleicher Struktur', 'Gleiche Atome mit anderer Masse', 'Geladene Moleküle'], 'Zum Beispiel Butan und Isobutan.'],
    ['Woraus wird Benzin hauptsächlich gewonnen?', 'Erdöl', ['Erdgas', 'Kohle', 'Holz'], 'Durch fraktionierte Destillation.'],
    ['Woraus bestehen Kunststoffe wie Polyethylen?', 'Aus langen Ketten (Polymeren)', ['Aus Metallatomen', 'Aus Salzkristallen', 'Aus einzelnen Atomen'], 'Viele kleine Monomere werden verknüpft.'],
    ['Welche funktionelle Gruppe hat ein Aldehyd?', '–CHO', ['–OH', '–COOH', '–NH₂'], 'Zum Beispiel Methanal (Formaldehyd).'],
  ],
  redox: [
    ['Was ist eine Oxidation (erweitert)?', 'Abgabe von Elektronen', ['Aufnahme von Elektronen', 'Aufnahme von Protonen', 'Abgabe von Neutronen'], 'Merksatz: OIL RIG – Oxidation Is Loss.'],
    ['Was ist eine Reduktion (erweitert)?', 'Aufnahme von Elektronen', ['Abgabe von Elektronen', 'Abgabe von Sauerstoff an Luft', 'Erhitzen'], 'Reduction Is Gain.'],
    ['Was passiert bei einer Redoxreaktion?', 'Oxidation und Reduktion laufen gleichzeitig ab', ['Nur eine Oxidation', 'Nur eine Reduktion', 'Gar nichts'], 'Elektronen werden übertragen.'],
    ['Welche Oxidationszahl hat Sauerstoff meistens?', '−II', ['+II', '0', '−I'], 'Ausnahme z. B. in Peroxiden.'],
    ['Welche Oxidationszahl hat ein Element in reiner Form (z. B. O₂)?', '0', ['+I', '−II', '+II'], 'Elemente haben immer 0.'],
    ['Was ist ein Reduktionsmittel?', 'Ein Stoff, der Elektronen abgibt', ['Ein Stoff, der Elektronen aufnimmt', 'Ein Katalysator', 'Ein Indikator'], 'Es wird dabei selbst oxidiert.'],
    ['Was ist eine Elektrolyse?', 'Eine Redoxreaktion, die durch Strom erzwungen wird', ['Ein Stromkabel', 'Eine Neutralisation', 'Eine Destillation'], 'Zum Beispiel Wasser in H₂ und O₂ zerlegen.'],
    ['Wo findet in einer Batterie die Oxidation statt?', 'Am Minuspol (Anode)', ['Am Pluspol', 'In der Mitte', 'Nirgends'], 'Dort werden Elektronen abgegeben.'],
    ['Welches Metall ist unedler: Zink oder Kupfer?', 'Zink', ['Kupfer', 'Beide gleich', 'Keins von beiden'], 'Zink gibt leichter Elektronen ab.'],
    ['Was passiert, wenn man einen Eisennagel in Kupfersulfatlösung legt?', 'Kupfer scheidet sich auf dem Nagel ab', ['Nichts', 'Der Nagel wird zu Gold', 'Die Lösung wird farblos und der Nagel schmilzt'], 'Eisen ist unedler und gibt Elektronen an Kupfer-Ionen ab.'],
    ['Wie gewinnt man im Hochofen Eisen aus Eisenoxid?', 'Durch Reduktion mit Kohlenstoff(monoxid)', ['Durch Oxidation mit Luft', 'Durch Auflösen in Wasser', 'Durch Filtrieren'], 'Der Sauerstoff wird dem Eisen entzogen.'],
  ],
};
const chMk = (bank) => Object.assign(() => { const [t, a, w, info] = fq.pick(bank); return { text: t, ans: a, opts: fq.mix([a, ...w]), info, long: [a, ...w].some((o) => o.length > 34) }; }, { pool: bank.length });
const chSymQ = () => Object.assign(() => { const e = fq.pick(CH_EL.slice(0, 56).filter((x) => x.z <= 38 || [47, 50, 53, 54, 56].includes(x.z)).concat([79, 80, 82, 78, 92, 86].map((z) => CH_EL[z - 1]))); const toSym = Math.random() < 0.5; const pool = CH_EL.slice(0, 92); const wrong = fq.mix(pool.filter((x) => x !== e)).slice(0, 3); return toSym ? { text: `Welches Symbol hat ${e.name}?`, ans: e.s, opts: fq.mix([e.s, ...wrong.map((x) => x.s)]), info: `${e.name} = ${e.s} (Ordnungszahl ${e.z})` } : { text: `Welches Element hat das Symbol „${e.s}“?`, ans: e.name, opts: fq.mix([e.name, ...wrong.map((x) => x.name)]), info: `${e.s} = ${e.name}` }; }, { pool: 50 });
if (typeof FQ_SUBJECTS !== 'undefined') {
  FQ_SUBJECTS.chemie = {
    title: 'Chemie', icon: '⚗️', color: '#f97316', grades: [7, 8, 9, 10, 11],
    intro: 'Stoffe, Atome, Reaktionen und mehr. Dazu ein Periodensystem zum Antippen und ein Molekül-Baukasten.',
    modes: [
      { g: 7, id: 'stoffe', icon: '🧪', name: 'Stoffe und Gemische', sub: 'Trennverfahren, Aggregatzustände', make: chMk(CH_Q.stoffe) },
      { g: 7, id: 'reaktion', icon: '🔥', name: 'Chemische Reaktionen', sub: 'Verbrennung, Nachweise, Energie', make: chMk(CH_Q.reaktion) },
      { g: 8, id: 'atom', icon: '⚛️', name: 'Atombau', sub: 'Kern, Hülle, Schalen', make: chMk(CH_Q.atom) },
      { g: 8, id: 'pse', icon: '🧱', name: 'Periodensystem', sub: 'Gruppen, Perioden, Symbole', make: chMk(CH_Q.pse) },
      { g: 8, id: 'symbole', icon: '🔤', name: 'Element-Symbole', sub: 'Name ↔ Symbol', make: chSymQ() },
      { g: 9, id: 'bindung', icon: '🔗', name: 'Chemische Bindung', sub: 'Ionen, Elektronenpaare, Metalle', make: chMk(CH_Q.bindung) },
      { g: 9, id: 'saeure', icon: '🍋', name: 'Säuren und Basen', sub: 'pH-Wert, Neutralisation', make: chMk(CH_Q.saeure) },
      { g: 10, id: 'organik', icon: '🛢️', name: 'Organische Chemie', sub: 'Alkane, Alkohole, Ester', make: chMk(CH_Q.organik) },
      { g: 11, id: 'redox', icon: '🔋', name: 'Redoxreaktionen', sub: 'Elektronen, Batterie, Elektrolyse', make: chMk(CH_Q.redox) },
    ],
  };
}

/* --- Gemeinsames --- */
const chPut = (node, ...kids) => node.replaceChildren(...kids.filter((k) => k != null && k !== false));
const chBest = (k) => Number(localStorage.getItem(`schulplaner.ch.${k}`) || 0);
const chSetBest = (k, v) => { if (v > chBest(k)) localStorage.setItem(`schulplaner.ch.${k}`, String(v)); };
function chReward(right, label) {
  const t = right >= 9 ? 3 : right >= 7 ? 2 : right >= 5 ? 1 : 0;
  if (t && typeof earnTrophy === 'function') earnTrophy(t, label);
  if (typeof earn === 'function') earn(right >= 9 ? 6 : right >= 7 ? 4 : 2, `${label}: ${right}/10`, null);
  if (right >= 9) confetti?.(70);
  return t;
}
function chResult(card, head, right, best, t, again) {
  chPut(card, head, el('div', { class: 'ear-res' }, el('div', { class: 'geo-res-score' }, `${right}/10`),
    el('p', {}, right >= 9 ? 'Ausgezeichnet, Chemie-Profi! 🦊' : right >= 6 ? 'Gut gemacht!' : 'Weiter üben, das wird!'),
    el('p', { class: 'muted small' }, `Rekord: ${best}/10`),
    t ? el('p', { class: 'fq-troph' }, `+${t} 🏆 für die Spiele-Ecke`) : el('p', { class: 'muted small' }, 'Ab 5 richtigen gibt es 🏆.'),
    el('button', { class: 'btn primary', onclick: again }, '↻ Nochmal')));
}
function chPickNew(id, gen, keyOf, seen) {
  let got = null; try { got = typeof qhPick === 'function' ? qhPick(id, gen, keyOf, seen) : null; } catch (e) { got = null; }
  if (!got) { const q = gen(); got = { q, key: keyOf(q) }; }
  seen.push(got.key); return got.q;
}

/* --- 🧱 Periodensystem --- */
const chp = { sel: Number(localStorage.getItem('schulplaner.ch.sel')) || 6, hl: null };
function chBohrSvg(e) {
  const sh = chShells(e.z); if (!sh) return null;
  const R = [26, 44, 62, 80];
  let s = `<svg viewBox="-95 -95 190 190" class="ch-bohr" role="img" aria-label="Atommodell"><circle r="14" class="ch-core"/><text y="4" class="ch-core-t">${e.z}+</text>`;
  sh.forEach((n, i) => {
    s += `<circle r="${R[i]}" class="ch-orbit"/>`;
    for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2 - Math.PI / 2 + i * 0.4; s += `<circle cx="${(Math.cos(a) * R[i]).toFixed(1)}" cy="${(Math.sin(a) * R[i]).toFixed(1)}" r="5" class="ch-e"/>`; }
  });
  return s + '</svg>';
}
function chTableEl(onPick, opts = {}) {
  const grid = el('div', { class: 'ch-pse', role: 'grid', 'aria-label': 'Periodensystem' });
  for (const e of CH_EL) {
    const b = el('button', { class: `ch-cell ${opts.sel === e.z ? 'sel' : ''} ${opts.ok === e.z ? 'ok' : ''} ${opts.bad === e.z ? 'bad' : ''} ${chp.hl && chp.hl !== e.cat ? 'dim' : ''}`, style: `grid-row:${e.row};grid-column:${e.col};--cc:${CH_CATS[e.cat].c}`, 'aria-label': `${e.name}, ${e.z}`, onclick: () => onPick(e) },
      el('span', { class: 'ch-z' }, String(e.z)), el('b', {}, opts.hideSym ? '' : e.s));
    grid.append(b);
  }
  // Platzhalter für Lanthanoide/Actinoide
  grid.append(el('span', { class: 'ch-cell ch-ph', style: `grid-row:6;grid-column:3;--cc:${CH_CATS.lanthanoid.c}` }, el('span', { class: 'ch-z' }, '57–71')));
  grid.append(el('span', { class: 'ch-cell ch-ph', style: `grid-row:7;grid-column:3;--cc:${CH_CATS.actinoid.c}` }, el('span', { class: 'ch-z' }, '89–103')));
  return el('div', { class: 'ch-pse-wrap' }, grid);
}
function chPseCard() {
  const card = el('div', { class: 'card en-card ch-card' });
  const draw = () => {
    const e = CH_EL[chp.sel - 1], mg = chMainGroup(e);
    const legend = el('div', { class: 'ch-legend' }, Object.entries(CH_CATS).map(([k, c]) => el('button', { class: `ch-leg ${chp.hl === k ? 'active' : ''}`, style: `--cc:${c.c}`, onclick: () => { chp.hl = chp.hl === k ? null : k; draw(); } }, c.n)));
    const info = el('div', { class: 'ch-info' },
      el('div', { class: 'ch-big', style: `--cc:${CH_CATS[e.cat].c}` }, el('span', { class: 'ch-z' }, String(e.z)), el('b', {}, e.s), el('span', { class: 'ch-m' }, e.m)),
      el('div', { class: 'grow' }, el('h3', {}, e.name),
        el('p', { class: 'muted small' }, `${CH_CATS[e.cat].n} · ${e.group ? `Gruppe ${e.group}` : 'eigene Reihe'} · Periode ${e.period}`),
        el('p', { class: 'small' }, `${e.z} Protonen und ${e.z} Elektronen · Atommasse ${e.m} u${mg ? ` · ${mg} Außenelektron${mg === 1 ? '' : 'en'}` : ''}`),
        CH_FACTS[e.z] ? el('p', { class: 'small ch-fact' }, `💡 ${CH_FACTS[e.z]}`) : null));
    const bohr = chBohrSvg(e); const bohrBox = bohr ? el('div', { class: 'ch-bohr-box' }) : null; if (bohrBox) bohrBox.innerHTML = bohr + `<p class="muted small">Schalen: ${chShells(e.z).join(' · ')}</p>`;
    chPut(card, el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '🧱 Periodensystem')),
      el('p', { class: 'muted small' }, 'Tippe ein Element an. Tippe auf eine Farbe, um eine Gruppe hervorzuheben.'),
      chTableEl((x) => { chp.sel = x.z; localStorage.setItem('schulplaner.ch.sel', x.z); draw(); }, { sel: e.z }),
      legend, el('div', { class: 'ch-detail' }, info, bohrBox));
  };
  draw();
  return card;
}

/* --- 🎯 Element-Spiele: im Periodensystem finden / Symbol-Quiz --- */
const chg = { kind: localStorage.getItem('schulplaner.ch.gameKind') || 'find', n: 0, right: 0, q: null, seen: [], done: false, locked: false };
const CH_FIND_POOL = CH_EL.filter((e) => e.z <= 36 || [47, 50, 53, 54, 55, 56, 74, 78, 79, 80, 82, 86, 92].includes(e.z));
function chGameNew() {
  chg.q = chPickNew(`ch:find`, () => { const e = fq.pick(CH_FIND_POOL); return { e }; }, (x) => x.e.s, chg.seen);
  chg.locked = false;
}
function chGameCard() {
  const card = el('div', { class: 'card nq-card en-card ch-card' });
  const restart = () => { chg.n = 0; chg.right = 0; chg.seen = []; chg.done = false; chg.q = null; draw(); };
  const draw = () => {
    const kinds = el('div', { class: 'segmented small-seg' }, [['find', 'Element finden'], ['group', 'Gruppe finden']].map(([k, n]) => el('button', { class: chg.kind === k ? 'active' : '', onclick: () => { chg.kind = k; localStorage.setItem('schulplaner.ch.gameKind', k); restart(); } }, n)));
    const head = el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '🎯 Element-Jagd'), kinds);
    const bk = `game-${chg.kind}`;
    if (chg.done) { chSetBest(bk, chg.right); return chResult(card, head, chg.right, chBest(bk), chReward(chg.right, 'Element-Jagd'), restart); }
    if (!chg.q) chGameNew();
    const e = chg.q.e, fb = el('div', { class: 'nq-fb' });
    const ask = chg.kind === 'find' ? `Wo steht ${e.name}?` : `Tippe ein Element der Gruppe „${CH_CATS[e.cat].n}“ an`;
    let table;
    const pick = (x) => {
      if (chg.locked) return; chg.locked = true; chg.n++;
      const ok = chg.kind === 'find' ? x.z === e.z : x.cat === e.cat;
      if (ok) { chg.right++; buzz?.(8); } else buzz?.([20, 40, 20]);
      const t2 = chTableEl(() => {}, { ok: chg.kind === 'find' ? e.z : (ok ? x.z : null), bad: ok ? null : x.z, hideSym: false });
      table.replaceWith(t2); table = t2;
      fb.textContent = ok ? `Richtig! ${x.name} (${x.s})${chg.kind === 'group' ? ` ist ein ${CH_CATS[x.cat].n}.` : '.'}` : chg.kind === 'find' ? `Das war ${x.name}. ${e.name} (${e.s}) ist grün markiert.` : `${x.name} ist ein ${CH_CATS[x.cat].n}. Gesucht war ${CH_CATS[e.cat].n}, z. B. ${e.name}.`;
      fb.className = `nq-fb ${ok ? 'ok' : 'bad'}`;
      setTimeout(() => { if (!card.isConnected) return; if (chg.n >= 10) chg.done = true; else chGameNew(); draw(); }, ok ? 1200 : 2600);
    };
    table = chTableEl(pick, { hideSym: chg.kind === 'find' && chg.n >= 0 && chg.right >= 5 });
    chPut(card, head, el('p', { class: 'mq-q' }, ask), chg.kind === 'find' && chg.right >= 5 ? el('p', { class: 'muted small' }, 'Profi-Stufe: Jetzt ohne Symbole! 😎') : null, table, fb,
      el('div', { class: 'nq-stats' }, el('span', {}, `Frage ${Math.min(chg.n + 1, 10)}/10`), el('span', {}, `✓ ${chg.right}`), el('span', {}, `🏆 Rekord ${chBest(bk)}/10`)));
  };
  draw();
  return card;
}

/* --- 🔬 Moleküle bauen --- */
// Atome: x, y (Einheiten), Bindungen [a, b, Ordnung]
const CH_MOLS = [
  { name: 'Wasser', f: 'H₂O', atoms: [['O', 0, 0], ['H', -0.8, 0.6], ['H', 0.8, 0.6]], bonds: [[0, 1, 1], [0, 2, 1]], info: 'Ohne Wasser kein Leben. Der Winkel im Molekül ist etwa 105°.' },
  { name: 'Kohlenstoffdioxid', f: 'CO₂', atoms: [['O', -1.2, 0], ['C', 0, 0], ['O', 1.2, 0]], bonds: [[0, 1, 2], [1, 2, 2]], info: 'Entsteht beim Ausatmen und beim Verbrennen. Pflanzen brauchen es für die Fotosynthese.' },
  { name: 'Methan', f: 'CH₄', atoms: [['C', 0, 0], ['H', 0, -1], ['H', 1, 0], ['H', 0, 1], ['H', -1, 0]], bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]], info: 'Hauptbestandteil von Erdgas. Auch Kühe stoßen es aus.' },
  { name: 'Ammoniak', f: 'NH₃', atoms: [['N', 0, 0], ['H', -0.9, 0.6], ['H', 0.9, 0.6], ['H', 0, -1]], bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1]], info: 'Riecht stechend. Wichtig zur Herstellung von Dünger.' },
  { name: 'Sauerstoff', f: 'O₂', atoms: [['O', -0.6, 0], ['O', 0.6, 0]], bonds: [[0, 1, 2]], info: 'Zwei Sauerstoffatome mit einer Doppelbindung.' },
  { name: 'Stickstoff', f: 'N₂', atoms: [['N', -0.6, 0], ['N', 0.6, 0]], bonds: [[0, 1, 3]], info: 'Die Dreifachbindung ist sehr stark, darum ist Stickstoff so reaktionsträge.' },
  { name: 'Wasserstoff', f: 'H₂', atoms: [['H', -0.5, 0], ['H', 0.5, 0]], bonds: [[0, 1, 1]], info: 'Das leichteste Molekül. Ein möglicher Treibstoff der Zukunft.' },
  { name: 'Chlorwasserstoff', f: 'HCl', atoms: [['H', -0.6, 0], ['Cl', 0.6, 0]], bonds: [[0, 1, 1]], info: 'In Wasser gelöst entsteht Salzsäure.' },
  { name: 'Kohlenstoffmonoxid', f: 'CO', atoms: [['C', -0.6, 0], ['O', 0.6, 0]], bonds: [[0, 1, 3]], info: 'Ein gefährliches, geruchloses Gas aus unvollständiger Verbrennung.' },
  { name: 'Ethan', f: 'C₂H₆', atoms: [['C', -0.6, 0], ['C', 0.6, 0], ['H', -0.6, -1], ['H', -1.6, 0], ['H', -0.6, 1], ['H', 0.6, -1], ['H', 1.6, 0], ['H', 0.6, 1]], bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1], [1, 5, 1], [1, 6, 1], [1, 7, 1]], info: 'Ein Alkan aus zwei Kohlenstoffatomen.' },
  { name: 'Ethen', f: 'C₂H₄', atoms: [['C', -0.65, 0], ['C', 0.65, 0], ['H', -1.3, -0.8], ['H', -1.3, 0.8], ['H', 1.3, -0.8], ['H', 1.3, 0.8]], bonds: [[0, 1, 2], [0, 2, 1], [0, 3, 1], [1, 4, 1], [1, 5, 1]], info: 'Lässt Obst reifen. Aus ihm wird der Kunststoff Polyethylen.' },
  { name: 'Ethin', f: 'C₂H₂', atoms: [['H', -1.8, 0], ['C', -0.6, 0], ['C', 0.6, 0], ['H', 1.8, 0]], bonds: [[0, 1, 1], [1, 2, 3], [2, 3, 1]], info: 'Brennt sehr heiß, darum benutzt man es zum Schweißen.' },
  { name: 'Methanol', f: 'CH₃OH', atoms: [['C', -0.6, 0], ['O', 0.7, 0], ['H', -0.6, -1], ['H', -1.6, 0], ['H', -0.6, 1], ['H', 1.4, -0.7]], bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1], [1, 5, 1]], info: 'Der einfachste Alkohol, sehr giftig.' },
  { name: 'Ethanol', f: 'C₂H₅OH', atoms: [['C', -1.1, 0], ['C', 0.1, 0], ['O', 1.3, 0], ['H', -1.1, -1], ['H', -2.1, 0], ['H', -1.1, 1], ['H', 0.1, -1], ['H', 0.1, 1], ['H', 2, -0.7]], bonds: [[0, 1, 1], [1, 2, 1], [0, 3, 1], [0, 4, 1], [0, 5, 1], [1, 6, 1], [1, 7, 1], [2, 8, 1]], info: 'Der Alkohol in Getränken und in Desinfektionsmittel.' },
  { name: 'Wasserstoffperoxid', f: 'H₂O₂', atoms: [['O', -0.6, 0], ['O', 0.6, 0], ['H', -1.2, -0.8], ['H', 1.2, 0.8]], bonds: [[0, 1, 1], [0, 2, 1], [1, 3, 1]], info: 'Bleicht Haare und desinfiziert Wunden.' },
  { name: 'Schwefeldioxid', f: 'SO₂', atoms: [['O', -1.1, 0.5], ['S', 0, 0], ['O', 1.1, 0.5]], bonds: [[0, 1, 2], [1, 2, 2]], info: 'Entsteht beim Verbrennen von Schwefel und kann sauren Regen verursachen.' },
  { name: 'Schwefelwasserstoff', f: 'H₂S', atoms: [['S', 0, 0], ['H', -0.85, 0.65], ['H', 0.85, 0.65]], bonds: [[0, 1, 1], [0, 2, 1]], info: 'Riecht nach faulen Eiern.' },
  { name: 'Chlor', f: 'Cl₂', atoms: [['Cl', -0.65, 0], ['Cl', 0.65, 0]], bonds: [[0, 1, 1]], info: 'Ein giftiges gelbgrünes Gas.' },
  { name: 'Ozon', f: 'O₃', atoms: [['O', -1, 0.5], ['O', 0, 0], ['O', 1, 0.5]], bonds: [[0, 1, 2], [1, 2, 1]], info: 'Die Ozonschicht schützt uns vor UV-Strahlung.' },
];
const CH_ATOM = { H: { c: '#f5f5f5', r: 0.32, v: 1, t: '#333' }, C: { c: '#3a3a3a', r: 0.42, v: 4, t: '#fff' }, N: { c: '#3b6fe0', r: 0.42, v: 3, t: '#fff' }, O: { c: '#e53935', r: 0.42, v: 2, t: '#fff' }, S: { c: '#f2c200', r: 0.48, v: 2, t: '#333' }, Cl: { c: '#2fae4a', r: 0.48, v: 1, t: '#fff' } };
const chCount = (atoms) => atoms.reduce((m, a) => { const s = Array.isArray(a) ? a[0] : a; m[s] = (m[s] || 0) + 1; return m; }, {});
function chMolSvg(mol) {
  const xs = mol.atoms.map((a) => a[1]), ys = mol.atoms.map((a) => a[2]);
  const minX = Math.min(...xs) - 0.8, maxX = Math.max(...xs) + 0.8, minY = Math.min(...ys) - 0.8, maxY = Math.max(...ys) + 0.8;
  let s = `<svg viewBox="${minX} ${minY} ${maxX - minX} ${maxY - minY}" class="ch-mol" role="img" aria-label="Strukturformel ${mol.name}">`;
  for (const [a, b, o] of mol.bonds) {
    const [, x1, y1] = mol.atoms[a], [, x2, y2] = mol.atoms[b];
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L * 0.11, ny = dx / L * 0.11;
    const offs = o === 1 ? [0] : o === 2 ? [-0.5, 0.5] : [-1, 0, 1];
    for (const k of offs) s += `<line x1="${x1 + nx * k}" y1="${y1 + ny * k}" x2="${x2 + nx * k}" y2="${y2 + ny * k}" class="ch-bond"/>`;
  }
  mol.atoms.forEach(([sym, x, y], i) => { const A = CH_ATOM[sym]; s += `<g class="ch-atom" style="animation-delay:${i * 60}ms"><circle cx="${x}" cy="${y}" r="${A.r}" fill="${A.c}" stroke="#0003" stroke-width="0.03"/><text x="${x}" y="${y + 0.13}" fill="${A.t}" font-size="${A.r * 0.95}">${sym}</text></g>`; });
  return s + '</svg>';
}
/* --- 🔬 Molekül-Baukasten: Atome setzen, verbinden, verschieben – für Aufgaben und den Unterricht --- */
const CH_SUB = (n) => String(n).replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[d]);
const CH_FMASS = (s) => parseFloat((chEl(s) || {}).m) || 0;
function chHill(cnt) {
  const keys = Object.keys(cnt).filter((k) => cnt[k]);
  const order = cnt.C ? ['C', 'H', ...keys.filter((k) => k !== 'C' && k !== 'H').sort()] : keys.sort();
  return order.filter((k) => cnt[k]).map((k) => k + (cnt[k] > 1 ? cnt[k] : '')).join('');
}
const chPretty = (hill) => hill.replace(/\d+/g, (d) => CH_SUB(d));
// Moleküle, die die einfachen Bindungsregeln erfüllen (CO und O₃ sind Ausnahmen)
const chMolOk = (m) => m.atoms.every(([s], i) => m.bonds.reduce((n, [a, b, o]) => n + (a === i || b === i ? o : 0), 0) === CH_ATOM[s].v);
const CH_TASKS = CH_MOLS.filter(chMolOk);
const CH_KNOWN = Object.assign({}, ...CH_MOLS.map((m) => ({ [chHill(chCount(m.atoms))]: m.name })), {
  C3H8: 'Propan', C4H10: 'Butan', C3H6: 'Propen', C3H8O: 'Propanol', CH2O: 'Methanal (Formaldehyd)', CH2O2: 'Methansäure (Ameisensäure)',
  C2H4O2: 'Ethansäure (Essigsäure)', CHN: 'Blausäure (Cyanwasserstoff)', CCl4: 'Tetrachlormethan', CH3Cl: 'Chlormethan', CH2Cl2: 'Dichlormethan',
  H4N2: 'Hydrazin', C6H6: 'Benzol', C5H12: 'Pentan', C6H14: 'Hexan', H2O2: 'Wasserstoffperoxid', CS2: 'Kohlenstoffdisulfid', CH4O: 'Methanol', CH4S: 'Methanthiol',
});
const chLab = (() => { let s = {}; try { s = JSON.parse(localStorage.getItem('schulplaner.ch.lab')) || {}; } catch (e) { s = {}; } return { atoms: Array.isArray(s.atoms) ? s.atoms : [], bonds: Array.isArray(s.bonds) ? s.bonds : [] }; })();
const chLabSave = () => { try { localStorage.setItem('schulplaner.ch.lab', JSON.stringify({ atoms: chLab.atoms, bonds: chLab.bonds })); } catch (e) { /* egal */ } };
const CH_W = 600, CH_H = 380, CH_D = 70;
// Ein Baukasten: m = { atoms:[{s,x,y}], bonds:[{a,b,o}] }
function chBuilder(m, onChange, opts = {}) {
  let sel = null, hist = [];
  const wrap = el('div', { class: 'ch-lab' });
  const svgBox = el('div', { class: 'ch-lab-svg' });
  const status = el('div', { class: 'ch-lab-status' });
  const snap = () => { hist.push(JSON.stringify(m)); if (hist.length > 50) hist.shift(); };
  const deg = (i) => m.bonds.reduce((n, b) => n + (b.a === i || b.b === i ? b.o : 0), 0);
  const bondOf = (i, j) => m.bonds.find((b) => (b.a === i && b.b === j) || (b.a === j && b.b === i));
  const free = (i) => CH_ATOM[m.atoms[i].s].v - deg(i);
  const spot = (from) => {
    const others = m.atoms;
    const score = (x, y) => Math.min(999, ...others.map((a) => Math.hypot(a.x - x, a.y - y)));
    let best = null;
    if (from != null) {
      const a = m.atoms[from];
      for (let k = 0; k < 16; k++) { const ang = (k * Math.PI) / 8, x = a.x + Math.cos(ang) * CH_D, y = a.y + Math.sin(ang) * CH_D; if (x < 30 || x > CH_W - 30 || y < 30 || y > CH_H - 30) continue; const sc = score(x, y); if (!best || sc > best.sc) best = { x, y, sc }; }
    }
    if (!best) for (let k = 0; k < 60; k++) { const x = 50 + Math.random() * (CH_W - 100), y = 50 + Math.random() * (CH_H - 100), sc = score(x, y); if (!best || sc > best.sc) best = { x, y, sc }; }
    return { x: Math.round(best.x), y: Math.round(best.y) };
  };
  const info = () => {
    const cnt = chCount(m.atoms.map((a) => a.s)), hill = chHill(cnt);
    const over = m.atoms.map((_, i) => i).filter((i) => free(i) < 0), open = m.atoms.map((_, i) => i).filter((i) => free(i) > 0);
    // zusammenhängend?
    let conn = true;
    if (m.atoms.length > 1) { const seen = new Set([0]), st = [0]; while (st.length) { const i = st.pop(); for (const b of m.bonds) { const j = b.a === i ? b.b : b.b === i ? b.a : null; if (j != null && !seen.has(j)) { seen.add(j); st.push(j); } } } conn = seen.size === m.atoms.length; }
    let name = CH_KNOWN[hill] || null;
    if (hill === 'C2H6O') { const oi = m.atoms.findIndex((a) => a.s === 'O'); const oh = m.bonds.some((b) => (b.a === oi && m.atoms[b.b].s === 'H') || (b.b === oi && m.atoms[b.a].s === 'H')); name = oh ? 'Ethanol' : 'Dimethylether'; }
    const mass = m.atoms.reduce((s, a) => s + CH_FMASS(a.s), 0);
    return { cnt, hill, over, open, conn, done: m.atoms.length > 0 && !over.length && !open.length && conn, name, mass };
  };
  const draw = () => {
    const I = info();
    let s = `<svg viewBox="0 0 ${CH_W} ${CH_H}" class="ch-lab-canvas" role="img" aria-label="Molekül-Baukasten">`;
    m.bonds.forEach((b, k) => {
      const A = m.atoms[b.a], B = m.atoms[b.b]; if (!A || !B) return;
      const dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) || 1, nx = (-dy / L) * 6, ny = (dx / L) * 6;
      const offs = b.o === 1 ? [0] : b.o === 2 ? [-0.6, 0.6] : [-1.1, 0, 1.1];
      for (const o of offs) s += `<line x1="${A.x + nx * o}" y1="${A.y + ny * o}" x2="${B.x + nx * o}" y2="${B.y + ny * o}" class="ch-lbond"/>`;
      s += `<line x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" class="ch-lbond-hit" data-b="${k}"/>`;
    });
    m.atoms.forEach((a, i) => {
      const T = CH_ATOM[a.s], r = 22 * (T.r / 0.42), f = free(i);
      s += `<g class="ch-latom ${sel === i ? 'sel' : ''} ${f < 0 ? 'over' : f === 0 ? 'full' : ''}" data-a="${i}" transform="translate(${a.x} ${a.y})">`
        + `<circle r="${r + 5}" class="ch-lring"/><circle r="${r}" fill="${T.c}" stroke="#0004" stroke-width="1.5"/><circle r="${r * 0.45}" cx="${-r * 0.3}" cy="${-r * 0.35}" fill="#fff" opacity=".35"/>`
        + `<text y="6" fill="${T.t}" class="ch-ltext">${a.s}</text>`
        + (f > 0 ? `<g transform="translate(${r * 0.8} ${-r * 0.8})"><circle r="9" class="ch-lfree"/><text y="4" class="ch-lfree-t">${f}</text></g>` : '')
        + '</g>';
    });
    if (!m.atoms.length) s += `<text x="${CH_W / 2}" y="${CH_H / 2}" class="ch-lhint">Tippe unten auf ein Atom, um anzufangen</text>`;
    svgBox.innerHTML = s + '</svg>';
    const tip = sel != null ? `${chEl(m.atoms[sel].s)?.name || m.atoms[sel].s} ausgewählt: Tippe ein Atom unten an, um es direkt anzuhängen, oder ein anderes Atom im Bild, um sie zu verbinden.` : 'Tippe ein Atom an, um es auszuwählen. Tippe auf eine Bindung, um sie zur Doppel- oder Dreifachbindung zu machen.';
    status.replaceChildren(
      el('div', { class: 'ch-lab-formula' }, m.atoms.length ? chPretty(I.hill) : '–', I.name && I.done ? el('span', { class: 'ch-lab-name' }, ` · ${I.name}`) : null,
        m.atoms.length ? el('span', { class: 'muted small' }, ` · ${I.mass.toFixed(2).replace('.', ',')} g/mol`) : null),
      el('div', { class: `small ${I.over.length ? 'ch-bad' : I.done ? 'ch-ok' : 'muted'}` },
        I.over.length ? `⚠️ ${m.atoms[I.over[0]].s} hat zu viele Bindungen (höchstens ${CH_ATOM[m.atoms[I.over[0]].s].v}).`
          : I.done ? `✅ Alle Atome haben genug Bindungen.${I.name ? '' : ' (Dieses Molekül kenne ich nicht beim Namen.)'}`
            : !I.conn && m.atoms.length > 1 ? '🔗 Noch nicht alle Atome sind verbunden.' : m.atoms.length ? `Offene Bindungen: ${I.open.reduce((n, i) => n + free(i), 0)} (orange Zahlen)` : ''),
      el('div', { class: 'muted small' }, tip));
    onChange?.(I, m);
  };
  const change = () => { draw(); };
  const addAtom = (s) => {
    if (m.atoms.length >= 30) return;
    snap();
    const p = spot(sel);
    m.atoms.push({ s, x: p.x, y: p.y });
    const ni = m.atoms.length - 1;
    if (sel != null && free(sel) > 0) m.bonds.push({ a: sel, b: ni, o: 1 });
    if (sel == null && CH_ATOM[s].v > 1) sel = ni; // neues Zentralatom gleich auswählen
    buzz?.(4); change();
  };
  const removeAtom = (i) => {
    snap();
    m.bonds = m.bonds.filter((b) => b.a !== i && b.b !== i).map((b) => ({ ...b, a: b.a > i ? b.a - 1 : b.a, b: b.b > i ? b.b - 1 : b.b }));
    m.atoms.splice(i, 1); sel = null; change();
  };
  const tapAtom = (i) => {
    if (sel == null || sel === i) { sel = sel === i ? null : i; change(); return; }
    snap();
    const b = bondOf(sel, i);
    if (b) b.o = b.o >= 3 ? 1 : b.o + 1; else m.bonds.push({ a: sel, b: i, o: 1 });
    sel = null; buzz?.(5); change();
  };
  const tapBond = (k) => { snap(); const b = m.bonds[k]; if (b.o >= 3) m.bonds.splice(k, 1); else b.o++; buzz?.(5); change(); };
  // Ziehen und Tippen
  let drag = null;
  const pt = (e) => { const svg = svgBox.querySelector('svg'); const r = svg.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * CH_W, y: ((e.clientY - r.top) / r.height) * CH_H }; };
  svgBox.addEventListener('pointerdown', (e) => {
    const g = e.target.closest('[data-a]'), bd = e.target.closest('[data-b]');
    if (g) { e.preventDefault(); const i = +g.dataset.a, p = pt(e); drag = { i, dx: m.atoms[i].x - p.x, dy: m.atoms[i].y - p.y, sx: e.clientX, sy: e.clientY, moved: false }; svgBox.setPointerCapture?.(e.pointerId); return; }
    if (bd) { e.preventDefault(); tapBond(+bd.dataset.b); return; }
    if (sel != null) { sel = null; change(); }
  });
  svgBox.addEventListener('pointermove', (e) => {
    if (!drag) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 6) return;
    if (!drag.moved) { snap(); drag.moved = true; }
    const p = pt(e), a = m.atoms[drag.i];
    a.x = Math.round(Math.max(24, Math.min(CH_W - 24, p.x + drag.dx))); a.y = Math.round(Math.max(24, Math.min(CH_H - 24, p.y + drag.dy)));
    draw();
  });
  const up = () => { if (!drag) return; const d = drag; drag = null; if (!d.moved) tapAtom(d.i); else onChange?.(info(), m, true); };
  svgBox.addEventListener('pointerup', up); svgBox.addEventListener('pointercancel', () => { drag = null; });
  const palette = el('div', { class: 'ch-palette' }, Object.keys(CH_ATOM).map((s) => el('button', { class: 'ch-ball big', style: `--ac:${CH_ATOM[s].c};--at:${CH_ATOM[s].t}`, 'aria-label': `${chEl(s)?.name} hinzufügen`, onclick: () => addAtom(s) }, s, el('small', {}, `${CH_ATOM[s].v}`))));
  const tools = el('div', { class: 'row gap wrap en-ctrl ch-lab-tools' },
    el('button', { class: 'btn small-btn', onclick: () => { if (!hist.length) return; const h = JSON.parse(hist.pop()); m.atoms = h.atoms; m.bonds = h.bonds; sel = null; draw(); } }, '↶ Zurück'),
    el('button', { class: 'btn small-btn', onclick: () => { if (sel != null) removeAtom(sel); } }, '🗑️ Atom löschen'),
    el('button', { class: 'btn small-btn', onclick: () => { if (!m.atoms.length) return; snap(); m.atoms = []; m.bonds = []; sel = null; draw(); } }, '↺ Alles leeren'),
    ...(opts.extraTools || []));
  wrap.append(svgBox, status, palette, tools);
  draw();
  return { el: wrap, redraw: draw, info, load: (mol) => { snap(); m.atoms = mol.atoms.map(([s, x, y]) => ({ s, x: Math.round(CH_W / 2 + x * CH_D), y: Math.round(CH_H / 2 + y * CH_D) })); m.bonds = mol.bonds.map(([a, b, o]) => ({ a, b, o })); sel = null; draw(); }, svg: () => svgBox.querySelector('svg') };
}
// Molekül als Bild speichern (für Arbeitsblätter und die Tafel)
async function chSavePng(svgEl, name) {
  const clone = svgEl.cloneNode(true);
  clone.querySelectorAll('.ch-lbond-hit, .ch-lring, .ch-lhint').forEach((n) => n.remove());
  clone.querySelectorAll('.ch-lbond').forEach((n) => { n.setAttribute('stroke', '#555'); n.setAttribute('stroke-width', '5'); n.setAttribute('stroke-linecap', 'round'); });
  clone.querySelectorAll('.ch-ltext').forEach((n) => { n.setAttribute('font-size', '20'); n.setAttribute('font-weight', '800'); n.setAttribute('text-anchor', 'middle'); n.setAttribute('font-family', 'system-ui, sans-serif'); });
  clone.querySelectorAll('.ch-lfree, .ch-lfree-t').forEach((n) => n.parentNode?.remove());
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); clone.setAttribute('width', CH_W * 2); clone.setAttribute('height', CH_H * 2);
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)], { type: 'image/svg+xml' }));
  const img = new Image();
  await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = url; });
  const c = document.createElement('canvas'); c.width = CH_W * 2; c.height = CH_H * 2 + 70;
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0);
  x.fillStyle = '#1b1b1f'; x.font = 'bold 40px system-ui, sans-serif'; x.textAlign = 'center'; x.fillText(name, c.width / 2, c.height - 25);
  URL.revokeObjectURL(url);
  const a = document.createElement('a'); a.download = `molekuel-${name.replace(/[^\wäöüß-]+/gi, '-').toLowerCase()}.png`; a.href = c.toDataURL('image/png'); a.click();
}
const chm = { mode: localStorage.getItem('schulplaner.ch.molMode') || 'task', n: 0, right: 0, q: null, seen: [], done: false, solved: false, hint: false, model: { atoms: [], bonds: [] }, present: false };
function chMolNew() { chm.q = chPickNew('ch:mol2', () => fq.pick(CH_TASKS), (x) => x.name, chm.seen); chm.solved = false; chm.hint = false; chm.model = { atoms: [], bonds: [] }; }
function chMolCard() {
  const card = el('div', { class: `card nq-card en-card ch-card ch-mol-card ${chm.present ? 'ch-present' : ''}` });
  const restart = () => { chm.n = 0; chm.right = 0; chm.seen = []; chm.done = false; chm.q = null; draw(); };
  const presentBtn = () => el('button', { class: 'btn small-btn', onclick: () => { chm.present = !chm.present; card.classList.toggle('ch-present', chm.present); document.body.classList.toggle('ch-noscroll', chm.present); draw(); } }, chm.present ? '✕ Großansicht beenden' : '🖥️ Großansicht');
  const draw = () => {
    const modeSeg = el('div', { class: 'segmented small-seg' }, [['task', '🎯 Aufgaben'], ['lab', '🧪 Freies Labor']].map(([k, n]) => el('button', { class: chm.mode === k ? 'active' : '', onclick: () => { chm.mode = k; localStorage.setItem('schulplaner.ch.molMode', k); draw(); } }, n)));
    const head = el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '🔬 Molekül-Baukasten'), modeSeg);
    if (chm.mode === 'lab') {
      const tplSel = el('select', { class: 'song-sel', onchange: (e) => { const m = CH_MOLS.find((x) => x.name === e.target.value); if (m) b.load(m); chLabSave(); e.target.value = ''; } }, [el('option', { value: '' }, '📋 Vorlage laden …'), ...CH_MOLS.map((m) => el('option', { value: m.name }, `${m.name} (${m.f})`))]);
      const b = chBuilder(chLab, () => chLabSave(), { extraTools: [
        el('button', { class: 'btn small-btn', onclick: () => { const I = b.info(); chSavePng(b.svg(), I.done && I.name ? `${I.name} (${chPretty(I.hill)})` : chPretty(I.hill) || 'Molekül').catch(() => toast?.('Bild konnte nicht gespeichert werden.')); } }, '🖼️ Als Bild'),
        typeof ch3dOpen === 'function' ? el('button', { class: 'btn small-btn', onclick: () => { const I = b.info(); if (!chLab.atoms.length) return; ch3dOpen(chLab.atoms.map((a) => a.s), chLab.bonds.map((x) => [x.a, x.b, x.o]), I.name || chPretty(I.hill), chLab.atoms.map((a) => [(a.x - CH_W / 2) / 50, (a.y - CH_H / 2) / 50, 0])); } }, '🧊 In 3D') : null,
        presentBtn()].filter(Boolean) });
      chPut(card, head,
        el('p', { class: 'muted small' }, 'Baue beliebige Moleküle: Atom unten antippen, um es hinzuzufügen. Ist ein Atom ausgewählt, wird das neue direkt angehängt. Atome kannst du verschieben. Die App erkennt bekannte Moleküle und rechnet die molare Masse aus. Perfekt für den Unterricht an der Tafel.'),
        el('div', { class: 'row gap wrap' }, tplSel), b.el);
      return;
    }
    if (chm.done) { chSetBest('mol2', chm.right); return chResult(card, head, chm.right, chBest('mol2'), chReward(chm.right, 'Moleküle bauen'), restart); }
    if (!chm.q) chMolNew();
    const mol = chm.q, need = chHill(chCount(mol.atoms));
    const fb = el('div', { class: 'nq-fb' });
    let solvedNow = false;
    const b = chBuilder(chm.model, (I) => {
      if (chm.solved || solvedNow) return;
      if (I.done && I.hill === need && (mol.name !== 'Ethanol' || I.name === 'Ethanol')) {
        solvedNow = true; chm.solved = true; chm.n++; if (!chm.hint) chm.right++; buzz?.(8);
        setTimeout(() => draw(), 350);
      } else if (I.done && I.hill !== need) { fb.textContent = `Das ist ${I.name || chPretty(I.hill)}, nicht ${mol.name}. Prüfe die Anzahl der Atome.`; fb.className = 'nq-fb bad'; }
      else { fb.textContent = ''; fb.className = 'nq-fb'; }
    }, { extraTools: [el('button', { class: 'btn small-btn', onclick: () => { chm.hint = true; draw(); } }, '💡 Tipp'), presentBtn()] });
    if (chm.solved) {
      const fig = el('div', { class: 'ch-mol-box' }); fig.innerHTML = chMolSvg(mol);
      chPut(card, head, el('div', { class: 'ch-solved' }, fig, el('p', {}, el('b', {}, `${mol.name} · ${mol.f}`)), el('p', { class: 'muted small' }, mol.info), typeof ch3dOpen === 'function' ? el('button', { class: 'btn', onclick: () => ch3dOpen(mol.atoms.map((a) => a[0]), mol.bonds, mol.name, mol.atoms.map((a) => [a[1] * 1.3, a[2] * 1.3, 0])) }, '🧊 In 3D ansehen') : null,
        el('p', { class: `nq-fb ${chm.hint ? '' : 'ok'}` }, chm.hint ? 'Geschafft! (mit Tipp, zählt nicht als Punkt)' : 'Perfekt gebaut! ⭐'),
        el('button', { class: 'btn primary', onclick: () => { if (chm.n >= 10) chm.done = true; else chMolNew(); draw(); } }, chm.n >= 10 ? 'Ergebnis ›' : 'Nächstes Molekül ›')),
        el('div', { class: 'nq-stats' }, el('span', {}, `Molekül ${chm.n}/10`), el('span', {}, `✓ ${chm.right}`), el('span', {}, `🏆 Rekord ${chBest('mol2')}/10`)));
      return;
    }
    chPut(card, head,
      el('p', { class: 'mq-q center' }, `Baue: ${mol.name}`),
      chm.hint ? el('p', { class: 'small ch-fact' }, `💡 Formel: ${mol.f}. Jedes Atom braucht so viele Bindungen, wie die kleine Zahl zeigt (H 1, O 2, N 3, C 4). Tippe auf eine Bindung für eine Doppelbindung.`) : null,
      b.el, fb,
      el('div', { class: 'nq-stats' }, el('span', {}, `Molekül ${chm.n + 1}/10`), el('span', {}, `✓ ${chm.right}`), el('span', {}, `🏆 Rekord ${chBest('mol2')}/10`)));
  };
  draw();
  return card;
}

/* --- Bereiche in der Chemie-Seite --- */
const CH_TABS = [['quiz', '📚 Quiz'], ['pse', '🧱 Elemente'], ['mol', '🔬 Moleküle'], ['game', '🎯 Jagd']];
let chTab = localStorage.getItem('schulplaner.chtab') || 'quiz', chForce = false;
(() => {
  if (typeof renderFach !== 'function') return;
  const orig = renderFach;
  renderFach = function (subj, ...a) {
    if (subj === 'chemie' && !chForce && chTab !== 'quiz' && !fqs.mode.chemie && $('#chemie-main .ch-card')) return;
    chForce = false;
    const res = orig.call(this, subj, ...a);
    if (subj !== 'chemie' || fqs.mode.chemie) return res;
    const box = $('#chemie-main'); if (!box) return res;
    const intro = box.querySelector('.geo-intro');
    const tabs = el('div', { class: 'segmented mus-tabs en-tabs ch-tabs', role: 'tablist' }, CH_TABS.map(([k, n]) => el('button', { role: 'tab', class: chTab === k ? 'active' : '', 'aria-selected': chTab === k ? 'true' : 'false', onclick: () => {
      if (chTab === k) return; chTab = k; localStorage.setItem('schulplaner.chtab', k); chForce = true; renderFach('chemie');
    } }, el('span', { class: 'en-ti' }, n.split(' ')[0]), el('span', { class: 'en-tl' }, n.split(' ').slice(1).join(' ')))));
    if (intro) intro.after(tabs); else box.prepend(tabs);
    if (chTab !== 'quiz') {
      [...box.children].forEach((c) => { if (c !== intro && c !== tabs) c.hidden = true; });
      const make = { pse: chPseCard, mol: chMolCard, game: chGameCard, ...(typeof CH_EXTRA === 'object' ? CH_EXTRA : {}) }[chTab];
      if (make) box.append(make());
    }
    return res;
  };
})();
