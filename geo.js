/* NextClassmate – Geografie: Länder und Hauptstädte Europas, Flüsse in Deutschland, Wissensquiz */
'use strict';

const GEO_RIVERS = [
  ['Welcher Fluss fließt durch Köln?', 'Rhein', ['Elbe', 'Main', 'Weser']],
  ['Welcher Fluss fließt durch Düsseldorf?', 'Rhein', ['Ruhr', 'Main', 'Ems']],
  ['Welcher Fluss fließt durch Dresden?', 'Elbe', ['Oder', 'Saale', 'Spree']],
  ['Welcher Fluss fließt durch Hamburg?', 'Elbe', ['Weser', 'Ems', 'Havel']],
  ['Welcher Fluss fließt durch Magdeburg?', 'Elbe', ['Saale', 'Weser', 'Oder']],
  ['Welcher Fluss fließt durch München?', 'Isar', ['Lech', 'Inn', 'Main']],
  ['Welcher Fluss fließt durch Frankfurt am Main?', 'Main', ['Rhein', 'Neckar', 'Mosel']],
  ['Welcher Fluss fließt durch Berlin?', 'Spree', ['Elbe', 'Oder', 'Saale']],
  ['Welcher Fluss fließt durch Bremen?', 'Weser', ['Elbe', 'Ems', 'Aller']],
  ['Welcher Fluss fließt durch Stuttgart?', 'Neckar', ['Donau', 'Main', 'Rhein']],
  ['Welcher Fluss fließt durch Heidelberg?', 'Neckar', ['Main', 'Rhein', 'Mosel']],
  ['Welcher Fluss fließt durch Trier?', 'Mosel', ['Saar', 'Rhein', 'Main']],
  ['Welcher Fluss fließt durch Regensburg?', 'Donau', ['Isar', 'Main', 'Inn']],
  ['Welcher Fluss fließt durch Ulm?', 'Donau', ['Neckar', 'Iller', 'Lech']],
  ['Welcher Fluss fließt durch Hannover?', 'Leine', ['Weser', 'Aller', 'Elbe']],
  ['Welcher Fluss fließt durch Halle?', 'Saale', ['Elbe', 'Spree', 'Mulde']],
  ['Welcher Fluss fließt durch Nürnberg?', 'Pegnitz', ['Main', 'Donau', 'Isar']],
  ['Welcher Fluss fließt durch Augsburg?', 'Lech', ['Isar', 'Donau', 'Inn']],
  ['Welcher Fluss bildet einen großen Teil der Grenze zu Polen?', 'Oder', ['Elbe', 'Weichsel', 'Spree']],
  ['In welches Meer mündet der Rhein?', 'Nordsee', ['Ostsee', 'Schwarzes Meer', 'Mittelmeer']],
  ['In welches Meer mündet die Elbe?', 'Nordsee', ['Ostsee', 'Schwarzes Meer', 'Mittelmeer']],
  ['In welches Meer mündet die Oder?', 'Ostsee', ['Nordsee', 'Schwarzes Meer', 'Mittelmeer']],
  ['In welches Meer mündet die Donau?', 'Schwarzes Meer', ['Nordsee', 'Ostsee', 'Mittelmeer']],
  ['In welchen Fluss mündet die Mosel?', 'Rhein', ['Main', 'Donau', 'Saar']],
  ['In welcher Stadt mündet die Mosel in den Rhein (Deutsches Eck)?', 'Koblenz', ['Mainz', 'Bonn', 'Trier']],
  ['In welcher Stadt mündet der Neckar in den Rhein?', 'Mannheim', ['Heidelberg', 'Mainz', 'Karlsruhe']],
  ['In welchen Fluss mündet die Isar?', 'Donau', ['Inn', 'Main', 'Rhein']],
  ['In welchen Fluss mündet die Saale?', 'Elbe', ['Weser', 'Havel', 'Oder']],
  ['Aus welchen zwei Flüssen entsteht die Weser?', 'Werra und Fulda', ['Aller und Leine', 'Main und Tauber', 'Saale und Unstrut']],
  ['Welcher Fluss entspringt im Schwarzwald und fließt bis ins Schwarze Meer?', 'Donau', ['Rhein', 'Neckar', 'Main']],
  ['Welcher Fluss mündet in Passau aus den Alpen in die Donau?', 'Inn', ['Isar', 'Lech', 'Salzach']],
  ['Welcher ist der längste Fluss, der durch Deutschland fließt (ganze Länge)?', 'Donau', ['Rhein', 'Elbe', 'Main']],
  ['Welcher Fluss hat die längste Strecke innerhalb Deutschlands?', 'Rhein', ['Donau', 'Elbe', 'Weser']],
  ['Welcher Fluss mündet bei Duisburg in den Rhein?', 'Ruhr', ['Lippe', 'Mosel', 'Sieg']],
];
const GEO_FACTS = [
  ['Welcher ist der längste Fluss Europas?', 'Wolga', ['Donau', 'Rhein', 'Dnipro']],
  ['Welcher ist der zweitlängste Fluss Europas?', 'Donau', ['Rhein', 'Elbe', 'Loire']],
  ['Wie heißt der höchste Berg der Alpen?', 'Mont Blanc', ['Matterhorn', 'Zugspitze', 'Großglockner']],
  ['Wie heißt der höchste Berg Deutschlands?', 'Zugspitze', ['Watzmann', 'Brocken', 'Feldberg']],
  ['Wie heißt die größte Insel Europas?', 'Großbritannien', ['Island', 'Sizilien', 'Irland']],
  ['Wie heißt die größte Insel im Mittelmeer?', 'Sizilien', ['Sardinien', 'Zypern', 'Korsika']],
  ['Welches ist das kleinste Land der Welt?', 'Vatikanstadt', ['Monaco', 'San Marino', 'Liechtenstein']],
  ['Wie viele Nachbarländer hat Deutschland?', '9', ['7', '8', '10']],
  ['Wie viele Bundesländer hat Deutschland?', '16', ['12', '15', '18']],
  ['Welches ist das flächenmäßig größte Land Europas?', 'Russland', ['Ukraine', 'Frankreich', 'Spanien']],
  ['Welches Land hat die Form eines Stiefels?', 'Italien', ['Griechenland', 'Portugal', 'Kroatien']],
  ['Welches Gebirge liegt zwischen Spanien und Frankreich?', 'Pyrenäen', ['Alpen', 'Apenninen', 'Karpaten']],
  ['Welches Gebirge gilt als Grenze zwischen Europa und Asien?', 'Ural', ['Kaukasus', 'Karpaten', 'Alpen']],
  ['Wie heißt die Meerenge zwischen Spanien und Afrika?', 'Straße von Gibraltar', ['Bosporus', 'Ärmelkanal', 'Straße von Messina']],
  ['Welcher Fluss fließt durch Paris?', 'Seine', ['Loire', 'Rhône', 'Themse']],
  ['Welcher Fluss fließt durch London?', 'Themse', ['Seine', 'Severn', 'Shannon']],
  ['Welcher Fluss fließt durch Wien?', 'Donau', ['Inn', 'Moldau', 'Rhein']],
  ['Welcher Fluss fließt durch Budapest?', 'Donau', ['Theiß', 'Moldau', 'Weichsel']],
  ['Welcher Fluss fließt durch Prag?', 'Moldau', ['Elbe', 'Donau', 'Oder']],
  ['Welcher Fluss fließt durch Rom?', 'Tiber', ['Po', 'Arno', 'Etsch']],
  ['Welcher Fluss fließt durch Warschau?', 'Weichsel', ['Oder', 'Memel', 'Bug']],
  ['Welcher Fluss fließt durch Lissabon?', 'Tejo', ['Douro', 'Ebro', 'Guadalquivir']],
  ['An welche zwei Meere grenzt Deutschland?', 'Nordsee und Ostsee', ['Nordsee und Mittelmeer', 'Ostsee und Schwarzes Meer', 'Nordsee und Atlantik']],
  ['Welche drei Länder grenzen an den Bodensee?', 'Deutschland, Österreich, Schweiz', ['Deutschland, Frankreich, Schweiz', 'Österreich, Schweiz, Italien', 'Deutschland, Österreich, Tschechien']],
  ['Wie heißt das Meer zwischen Italien und Kroatien?', 'Adria', ['Ägäis', 'Ostsee', 'Tyrrhenisches Meer']],
  ['Zu welchem Land gehören die Kanarischen Inseln?', 'Spanien', ['Portugal', 'Italien', 'Griechenland']],
  ['Wie heißt der bekannte Vulkan auf Sizilien?', 'Ätna', ['Vesuv', 'Stromboli', 'Hekla']],
  ['Welches Land hat die meisten Einwohner in der EU?', 'Deutschland', ['Frankreich', 'Italien', 'Spanien']],
  ['Welches Land ist eine Insel im Nordatlantik mit vielen Vulkanen?', 'Island', ['Irland', 'Norwegen', 'Malta']],
  ['Welche Stadt ist die Hauptstadt der Schweiz (Bundesstadt)?', 'Bern', ['Zürich', 'Genf', 'Basel']],
];
const GEO_LAENDER = [
  ['Baden-Württemberg', 'Stuttgart'], ['Bayern', 'München'], ['Berlin', 'Berlin'], ['Brandenburg', 'Potsdam'], ['Bremen', 'Bremen'], ['Hamburg', 'Hamburg'],
  ['Hessen', 'Wiesbaden'], ['Mecklenburg-Vorpommern', 'Schwerin'], ['Niedersachsen', 'Hannover'], ['Nordrhein-Westfalen', 'Düsseldorf'], ['Rheinland-Pfalz', 'Mainz'],
  ['Saarland', 'Saarbrücken'], ['Sachsen', 'Dresden'], ['Sachsen-Anhalt', 'Magdeburg'], ['Schleswig-Holstein', 'Kiel'], ['Thüringen', 'Erfurt'],
];
const GEO_MODES = [
  { id: 'find', grp: 'eu', icon: '👆', name: 'Länder finden', sub: 'Tippe das Land auf der Karte an' },
  { id: 'flageu', grp: 'eu', icon: '🚩', name: 'Flaggen Europas', sub: 'Welches Land hat diese Flagge?', isNew: true },
  { id: 'cap', grp: 'eu', icon: '🏛', name: 'Hauptstädte Europas', sub: 'Welche Hauptstadt gehört dazu?' },
  { id: 'say', grp: 'eu', icon: '🗣', name: 'Aufsagen', sub: 'Land sehen, Hauptstadt sagen, selbst prüfen' },
  { id: 'facts', grp: 'eu', icon: '🧠', name: 'Europa-Wissen', sub: 'Berge, Inseln, Meere, Flüsse' },
  { id: 'rivers', grp: 'eu', icon: '🌊', name: 'Flüsse in Deutschland', sub: 'Städte, Mündungen, Quellen' },
  { id: 'bl', grp: 'eu', icon: '🇩🇪', name: 'Bundesländer', sub: 'Und ihre Hauptstädte' },
  { id: 'flag', grp: 'world', icon: '🏳️', name: 'Flaggen-Quiz', sub: 'Flaggen aus der ganzen Welt', isNew: true },
  { id: 'shape', grp: 'world', icon: '🗺', name: 'Umriss raten', sub: 'Welches Land hat diese Form?', isNew: true },
  { id: 'capw', grp: 'world', icon: '🏙', name: 'Hauptstädte der Welt', sub: 'Von Ottawa bis Canberra', isNew: true },
  { id: 'tz', grp: 'world', icon: '🕐', name: 'Zeitzonen', sub: 'Wie spät ist es gerade in Tokio?', isNew: true },
];
const GEO_GROUPS = [{ id: 'eu', name: '🇪🇺 Europa' }, { id: 'world', name: '🌎 Weltweit' }];
// Weltkarte: Länder (a2 = Ländercode) – doppelte Einträge raus
const geoWorld = (() => { const seen = new Set(); return (typeof GEO_WORLD !== 'undefined' ? GEO_WORLD : []).filter((c) => !seen.has(c.a2) && seen.add(c.a2)); })();
const geoW = (a2) => geoWorld.find((c) => c.a2 === a2);
const GEO_KNOWN = ['CH', 'NL', 'BE', 'AT', 'CZ', 'PT', 'IE', 'DK', 'HR', 'IL', 'JM', 'QA', 'SG', 'TW', 'LU', 'MT', 'CY', 'GR', 'KR', 'CU', 'IS', 'HU', 'AE', 'LK', 'SI', 'AL', 'MC', 'LI'];
const geoFlagPool = () => { const big = geoWorld.slice(0, 110).map((c) => c.a2); return [...new Set([...big, ...GEO_KNOWN])].map(geoW).filter((c) => c && c.a2 !== 'PS'); };
const geoShapePool = () => [...new Set([...geoWorld.slice(0, 80).map((c) => c.a2), 'GB', 'IT', 'JP', 'NZ', 'GR', 'KR', 'CU', 'IS', 'PT', 'AT', 'IE', 'LK'])].map(geoW).filter((c) => c && !['RU', 'FJ', 'KI'].includes(c.a2));
const geoFlag = (a2) => String.fromCodePoint(...[...a2.toUpperCase()].map((ch) => 127397 + ch.charCodeAt(0)));
const geoEuA2 = (c) => geoWorld.find((w) => w.de === c.de)?.a2;
// Hauptstädte der Welt (Ländercode, Hauptstadt)
const GEO_CAPW = [['US', 'Washington, D.C.'], ['CA', 'Ottawa'], ['BR', 'Brasília'], ['AR', 'Buenos Aires'], ['MX', 'Mexiko-Stadt'], ['CN', 'Peking'], ['JP', 'Tokio'], ['IN', 'Neu-Delhi'],
  ['AU', 'Canberra'], ['EG', 'Kairo'], ['ZA', 'Pretoria'], ['KE', 'Nairobi'], ['NG', 'Abuja'], ['MA', 'Rabat'], ['TR', 'Ankara'], ['IR', 'Teheran'], ['SA', 'Riad'], ['TH', 'Bangkok'],
  ['ID', 'Jakarta'], ['KR', 'Seoul'], ['KP', 'Pjöngjang'], ['VN', 'Hanoi'], ['PH', 'Manila'], ['PK', 'Islamabad'], ['PE', 'Lima'], ['CL', 'Santiago de Chile'], ['CO', 'Bogotá'],
  ['VE', 'Caracas'], ['CU', 'Havanna'], ['NZ', 'Wellington'], ['KZ', 'Astana'], ['MN', 'Ulaanbaatar'], ['ET', 'Addis Abeba'], ['GH', 'Accra'], ['DZ', 'Algier'], ['TN', 'Tunis'],
  ['IQ', 'Bagdad'], ['AF', 'Kabul'], ['NP', 'Kathmandu'], ['BD', 'Dhaka'], ['JM', 'Kingston'], ['UY', 'Montevideo'], ['EC', 'Quito'], ['SN', 'Dakar'], ['MY', 'Kuala Lumpur'], ['TZ', 'Dodoma']];
