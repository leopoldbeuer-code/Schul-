/* Biologie 2: Bereiche (Quiz, Entdecken, Beschriften, Tiere sortieren, Nahrungskette) mit Bildern zum Antippen */

// Abbildungen: jedes Teil ist antippbar. lx/ly = Platz der Beschriftung
const BIO_DIA = [
  { id: 'tierzelle', icon: '🔬', name: 'Tierzelle', vb: '0 0 420 300', parts: [
    { id: 'plasma', name: 'Zellplasma', info: 'Gelartige Flüssigkeit, in der alle Zellbestandteile schwimmen. Hier laufen viele Stoffwechselvorgänge ab.', svg: '<ellipse cx="210" cy="150" rx="185" ry="125" fill="#fff0f3"/>', lx: 300, ly: 260 },
    { id: 'membran', name: 'Zellmembran', info: 'Dünne Haut um die Zelle. Sie entscheidet, welche Stoffe hinein und hinaus dürfen.', svg: '<ellipse cx="210" cy="150" rx="190" ry="130" fill="none" stroke="#e57399" stroke-width="10"/>', lx: 60, ly: 32 },
    { id: 'er', name: 'Endoplasmatisches Retikulum', info: 'Ein Netz aus Kanälen. Es transportiert Stoffe durch die Zelle und stellt Eiweiße und Fette her.', svg: '<path d="M262,178 q10,-12 20,0 t20,0 t20,0 M262,194 q10,-12 20,0 t20,0 t20,0 M262,210 q10,-12 20,0 t20,0 t20,0" fill="none" stroke="#4fc3f7" stroke-width="6" stroke-linecap="round"/>', lx: 330, ly: 235 },
    { id: 'golgi', name: 'Golgi-Apparat', info: 'Die „Post“ der Zelle: Er verpackt Stoffe in Bläschen und verschickt sie.', svg: '<path d="M78,92 q32,-22 64,0 M84,106 q26,-17 52,0 M90,120 q20,-12 40,0" fill="none" stroke="#66bb6a" stroke-width="7" stroke-linecap="round"/>', lx: 110, ly: 62 },
    { id: 'mito', name: 'Mitochondrium', info: 'Das „Kraftwerk“ der Zelle: Hier wird aus Zucker und Sauerstoff Energie gewonnen (Zellatmung).', svg: '<g><ellipse cx="318" cy="105" rx="34" ry="17" fill="#ffb74d" stroke="#e65100" stroke-width="3"/><path d="M292,105 l8,-9 l8,18 l8,-18 l8,18 l8,-18 l8,18 l6,-9" fill="none" stroke="#e65100" stroke-width="2"/></g><g transform="rotate(-25 105 215)"><ellipse cx="105" cy="215" rx="30" ry="15" fill="#ffb74d" stroke="#e65100" stroke-width="3"/><path d="M82,215 l7,-8 l7,16 l7,-16 l7,16 l7,-16 l7,16 l5,-8" fill="none" stroke="#e65100" stroke-width="2"/></g>', lx: 330, ly: 75 },
    { id: 'lyso', name: 'Lysosom', info: 'Kleine Bläschen mit Verdauungsstoffen. Sie bauen alte Zellteile und Fremdstoffe ab.', svg: '<circle cx="190" cy="238" r="14" fill="#ce93d8" stroke="#8e24aa" stroke-width="3"/>', lx: 190, ly: 270 },
    { id: 'ribo', name: 'Ribosomen', info: 'Winzige Körnchen, die Eiweiße (Proteine) herstellen. Viele sitzen am ER.', svg: '<g fill="#455a64"><circle cx="270" cy="168" r="4"/><circle cx="292" cy="168" r="4"/><circle cx="314" cy="168" r="4"/><circle cx="335" cy="200" r="4"/><circle cx="250" cy="120" r="4"/><circle cx="150" cy="80" r="4"/><circle cx="140" cy="250" r="4"/><circle cx="260" cy="250" r="4"/><circle cx="80" cy="150" r="4"/></g>', lx: 60, ly: 175 },
    { id: 'kern', name: 'Zellkern', info: 'Die „Steuerzentrale“: Er enthält die Erbinformation (DNA) und steuert die Zelle.', svg: '<circle cx="200" cy="150" r="50" fill="#c5b3ff" stroke="#7e57c2" stroke-width="4"/>', lx: 170, ly: 210 },
    { id: 'nukleolus', name: 'Kernkörperchen', info: 'Liegt im Zellkern und stellt die Bausteine der Ribosomen her.', svg: '<circle cx="214" cy="140" r="15" fill="#7e57c2"/>', lx: 235, ly: 110 },
  ] },
  { id: 'pflanzenzelle', icon: '🌿', name: 'Pflanzenzelle', vb: '0 0 420 300', parts: [
    { id: 'wand', name: 'Zellwand', info: 'Feste Hülle aus Zellulose. Sie gibt der Pflanzenzelle Form und Halt. Tierzellen haben keine.', svg: '<rect x="12" y="12" width="396" height="276" rx="20" fill="#a5d6a7" stroke="#2e7d32" stroke-width="4"/>', lx: 70, ly: 8 },
    { id: 'plasma', name: 'Zellplasma', info: 'Die Flüssigkeit in der Zelle, in der die Zellbestandteile liegen.', svg: '<rect x="32" y="32" width="356" height="236" rx="12" fill="#f1f8e9"/>', lx: 90, ly: 255 },
    { id: 'membran', name: 'Zellmembran', info: 'Liegt innen an der Zellwand und regelt, was in die Zelle hinein- und hinausgeht.', svg: '<rect x="30" y="30" width="360" height="240" rx="13" fill="none" stroke="#66bb6a" stroke-width="5"/>', lx: 330, ly: 22 },
    { id: 'vakuole', name: 'Vakuole', info: 'Großer Speicher mit Zellsaft (Wasser, Zucker, Farbstoffe). Ist sie voll, ist die Pflanze straff; ohne Wasser welkt sie.', svg: '<rect x="150" y="58" width="180" height="172" rx="55" fill="#b3e5fc" stroke="#0288d1" stroke-width="3"/>', lx: 240, ly: 150 },
    { id: 'kern', name: 'Zellkern', info: 'Steuert die Zelle und enthält die Erbinformation.', svg: '<circle cx="92" cy="108" r="36" fill="#c5b3ff" stroke="#7e57c2" stroke-width="4"/><circle cx="100" cy="100" r="11" fill="#7e57c2"/>', lx: 92, ly: 162 },
    { id: 'chloro', name: 'Chloroplast', info: 'Grüne Körperchen mit Chlorophyll. Hier findet die Fotosynthese statt: Aus Licht, Wasser und CO₂ entstehen Zucker und Sauerstoff.', svg: '<g fill="#43a047" stroke="#1b5e20" stroke-width="2"><ellipse cx="75" cy="215" rx="24" ry="12"/><ellipse cx="355" cy="85" rx="22" ry="11"/><ellipse cx="355" cy="235" rx="22" ry="11"/><ellipse cx="130" cy="245" rx="22" ry="11"/><ellipse cx="225" cy="252" rx="20" ry="10"/></g><g stroke="#c8e6c9" stroke-width="2"><path d="M62,215 h26 M343,85 h24 M343,235 h24 M118,245 h24 M214,252 h22"/></g>', lx: 50, ly: 245 },
    { id: 'mito', name: 'Mitochondrium', info: 'Auch Pflanzenzellen brauchen Energie: Die Mitochondrien gewinnen sie durch Zellatmung.', svg: '<ellipse cx="358" cy="160" rx="20" ry="10" fill="#ffb74d" stroke="#e65100" stroke-width="2"/>', lx: 355, ly: 190 },
  ] },
  { id: 'koerper', icon: '🧍', name: 'Organe des Menschen', vb: '0 0 300 420', note: 'Die Organe sind vereinfacht und von vorne gezeichnet.', parts: [
    { id: 'body', deco: true, svg: '<g fill="#ffe0c2" stroke="#e0b38c" stroke-width="2"><circle cx="150" cy="45" r="34"/><rect x="136" y="76" width="28" height="16"/><rect x="92" y="88" width="116" height="205" rx="42"/><path d="M95,100 L55,200 L70,206 L105,130 Z M205,100 L245,200 L230,206 L195,130 Z M108,280 L102,410 L130,410 L146,290 Z M192,280 L198,410 L170,410 L154,290 Z"/></g>' },
    { id: 'gehirn', name: 'Gehirn', info: 'Die Schaltzentrale: Es verarbeitet alle Sinneseindrücke und steuert Bewegungen, Denken und Gefühle.', svg: '<ellipse cx="150" cy="38" rx="25" ry="19" fill="#f8bbd0" stroke="#c2185b" stroke-width="2"/><path d="M135,32 q6,-8 12,0 q6,8 12,0 M138,44 q6,-6 12,0 q6,6 12,0" fill="none" stroke="#c2185b" stroke-width="1.5"/>', lx: 228, ly: 36 },
    { id: 'lunge', name: 'Lunge', info: 'Zwei Lungenflügel nehmen beim Einatmen Sauerstoff auf und geben Kohlenstoffdioxid ab.', svg: '<path d="M140,105 C110,105 104,150 108,170 C112,182 135,178 140,170 Z" fill="#ef9a9a" stroke="#c62828" stroke-width="2"/><path d="M160,105 C190,105 196,150 192,170 C188,182 165,178 160,170 Z" fill="#ef9a9a" stroke="#c62828" stroke-width="2"/>', lx: 250, ly: 120 },
    { id: 'herz', name: 'Herz', info: 'Ein kräftiger Muskel, der Blut durch den Körper pumpt: etwa 70-mal pro Minute.', svg: '<path d="M158,150 c-6,-10 -20,-6 -18,4 c2,10 18,20 18,20 c0,0 16,-10 18,-20 c2,-10 -12,-14 -18,-4 z" fill="#d32f2f" stroke="#7f0000" stroke-width="1.5"/>', lx: 250, ly: 160 },
    { id: 'leber', name: 'Leber', info: 'Das größte innere Organ. Sie entgiftet das Blut, speichert Nährstoffe und bildet Galle für die Verdauung.', svg: '<path d="M104,182 C110,172 150,172 160,180 C158,196 130,200 108,196 Z" fill="#8d4f3a" stroke="#4e2a1e" stroke-width="2"/>', lx: 45, ly: 182 },
    { id: 'magen', name: 'Magen', info: 'Ein dehnbarer Beutel: Magensaft mit Salzsäure zerkleinert das Essen und tötet Keime ab.', svg: '<path d="M162,180 C182,172 196,184 190,200 C184,212 164,210 160,200 C168,198 176,194 162,180 Z" fill="#ffab91" stroke="#d84315" stroke-width="2"/>', lx: 250, ly: 196 },
    { id: 'niere', name: 'Nieren', info: 'Zwei bohnenförmige Organe am Rücken. Sie filtern das Blut und bilden Urin.', svg: '<ellipse cx="114" cy="236" rx="9" ry="15" fill="#a1665e" stroke="#5d4037" stroke-width="2"/><ellipse cx="186" cy="236" rx="9" ry="15" fill="#a1665e" stroke="#5d4037" stroke-width="2"/>', lx: 45, ly: 236 },
    { id: 'dickdarm', name: 'Dickdarm', info: 'Hier wird dem Nahrungsbrei Wasser entzogen. Was übrig bleibt, wird ausgeschieden.', svg: '<path d="M130,268 V214 H172 V268" fill="none" stroke="#a1887f" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>', lx: 250, ly: 232 },
    { id: 'duenndarm', name: 'Dünndarm', info: 'Etwa 5 Meter lang! Hier werden die Nährstoffe ins Blut aufgenommen.', svg: '<path d="M140,224 q6,8 12,0 t12,0 M140,238 q6,8 12,0 t12,0 M140,252 q6,8 12,0 t12,0" fill="none" stroke="#ffb74d" stroke-width="6" stroke-linecap="round"/>', lx: 250, ly: 262 },
    { id: 'blase', name: 'Harnblase', info: 'Sammelt den Urin aus den Nieren, bis man auf die Toilette geht.', svg: '<ellipse cx="151" cy="282" rx="13" ry="9" fill="#fff59d" stroke="#f9a825" stroke-width="2"/>', lx: 45, ly: 290 },
  ] },
  { id: 'herz', icon: '❤️', name: 'Das Herz', vb: '0 0 400 320', note: 'Rechts und links sind aus Sicht des Menschen benannt. Im Bild sind sie darum vertauscht. Blau = sauerstoffarmes Blut, rot = sauerstoffreiches Blut.', parts: [
    { id: 'hohlvene', name: 'Hohlvene', info: 'Bringt sauerstoffarmes Blut aus dem Körper zurück in den rechten Vorhof.', svg: '<path d="M100,118 H22" stroke="#1565c0" stroke-width="20" fill="none"/>', lx: 50, ly: 95 },
    { id: 'lungenvene', name: 'Lungenvene', info: 'Bringt sauerstoffreiches Blut von der Lunge in den linken Vorhof.', svg: '<path d="M300,118 H378" stroke="#ef9a9a" stroke-width="16" fill="none"/>', lx: 345, ly: 95 },
    { id: 'aorta', name: 'Aorta', info: 'Die größte Schlagader. Sie bringt sauerstoffreiches Blut von der linken Kammer in den ganzen Körper.', svg: '<path d="M225,150 V42 Q225,16 255,16 H340" stroke="#c62828" stroke-width="22" fill="none"/>', lx: 300, ly: 48 },
    { id: 'lungenarterie', name: 'Lungenarterie', info: 'Bringt sauerstoffarmes Blut von der rechten Kammer zur Lunge.', svg: '<path d="M178,150 V58 Q178,36 156,36 H70" stroke="#1e88e5" stroke-width="18" fill="none"/>', lx: 95, ly: 62 },
    { id: 'rvorhof', name: 'Rechter Vorhof', info: 'Nimmt das sauerstoffarme Blut aus dem Körper auf.', svg: '<ellipse cx="148" cy="118" rx="56" ry="38" fill="#64b5f6" stroke="#1565c0" stroke-width="3"/>', lx: 135, ly: 122 },
    { id: 'lvorhof', name: 'Linker Vorhof', info: 'Nimmt das sauerstoffreiche Blut aus der Lunge auf.', svg: '<ellipse cx="252" cy="118" rx="56" ry="38" fill="#ef5350" stroke="#b71c1c" stroke-width="3"/>', lx: 265, ly: 122 },
    { id: 'rkammer', name: 'Rechte Kammer', info: 'Pumpt sauerstoffarmes Blut in die Lunge.', svg: '<path d="M98,158 Q98,238 200,296 V158 Z" fill="#42a5f5" stroke="#1565c0" stroke-width="3"/>', lx: 150, ly: 210 },
    { id: 'lkammer', name: 'Linke Kammer', info: 'Pumpt sauerstoffreiches Blut in den Körper. Ihre Wand ist am dicksten, weil sie am stärksten pumpen muss.', svg: '<path d="M302,158 Q302,238 200,296 V158 Z" fill="#e53935" stroke="#b71c1c" stroke-width="3"/>', lx: 250, ly: 210 },
    { id: 'wand', name: 'Herzscheidewand', info: 'Trennt die rechte von der linken Herzhälfte, damit sich das Blut nicht mischt.', svg: '<path d="M200,82 V296" stroke="#fce4ec" stroke-width="8"/>', lx: 200, ly: 312 },
    { id: 'klappen', name: 'Herzklappen', info: 'Wie Ventile: Sie lassen das Blut nur in eine Richtung fließen.', svg: '<rect x="128" y="151" width="40" height="9" rx="3" fill="#fff" stroke="#757575" stroke-width="2"/><rect x="232" y="151" width="40" height="9" rx="3" fill="#fff" stroke="#757575" stroke-width="2"/>', lx: 340, ly: 160 },
  ] },
  { id: 'bluete', icon: '🌸', name: 'Die Blüte', vb: '0 0 400 340', note: 'Längsschnitt durch eine Kirschblüte (vereinfacht).', parts: [
    { id: 'staengel', name: 'Blütenstiel', info: 'Trägt die Blüte und leitet Wasser und Nährstoffe.', svg: '<rect x="192" y="252" width="16" height="88" fill="#66bb6a"/>', lx: 250, ly: 320 },
    { id: 'krone', name: 'Kronblätter', info: 'Bunte Blätter, die Insekten anlocken.', svg: '<path d="M175,246 Q55,210 82,88 Q160,120 192,240 Z M225,246 Q345,210 318,88 Q240,120 208,240 Z" fill="#f48fb1" stroke="#ad1457" stroke-width="2"/>', lx: 70, ly: 140 },
    { id: 'kelch', name: 'Kelchblätter', info: 'Grüne Blätter ganz außen. Sie schützen die Knospe, bevor die Blüte aufgeht.', svg: '<path d="M170,252 Q120,240 118,205 Q160,218 188,250 Z M230,252 Q280,240 282,205 Q240,218 212,250 Z" fill="#7cb342" stroke="#33691e" stroke-width="2"/>', lx: 80, ly: 245 },
    { id: 'boden', name: 'Blütenboden', info: 'Hier sind alle Blütenteile befestigt.', svg: '<ellipse cx="200" cy="252" rx="40" ry="11" fill="#9ccc65" stroke="#558b2f" stroke-width="2"/>', lx: 330, ly: 262 },
    { id: 'faden', name: 'Staubfaden', info: 'Der Stiel des Staubblatts. Er trägt den Staubbeutel.', svg: '<path d="M186,244 L162,158 M214,244 L238,158 M192,244 L182,170 M208,244 L218,170" stroke="#fff176" stroke-width="5" stroke-linecap="round"/>', lx: 128, ly: 210 },
    { id: 'beutel', name: 'Staubbeutel', info: 'Enthält den Blütenstaub (Pollen), die männlichen Keimzellen.', svg: '<g fill="#fbc02d" stroke="#f57f17" stroke-width="2"><ellipse cx="162" cy="150" rx="9" ry="13"/><ellipse cx="238" cy="150" rx="9" ry="13"/><ellipse cx="181" cy="163" rx="7" ry="10"/><ellipse cx="219" cy="163" rx="7" ry="10"/></g>', lx: 300, ly: 140 },
    { id: 'fruchtknoten', name: 'Fruchtknoten', info: 'Enthält die Samenanlagen mit den Eizellen. Nach der Befruchtung wird daraus die Frucht, z. B. die Kirsche.', svg: '<ellipse cx="200" cy="226" rx="22" ry="25" fill="#aed581" stroke="#558b2f" stroke-width="3"/><circle cx="194" cy="226" r="5" fill="#fff9c4"/><circle cx="206" cy="232" r="5" fill="#fff9c4"/>', lx: 300, ly: 222 },
    { id: 'griffel', name: 'Griffel', info: 'Die Röhre zwischen Narbe und Fruchtknoten. Durch sie wächst der Pollenschlauch.', svg: '<rect x="196" y="130" width="8" height="74" fill="#c5e1a5" stroke="#7cb342" stroke-width="1.5"/>', lx: 300, ly: 180 },
    { id: 'narbe', name: 'Narbe', info: 'Klebrige Spitze des Stempels. Hier bleibt der Pollen hängen (Bestäubung).', svg: '<ellipse cx="200" cy="126" rx="17" ry="8" fill="#8bc34a" stroke="#558b2f" stroke-width="2"/>', lx: 200, ly: 104 },
  ] },
  { id: 'auge', icon: '👁️', name: 'Das Auge', vb: '0 0 420 300', note: 'Querschnitt, das Licht kommt von links.', parts: [
    { id: 'glas', name: 'Glaskörper', info: 'Durchsichtige, gelartige Masse. Sie füllt das Auge aus und hält es in Form.', svg: '<circle cx="230" cy="150" r="112" fill="#e3f2fd"/>', lx: 235, ly: 150 },
    { id: 'leder', name: 'Lederhaut', info: 'Feste, weiße Hülle um das Auge. Vorne geht sie in die Hornhaut über.', svg: '<path d="M132,92 A116,116 0 1 1 132,208" fill="none" stroke="#bdbdbd" stroke-width="9"/>', lx: 225, ly: 22 },
    { id: 'netz', name: 'Netzhaut', info: 'Hier sitzen die Lichtsinneszellen (Stäbchen und Zapfen). Sie wandeln Licht in Nervensignale um.', svg: '<path d="M268,46 A110,110 0 0 1 268,254" fill="none" stroke="#ef5350" stroke-width="7"/>', lx: 310, ly: 270 },
    { id: 'fleck', name: 'Gelber Fleck', info: 'Die Stelle des schärfsten Sehens mit besonders vielen Zapfen.', svg: '<ellipse cx="339" cy="150" rx="5" ry="10" fill="#fdd835" stroke="#f9a825" stroke-width="1.5"/>', lx: 330, ly: 118 },
    { id: 'sehnerv', name: 'Sehnerv', info: 'Leitet die Signale der Netzhaut zum Gehirn. Wo er austritt, sieht man nichts (blinder Fleck).', svg: '<path d="M344,136 L414,126 L414,174 L344,164 Z" fill="#ffcc80" stroke="#ef6c00" stroke-width="2"/>', lx: 385, ly: 196 },
    { id: 'horn', name: 'Hornhaut', info: 'Durchsichtige, gewölbte Schicht ganz vorne. Sie schützt das Auge und bricht das Licht.', svg: '<path d="M132,92 Q76,150 132,208 Z" fill="#e1f5fe" stroke="#4fc3f7" stroke-width="5"/>', lx: 75, ly: 85 },
    { id: 'iris', name: 'Regenbogenhaut (Iris)', info: 'Der farbige Ring im Auge. Sie macht die Pupille größer oder kleiner.', svg: '<path d="M126,98 h11 v32 h-11 z M126,170 h11 v32 h-11 z" fill="#8d6e63" stroke="#4e342e" stroke-width="1.5"/>', lx: 95, ly: 230 },
    { id: 'pupille', name: 'Pupille', info: 'Das Loch in der Iris. Bei Dunkelheit wird sie groß, bei Helligkeit klein.', svg: '<rect x="126" y="130" width="11" height="40" fill="#263238"/>', lx: 60, ly: 150 },
    { id: 'linse', name: 'Linse', info: 'Bündelt das Licht auf die Netzhaut. Kleine Muskeln verformen sie, damit wir nah und fern scharf sehen.', svg: '<ellipse cx="156" cy="150" rx="15" ry="34" fill="#fff9c4" stroke="#fbc02d" stroke-width="3"/>', lx: 170, ly: 205 },
  ] },
];
const bioPut = (node, ...kids) => node.replaceChildren(...kids.filter((k) => k != null && k !== false));
const bioBest = (k) => Number(localStorage.getItem(`schulplaner.bio2.${k}`) || 0);
const bioSetBest = (k, v) => { if (v > bioBest(k)) localStorage.setItem(`schulplaner.bio2.${k}`, String(v)); };
function bioReward(right, max, label) {
  const f = right / max, t = f >= 0.9 ? 3 : f >= 0.7 ? 2 : f >= 0.5 ? 1 : 0;
  if (t && typeof earnTrophy === 'function') earnTrophy(t, label);
  if (typeof earn === 'function') earn(f >= 0.9 ? 6 : f >= 0.7 ? 4 : 2, `${label}: ${right}/${max}`, null);
  if (f >= 0.9) confetti?.(70);
  return t;
}
function bioResult(card, head, right, max, key, label, again) {
  bioSetBest(key, right);
  const t = bioReward(right, max, label);
  bioPut(card, head, el('div', { class: 'ear-res' }, el('div', { class: 'geo-res-score' }, `${right}/${max}`),
    el('p', {}, right / max >= 0.9 ? 'Super, Bio-Profi! 🦊' : right / max >= 0.6 ? 'Gut gemacht!' : 'Weiter üben, das wird!'),
    el('p', { class: 'muted small' }, `Rekord: ${bioBest(key)}/${max}`),
    t ? el('p', { class: 'fq-troph' }, `+${t} 🏆 für die Spiele-Ecke`) : el('p', { class: 'muted small' }, 'Ab der Hälfte richtig gibt es 🏆.'),
    el('button', { class: 'btn primary', onclick: again }, '↻ Nochmal')));
}
function bioPickNew(id, gen, keyOf, seen) {
  let got = null; try { got = typeof qhPick === 'function' ? qhPick(id, gen, keyOf, seen) : null; } catch (e) { got = null; }
  if (!got) { const q = gen(); got = { q, key: keyOf(q) }; }
  seen.push(got.key); return got.q;
}
// Abbildung zeichnen; o = { sel, ok, bad, labels }
function bioSvg(d, o = {}) {
  let s = `<svg viewBox="${d.vb}" class="bd-svg ${o.sel || o.ok ? 'has-sel' : ''}" role="img" aria-label="${d.name}">`;
  for (const p of d.parts) {
    if (p.deco) { s += `<g class="bd-deco">${p.svg}</g>`; continue; }
    const cls = ['bd-part', o.sel === p.id && 'sel', o.ok === p.id && 'ok', o.bad === p.id && 'bad'].filter(Boolean).join(' ');
    // dünne Linien bekommen eine unsichtbare, breite Tippfläche
    const hit = /fill="none"/.test(p.svg) ? p.svg.replace(/stroke-width="[\d.]+"/g, 'stroke-width="18"').replace(/stroke="[^"]+"/g, 'stroke="transparent"') : '';
    s += `<g class="${cls}" data-p="${p.id}"><title>${o.labels || o.sel === p.id ? p.name : ''}</title>${p.svg}${hit}</g>`;
  }
  const lab = (p) => `<text x="${p.lx}" y="${p.ly}" class="bd-label">${p.name}</text>`;
  if (o.labels) for (const p of d.parts) if (!p.deco) s += lab(p);
  for (const id of [o.sel, o.ok].filter(Boolean)) { const p = d.parts.find((x) => x.id === id); if (p && !o.labels) s += lab(p); }
  return s + '</svg>';
}

/* --- 🔎 Entdecken --- */
const bie = { dia: localStorage.getItem('schulplaner.bio2.dia') || 'tierzelle', sel: null, labels: false };
function bioDiaPicker(cur, onPick) {
  return el('div', { class: 'bd-picker' }, BIO_DIA.map((d) => el('button', { class: `bd-pick ${d.id === cur ? 'active' : ''}`, onclick: () => onPick(d.id) }, el('span', {}, d.icon), d.name)));
}
function bioExploreCard() {
  const card = el('div', { class: 'card en-card bio-card' });
  const draw = () => {
    const d = BIO_DIA.find((x) => x.id === bie.dia) || BIO_DIA[0];
    const fig = el('div', { class: `bd-fig bd-${d.id}` });
    fig.innerHTML = bioSvg(d, { sel: bie.sel, labels: bie.labels });
    fig.addEventListener('click', (e) => { const g = e.target.closest('[data-p]'); if (!g) return; bie.sel = g.dataset.p === bie.sel ? null : g.dataset.p; buzz?.(4); draw(); });
    const p = d.parts.find((x) => x.id === bie.sel);
    const info = p ? el('div', { class: 'bd-info' }, el('b', {}, p.name), el('p', {}, p.info)) : el('div', { class: 'bd-info muted' }, 'Tippe auf einen Teil des Bildes, um zu erfahren, was er macht.');
    const list = el('div', { class: 'bd-chips' }, d.parts.filter((x) => !x.deco).map((x) => el('button', { class: `bd-chip ${x.id === bie.sel ? 'active' : ''}`, onclick: () => { bie.sel = x.id; draw(); } }, x.name)));
    bioPut(card, el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '🔎 Entdecken'),
      el('label', { class: 'switch-label small' }, el('input', { type: 'checkbox', checked: bie.labels, onchange: (e) => { bie.labels = e.target.checked; draw(); } }), ' Alles beschriften')),
      bioDiaPicker(d.id, (id) => { bie.dia = id; bie.sel = null; localStorage.setItem('schulplaner.bio2.dia', id); draw(); }),
      el('div', { class: 'bd-wrap' }, fig, el('div', { class: 'bd-side' }, info, list)),
      d.note ? el('p', { class: 'muted small' }, `ℹ️ ${d.note}`) : null);
  };
  draw();
  return card;
}