// Zeitzonen im Winter: Abstand zu Berlin in Stunden
const GEO_TZ = [['London', -1], ['New York', -6], ['Los Angeles', -9], ['Tokio', 8], ['Peking', 7], ['Moskau', 2], ['Sydney', 10], ['Dubai', 3], ['Neu-Delhi', 4.5], ['Rio de Janeiro', -4],
  ['Kairo', 1], ['Istanbul', 2], ['Reykjavík', -1], ['Kapstadt', 1], ['Mexiko-Stadt', -7], ['Bangkok', 6], ['Singapur', 7], ['Honolulu', -11], ['Lissabon', -1], ['Athen', 1]];
const geoTime = (h) => { const m = ((h % 24) + 24) % 24; return `${String(Math.floor(m)).padStart(2, '0')}:${m % 1 ? '30' : '00'} Uhr`; };
// Flaggen-Emojis: Windows zeigt sie nicht an, dann laden wir eine kleine Flaggen-Schrift nach
function geoFlagFont() {
  if (geoFlagFont.done) return; geoFlagFont.done = true;
  try {
    const c = document.createElement('canvas'); c.width = c.height = 20; const x = c.getContext('2d');
    x.font = '16px sans-serif'; x.fillText(geoFlag('DE'), 0, 16);
    const d = x.getImageData(0, 0, 20, 20).data; let col = false;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] && (Math.abs(d[i] - d[i + 1]) > 30 || Math.abs(d[i + 1] - d[i + 2]) > 30)) { col = true; break; }
    if (col) return;
    const st = document.createElement('style');
    st.textContent = "@font-face{font-family:'FlagEmoji';src:url('https://cdn.jsdelivr.net/npm/country-flag-emoji-polyfill@0.1/dist/TwemojiCountryFlags.woff2') format('woff2');unicode-range:U+1F1E6-1F1FF;font-display:swap}.geo-flag,.geo-opts.flags .geo-opt{font-family:'FlagEmoji',system-ui,sans-serif}";
    document.head.append(st);
  } catch (e) { /* egal */ }
}
const geo = (() => { let s = {}; try { s = JSON.parse(localStorage.getItem('schulplaner.geo')) || {}; } catch (e) { s = {}; } return { mode: s.mode || null, best: s.best || {}, scores: s.scores || {}, round: null, result: null, q: null, streak: 0, right: 0, total: 0, locked: false, zoom: 1, cx: null, cy: null, say: null }; })();
function geoSave() { localStorage.setItem('schulplaner.geo', JSON.stringify({ mode: geo.mode, best: geo.best, scores: geo.scores })); }
const GEO_ROUND = 10;
const geoPick = (a) => a[Math.floor(Math.random() * a.length)];
const geoShuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const geoBig = () => GEO_EU.countries.filter((c) => c.area >= 30);