/* --- 🎯 Beschriften: Teil antippen --- */
const bil = { dia: 'all', n: 0, right: 0, q: null, seen: [], done: false, locked: false, res: null };
function bioLabelNew() {
  const pool = BIO_DIA.filter((d) => bil.dia === 'all' || d.id === bil.dia).flatMap((d) => d.parts.filter((p) => !p.deco).map((p) => ({ d, p })));
  bil.q = bioPickNew(`bio:label:${bil.dia}`, () => pool[Math.floor(Math.random() * pool.length)], (x) => `${x.d.id}:${x.p.id}`, bil.seen);
  bil.locked = false; bil.res = null;
}
function bioLabelCard() {
  const card = el('div', { class: 'card nq-card en-card bio-card' });
  const restart = () => { bil.n = 0; bil.right = 0; bil.seen = []; bil.done = false; bil.q = null; draw(); };
  const draw = () => {
    const sel = el('select', { class: 'song-sel', onchange: (e) => { bil.dia = e.target.value; restart(); } }, [el('option', { value: 'all', selected: bil.dia === 'all' ? '' : null }, '🧬 Alle Bilder'), ...BIO_DIA.map((d) => el('option', { value: d.id, selected: bil.dia === d.id ? '' : null }, `${d.icon} ${d.name}`))]);
    const head = el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '🎯 Beschriften'), sel);
    if (bil.done) return bioResult(card, head, bil.right, 10, `label-${bil.dia}`, 'Bio beschriften', restart);
    if (!bil.q) bioLabelNew();
    const { d, p } = bil.q, fb = el('div', { class: 'nq-fb' });
    const fig = el('div', { class: `bd-fig bd-${d.id}` });
    fig.innerHTML = bioSvg(d, bil.res || {});
    fig.addEventListener('click', (e) => {
      const g = e.target.closest('[data-p]'); if (!g || bil.locked) return;
      bil.locked = true; bil.n++;
      const ok = g.dataset.p === p.id, tp = d.parts.find((x) => x.id === g.dataset.p);
      if (ok) { bil.right++; buzz?.(8); } else buzz?.([20, 40, 20]);
      bil.res = ok ? { ok: p.id } : { ok: p.id, bad: tp.id };
      fig.innerHTML = bioSvg(d, bil.res);
      fb.textContent = ok ? `Richtig! ${p.info}` : `Das war: ${tp.name}. ${p.name} ist grün markiert.`;
      fb.className = `nq-fb ${ok ? 'ok' : 'bad'}`;
      setTimeout(() => { if (!card.isConnected) return; if (bil.n >= 10) bil.done = true; else bioLabelNew(); draw(); }, ok ? 1600 : 2800);
    });
    bioPut(card, head, el('p', { class: 'mq-q center' }, `${d.icon} Tippe auf: ${p.name}`), fig, fb,
      el('div', { class: 'nq-stats' }, el('span', {}, `Frage ${Math.min(bil.n + 1, 10)}/10`), el('span', {}, `✓ ${bil.right}`), el('span', {}, `🏆 Rekord ${bioBest(`label-${bil.dia}`)}/10`)));
  };
  draw();
  return card;
}