function geoNewQuestion() {
  const m = geo.mode, seen = geo.round ? (geo.round.seen = geo.round.seen || []) : [];
  if (geo.q && !seen.includes(geo.q.key)) seen.push(geo.q.key);
  let got; try { got = qhPick(`geo:${m}`, geoMakeQuestion, (x) => x.key, seen); } catch (e) { got = null; }
  got = got || { q: geoMakeQuestion() };
  if (geo.round) seen.push(got.q.key);
  geo.q = got.q; geo.locked = false;
}
function geoMakeQuestion() {
  const m = geo.mode;
  let q;
  {
    if (m === 'find') { const c = geoPick(geoBig()); q = { kind: 'map', key: c.id, text: `Wo liegt ${c.de}?`, country: c.id }; }
    else if (m === 'cap') {
      const c = geoPick(GEO_EU.countries);
      if (Math.random() < 0.7) {
        const wrong = geoShuffle(GEO_EU.countries.filter((x) => x.cap !== c.cap)).slice(0, 3).map((x) => x.cap);
        q = { kind: 'mc', key: c.id, text: `Was ist die Hauptstadt von ${c.de}?`, ans: c.cap, opts: geoShuffle([c.cap, ...wrong]), country: c.id, info: `${c.cap} ist die Hauptstadt von ${c.de}.` };
      } else {
        const wrong = geoShuffle(GEO_EU.countries.filter((x) => x.id !== c.id && x.cap !== c.cap)).slice(0, 3).map((x) => x.de);
        q = { kind: 'mc', key: c.id, rev: true, text: `${c.cap} ist die Hauptstadt von …?`, ans: c.de, opts: geoShuffle([c.de, ...wrong]), country: c.id, hideMap: true, info: `${c.cap} ist die Hauptstadt von ${c.de}.` };
      }
    } else if (m === 'flag' || m === 'flageu') {
      const pool = m === 'flageu' ? GEO_EU.countries.map((c) => geoW(geoEuA2(c))).filter(Boolean).filter((c) => c.a2 !== 'VA' || Math.random() < 0.5) : geoFlagPool();
      const c = geoPick(pool), wrong = geoShuffle(pool.filter((x) => x.a2 !== c.a2)).slice(0, 3);
      if (Math.random() < 0.75) q = { kind: 'mc', key: c.a2, text: 'Zu welchem Land gehört diese Flagge?', flag: geoFlag(c.a2), ans: c.de, opts: geoShuffle([c.de, ...wrong.map((x) => x.de)]), info: `Das ist die Flagge von ${c.de}.` };
      else q = { kind: 'mc', key: c.a2, rev: true, text: `Welche Flagge gehört zu ${c.de}?`, flagOpts: true, ans: geoFlag(c.a2), opts: geoShuffle([c.a2, ...wrong.map((x) => x.a2)]).map(geoFlag), info: `So sieht die Flagge von ${c.de} aus.` };
      if (m === 'flageu') { const eu = GEO_EU.countries.find((x) => x.de === c.de); if (eu) { q.country = eu.id; q.hideMap = true; } }
    } else if (m === 'shape') {
      const pool = geoShapePool(), c = geoPick(pool);
      // falsche Antworten eher aus ähnlich großen Ländern, damit es nicht zu leicht ist
      const near = pool.filter((x) => x.a2 !== c.a2).sort((a, b) => Math.abs(Math.log(a.area / c.area)) - Math.abs(Math.log(b.area / c.area))).slice(0, 12);
      const wrong = geoShuffle(near).slice(0, 3).map((x) => x.de);
      q = { kind: 'mc', key: c.a2, text: 'Welches Land hat diesen Umriss?', shape: c.d, ans: c.de, opts: geoShuffle([c.de, ...wrong]), info: `Das ist ${c.de} ${geoFlag(c.a2)}.` };
    } else if (m === 'capw') {
      const [a2, cap] = geoPick(GEO_CAPW), land = geoW(a2)?.de || a2;
      if (Math.random() < 0.7) {
        const wrong = geoShuffle(GEO_CAPW.filter((x) => x[0] !== a2)).slice(0, 3).map((x) => x[1]);
        q = { kind: 'mc', key: a2, text: `Was ist die Hauptstadt von ${land}?`, flag: geoFlag(a2), small: true, ans: cap, opts: geoShuffle([cap, ...wrong]), info: `${cap} ist die Hauptstadt von ${land}.` };
      } else {
        const wrong = geoShuffle(GEO_CAPW.filter((x) => x[0] !== a2)).slice(0, 3).map((x) => geoW(x[0])?.de || x[0]);
        q = { kind: 'mc', key: a2, rev: true, text: `${cap} ist die Hauptstadt von …?`, ans: land, opts: geoShuffle([land, ...wrong]), info: `${cap} ist die Hauptstadt von ${land} ${geoFlag(a2)}.` };
      }
    } else if (m === 'tz') {
      const [city, off] = geoPick(GEO_TZ), h = 8 + Math.floor(Math.random() * 11);
      const ans = geoTime(h + off);
      const cand = new Set([ans]);
      for (const d of geoShuffle([-3, -2, -1, 1, 2, 3, -off, off ? -2 * off : 5])) { if (cand.size >= 4) break; const t = geoTime(h + off + d); if (d) cand.add(t); }
      const diff = off === 0 ? 'gleich spät wie' : `${String(Math.abs(off)).replace('.5', ',5')} Stunden ${off > 0 ? 'weiter als' : 'hinter'}`;
      q = { kind: 'mc', key: city, text: `In Berlin ist es ${geoTime(h)}. Wie spät ist es in ${city}?`, clock: geoTime(h), ans, opts: geoShuffle([...cand]), info: `${city} ist im Winter ${diff} Berlin.` };
    } else if (m === 'bl') {
      const [l, c] = geoPick(GEO_LAENDER);
      const wrong = geoShuffle(GEO_LAENDER.filter((x) => x[1] !== c)).slice(0, 3).map((x) => x[1]);
      q = { kind: 'mc', key: l, text: `Was ist die Hauptstadt von ${l}?`, ans: c, opts: geoShuffle([c, ...wrong]), info: `${c} ist die Hauptstadt von ${l}.` };
    } else {
      const [t, a, w] = geoPick(m === 'rivers' ? GEO_RIVERS : GEO_FACTS);
      q = { kind: 'mc', key: t, text: t, ans: a, opts: geoShuffle([a, ...w]), info: `Richtig ist: ${a}.` };
    }
  }
  return q;
}
function geoMapSvg(opts = {}) {
  const { W, H, bg, countries } = GEO_EU;
  const z = geo.zoom, cx = geo.cx ?? W / 2, cy = geo.cy ?? H / 2;
  const vw = W / z, vh = H / z, vx = Math.max(0, Math.min(W - vw, cx - vw / 2)), vy = Math.max(0, Math.min(H - vh, cy - vh / 2));
  let s = `<svg viewBox="${vx} ${vy} ${vw} ${vh}" class="geo-map" role="img" aria-label="Karte von Europa"><rect x="0" y="0" width="${W}" height="${H}" class="geo-sea"/><path d="${bg}" class="geo-bg"/>`;
  for (const c of countries) {
    const cls = ['geo-c', opts.hi === c.id && 'hi', opts.ok === c.id && 'ok', opts.bad === c.id && 'bad'].filter(Boolean).join(' ');
    s += `<path d="${c.d}" class="${cls}" data-id="${c.id}"><title>${opts.names ? c.de : ''}</title></path>`;
  }
  // Mini-Länder als Punkt, damit man sie sieht (und antippen kann)
  for (const c of countries) if (c.area < 30) {
    const cls = ['geo-dot', opts.hi === c.id && 'hi', opts.ok === c.id && 'ok', opts.bad === c.id && 'bad'].filter(Boolean).join(' ');
    s += `<circle cx="${c.cx}" cy="${c.cy}" r="${5 / Math.sqrt(z)}" class="${cls}" data-id="${c.id}"/>`;
  }
  if (opts.label) { const c = countries.find((x) => x.id === opts.label); if (c) s += `<text x="${c.cx}" y="${c.cy}" class="geo-label" style="font-size:${16 / Math.sqrt(z)}px">${c.de}</text>`; }
  return s + '</svg>';
}
function geoFocus(id) {
  const c = GEO_EU.countries.find((x) => x.id === id);
  if (!c) return;
  if (c.area < 600) { geo.zoom = 3; geo.cx = c.cx; geo.cy = c.cy; } else if (c.area < 4000) { geo.zoom = 1.8; geo.cx = c.cx; geo.cy = c.cy; } else { geo.zoom = 1; geo.cx = null; geo.cy = null; }
  if (id === 'Russia') { geo.zoom = 1; geo.cx = null; geo.cy = null; }
}
// Punkte: 10 pro richtige Antwort, bis zu 5 extra fürs schnelle Antworten, 2 extra ab 3 richtigen in Folge
function geoScore(ok) {
  geo.total++;
  let pts = 0;
  if (ok) {
    geo.right++; geo.streak++;
    if (geo.streak > (geo.best[geo.mode] || 0)) { geo.best[geo.mode] = geo.streak; geoSave(); }
    const sec = geo.qStart ? (Date.now() - geo.qStart) / 1000 : 10;
    pts = 10 + Math.max(0, 5 - Math.floor(sec / 2)) + (geo.streak >= 3 ? 2 : 0);
    buzz?.(8);
  } else { geo.streak = 0; buzz?.([20, 40, 20]); }
  if (geo.round) { geo.round.n++; geo.round.score += pts; geo.round.right += ok ? 1 : 0; }
  return pts;
}
function geoFinishRound() {
  const r = geo.round, mode = geo.mode;
  const list = (geo.scores[mode] = geo.scores[mode] || []);
  const record = !list.length || r.score > Math.max(...list.map((x) => x.score));
  list.push({ score: r.score, right: r.right, date: todayIso() });
  list.sort((a, b) => b.score - a.score); list.splice(5);
  geoSave();
  geo.result = { ...r, record, cls: null, clsState: 'loading' };
  const coins = r.score >= 120 ? 6 : r.score >= 80 ? 4 : 2;
  if (typeof earn === 'function') setTimeout(() => earn(coins, `Geografie-Runde: ${r.score} Punkte`, null), 400);
  if (record) setTimeout(() => confetti?.(80), 300);
  if (typeof earnTrophy === 'function') earnTrophy(r.right >= 9 && r.score >= 120 ? 3 : r.right >= 7 ? 2 : r.right >= 5 ? 1 : 0, 'Geografie');
  // Weltweite Bestenliste
  const res = geo.result;
  worldBoard(`geo-${mode}`, r.score, res, () => { if (geo.result === res && currentView === 'geo') renderGeografie(); });
}
function geoResultCard() {
  const r = geo.result, mode = GEO_MODES.find((m) => m.id === geo.mode), list = geo.scores[geo.mode] || [];
  const again = () => { geo.result = null; geo.round = { n: 0, score: 0, right: 0 }; geo.q = null; geo.streak = 0; renderGeografie(); };
  return el('div', { class: 'geo-result' },
    el('div', { class: 'card geo-res-main' },
      el('div', { class: 'geo-globe' }, r.record ? '🏆' : '🌍'),
      el('p', { class: 'muted small' }, `${mode.icon} ${mode.name} · Runde fertig`),
      el('div', { class: 'geo-res-score' }, String(r.score), el('span', {}, ' Punkte')),
      el('p', {}, `${r.right} von ${GEO_ROUND} richtig`, r.record ? el('b', { class: 'geo-rec' }, ' · Neuer Rekord!') : ''),
      el('div', { class: 'row gap wrap geo-res-btns' }, el('button', { class: 'btn primary', onclick: again }, '↻ Nochmal spielen'), el('button', { class: 'btn', onclick: () => { geo.result = null; geo.round = null; geo.mode = null; geoSave(); renderGeografie(); } }, 'Andere Spiele'))),
    el('div', { class: 'card' }, el('h2', {}, '⭐ Deine Bestenliste'),
      el('ol', { class: 'rank-list' }, list.map((x, i) => el('li', { class: x.score === r.score && x.date === todayIso() ? 'me' : '' }, el('span', { class: 'rank-pos' }, ['🥇', '🥈', '🥉'][i] || `${i + 1}.`), el('span', { class: 'grow' }, formatDate(x.date, false)), el('b', {}, `${x.score} P.`))))),
    worldBoardCard(r));
}
function renderGeografie() {
  const box = $('#geo-main');
  if (!box) return;
  if (typeof GEO_EU === 'undefined') { box.replaceChildren(el('p', { class: 'muted' }, 'Die Karte wird geladen …')); return; }
  if (!geo.mode) {
    box.replaceChildren(
      el('div', { class: 'card geo-intro' }, el('div', { class: 'geo-globe' }, '🌍'), el('div', {}, el('h2', {}, 'Geografie'), el('p', { class: 'muted small' }, 'Flaggen, Länder, Hauptstädte und Zeitzonen. Jede Runde hat 10 Fragen, schnelle Antworten geben Extrapunkte.'))),
      ...GEO_GROUPS.flatMap((g) => [el('h2', { class: 'geo-grp' }, g.name), el('div', { class: 'geo-modes' }, GEO_MODES.filter((m) => m.grp === g.id).map((m) => el('button', { class: 'card geo-mode', onclick: () => { geo.mode = m.id; geo.streak = 0; geo.right = 0; geo.total = 0; geo.q = null; geo.say = null; geo.result = null; geo.round = m.id === 'say' ? null : { n: 0, score: 0, right: 0 }; geo.zoom = 1; geo.cx = geo.cy = null; geoSave(); renderGeografie(); } },
        el('span', { class: 'geo-mi' }, m.icon), el('b', {}, m.name), el('span', { class: 'muted small' }, m.sub), geo.best[m.id] ? el('span', { class: 'geo-best' }, `🏆 ${geo.best[m.id]}`) : m.isNew ? el('span', { class: 'geo-best new' }, 'Neu') : null)))]));
    return;
  }
  const mode = GEO_MODES.find((m) => m.id === geo.mode);
  const head = el('div', { class: 'geo-head' }, el('button', { class: 'btn small-btn', onclick: () => { geo.mode = null; geoSave(); renderGeografie(); } }, '‹ Alle Spiele'),
    el('b', { class: 'grow' }, `${mode.icon} ${mode.name}`),
    geo.round ? el('span', { class: 'geo-stats' }, el('span', { class: 'geo-pts' }, `⭐ ${geo.round.score}`), el('span', { class: 'muted' }, ` · Frage ${Math.min(geo.round.n + 1, GEO_ROUND)}/${GEO_ROUND} · 🔥 ${geo.streak}`))
      : el('span', { class: 'geo-stats' }, `🔥 ${geo.streak}`));
  if (geo.result) { box.replaceChildren(head, geoResultCard()); return; }
  if (!geo.round && geo.mode !== 'say') geo.round = { n: 0, score: 0, right: 0 };
  if (geo.mode === 'say') { box.replaceChildren(head, geoSayCard()); return; }
  if (!geo.q) { geoNewQuestion(); if (geo.q.country && geo.q.kind !== 'map') geoFocus(geo.q.country); else { geo.zoom = 1; geo.cx = geo.cy = null; } }
  const q = geo.q;
  const fb = el('div', { class: 'geo-fb' });
  const showMap = q.kind === 'map' || (q.country && !q.hideMap);
  const mapBox = showMap ? el('div', { class: 'geo-map-wrap' }) : null;
  const next = (ms) => setTimeout(() => { geo.q = null; geo.locked = false; if (geo.round && geo.round.n >= GEO_ROUND) geoFinishRound(); renderGeografie(); }, ms);
  const drawMap = (o = {}) => { if (mapBox) mapBox.innerHTML = geoMapSvg({ hi: q.kind === 'map' ? null : q.country, ...o }); };
  if (mapBox) {
    drawMap();
    if (q.kind === 'map') {
      mapBox.addEventListener('click', (e) => {
        const id = e.target?.dataset?.id;
        if (!id || geo.locked) return;
        geo.locked = true;
        const ok = id === q.country, c = GEO_EU.countries.find((x) => x.id === q.country), t = GEO_EU.countries.find((x) => x.id === id);
        const pts = geoScore(ok);
        drawMap(ok ? { ok: id, label: id } : { bad: id, ok: q.country, label: q.country });
        fb.textContent = ok ? `Richtig! Das ist ${c.de} 🎉 +${pts}` : `Das war ${t.de}. ${c.de} ist grün markiert.`;
        fb.className = `geo-fb ${ok ? 'ok' : 'bad'}`;
        next(ok ? 1100 : 2400);
      });
      // Zoomen, damit kleine Länder gut zu treffen sind
      mapBox.append(el('div', { class: 'geo-zoom' },
        el('button', { class: 'icon-btn', 'aria-label': 'Vergrößern', onclick: (e) => { e.stopPropagation(); geo.zoom = Math.min(6, geo.zoom * 1.5); drawMapKeep(); } }, '＋'),
        el('button', { class: 'icon-btn', 'aria-label': 'Verkleinern', onclick: (e) => { e.stopPropagation(); geo.zoom = Math.max(1, geo.zoom / 1.5); if (geo.zoom === 1) geo.cx = geo.cy = null; drawMapKeep(); } }, '－')));
      const drawMapKeep = () => { const z = mapBox.querySelector('.geo-zoom'); drawMap(); mapBox.append(z); };
      geoPan(mapBox, drawMapKeep);
    }
  }
  const visual = q.flag ? el('div', { class: `geo-flag ${q.small ? 'small' : ''}`, role: 'img', 'aria-label': 'Flagge' }, q.flag)
    : q.shape ? (() => { const v = el('div', { class: 'geo-shape', role: 'img', 'aria-label': 'Umriss eines Landes' }); v.innerHTML = `<svg viewBox="-4 -4 128 128"><path d="${q.shape}"/></svg>`; return v; })()
      : q.clock ? el('div', { class: 'geo-clock' }, el('span', {}, '🇩🇪 Berlin'), el('b', {}, q.clock.replace(' Uhr', ''))) : null;
  if (q.flag || q.flagOpts) geoFlagFont();
  const opts = q.kind === 'mc' ? el('div', { class: `geo-opts ${q.flagOpts ? 'flags' : ''}` }, q.opts.map((o) => el('button', { class: 'geo-opt', onclick: (e) => {
    if (geo.locked) return; geo.locked = true;
    const ok = o === q.ans; const pts = geoScore(ok);
    e.currentTarget.classList.add(ok ? 'ok' : 'bad');
    if (!ok) $$('.geo-opt', opts).find((b) => b.textContent === q.ans)?.classList.add('ok');
    fb.textContent = ok ? `Richtig! +${pts} ⭐ ${q.info}` : `Leider nicht. ${q.info}`;
    fb.className = `geo-fb ${ok ? 'ok' : 'bad'}`;
    if (q.country && mapBox) drawMap({ ok: q.country, label: q.country });
    next(ok ? 1200 : 2600);
  } }, o))) : null;
  if (!geo.locked) geo.qStart = Date.now();
  const banner = el('div', { class: 'geo-banner' }, el('span', { class: 'geo-bn' }, `${Math.min((geo.round?.n || 0) + 1, GEO_ROUND)}`), el('p', { class: 'geo-qt' }, q.text));
  box.replaceChildren(head, banner, el('div', { class: `geo-play ${mapBox ? 'with-map' : ''} ${q.kind === 'map' ? 'map-only' : ''}` },
    mapBox, (opts || q.kind === 'map') && el('div', { class: 'card geo-q' }, visual, opts, fb)));
}
// Karte mit dem Finger verschieben (wenn vergrößert) und mit zwei Fingern zoomen
function geoPan(box, redraw) {
  let start = null, moved = false, pinch = null;
  const pts = new Map(), W = GEO_EU.W, H = GEO_EU.H;
  const view = () => { const r = box.getBoundingClientRect(), z = geo.zoom, cx = geo.cx ?? W / 2, cy = geo.cy ?? H / 2, vw = W / z, vh = H / z; return { r, vx: Math.max(0, Math.min(W - vw, cx - vw / 2)), vy: Math.max(0, Math.min(H - vh, cy - vh / 2)), k: vw / r.width }; };
  // Zoomen um einen Punkt auf dem Bildschirm, so dass dieser Punkt unter dem Finger bleibt
  const zoomAt = (z, px, py, base) => {
    const nz = Math.max(1, Math.min(6, z));
    const { r, vx, vy, k } = base || view();
    const mx = vx + (px - r.left) * k, my = vy + (py - r.top) * (H / geo.zoom) / r.height;
    const nvw = W / nz, nvh = H / nz;
    geo.zoom = nz;
    if (nz === 1) { geo.cx = geo.cy = null; } else { geo.cx = mx - (px - r.left) / r.width * nvw + nvw / 2; geo.cy = my - (py - r.top) / r.height * nvh + nvh / 2; }
    redraw();
  };
  box.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.geo-zoom')) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2) {
      const [p1, p2] = [...pts.values()];
      pinch = { d: Math.hypot(p1.x - p2.x, p1.y - p2.y) || 1, z: geo.zoom }; start = null; moved = true;
      return;
    }
    if (geo.zoom <= 1) return;
    start = { x: e.clientX, y: e.clientY, cx: geo.cx ?? W / 2, cy: geo.cy ?? H / 2 }; moved = false;
  });
  box.addEventListener('pointermove', (e) => {
    if (pts.has(e.pointerId)) pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && pts.size >= 2) {
      const [p1, p2] = [...pts.values()];
      const d = Math.hypot(p1.x - p2.x, p1.y - p2.y);
      const nz = Math.max(1, Math.min(6, pinch.z * d / pinch.d));
      if (Math.abs(nz - geo.zoom) > 0.02) zoomAt(nz, (p1.x + p2.x) / 2, (p1.y + p2.y) / 2);
      return;
    }
    if (!start) return;
    const r = box.getBoundingClientRect(), k = W / geo.zoom / r.width;
    const dx = (e.clientX - start.x) * k, dy = (e.clientY - start.y) * k;
    if (Math.abs(dx) + Math.abs(dy) > 6) moved = true;
    if (moved) { geo.cx = start.cx - dx; geo.cy = start.cy - dy; redraw(); }
  });
  const end = (e) => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (!pts.size) start = null; };
  box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end); box.addEventListener('pointerleave', end);
  // Am Computer: Trackpad-Zoom oder Strg + Mausrad
  box.addEventListener('wheel', (e) => { if (!e.ctrlKey) return; e.preventDefault(); zoomAt(geo.zoom * (e.deltaY < 0 ? 1.25 : 0.8), e.clientX, e.clientY); }, { passive: false });
  box.addEventListener('click', (e) => { if (moved) { e.stopImmediatePropagation(); moved = false; } }, true);
}
// Aufsagen: Land zeigen, Hauptstadt im Kopf sagen, aufdecken, selbst bewerten
function geoSayCard() {
  if (!geo.say || !geo.say.list.length) geo.say = { list: geoShuffle(GEO_EU.countries.map((c) => c.id)), shown: false, known: 0, again: 0 };
  const s = geo.say, c = GEO_EU.countries.find((x) => x.id === s.list[0]);
  geoFocus(c.id);
  const left = s.list.length;
  return el('div', { class: `geo-play with-map` },
    el('div', { class: 'geo-map-wrap' }),
    el('div', { class: 'card geo-q geo-say' },
      el('p', { class: 'muted small' }, `Noch ${left} von ${GEO_EU.countries.length} Ländern · ✓ ${s.known} · ↻ ${s.again}`),
      el('p', { class: 'geo-qt' }, c.de),
      s.shown ? el('p', { class: 'geo-cap' }, '🏛 ', c.cap) : el('p', { class: 'muted' }, 'Sag die Hauptstadt laut, dann deck sie auf.'),
      s.shown
        ? el('div', { class: 'row gap' },
          el('button', { class: 'btn grow', onclick: () => { s.list.push(s.list.shift()); s.again++; s.shown = false; geo.streak = 0; renderGeografie(); } }, '↻ Nochmal üben'),
          el('button', { class: 'btn primary grow', onclick: () => { s.list.shift(); s.known++; s.shown = false; geoScore(true); if (!s.list.length) { confetti?.(60); toast('Alle Länder geschafft! 🎉'); } renderGeografie(); } }, '✓ Wusste ich'))
        : el('button', { class: 'btn primary', onclick: () => { s.shown = true; renderGeografie(); } }, 'Aufdecken'),
    ));
}
// Karte nach dem Aufbau füllen (für Aufsagen)
(() => {
  const orig = renderGeografie;
  renderGeografie = function () {
    orig();
    if (geo.mode === 'say') { const w = $('#geo-main .geo-map-wrap'); const c = geo.say && geo.say.list[0]; if (w && c) w.innerHTML = geoMapSvg({ hi: c, label: geo.say.shown ? c : null }); }
  };
})();
// in die App einhängen: render() ruft renderGeografie, wenn Geografie offen ist
(() => {
  if (typeof render !== 'function') return;
  const orig = render;
  render = function (...a) { const r = orig.apply(this, a); if (currentView === 'geo' && !geo.locked) renderGeografie(); return r; };
})();