/* --- 🐾 Tiere sortieren --- */
const BIO_CLASSES = ['Säugetier', 'Vogel', 'Reptil', 'Amphibie', 'Fisch', 'Insekt', 'Spinnentier'];
const BIO_ANIMALS = [
  ['🐬', 'Delfin', 'Säugetier', 'Er lebt im Wasser, atmet aber mit Lungen und säugt seine Jungen.'], ['🐋', 'Wal', 'Säugetier', 'Wale sind die größten Säugetiere der Welt.'],
  ['🦇', 'Fledermaus', 'Säugetier', 'Das einzige Säugetier, das richtig fliegen kann.'], ['🦭', 'Robbe', 'Säugetier', 'Sie hat Fell und säugt ihre Jungen an Land.'],
  ['🦔', 'Igel', 'Säugetier', 'Seine Stacheln sind umgewandelte Haare.'], ['🦘', 'Känguru', 'Säugetier', 'Ein Beuteltier: Das Junge wächst im Beutel heran.'],
  ['🐿️', 'Eichhörnchen', 'Säugetier', 'Ein Nagetier mit Fell.'], ['🦦', 'Otter', 'Säugetier', 'Schwimmt super, hat aber Fell und Lungen.'],
  ['🐧', 'Pinguin', 'Vogel', 'Er kann nicht fliegen, hat aber Federn und legt Eier.'], ['🦉', 'Eule', 'Vogel', 'Ein Greifvogel, der nachts jagt.'],
  ['🦩', 'Flamingo', 'Vogel', 'Seine rosa Farbe kommt von seinem Futter.'], ['🦆', 'Ente', 'Vogel', 'Vögel haben Federn, einen Schnabel und legen Eier.'],
  ['🦜', 'Papagei', 'Vogel', 'Manche können Wörter nachsprechen.'], ['🐓', 'Huhn', 'Vogel', 'Auch Hühner sind Vögel.'],
  ['🐢', 'Schildkröte', 'Reptil', 'Reptilien haben eine trockene, schuppige Haut und legen Eier an Land.'], ['🐊', 'Krokodil', 'Reptil', 'Lebt viel im Wasser, ist aber ein Reptil mit Schuppen.'],
  ['🐍', 'Schlange', 'Reptil', 'Schlangen häuten sich regelmäßig.'], ['🦎', 'Eidechse', 'Reptil', 'Reptilien sind wechselwarm: Sie wärmen sich in der Sonne.'],
  ['🐸', 'Frosch', 'Amphibie', 'Amphibien leben als Kaulquappe im Wasser und später auch an Land.'], ['🦈', 'Hai', 'Fisch', 'Haie atmen mit Kiemen und sind Fische.'],
  ['🐟', 'Forelle', 'Fisch', 'Fische atmen mit Kiemen und haben Flossen.'], ['🐠', 'Clownfisch', 'Fisch', 'Er lebt zwischen Seeanemonen.'],
  ['🐡', 'Kugelfisch', 'Fisch', 'Bei Gefahr bläst er sich auf.'], ['🐝', 'Biene', 'Insekt', 'Insekten haben 6 Beine und 3 Körperteile.'],
  ['🦋', 'Schmetterling', 'Insekt', 'Er war vorher eine Raupe (Metamorphose).'], ['🐞', 'Marienkäfer', 'Insekt', 'Käfer sind Insekten mit harten Flügeldecken.'],
  ['🐜', 'Ameise', 'Insekt', 'Ameisen leben in großen Staaten.'], ['🦗', 'Grille', 'Insekt', 'Sie zirpt, indem sie die Flügel aneinander reibt.'],
  ['🕷️', 'Spinne', 'Spinnentier', 'Spinnen haben 8 Beine, sind also keine Insekten!'], ['🦂', 'Skorpion', 'Spinnentier', 'Auch Skorpione haben 8 Beine.'],
];
const bis = { n: 0, right: 0, q: null, seen: [], done: false, locked: false };
function bioSortNew() {
  bis.q = bioPickNew('bio:sort', () => { const a = BIO_ANIMALS[Math.floor(Math.random() * BIO_ANIMALS.length)]; const wrong = BIO_CLASSES.filter((c) => c !== a[2]).sort(() => Math.random() - 0.5).slice(0, 3); if (a[2] === 'Spinnentier' && !wrong.includes('Insekt')) wrong[0] = 'Insekt'; return { a, opts: [a[2], ...wrong].sort(() => Math.random() - 0.5) }; }, (x) => x.a[1], bis.seen);
  bis.locked = false;
}
function bioSortCard() {
  const card = el('div', { class: 'card nq-card en-card bio-card' });
  const restart = () => { bis.n = 0; bis.right = 0; bis.seen = []; bis.done = false; bis.q = null; draw(); };
  const draw = () => {
    const head = el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '🐾 Tiere sortieren'));
    if (bis.done) return bioResult(card, head, bis.right, 10, 'sort', 'Tiere sortieren', restart);
    if (!bis.q) bioSortNew();
    const [emo, name, cls, info] = bis.q.a, fb = el('div', { class: 'nq-fb' });
    const opts = el('div', { class: 'geo-opts' }, bis.q.opts.map((o) => el('button', { class: 'geo-opt', onclick: (e) => {
      if (bis.locked) return; bis.locked = true; bis.n++;
      const ok = o === cls; if (ok) { bis.right++; buzz?.(8); } else buzz?.([20, 40, 20]);
      e.currentTarget.classList.add(ok ? 'ok' : 'bad'); if (!ok) $$('.geo-opt', opts).find((b) => b.textContent === cls)?.classList.add('ok');
      fb.textContent = `${ok ? 'Richtig!' : `${name}: ${cls}.`} ${info}`; fb.className = `nq-fb ${ok ? 'ok' : 'bad'}`;
      setTimeout(() => { if (!card.isConnected) return; if (bis.n >= 10) bis.done = true; else bioSortNew(); draw(); }, ok ? 1500 : 2800);
    } }, o)));
    bioPut(card, head, el('p', { class: 'muted small' }, 'Zu welcher Tiergruppe gehört das Tier? Vorsicht, manche sind knifflig!'),
      el('div', { class: 'bio-animal' }, el('div', { class: 'bio-emo' }, emo), el('b', {}, name)), opts, fb,
      el('div', { class: 'nq-stats' }, el('span', {}, `Tier ${Math.min(bis.n + 1, 10)}/10`), el('span', {}, `✓ ${bis.right}`), el('span', {}, `🏆 Rekord ${bioBest('sort')}/10`)));
  };
  draw();
  return card;
}

/* --- 🔗 Nahrungskette ordnen --- */
const BIO_CHAINS = [
  [['🌾', 'Getreide'], ['🐭', 'Maus'], ['🐍', 'Schlange'], ['🦅', 'Adler']],
  [['🍃', 'Blätter'], ['🐛', 'Raupe'], ['🐦', 'Meise'], ['🦅', 'Sperber']],
  [['🦠', 'Plankton'], ['🦐', 'Krill'], ['🐟', 'Hering'], ['🦭', 'Robbe']],
  [['🌿', 'Gras'], ['🐇', 'Hase'], ['🦊', 'Fuchs']],
  [['🍂', 'Laub'], ['🪱', 'Regenwurm'], ['🐦', 'Amsel'], ['🐈', 'Katze']],
  [['🌿', 'Gras'], ['🦌', 'Reh'], ['🐺', 'Wolf']],
  [['🌿', 'Gras'], ['🦗', 'Heuschrecke'], ['🐸', 'Frosch'], ['🐍', 'Ringelnatter']],
  [['🌱', 'Wasserpflanzen'], ['🐌', 'Schnecke'], ['🐟', 'Barsch'], ['🦦', 'Otter']],
  [['🌸', 'Blütennektar'], ['🦋', 'Schmetterling'], ['🕷️', 'Spinne'], ['🐦', 'Vogel']],
];
const BIO_CHAIN_ROUND = 6;
const bic = { n: 0, right: 0, q: null, seen: [], done: false, picked: [], miss: false, shuf: [] };
function bioChainNew() { bic.q = bioPickNew('bio:chain', () => BIO_CHAINS[Math.floor(Math.random() * BIO_CHAINS.length)], (x) => x.map((y) => y[1]).join('>'), bic.seen); bic.picked = []; bic.miss = false; bic.shuf = bic.q.map((_, i) => i).sort(() => Math.random() - 0.5); }
function bioChainCard() {
  const card = el('div', { class: 'card nq-card en-card bio-card' });
  const restart = () => { bic.n = 0; bic.right = 0; bic.seen = []; bic.done = false; bic.q = null; draw(); };
  const draw = () => {
    const head = el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '🔗 Nahrungskette'));
    if (bic.done) return bioResult(card, head, bic.right, BIO_CHAIN_ROUND, 'chain', 'Nahrungskette', restart);
    if (!bic.q) bioChainNew();
    const chain = bic.q, done = bic.picked.length === chain.length, fb = el('div', { class: 'nq-fb' });
    const row = el('div', { class: 'bio-chain' }, chain.map((_, i) => [i ? el('span', { class: 'bio-arrow' }, '→') : null, el('div', { class: `bio-slot ${bic.picked[i] != null ? 'full' : ''}` }, bic.picked[i] != null ? [el('span', { class: 'bio-emo-s' }, chain[bic.picked[i]][0]), el('small', {}, chain[bic.picked[i]][1])] : el('small', { class: 'muted' }, i === 0 ? 'Anfang' : '?'))]).flat());
    const pool = el('div', { class: 'bio-pool' }, bic.shuf.map((i) => el('button', { class: 'bio-item', disabled: bic.picked.includes(i) || done ? '' : null, onclick: (e) => {
      if (done) return;
      if (i === bic.picked.length) { bic.picked.push(i); buzz?.(5); if (bic.picked.length === chain.length) { bic.n++; if (!bic.miss) bic.right++; } draw(); }
      else { bic.miss = true; buzz?.([20, 40, 20]); const btn = e.currentTarget; btn.classList.add('shake'); setTimeout(() => btn.classList.remove('shake'), 400); fb.textContent = 'Nicht ganz: Wer wird von wem gefressen? Fang beim Erzeuger (der Pflanze) an.'; fb.className = 'nq-fb bad'; }
    } }, el('span', { class: 'bio-emo-s' }, chain[i][0]), el('small', {}, chain[i][1]))));
    if (done) { fb.textContent = bic.miss ? 'Geschafft! Die Pfeile zeigen: „wird gefressen von“.' : 'Perfekt! Die Pfeile bedeuten: „wird gefressen von“. ⭐'; fb.className = `nq-fb ${bic.miss ? '' : 'ok'}`; }
    bioPut(card, head, el('p', { class: 'muted small' }, 'Tippe die Lebewesen in der richtigen Reihenfolge an: von der Pflanze (Erzeuger) bis zum Endverbraucher.'),
      row, pool, fb,
      done ? el('div', { class: 'row gap en-ctrl' }, el('button', { class: 'btn primary', onclick: () => { if (bic.n >= BIO_CHAIN_ROUND) bic.done = true; else bioChainNew(); draw(); } }, bic.n >= BIO_CHAIN_ROUND ? 'Ergebnis ›' : 'Nächste Kette ›')) : null,
      el('div', { class: 'nq-stats' }, el('span', {}, `Kette ${Math.min(bic.n + (done ? 0 : 1), BIO_CHAIN_ROUND)}/${BIO_CHAIN_ROUND}`), el('span', {}, `✓ ${bic.right}`), el('span', {}, `🏆 Rekord ${bioBest('chain')}/${BIO_CHAIN_ROUND}`)));
  };
  draw();
  return card;
}

/* --- Bereiche in der Bio-Seite --- */
const BIO_TABS = [['quiz', '📚 Quiz'], ['explore', '🔎 Entdecken'], ['label', '🎯 Beschriften'], ['sort', '🐾 Tiere'], ['chain', '🔗 Kette']];
let bioTab = localStorage.getItem('schulplaner.biotab') || 'quiz', bioForce = false;
(() => {
  if (typeof renderFach !== 'function') return;
  const orig = renderFach;
  renderFach = function (subj, ...a) {
    if (subj === 'bio' && !bioForce && bioTab !== 'quiz' && !fqs.mode.bio && $('#bio-main .bio-card')) return;
    bioForce = false;
    const res = orig.call(this, subj, ...a);
    if (subj !== 'bio' || fqs.mode.bio) return res;
    const box = $('#bio-main'); if (!box) return res;
    const intro = box.querySelector('.geo-intro');
    const tabs = el('div', { class: 'segmented mus-tabs en-tabs bio-tabs', role: 'tablist' }, BIO_TABS.map(([k, n]) => el('button', { role: 'tab', class: bioTab === k ? 'active' : '', 'aria-selected': bioTab === k ? 'true' : 'false', onclick: () => {
      if (bioTab === k) return; bioTab = k; localStorage.setItem('schulplaner.biotab', k); bioForce = true; renderFach('bio');
    } }, el('span', { class: 'en-ti' }, n.split(' ')[0]), el('span', { class: 'en-tl' }, n.split(' ').slice(1).join(' ')))));
    if (intro) intro.after(tabs); else box.prepend(tabs);
    if (bioTab !== 'quiz') {
      [...box.children].forEach((c) => { if (c !== intro && c !== tabs) c.hidden = true; });
      const make = { explore: bioExploreCard, label: bioLabelCard, sort: bioSortCard, chain: bioChainCard, ...(typeof BIO_EXTRA === 'object' ? BIO_EXTRA : {}) }[bioTab];
      if (make) box.append(make());
    }
    return res;
  };
})();
