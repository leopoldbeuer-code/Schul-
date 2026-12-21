/* NextClassmate – Stundenplan, Hausaufgaben, Karteikarten und Klasse
 * Alle Daten bleiben auf dem Gerät (localStorage).
 * Kein Konto, kein Server. Sicherung über einen Sicherungscode.
 */
'use strict';

const STORAGE_KEY = 'schulplaner.v1';
const DAY_NAMES = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
const DAY_SHORT = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
const EVENT_TYPES = {
  klassenarbeit: 'Klassenarbeit',
  test: 'Test',
  klausur: 'Klausur',
  referat: 'Referat',
  ausflug: 'Ausflug',
  sonstiges: 'Termin',
};
const OLD_PALETTE = ['#7c3aed', '#2563eb', '#059669', '#ea580c', '#e11d48', '#db2777', '#0891b2', '#4f46e5', '#65a30d', '#c026d3', '#0d9488', '#d97706'];
const PALETTE_V2 = ['#7a5af8', '#3b82f6', '#12a383', '#f0883e', '#e5566f', '#d55db0', '#1fa2c4', '#5b6ee1', '#74b23f', '#a463d8', '#15a39a', '#dba12a'];
// Deutlich verschiedene Farben, alle dunkel genug für weiße Schrift
const PALETTE = ['#2563eb', '#dc2626', '#15803d', '#ea580c', '#7c3aed', '#0d9488', '#db2777', '#92400e', '#475569', '#4d7c0f', '#a16207', '#4338ca'];

/* ---------- Daten ---------- */

function defaultState() {
  return {
    version: 1,
    settings: { theme: 'auto', days: 5, colorsV: 3 },
    periods: [
      { start: '08:00', end: '08:45' },
      { start: '08:50', end: '09:35' },
      { start: '09:55', end: '10:40' },
      { start: '10:45', end: '11:30' },
      { start: '11:50', end: '12:35' },
      { start: '12:40', end: '13:25' },
      { start: '14:00', end: '14:45' },
      { start: '14:50', end: '15:35' },
    ],
    subjects: {},   // Name -> { color }
    timetable: {},  // "tag-stunde" -> { subject, room, teacher }
    homework: [],   // { id, subject, text, due, done, created }
    events: [],     // { id, type, title, subject, date, note }
    profile: {},    // { name, grade, land }
    grades: [],     // { id, subject, value, kind: 'schriftlich'|'muendlich', label, date }
    gradeSettings: { scale: null, weight: 50, perSubject: {} },
    rewards: normalizeRewards(),
    dayTimes: {},   // "tag-stunde" -> { start, end }: abweichende Zeiten an einzelnen Tagen
    font: { glyphs: {} }, // eigene Handschrift: Zeichen -> Striche
    decks: [],      // Karteikarten-Stapel
    changes: {},    // "datum|stunde" -> Ausfall/Vertretung
    cardStats: {},
    stats: {},      // "datum" -> { hw, cards, quiz, focusMin, plan }
    klasse: { username: '', cls: null, members: [], posts: [], reports: [] },
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    return normalize(JSON.parse(raw));
  } catch (e) {
    console.warn('Konnte Daten nicht laden', e);
    return defaultState();
  }
}

// alte, sehr knallige Fachfarben auf die abgestimmte Palette umstellen
function harmonizeSubjects(subjects) {
  // Einmalig: alle Standardfarben neu und eindeutig verteilen, eigene Farben bleiben
  const auto = [...OLD_PALETTE, ...PALETTE_V2];
  const used = new Set(Object.values(subjects).map((x) => (x?.color || '').toLowerCase()).filter((c) => !auto.includes(c)));
  let n = 0;
  for (const k of Object.keys(subjects)) {
    if (!auto.includes((subjects[k]?.color || '').toLowerCase())) continue;
    let c = PALETTE.find((x) => !used.has(x)) || PALETTE[n % PALETTE.length];
    used.add(c); n++;
    subjects[k] = { ...subjects[k], color: c };
  }
  return subjects;
}
function normalize(data) {
  const base = defaultState();
  if (!data || typeof data !== 'object') throw new Error('Ungültige Daten');
  const oldColors = (data.settings || {}).colorsV !== 3;
  return {
    version: 1,
    settings: { ...base.settings, ...(data.settings || {}), colorsV: 3 },
    periods: Array.isArray(data.periods) && data.periods.length ? data.periods : base.periods,
    subjects: data.subjects && typeof data.subjects === 'object' ? (oldColors ? harmonizeSubjects(data.subjects) : data.subjects) : {},
    timetable: data.timetable && typeof data.timetable === 'object' ? data.timetable : {},
    homework: Array.isArray(data.homework) ? data.homework : [],
    events: Array.isArray(data.events) ? data.events : [],
    profile: data.profile && typeof data.profile === 'object' ? data.profile : {},
    grades: Array.isArray(data.grades) ? data.grades : [],
    gradeSettings: { scale: null, weight: 50, perSubject: {}, ...(data.gradeSettings || {}) },
    rewards: normalizeRewards(data.rewards, data.settings),
    dayTimes: {}, // früher: eigene Zeiten pro Tag. Führte zu falschen Zeiten, deshalb gilt jetzt überall die Zeit links.
    font: data.font && typeof data.font === 'object' ? data.font : { glyphs: {} },
    decks: Array.isArray(data.decks) ? data.decks : [],
    changes: data.changes && typeof data.changes === 'object' ? data.changes : {},
    cardStats: data.cardStats && typeof data.cardStats === 'object' ? data.cardStats : {},
    stats: data.stats && typeof data.stats === 'object' ? data.stats : {},
    klasse: { username: '', cls: null, members: [], posts: [], reports: [], ...(data.klasse || {}) },
    pack: data.pack && typeof data.pack === 'object' ? Object.fromEntries(Object.entries(data.pack).filter(([d]) => d >= iso(new Date(Date.now() - 3 * 864e5)))) : {},
    ...(data.planBackup && typeof data.planBackup === 'object' ? { planBackup: data.planBackup } : {}),
  };
}

let state = loadState();

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    if (typeof updateBadge === 'function') updateBadge();
    try { markDirty(); } catch (e) { /* Sync-Code noch nicht geladen */ }
    if (window.widgetDirty) window.widgetDirty();
  } catch (e) {
    toast('Speichern fehlgeschlagen');
  }
}

/* ---------- Hilfsfunktionen ---------- */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') node.className = v;
    else if (k === 'style') node.style.cssText = v;
    else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
    else node.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat()) {
    if (c == null || c === false) continue;
    node.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return node;
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// Datum als "JJJJ-MM-TT" in lokaler Zeit
function iso(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
function parseIso(s) {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}
function addDays(d, n) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}
function daysBetween(a, b) {
  return Math.round((parseIso(b) - parseIso(a)) / 86400000);
}
// Montag = 0 ... Sonntag = 6
function weekdayIndex(d) {
  return (d.getDay() + 6) % 7;
}
function todayIso() {
  return iso(new Date());
}

function relativeDay(dateStr) {
  const diff = daysBetween(todayIso(), dateStr);
  if (diff === 0) return 'Heute';
  if (diff === 1) return 'Morgen';
  if (diff === 2) return 'Übermorgen';
  if (diff === -1) return 'Gestern';
  const d = parseIso(dateStr);
  if (diff > 0 && diff < 7) return DAY_NAMES[weekdayIndex(d)];
  return formatDate(dateStr);
}
function formatDate(dateStr, withWeekday = true) {
  const d = parseIso(dateStr);
  const opts = { day: 'numeric', month: 'long' };
  if (withWeekday) opts.weekday = 'short';
  if (d.getFullYear() !== new Date().getFullYear()) opts.year = 'numeric';
  return d.toLocaleDateString('de-DE', opts);
}

function subjectColor(name) {
  if (!name) return 'var(--muted)';
  const s = state.subjects[name];
  return s ? s.color : 'var(--muted)';
}

// Fach anlegen, falls es noch nicht existiert
function ensureSubject(name) {
  if (!name || state.subjects[name]) return;
  const used = Object.values(state.subjects).map((s) => s.color);
  const free = PALETTE.find((c) => !used.includes(c));
  const color = free || PALETTE[Object.keys(state.subjects).length % PALETTE.length];
  state.subjects[name] = { color };
}

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast._t);
  // Längere Meldungen bleiben länger stehen; mit der Maus darüber oder Finger drauf pausiert die Meldung
  const ms = Math.min(6000, 2200 + Math.max(0, String(msg).length - 40) * 40);
  const hide = () => { toast._t = setTimeout(() => t.classList.remove('show'), ms); };
  if (!t._hooked) {
    t._hooked = true;
    const hold = () => clearTimeout(toast._t), go = () => { clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 1500); };
    t.addEventListener('mouseenter', hold); t.addEventListener('mouseleave', go);
    t.addEventListener('touchstart', hold, { passive: true }); t.addEventListener('touchend', go);
  }
  hide();
}

function nowMinutes() {
  const n = new Date();
  return n.getHours() * 60 + n.getMinutes();
}
function fmtMinutes(m) {
  m = Math.max(0, Math.min(m, 23 * 60 + 59));
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}
function toMinutes(hhmm) {
  const [h, m] = (hhmm || '0:0').split(':').map(Number);
  return h * 60 + m;
}

// Wann hat dieses Fach als nächstes Unterricht? (für das Fälligkeitsdatum)
function nextLessonDate(subject, from = new Date()) {
  if (!subject) return null;
  const today = from;
  for (let i = 1; i <= 14; i++) {
    const d = addDays(today, i);
    const wd = weekdayIndex(d);
    if (wd >= state.settings.days) continue;
    if (lessonsOfDay(wd, weekOf(d)).some((l) => l.cell.subject.toLowerCase() === subject.toLowerCase())) return iso(d);
  }
  return null;
}

/* ---------- Stundenplan-Logik: A/B-Wochen und Blöcke ---------- */
// Schlüssel im Stundenplan: "tag-stunde" (jede Woche) oder "tag-stunde-A" / "tag-stunde-B"

function abSettings() {
  return state.settings.ab || { enabled: false, refMonday: null, refWeek: 'A' };
}
function abEnabled() {
  return !!abSettings().enabled;
}
function mondayOf(d) {
  return addDays(d, -weekdayIndex(d));
}
// Ist dieses Datum in einer A- oder B-Woche? (null, wenn A/B aus ist)
function weekOf(date) {
  if (!abEnabled()) return null;
  const ab = abSettings();
  const ref = ab.refMonday || iso(mondayOf(new Date()));
  const weeks = Math.round(daysBetween(ref, iso(mondayOf(date))) / 7);
  const same = ((weeks % 2) + 2) % 2 === 0;
  return same ? ab.refWeek : (ab.refWeek === 'A' ? 'B' : 'A');
}
// Eintrag, der genau in dieser Stunde beginnt
function entryAt(d, i, week) {
  if (week) {
    const k = `${d}-${i}-${week}`;
    if (state.timetable[k]) return { key: k, cell: state.timetable[k] };
  }
  const k = `${d}-${i}`;
  if (state.timetable[k]) return { key: k, cell: state.timetable[k] };
  return null;
}
function spanOf(cell, i) {
  return cell.span === 2 && i + 1 < state.periods.length ? 2 : 1;
}
// Welcher Unterricht läuft in Stunde i? (auch die 2. Hälfte eines Blocks)
function lessonAt(d, i, week) {
  if (i > 0) {
    const prev = entryAt(d, i - 1, week);
    if (prev && spanOf(prev.cell, i - 1) === 2) return { ...prev, d, start: i - 1, span: 2 };
  }
  const e = entryAt(d, i, week);
  return e ? { ...e, d, start: i, span: spanOf(e.cell, i) } : null;
}
// Alle Stunden eines Tages, Blöcke zusammengefasst
function lessonsOfDay(d, week) {
  const out = [];
  for (let i = 0; i < state.periods.length; i++) {
    const l = lessonAt(d, i, week);
    if (l && l.start === i && l.cell.subject) {
      out.push(l);
      i += l.span - 1;
    }
  }
  return out;
}
/* Spruch des Tages: jeden Tag ein anderer, in fester (gemischter) Reihenfolge */
const DAILY_QUOTES = [
  'Rom wurde auch nicht an einem Tag erbaut.',
  'Übung macht den Meister.',
  'Auch der längste Weg beginnt mit dem ersten Schritt.',
  'Fehler sind Beweise, dass du es versuchst.',
  'Steter Tropfen höhlt den Stein.',
  'Du musst nicht perfekt sein, nur besser als gestern.',
  'Aller Anfang ist schwer, aber danach wird es leichter.',
  'Wer kämpft, kann verlieren. Wer nicht kämpft, hat schon verloren.',
  'Jeder Experte war mal ein Anfänger.',
  'Kleine Schritte sind auch Schritte.',
  'Morgen ist ein neuer Tag.',
  'Hinfallen ist nicht schlimm. Liegenbleiben schon.',
  'Glaub an dich, dann schaffst du mehr, als du denkst.',
  'Disziplin ist, das zu tun, was du gerade nicht willst, für das, was du wirklich willst.',
  'Das Geheimnis des Vorwärtskommens ist das Anfangen.',
  'Es ist noch kein Meister vom Himmel gefallen.',
  'Was du heute kannst besorgen, das verschiebe nicht auf morgen.',
  'Lernen ist wie Rudern gegen den Strom: Hört man auf, treibt man zurück.',
  'Wissen ist das Einzige, das mehr wird, wenn man es teilt.',
  'Geduld ist auch eine Superkraft.',
  'Ein Problem ist eine Aufgabe, die auf eine Lösung wartet.',
  'Dein Gehirn ist ein Muskel. Jedes Mal Lernen ist Training.',
  'Mut heißt nicht, keine Angst zu haben, sondern es trotzdem zu tun.',
  'Mach es wie die Schildkröte: langsam, aber ans Ziel.',
  'Erfolg ist die Summe kleiner Anstrengungen, die sich jeden Tag wiederholen.',
  'Wer immer tut, was er schon kann, bleibt immer das, was er schon ist.',
  'Du bist stärker, als du denkst.',
  'Schwierige Wege führen oft zu schönen Zielen.',
  'Ein Lächeln macht jede Aufgabe ein bisschen leichter.',
  'Nicht aufgeben! Der Anfang ist immer der schwerste Teil.',
  'Jede gelöste Aufgabe ist ein kleiner Sieg.',
  'Fragen kostet nichts. Nicht fragen kann viel kosten.',
  'Wer nicht fragt, bleibt dumm. Also frag ruhig!',
  'Heute ist ein guter Tag, um etwas Neues zu lernen.',
  'Konzentration ist der Schlüssel. Handy weg, Kopf an!',
  'Pausen sind kein Faulsein, sondern Teil des Lernens.',
  'Gut geplant ist halb gewonnen.',
  'Ordnung ist das halbe Leben.',
  'Ein bisschen jeden Tag ist mehr als viel auf einmal.',
  'Der beste Zeitpunkt anzufangen war gestern. Der zweitbeste ist jetzt.',
  'Träume nicht dein Leben, lebe deinen Traum.',
  'Wo ein Wille ist, ist auch ein Weg.',
  'Sei stolz auf das, was du schon geschafft hast.',
  'Vergleich dich nicht mit anderen, sondern mit deinem Ich von gestern.',
  'Niemand weiß alles, aber jeder weiß etwas.',
  'Zusammen ist man weniger allein, und lernt mehr.',
  'Eine schlechte Note ist ein Tipp, wo du noch üben kannst.',
  'Das Leben ist wie Fahrradfahren: Um die Balance zu halten, musst du in Bewegung bleiben. (Albert Einstein)',
  'Phantasie ist wichtiger als Wissen. (Albert Einstein)',
  'Ich habe keine besondere Begabung, sondern bin nur leidenschaftlich neugierig. (Albert Einstein)',
  'Es ist nicht wenig Zeit, die wir haben, sondern viel Zeit, die wir nicht nutzen. (Seneca)',
  'Nicht weil es schwer ist, wagen wir es nicht, sondern weil wir es nicht wagen, ist es schwer. (Seneca)',
  'Wer aufhört, besser zu werden, hat aufgehört, gut zu sein.',
  'Lerne, als würdest du ewig leben.',
  'Schritt für Schritt kommt man auch ans Ziel.',
  'Du schaffst das. Wirklich.',
  'Mach heute etwas, wofür dein zukünftiges Ich dir danken wird.',
  'Nach jedem Regen kommt auch wieder Sonne.',
  'Tief durchatmen. Du hast das im Griff.',
  'Ein Ziel ohne Plan ist nur ein Wunsch.',
  'Neugier ist der Anfang von allem Wissen.',
  'Die Zukunft hängt davon ab, was du heute tust. (Mahatma Gandhi)',
  'Alles ist schwer, bevor es leicht wird.',
  'Lieber langsam lernen als gar nicht.',
  'Wer lacht, lernt besser.',
  'Auch Umwege erweitern die Ortskenntnis.',
  'Nur wer losgeht, kommt auch an.',
  'Hab Mut, dich deines eigenen Verstandes zu bedienen! (Immanuel Kant)',
  'Gib jedem Tag die Chance, der schönste deines Lebens zu werden. (Mark Twain)',
  'In zwanzig Jahren wirst du mehr enttäuscht sein über die Dinge, die du nicht getan hast. (Mark Twain)',
  'Probier es einfach. Mehr als schiefgehen kann es nicht.',
  'Jeder Tag ist eine neue Chance.',
  'Konzentrier dich auf das, was du ändern kannst.',
  'Stress ist nur ein Zeichen, dass dir etwas wichtig ist.',
  'Du musst nicht alles heute schaffen. Nur den nächsten Schritt.',
  'Wiederholung ist die Mutter des Lernens.',
  'Gute Laune ist ansteckend. Steck jemanden an!',
  'Hilf anderen, dann hilfst du auch dir selbst.',
  'Ein kluger Kopf weiß, wann er eine Pause braucht.',
  'Klein anfangen ist besser als nie anfangen.',
  'Bleib dran! Es lohnt sich.',
  'Erst die Arbeit, dann das Vergnügen.',
  'Wer früh plant, hat später mehr Freizeit.',
  'Mach aus einem Ich kann das nicht ein Ich kann das noch nicht.',
  'Dein Fleiß von heute ist dein Erfolg von morgen.',
  'Die besten Ideen kommen beim Ausprobieren.',
  'Sei mutig genug, schlecht in etwas Neuem zu sein.',
  'Lernen ist ein Abenteuer, kein Wettrennen.',
  'Wer die Sterne will, muss nach den Sternen greifen.',
  'Man lernt nie aus.',
  'Auch kleine Fortschritte sind Fortschritte.',
  'Ein guter Tag beginnt mit einem guten Gedanken.',
  'Glaub nicht alles, was du denkst, besonders nicht „Ich kann das nicht“.',
  'Wer sich bewegt, denkt besser. Steh mal kurz auf!',
  'Lass dich nicht entmutigen. Jeder hat mal klein angefangen.',
  'Heute schwierig, morgen leicht.',
  'Wissen ist Macht.',
  'Viele kleine Dinge ergeben etwas Großes.',
  'Freu dich über jeden Haken auf deiner Liste.',
  'Gemeinsam sind wir stark.',
  'Das Leben ist eine Schule. Und du bist ein guter Schüler.',
  'Mit Ruhe und Geduld geht fast alles.',
  'Lieber einmal mehr nachfragen als einmal falsch verstehen.',
  'Du bist auf dem richtigen Weg.',
  'Ziele erreicht man nicht im Schlaf. Aber genug Schlaf hilft dabei!',
  'Der Weg ist das Ziel.',
  'Glück ist, wenn Vorbereitung auf Gelegenheit trifft.',
  'Heute ist der perfekte Tag für einen Neuanfang.',
  'Stolpern ist auch eine Bewegung nach vorne.',
  'Wer neugierig bleibt, bleibt jung.',
  'Einfach mal machen. Könnte ja gut werden.',
  'Jede Seite, die du liest, macht dich ein Stück klüger.',
  'Es gibt keine dummen Fragen.',
  'Sei der Mitschüler, den du dir selbst wünschst.',
  'Dein Kopf kann mehr, als du ihm zutraust.',
];
function dailyQuote(d = new Date()) {
  const n = DAILY_QUOTES.length;
  const day = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000);
  // 47 ist teilerfremd zu der Länge, so kommt jeder Spruch einmal dran, bevor sich etwas wiederholt
  return DAILY_QUOTES[(day * 47) % n];
}

// Zeit einer Stunde an einem bestimmten Tag (Tage können eigene Pausen haben)
function periodTime(d, i) {
  return state.periods[i];
}
function lessonTimes(l) {
  return { start: periodTime(l.d, l.start).start, end: periodTime(l.d, l.start + l.span - 1).end };
}
// Die einzelnen Stunden eines Blocks (ohne die Pause dazwischen)
function lessonParts(l) {
  // Block "am Stück": keine Pause dazwischen, alles ist Unterricht
  if (l.span > 1 && l.cell && l.cell.nobreak) return [lessonTimes(l)];
  return Array.from({ length: l.span }, (_, k) => periodTime(l.d, l.start + k));
}
function lessonMinutes(l) {
  return lessonParts(l).reduce((n, p) => n + toMinutes(p.end) - toMinutes(p.start), 0);
}
function gapAfter(d, i) {
  const a = d == null ? state.periods[i] : periodTime(d, i);
  const b = d == null ? state.periods[i + 1] : periodTime(d, i + 1);
  return toMinutes(b.start) - toMinutes(a.end);
}
function lessonLabel(l) {
  return l.span === 2 ? `${l.start + 1}./${l.start + 2}.` : `${l.start + 1}.`;
}

/* ---------- Design (hell/dunkel) ---------- */

const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
function applyTheme() {
  const t = state.settings.theme;
  const dark = t === 'dark' || (t === 'auto' && darkQuery.matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.documentElement.dataset.accent = state.settings.accent || 'lila';
  $('meta[name="theme-color"]').setAttribute('content', dark ? '#0e0b16' : '#f5f3ff');
}
darkQuery.addEventListener('change', applyTheme);

/* ---------- Navigation ---------- */

let currentView = 'today';

function showView(name) {
  if (name !== currentView && typeof endPreview === 'function') endPreview(false); // Vorschau beim Wechseln beenden
  currentView = name;
  $$('.view').forEach((v) => (v.hidden = v.id !== `view-${name}`));
  $$('.tabbar button').forEach((b) => b.classList.toggle('active', b.dataset.view === name));
  $$('.side-menu button[data-view]').forEach((b) => b.classList.toggle('active', b.dataset.view === name && !b.dataset.sub));
  $$('.side-menu button[data-go]').forEach((b) => b.classList.toggle('active', name === 'calc' && typeof calc !== 'undefined' && ((b.dataset.go === 'mathe' && calc.mode === 'sprint') || (b.dataset.go === 'rechner' && calc.mode !== 'sprint'))));
  $('#tab-menu')?.classList.toggle('active', !['today', 'timetable', 'homework', 'klasse'].includes(name));
  closeMenu();
  renderMenuAccount();
  requestAnimationFrame(moveTabIndicator);
  $('#view-title').textContent = $(`#view-${name}`).dataset.title;
  $('#add-btn').hidden = !(name === 'homework' || name === 'events' || name === 'today' || name === 'cards');
  $('#settings-btn').classList.toggle('active', name === 'settings');
  $('#calc-btn')?.classList.toggle('active', name === 'calc');
  try { history.replaceState(null, '', `#${name}`); } catch (e) { /* egal */ }
  render();
  window.scrollTo(0, 0);
}

/* Seitenmenü (☰): auf dem Handy zum Ausklappen, auf iPad/Mac dauerhaft links */
// Eingeklappt: schmale Leiste mit Symbolen. Ausgeklappt: mit Beschriftung.
const menuWide = () => window.matchMedia('(min-width: 1100px)').matches;
function menuPinned() { const v = localStorage.getItem('schulplaner.menuOpen'); return v == null ? menuWide() : v === '1'; }
function applyMenu(open) {
  const m = $('#side-menu'); if (!m) return;
  m.classList.toggle('open', open);
  document.body.classList.toggle('menu-open', open);
  $('#side-scrim').hidden = !open || menuWide();
  $('#sm-toggle')?.setAttribute('aria-expanded', String(open));
  $('#tab-menu')?.setAttribute('aria-expanded', String(open));
}
function openMenu() { applyMenu(true); buzz(5); if (menuWide()) localStorage.setItem('schulplaner.menuOpen', '1'); }
function closeMenu(force) { if (!$('#side-menu')) return; if (menuWide() && !force) return; applyMenu(false); }
function toggleMenu() {
  const open = !$('#side-menu').classList.contains('open');
  if (menuWide()) localStorage.setItem('schulplaner.menuOpen', open ? '1' : '0');
  applyMenu(open); buzz(5);
}
window.addEventListener('resize', () => applyMenu(menuWide() ? menuPinned() : false));
setTimeout(() => applyMenu(menuWide() ? menuPinned() : false), 0);
// Konto oben im Menü
function renderMenuAccount() {
  const a = getAuth(), acc = a && a.mode === 'account';
  const name = state.profile?.name || (acc ? a.username : 'Gast');
  $('#sm-avatar').textContent = (name || '?').slice(0, 1).toUpperCase();
  $('#sm-acc-name').textContent = name;
  $('#sm-acc-user').textContent = acc ? `@${a.username}` : 'Nur auf diesem Gerät';
}
$('#sm-account').addEventListener('click', () => { showView('settings'); setTimeout(() => $('#account-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80); });
$('#sm-toggle').addEventListener('click', toggleMenu);
$('#tab-menu').addEventListener('click', (e) => { e.stopPropagation(); toggleMenu(); });
$('#top-menu').addEventListener('click', openMenu);
$('#side-scrim').addEventListener('click', () => closeMenu(true));
$$('.side-menu button[data-view]').forEach((b) => b.addEventListener('click', () => { if (b.dataset.view === 'cards') openDeckId = null; showView(b.dataset.view); }));
$('.side-menu [data-go="english"]').addEventListener('click', () => openEnglishTrainer());
$('.side-menu [data-go="rechner"]').addEventListener('click', () => { if (typeof calc !== 'undefined' && calc.mode === 'sprint') { calc.mode = 'calc'; saveCalc?.(); } showView('calc'); });
$('.side-menu [data-go="flixshop"]').addEventListener('click', () => { showView('rewards'); setTimeout(() => document.getElementById('flix-shop')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60); });
// Eingeklappt: ein Tipp auf die Leiste klappt sie sofort aus (statt gleich zu wechseln). Mit Maus: drüberfahren reicht.
(() => {
  const m = $('#side-menu');
  m.addEventListener('click', (e) => {
    if (m.classList.contains('open')) return;
    if (e.target.closest('#sm-toggle')) return;
    e.preventDefault(); e.stopPropagation(); openMenu();
  }, true);
  const hover = window.matchMedia('(hover: hover) and (pointer: fine)');
  let hoverOpened = false;
  m.addEventListener('mouseenter', () => { if (!hover.matches || m.classList.contains('open')) return; hoverOpened = true; applyMenu(true); });
  m.addEventListener('mouseleave', () => { if (!hover.matches || !hoverOpened) return; hoverOpened = false; if (!(menuWide() && menuPinned())) applyMenu(false); });
})();
// Wischen nach links schließt das Menü
(() => { let x0 = null; const m = $('#side-menu');
  m.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  m.addEventListener('touchend', (e) => { if (x0 != null && e.changedTouches[0].clientX - x0 < -60) closeMenu(true); x0 = null; }, { passive: true }); })();
// Englisch: vorhandenen Englisch-Stapel öffnen oder einen neuen anlegen
function openEnglishTrainer() {
  let d = state.decks.find((x) => /engl/i.test(`${x.subject} ${x.front} ${x.name}`));
  if (!d) {
    ensureSubject('Englisch');
    d = { id: uid(), name: 'Englisch Vokabeln', subject: 'Englisch', front: 'Englisch', back: 'Deutsch', dir: 'ab', created: todayIso(), cards: [] };
    state.decks.push(d); save();
    toast('Ich hab dir einen Englisch-Stapel angelegt 🇬🇧');
  }
  openDeckId = d.id; showView('cards');
  if (!d.cards.length) setTimeout(() => openImport(d), 250);
}
$$('.tabbar button[data-view]').forEach((b) => b.addEventListener('click', () => {
  if (b.dataset.view === 'cards' && currentView === 'cards') openDeckId = null;
  showView(b.dataset.view);
}));
$('#settings-btn').addEventListener('click', () => showView('settings'));
$$('.extra-btn').forEach((b) => b.addEventListener('click', () => showView(b.dataset.go)));
// Gutschein-Codes (Beta: zum Testen; vor dem Start entfernen)
// Fragen-Gedächtnis: über Runden hinweg kommen erst alle Fragen dran, bevor sich eine wiederholt.
// In einer Runde wiederholt sich nie etwas. Gespeichert werden nur kurze Prüfsummen.
const QH_KEY = 'schulplaner.qhist';
function qhHash(s) { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(36); }
function qhPick(id, gen, keyOf, seen) {
  seen = seen || [];
  let all = {}; try { all = JSON.parse(localStorage.getItem(QH_KEY)) || {}; } catch (e) { all = {}; }
  if (!all || typeof all !== "object" || Array.isArray(all)) all = {};
  let hist = Array.isArray(all[id]) ? all[id] : [], q, key, k = 0;
  const used = (x) => seen.includes(x) || hist.includes(qhHash(x));
  do { q = gen(); key = keyOf(q); k++; } while (k < 200 && used(key));
  if (used(key)) {
    // Alle Fragen waren schon mal dran: Gedächtnis von vorn, nur die aktuelle Runde bleibt gesperrt
    hist = seen.map(qhHash); k = 0;
    do { q = gen(); key = keyOf(q); k++; } while (k < 200 && seen.includes(key));
    if (seen.includes(key)) return null;
  }
  hist.push(qhHash(key)); if (hist.length > 250) hist.splice(0, hist.length - 250); all[id] = hist;
  try { localStorage.setItem(QH_KEY, JSON.stringify(all)); } catch (e) { /* voll: egal */ }
  return { q, key };
}
const VOUCHERS = { 'LEOPOLD': 200, 'DANKEWQ5TS': 200 };
const ADMIN_TROPHY_CODES = ['ADMIN-CB16BF'];
const TROPHY_VOUCHERS = { 'TROPHY-94CDC1': 500, 'POKAL': 1000 }; // einmal pro Konto einlösbar
$('#redeem-btn').addEventListener('click', () => {
  const code = $('#redeem-code').value.trim().toUpperCase();
  // Admin-Code für Trophäen: beliebig oft einlösbar, jedes Mal +50 🏆
  if (ADMIN_TROPHY_CODES.includes(code)) {
    const n = 50;
    state.rewards.trophies = (Number(state.rewards.trophies) || 0) + n;
    state.rewards.trophiesTotal = (Number(state.rewards.trophiesTotal) || 0) + n;
    save(); if (typeof spBadge === 'function') spBadge(); confetti(60);
    toast(`🏆 +${n} Trophäen gutgeschrieben!`);
    $('#redeem-code').value = '';
    return;
  }
  if (TROPHY_VOUCHERS[code]) {
    state.rewards.redeemed = Array.isArray(state.rewards.redeemed) ? state.rewards.redeemed : [];
    if (state.rewards.redeemed.includes(code)) { toast('Diesen Code hast du schon eingelöst'); buzz([30, 40, 30]); return; }
    const n = TROPHY_VOUCHERS[code]; state.rewards.redeemed.push(code);
    state.rewards.trophies = (Number(state.rewards.trophies) || 0) + n;
    state.rewards.trophiesTotal = (Number(state.rewards.trophiesTotal) || 0) + n;
    save(); if (typeof spBadge === 'function') spBadge(); confetti(80);
    toast(`🏆 +${n} Trophäen gutgeschrieben!`); $('#redeem-code').value = ''; return;
  }
  const coins = VOUCHERS[code];
  if (!coins) { toast('Dieser Code ist ungültig'); buzz([30, 40, 30]); return; }
  state.rewards.redeemed = Array.isArray(state.rewards.redeemed) ? state.rewards.redeemed : [];
  if (state.rewards.redeemed.includes(code)) { toast('Diesen Code hast du schon eingelöst'); buzz([30, 40, 30]); return; }
  state.rewards.redeemed.push(code);
  state.rewards.coins += coins;
  save(); renderCoins(); coinBurst(30); confetti(70);
  toast(`🎉 +${coins} 🪙 gutgeschrieben!`);
  $('#redeem-code').value = '';
});
$('#redeem-code').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('#redeem-btn').click(); });

$('#add-btn').addEventListener('click', () => {
  if (currentView === 'events') openEvent();
  else if (currentView === 'cards') { const d = openDeckId && deckById(openDeckId); if (d) openImport(d); else openDeck(); }
  else openHomework();
});

/* ---------- Heute: Ziel 100 Nutzer (dann kommt ein KI-Helfer) ---------- */
// Holt die echte Anzahl der Konten (nur die Zahl) und merkt sie sich 5 Minuten.
const GOAL_USERS = 100, UC_KEY = 'schulplaner.userCount';
let ucLoading = false;
function renderUserGoal() {
  const box = $('#today-goal'); if (!box) return;
  let c = null; try { c = JSON.parse(localStorage.getItem(UC_KEY)); } catch (e) { c = null; }
  if (ACCOUNTS_READY && !ucLoading && (!c || Date.now() - c.at > 5 * 60000)) {
    ucLoading = true;
    sb('/rest/v1/rpc/user_count', { method: 'POST', body: {} })
      .then((n) => { if (Number.isFinite(Number(n))) { localStorage.setItem(UC_KEY, JSON.stringify({ n: Number(n), at: Date.now() })); renderUserGoal(); } })
      .catch(() => { /* Funktion noch nicht eingerichtet oder offline: Karte bleibt aus */ })
      .finally(() => { ucLoading = false; });
  }
  if (!c || !Number.isFinite(c.n)) { box.replaceChildren(); return; }
  const n = Math.max(0, c.n), left = Math.max(0, GOAL_USERS - n), pct = Math.min(100, Math.round((n / GOAL_USERS) * 100));
  box.replaceChildren(el('div', { class: 'card goal-card' },
    el('div', { class: 'goal-top' }, el('span', { class: 'goal-ico' }, '🤖'),
      el('div', { class: 'grow' }, el('b', {}, left ? `Noch ${left} Nutzer bis 100!` : '🎉 100 Nutzer geschafft!'),
        el('p', { class: 'muted small' }, left ? 'Wenn wir 100 sind, bekommt NextClassmate einen KI-Helfer. Lade Freunde ein!' : 'Der KI-Helfer ist in Arbeit. Danke an alle!')),
      el('span', { class: 'goal-num' }, `${n}/${GOAL_USERS}`)),
    el('div', { class: 'goal-bar', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(GOAL_USERS), 'aria-valuenow': String(n) }, el('i', { style: `width:${pct}%` }))));
}
setInterval(() => { if (currentView === 'today' && !document.hidden) renderUserGoal(); }, 5 * 60000 + 1000);

/* ---------- Heute: alle anstehenden Tests ---------- */
function renderTodayTests() {
  const box = $('#today-testlist');
  if (!box) return;
  const tests = state.events.filter((e) => e.date >= todayIso()).sort((a, b) => a.date.localeCompare(b.date));
  box.replaceChildren(el('div', { class: 'card tests-card' },
    el('div', { class: 'q-head' }, el('h2', {}, `📝 Tests${tests.length ? ` (${tests.length})` : ''}`), el('span', { class: 'spacer' }),
      el('button', { class: 'btn primary small-btn', onclick: () => openEvent() }, '＋ Test eintragen')),
    tests.length
      ? el('ul', { class: 'list compact test-list' }, tests.slice(0, 8).map((e) => {
        const n = daysBetween(todayIso(), e.date);
        return el('li', { class: 'clickable', style: `--c:${subjectColor(e.subject)}`, onclick: () => viewTest(e) },
          el('span', { class: 'test-count' }, el('b', {}, n === 0 ? '!' : n), el('i', {}, n === 0 ? 'heute' : n === 1 ? 'Tag' : 'Tage')),
          el('div', { class: 'main' }, el('div', { class: 'title' }, e.subject || e.title || 'Test'),
            el('div', { class: 'sub' }, `${EVENT_TYPES[e.type] || 'Test'} · ${formatDate(e.date)}${topicsOf(e).length ? ` · ${topicsOf(e).length} Themen` : ''}`)),
          el('span', { class: 'pill' }, countdownText(e.date)));
      }))
      : el('p', { class: 'muted small' }, 'Keine Tests eingetragen. Trag sie ein, dann bekommst du einen Countdown und einen Lernplan.'),
    tests.length > 0 && el('p', { class: 'muted small' }, 'Für jeden Test in den nächsten 3 Wochen gibt es oben einen eigenen Lernplan.')));
}

/* ---------- Darstellung ---------- */

function render() {
  if (typeof renderMenuAccount === 'function' && $('#sm-avatar')) renderMenuAccount();
  renderSubjectOptions();
  if (currentView === 'today') renderToday();
  if (currentView === 'timetable') renderTimetable();
  if (currentView === 'homework') { renderHomework(); renderHwFocus(); }
  if (currentView === 'events') renderEvents();
  if (currentView === 'settings') renderSettings();
  if (currentView === 'grades') renderGrades();
  if (currentView === 'rewards') renderRewards();
  if (currentView === 'font') renderFont();
  if (currentView === 'cards') renderCards();
  if (currentView === 'klasse') renderKlasse();
  if (currentView === 'calc' && typeof renderCalc === 'function') renderCalc();
  if (currentView === 'music' && typeof renderMusic === 'function') renderMusic();
  if ((typeof FQ_SUBJECTS !== 'undefined' && FQ_SUBJECTS[currentView]) && typeof renderFach === 'function') renderFach(currentView);
  renderCoins();
}

function renderSubjectOptions() {
  const dl = $('#subject-options');
  dl.replaceChildren(...Object.keys(state.subjects).sort((a, b) => a.localeCompare(b, 'de')).map((s) => el('option', { value: s })));
}

function emptyItem(text) {
  return el('li', { class: 'empty' }, text);
}

/* Heute */
function sameSubject(a, b) {
  return (a || '').toLowerCase() === (b || '').toLowerCase();
}
function nextSchoolDay(d) {
  let x = addDays(d, 1);
  while (weekdayIndex(x) >= state.settings.days) x = addDays(x, 1);
  return x;
}
function dayName(d) {
  const diff = daysBetween(todayIso(), iso(d));
  if (diff === 0) return 'Heute';
  if (diff === 1) return 'Morgen';
  return DAY_NAMES[weekdayIndex(d)];
}

// Kleine Hausaufgaben-Zeile zum Abhaken
function miniHomework(h, showSubject = false) {
  return el('li', { class: `mini-hw clickable ${h.done ? 'done' : ''}`, onclick: () => openHomework(h) },
    el('button', {
      class: `check small ${h.done ? 'on' : ''}`,
      'aria-label': h.done ? 'Als offen markieren' : 'Als erledigt markieren',
      onclick: (e) => { e.stopPropagation(); toggleHomework(h.id); },
    }, h.done ? '✓' : ''),
    el('div', { class: 'main' },
      showSubject && el('span', { class: 'hw-subject', style: `color:${subjectColor(h.subject)}` }, h.subject || 'Ohne Fach'),
      el('span', { class: 'title' }, h.text || '(ohne Text)')),
  );
}

// Eine Stunde mit ihren Hausaufgaben (für Heute und das Hausaufgabenheft)
function lessonWithHomework(l, date, { isNow = false, addFor = 'next' } = {}) {
  const t = lessonTimes(l);
  const subject = l.cell.subject;
  const dueHere = state.homework.filter((h) => h.due === date && sameSubject(h.subject, subject));
  // "+": Hausaufgabe für die nächste Stunde dieses Fachs (Heute) oder für genau diesen Tag (Heft)
  const addPreset = () => {
    const due = addFor === 'same' ? date : (nextLessonDate(subject, parseIso(date)) || iso(addDays(parseIso(date), 1)));
    openHomework(null, { subject, due });
  };
  const ch = changeOf(date, l);
  const newSubj = ch?.type === 'vertretung' && ch.subject && !sameSubject(ch.subject, subject) ? ch.subject : null;
  const room = (ch?.type === 'vertretung' && ch.room) || l.cell.room;
  return el('li', { class: `lesson ${isNow && ch?.type !== 'ausfall' ? 'now' : ''} ${ch ? 'chg-' + ch.type : ''}`, style: `--c:${subjectColor(newSubj || subject)}` },
    el('div', { class: 'lesson-time' }, el('b', {}, t.start), el('span', {}, t.end)),
    el('div', { class: 'main' },
      el('div', { class: 'lesson-head' },
        newSubj ? el('span', { class: 'title' }, newSubj, ' ', el('s', { class: 'muted small' }, subject)) : el('span', { class: 'title' }, subject),
        el('span', { class: 'sub' }, [lessonLabel(l) + ' Std.', room && `Raum ${room}`, ch?.type === 'vertretung' && ch.teacher ? `bei ${ch.teacher}` : l.cell.teacher && l.cell.teacher].filter(Boolean).join(' · ')),
        ch?.type === 'ausfall' && el('span', { class: 'pill chg ausfall' }, 'Fällt aus'),
        ch?.type === 'vertretung' && el('span', { class: 'pill chg vertretung' }, 'Vertretung'),
        isNow && !ch && el('span', { class: 'pill' }, 'Jetzt')),
      ch?.note && el('div', { class: 'chg-note small' }, ch.note),
      dueHere.length > 0 && el('ul', { class: 'hw-under' }, dueHere.map((h) => miniHomework(h))),
    ),
    el('div', { class: 'lesson-btns' },
      el('button', { class: 'add-mini chg-btn', 'aria-label': `Ausfall oder Vertretung für ${subject}`, title: 'Ausfall / Vertretung', onclick: () => openChange(l, date) }, '⇄'),
      el('button', { class: 'add-mini', 'aria-label': `Hausaufgabe für ${subject} eintragen`, title: 'Hausaufgabe eintragen', onclick: addPreset }, '＋')),
  );
}

function renderToday() {
  const now = new Date();
  renderHero(now);
  renderTiles();
  renderTodayTests();
  renderUserGoal();

  // Welcher Schultag ist "heute"? Nach Schulschluss oder am Wochenende: der nächste.
  let day1 = new Date(now);
  const lastEnd = lastLessonEnd(weekdayIndex(day1), weekOf(day1));
  if (weekdayIndex(day1) >= state.settings.days || (lastEnd !== null && nowMinutes() > lastEnd)) day1 = nextSchoolDay(now);
  const day2 = nextSchoolDay(day1);
  const d1 = iso(day1), d2 = iso(day2);
  const isToday = d1 === iso(now);
  const mins = nowMinutes();

  // --- große Spalte: der Schultag ---
  const w1 = weekOf(day1);
  $('#today-lessons-title').textContent = (isToday ? 'Heute' : `${dayName(day1)}, ${formatDate(d1, false)}`) + (w1 ? ` · ${w1}-Woche` : '');
  const lessons1 = lessonsOfDay(weekdayIndex(day1), w1);
  const items = lessons1.map((l) => {
    const t = lessonTimes(l);
    const isNow = isToday && mins >= toMinutes(t.start) && mins < toMinutes(t.end);
    return lessonWithHomework(l, d1, { isNow });
  });
  $('#today-lessons').replaceChildren(...(items.length ? items : [emptyItem(Object.keys(state.timetable).length ? 'Kein Unterricht eingetragen.' : 'Trag zuerst deinen Stundenplan ein (Tab „Stundenplan“).')]));
  // Aufgaben für diesen Tag ohne passende Stunde
  const extra1 = state.homework.filter((h) => h.due === d1 && !lessons1.some((l) => sameSubject(l.cell.subject, h.subject)));
  $('#today-extra').replaceChildren(...(extra1.length ? [el('h3', { class: 'mini' }, 'Weitere Aufgaben'), el('ul', { class: 'list compact' }, extra1.map((h) => miniHomework(h, true)))] : []));

  // --- kleine Spalte: der nächste Schultag ---
  const w2 = weekOf(day2);
  $('#tomorrow-title').textContent = dayName(day2) + (w2 ? ` · ${w2}-Woche` : '');
  const lessons2 = lessonsOfDay(weekdayIndex(day2), w2);
  const subjects2 = effectiveSubjects(lessons2, d2);
  const hasPlan = Object.keys(state.timetable).length > 0;
  $('#tomorrow-bag').replaceChildren(...(subjects2.length
    ? subjects2.map((s) => el('span', { class: 'bag-chip', style: `--c:${subjectColor(s)}` }, s))
    : [el('button', { class: 'bag-empty', onclick: () => showView('timetable') },
        hasPlan ? `Für ${dayName(day2)} ist kein Unterricht eingetragen. Zum Stundenplan ›` : 'Trag deinen Stundenplan ein, dann steht hier, was in den Ranzen muss. Zum Stundenplan ›')]));
  if (subjects2.length) $('#tomorrow-bag').append(packList(d2, subjects2));
  const hw2 = state.homework.filter((h) => h.due === d2).sort((a, b) => Number(a.done) - Number(b.done));
  $('#tomorrow-homework').replaceChildren(...(hw2.length ? hw2.map((h) => miniHomework(h, true)) : [emptyItem('Keine Hausaufgaben.')]));
  const ev2 = state.events.filter((e) => e.date === d2);
  $('#tomorrow-events').replaceChildren(...(ev2.length ? [el('h3', { class: 'mini' }, 'Tests'), el('div', { class: 'test-list' }, ev2.map((e) => testItem(e)))] : []));
  const ev1 = state.events.filter((e) => e.date === d1);
  $('#today-tests').replaceChildren(...ev1.map((e) => testItem(e)));

  // --- Tagesziele ---
  $('#today-quests').replaceChildren(questsCard(true));
  renderPlans();
  $('#today-week').replaceChildren(weekCard());

  // --- überfällig ---
  const overdue = state.homework.filter((h) => !h.done && h.due < todayIso()).sort((a, b) => a.due.localeCompare(b.due));
  $('#overdue-card').hidden = !overdue.length;
  $('#overdue-list').replaceChildren(...overdue.map((h) => miniHomework(h, true)));

  // --- Termine: nächste 14 Tage ---
  const evLimit = iso(addDays(now, 14));
  const ev = state.events
    .filter((e) => e.date >= iso(now) && e.date <= evLimit)
    .sort((a, b) => a.date.localeCompare(b.date));
  $('#today-events').replaceChildren(...(ev.length ? ev.map(eventItem) : [emptyItem('Keine Termine in den nächsten zwei Wochen.')]));
}

// Bunte Kacheln mit den wichtigsten Zahlen
function renderTiles() {
  const now = new Date();
  const open = state.homework.filter((x) => !x.done && x.due >= todayIso());
  const soon = open.filter((x) => x.due <= iso(nextSchoolDay(now))).length;
  const nextTest = state.events.filter((e) => e.date >= todayIso() && ['test', 'klassenarbeit', 'klausur', 'referat'].includes(e.type)).sort((a, b) => a.date.localeCompare(b.date))[0];
  const due = state.decks.reduce((n, d) => n + dueCards(d).length, 0);
  const st = streak();
  const lv = levelInfo(state.rewards.total);
  const tile = (cls, icon, big, label, sub, onclick) => el('button', { class: `tile ${cls}`, onclick },
    el('span', { class: 'tile-icon' }, icon),
    el('b', { class: 'tile-big' }, big),
    el('span', { class: 'tile-label' }, label),
    sub && el('span', { class: 'tile-sub' }, sub));
  const tDays = nextTest ? daysBetween(todayIso(), nextTest.date) : null;
  $('#today-tiles').replaceChildren(
    tile('t-hw', '✎', open.length, open.length === 1 ? 'Aufgabe offen' : 'Aufgaben offen', soon ? `${soon} bis morgen` : 'nichts Dringendes', () => showView('homework')),
    (() => {
      const t = tile('t-test', '📝', nextTest ? (tDays === 0 ? 'Heute' : tDays) : '–', nextTest ? (tDays === 0 ? (EVENT_TYPES[nextTest.type] || 'Test') : tDays === 1 ? 'Tag bis zum Test' : 'Tage bis zum Test') : 'Kein Test', nextTest ? nextTest.subject || nextTest.title : 'entspannt 😎', () => (nextTest ? viewTest(nextTest) : openEvent()));
      // ＋ direkt in der Kachel: neuen Test eintragen, auch wenn schon einer da ist
      t.append(el('span', { class: 'tile-plus', role: 'button', tabindex: '0', 'aria-label': 'Neuen Test eintragen', title: 'Neuen Test eintragen',
        onclick: (e) => { e.stopPropagation(); openEvent(); }, onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); openEvent(); } } }, '＋'));
      return t;
    })(),
    tile('t-cards', '❏', due, due === 1 ? 'Karte fällig' : 'Karten fällig', due ? 'jetzt lernen ›' : 'alles gelernt', () => showView('cards')),
    tile('t-streak', '🔥', st, st === 1 ? 'Tag in Folge' : 'Tage in Folge', `Level ${lv.level} · ${lv.name}`, () => showView('rewards')),
  );
}
// Gleitende Markierung unter dem aktiven Tab
// Ausblend-Rand rechts weg, sobald man ganz nach rechts gescrollt hat
$('.tabbar').addEventListener('scroll', (e) => { const t = e.currentTarget; t.classList.toggle('end', t.scrollLeft + t.clientWidth >= t.scrollWidth - 4); }, { passive: true });
function moveTabIndicator() {
  const ind = $('.tab-ind');
  const btn = $('.tabbar button.active');
  if (!ind) return;
  if (!btn) { ind.style.opacity = '0'; return; }
  const bar = $('.tabbar').getBoundingClientRect(), r = btn.getBoundingClientRect();
  ind.style.opacity = '1';
  ind.style.width = `${r.width - 8}px`;
  const tb = $('.tabbar');
  ind.style.transform = `translateX(${r.left - bar.left + tb.scrollLeft + 4}px)`;
  // bei vielen Tabs (schmales Handy) den aktiven Tab ins Bild holen
  if (tb.scrollWidth > tb.clientWidth + 2 && (r.left < bar.left || r.right > bar.right)) tb.scrollTo({ left: tb.scrollLeft + (r.left - bar.left) - (bar.width - r.width) / 2, behavior: 'smooth' });
}
window.addEventListener('resize', moveTabIndicator);
function renderHero(now) {
  const h = now.getHours();
  const name = state.profile?.name;
  const greet = (h < 11 ? 'Guten Morgen' : h < 17 ? 'Hallo' : 'Guten Abend') + (name ? `, ${name}!` : '!');
  const wd = weekdayIndex(now);
  const mins = nowMinutes();
  const lessons = wd < state.settings.days ? lessonsOfDay(wd, weekOf(now)) : [];
  let k = '', v = '', d = '';
  const ds = iso(now);
  const held = lessons.filter((l) => changeOf(ds, l)?.type !== 'ausfall');
  const cur = held.find((l) => { const t = lessonTimes(l); return mins >= toMinutes(t.start) && mins < toMinutes(t.end); });
  const next = held.find((l) => toMinutes(lessonTimes(l).start) > mins);
  const inPart = cur && lessonParts(cur).find((p) => mins >= toMinutes(p.start) && mins < toMinutes(p.end));
  if (cur && !inPart) {
    // Pause mitten im Block
    const p = lessonParts(cur).find((x) => toMinutes(x.start) > mins);
    k = 'Pause'; v = cur.cell.subject;
    d = `geht um ${p.start} weiter · noch ${toMinutes(p.start) - mins} Min. Pause`;
  } else if (cur) {
    const t = lessonTimes(cur);
    // nur echte Unterrichtszeit zählen, Pausen im Block nicht
    const left = lessonParts(cur).reduce((n, p) => n + Math.max(0, toMinutes(p.end) - Math.max(mins, toMinutes(p.start))), 0);
    k = 'Jetzt'; v = cur.cell.subject;
    d = [cur.cell.room && `Raum ${cur.cell.room}`, `bis ${t.end}`, `noch ${left} Min. Unterricht`].filter(Boolean).join(' · ');
  } else if (next && held.some((l) => toMinutes(lessonTimes(l).end) <= mins) && toMinutes(lessonTimes(next).start) - mins <= 45) {
    // kurze Pause zwischen zwei Stunden
    const t = lessonTimes(next);
    k = 'Pause'; v = `Gleich: ${next.cell.subject}`;
    d = [`um ${t.start}`, next.cell.room && `Raum ${next.cell.room}`, `noch ${toMinutes(t.start) - mins} Min. Pause`].filter(Boolean).join(' · ');
  } else if (next) {
    const t = lessonTimes(next);
    k = 'Als Nächstes'; v = next.cell.subject;
    d = [`um ${t.start}`, next.cell.room && `Raum ${next.cell.room}`].filter(Boolean).join(' · ');
  } else if (lessons.length) {
    k = 'Schluss für heute'; v = 'Kein Unterricht mehr'; d = 'Zeit für Hausaufgaben oder Freizeit.';
  } else {
    k = 'Heute'; v = 'Schulfrei'; d = 'Genieß den Tag!';
  }
  const open = state.homework.filter((x) => !x.done).length;
  const nextTest = state.events.filter((e) => e.date >= iso(now)).sort((a, b) => a.date.localeCompare(b.date))[0];
  const holiday = holidayInfo(now);
  const week = weekOf(now);
  const wx = typeof weatherNow === 'function' ? weatherNow() : null;
  if (typeof loadWeather === 'function') loadWeather();
  $('#today-hero').replaceChildren(
    el('p', { class: 'date' }, now.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' }) + (week ? ` · ${week}-Woche` : '')),
    el('div', { class: 'greet' }, greet),
    el('div', { class: 'now' }, el('div', { class: 'k' }, k), el('div', { class: 'v' }, v), el('div', { class: 'd' }, d)),
    el('div', { class: 'hero-art', 'aria-hidden': 'true' }, wx ? wx.icon : h < 11 ? '🌤️' : h < 17 ? '☀️' : '🌙'),
    el('div', { class: 'chips' },
      wx && el('span', { class: 'chip weather-chip', title: `Wetter in ${wx.place}` }, `${wx.icon} ${wx.temp}° · ${wx.text} · ↑${wx.max}° ↓${wx.min}°${wx.rain != null ? ` · 💧${wx.rain}%` : ''}`),
      wx && wx.rain >= 60 && el('span', { class: 'chip' }, '☂️ Regenjacke mitnehmen'),
      holiday && el('span', { class: 'chip' }, '🏖 ' + holiday),
      el('span', { class: 'chip clickable', onclick: () => openFocusPicker() }, '⏱ Fokus starten')),
    el('p', { class: 'daily-quote', title: 'Spruch des Tages' }, el('span', { class: 'dq-k' }, '💬 Spruch des Tages'), `„${dailyQuote(now)}“`),
  );
}

function lastLessonEnd(wd, week) {
  const ls = lessonsOfDay(wd, week);
  return ls.length ? toMinutes(lessonTimes(ls[ls.length - 1]).end) : null;
}

/* Stundenplan */
let ttWeek = null; // welche Woche im Stundenplan angezeigt wird (A/B)
function renderTimetable() {
  const table = $('#timetable');
  const days = state.settings.days;
  const todayWd = weekdayIndex(new Date());
  const current = weekOf(new Date());
  if (!abEnabled()) ttWeek = null;
  else if (!ttWeek) ttWeek = current;
  $('#tt-week').hidden = !abEnabled();
  if (abEnabled()) {
    $('#tt-week').replaceChildren(...['A', 'B'].map((w) => el('button', {
      class: w === ttWeek ? 'active' : '',
      onclick: () => { ttWeek = w; renderTimetable(); },
    }, `${w}-Woche${w === current ? ' (jetzt)' : ''}`)));
  }
  const head = el('tr', {}, el('th', { class: 'period' }, ''),
    ...Array.from({ length: days }, (_, d) => el('th', { class: d === todayWd ? 'today' : '' }, DAY_SHORT[d])));
  const rows = [];
  state.periods.forEach((p, i) => { rows.push(el('tr', {},
    el('th', { class: 'period editable', role: 'button', 'aria-label': `Zeit der ${i + 1}. Stunde ändern`, onclick: () => openPeriod(i) },
      el('b', {}, `${i + 1}.`), el('span', {}, `${p.start}–${p.end}`), el('span', { class: 'edit' }, 'ändern')),
    ...Array.from({ length: days }, (_, d) => {
      const l = lessonAt(d, i, ttWeek);
      if (l && l.start < i) return null; // gehört zum Block darüber
      const own = state.dayTimes[`${d}-${i}`];
      const cell = l && l.cell;
      const filled = cell && cell.subject;
      const only = l && /-[AB]$/.test(l.key) ? l.key.slice(-1) : null;
      return el('td', {
        class: [filled ? 'filled' : '', l && l.span === 2 ? 'block' : '', d === todayWd ? 'today-col' : ''].join(' '),
        rowspan: l && l.span === 2 ? 3 : null, // Block geht über die Pausenzeile
        style: filled ? `--c:${subjectColor(cell.subject)}` : null,
        onclick: () => openLesson(d, i),
        role: 'button',
        'aria-label': `${DAY_NAMES[d]}, ${i + 1}. Stunde${filled ? ': ' + cell.subject : ''}`,
      },
      filled && el('span', { class: 's' }, cell.subject),
      filled && cell.room && el('span', { class: 'r' }, cell.room),
      filled && cell.teacher && el('span', { class: 't' }, cell.teacher),
      filled && (only || l.span === 2 || cell.skip) && el('span', { class: 'tags' },
        l.span === 2 && el('span', { class: 'tag' }, cell.nobreak ? 'Block am Stück' : 'Block'),
        only && el('span', { class: 'tag' }, `nur ${only}`),
        cell.skip && el('span', { class: 'tag' }, { even: 'Entfall gerade KW', odd: 'Entfall ungerade KW', A: 'Entfall A-Woche', B: 'Entfall B-Woche' }[cell.skip])),
      filled && l.span === 2 && state.periods[i + 1] && el('span', { class: 'own-time' }, `${state.periods[i].start}–${state.periods[i + 1].end}`));
    })));
    // Pausenzeile nach jeder Stunde (außer der letzten)
    if (i < state.periods.length - 1) {
      const gap = gapAfter(null, i);
      const big = gap >= 10;
      rows.push(el('tr', { class: `pause-row ${big ? 'big' : 'small'}` },
        el('th', { class: 'pause-label', role: 'button', onclick: () => openPause(i, 'all'), 'aria-label': `Pause nach der ${i + 1}. Stunde ändern` },
          gap > 0 ? [el('b', {}, big ? '☕ Pause' : 'Wechsel'), big && el('span', {}, `${state.periods[i].end}–${state.periods[i + 1].start}`)] : '+ Pause'),
        ...Array.from({ length: days }, (_, d) => {
          const l = lessonAt(d, i, ttWeek);
          if (l && l.span === 2 && l.start === i) return null; // Block läuft durch
          const g = gapAfter(d, i);
          const diff = g !== gap;
          return el('td', { class: `pause-cell ${diff ? 'diff' : ''} ${g >= 10 ? 'long' : ''}`, role: 'button', onclick: () => openPause(i, 'all'),
            'aria-label': `Pause am ${DAY_NAMES[d]} nach der ${i + 1}. Stunde: ${g} Minuten` },
            el('span', {}, g > 0 ? `${g} Min.` : '–'));
        })));
    }
  });
  table.replaceChildren(el('thead', {}, head), el('tbody', {}, rows));
  renderDayTimesNote();
  renderTimetableSettings();
}

/* Hausaufgaben */
let homeworkFilter = 'week';
let heftMonday = null; // Montag der angezeigten Woche
$$('#view-homework .segmented button').forEach((b) => b.addEventListener('click', () => {
  homeworkFilter = b.dataset.filter;
  $$('#view-homework .segmented button').forEach((x) => x.classList.toggle('active', x === b));
  renderHomework();
}));

function homeworkItem(h) {
  const today = todayIso();
  const overdue = !h.done && h.due < today;
  return el('li', { class: `clickable ${h.done ? 'done' : ''}`, onclick: () => openHomework(h) },
    el('button', {
      class: `check ${h.done ? 'on' : ''}`,
      'aria-label': h.done ? 'Als offen markieren' : 'Als erledigt markieren',
      onclick: (e) => { e.stopPropagation(); toggleHomework(h.id); },
    }, h.done ? '✓' : ''),
    el('span', { class: 'dot', style: `background:${subjectColor(h.subject)}` }),
    el('div', { class: 'main' },
      el('div', { class: 'title' }, h.kind === 'vortrag' && el('span', { class: 'vt-tag' }, '🎤 Vortrag'), h.subject || 'Ohne Fach'),
      el('div', { class: 'sub' }, h.text),
      h.kind === 'vortrag' && h.steps && !h.done && el('div', { class: 'vt-steps-inline' },
        h.steps.map((st, i) => el('button', { class: `vt-step ${st.done ? 'on' : ''} ${!st.done && st.date < today ? 'late' : ''}`, title: `${st.t} · ${relativeDay(st.date)}`,
          onclick: (e) => { e.stopPropagation(); toggleVtStep(h, i); } }, st.done ? '✓ ' : '', st.t, !st.done && el('small', {}, ` · ${relativeDay(st.date)}`))),
        el('span', { class: 'muted small' }, `${h.steps.filter((x) => x.done).length}/${h.steps.length} vorbereitet`)),
    ),
    el('span', { class: `pill ${overdue ? 'overdue' : ''} ${h.kind === 'vortrag' ? 'vt-pill' : ''}` }, overdue ? `überfällig · ${relativeDay(h.due)}` : h.kind === 'vortrag' && !h.done ? vtCountdown(h.due) : relativeDay(h.due)),
  );
}

function vtCountdown(due) {
  const n = daysBetween(todayIso(), due);
  return n <= 0 ? '🎤 heute!' : n === 1 ? '🎤 morgen' : `🎤 in ${n} Tagen`;
}
function toggleHomework(id) {
  const h = state.homework.find((x) => x.id === id);
  if (!h) return;
  h.done = !h.done;
  if (h.done) buzz([10, 30, 18]);
  // Münzen nur einmal pro Hausaufgabe
  if (h.done && !h.rewarded) {
    h.rewarded = true;
    track('hw');
    earn(10, 'Hausaufgabe erledigt', 'hw');
  } else if (h.done) toast('Erledigt ✓');
  save();
  render();
}

function heftDayData(monday, d, week) {
  const date = addDays(monday, d);
  const ds = iso(date);
  const lessons = lessonsOfDay(d, week);
  const order = (h) => { const i = lessons.findIndex((l) => sameSubject(l.cell.subject, h.subject)); return i < 0 ? 99 : i; };
  const hw = state.homework.filter((h) => h.due === ds).sort((a, b) => Number(a.done) - Number(b.done) || order(a) - order(b));
  const tests = state.events.filter((e) => e.date === ds);
  return { d, date, ds, hw, tests, hours: schoolHours(ds, lessons), isToday: ds === todayIso(), open: hw.filter((h) => !h.done).length };
}
// Unterricht von–bis an einem Tag (ausgefallene Stunden zählen nicht)
function schoolHours(ds, lessons) {
  const held = lessons.filter((l) => changeOf(ds, l)?.type !== 'ausfall');
  if (!held.length) return '';
  const t = held.map(lessonTimes);
  const short = (x) => x.replace(/^0/, '');
  return `${short(t.reduce((a, b) => (a.start < b.start ? a : b)).start)}–${short(t.reduce((a, b) => (a.end > b.end ? a : b)).end)}`;
}
function renderHeftWeek(box) {
  const today = new Date();
  if (!heftMonday) heftMonday = mondayOf(weekdayIndex(today) >= state.settings.days ? addDays(today, 7) : today);
  const week = weekOf(heftMonday);
  const last = addDays(heftMonday, state.settings.days - 1);
  const style = state.settings.heftStyle === 'paper' ? 'paper' : 'modern';
  const label = `${heftMonday.getDate()}.–${last.toLocaleDateString('de-DE', { day: 'numeric', month: 'short' })}`;
  const days = Array.from({ length: state.settings.days }, (_, d) => heftDayData(heftMonday, d, week));
  const go = (n) => { heftMonday = addDays(heftMonday, 7 * n); renderHomework(); };
  const nav = el('div', { class: 'hw-nav' },
    el('button', { class: 'nav-arrow', 'aria-label': 'Vorige Woche', onclick: () => go(-1) }, '‹'),
    el('div', { class: 'hw-nav-label' }, el('b', {}, label), week && el('span', {}, `${week}-Woche`)),
    el('button', { class: 'nav-arrow', 'aria-label': 'Nächste Woche', onclick: () => go(1) }, '›'),
    el('span', { class: 'spacer' }),
    el('div', { class: 'segmented style-switch' },
      el('button', { class: style === 'modern' ? 'active' : '', onclick: () => { state.settings.heftStyle = 'modern'; save(); renderHomework(); } }, 'Modern'),
      el('button', { class: style === 'paper' ? 'active' : '', onclick: () => { state.settings.heftStyle = 'paper'; save(); renderHomework(); } }, 'Heft')));
  // Wochenleiste: Tage antippen springt hin
  const strip = el('div', { class: 'hw-strip' }, days.map((x) => el('button', {
    class: `hs-day ${x.isToday ? 'today' : ''} ${x.hw.length && !x.open ? 'clear' : ''}`,
    onclick: () => document.getElementById(`hw-day-${x.d}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
  }, el('span', { class: 'hs-name' }, DAY_NAMES[x.d].slice(0, 2)), el('b', {}, x.date.getDate()),
  el('span', { class: 'hs-dots' }, x.open ? Array.from({ length: Math.min(3, x.open) }, () => el('i')) : (x.hw.length ? '✓' : ''), x.tests.length ? el('i', { class: 'test' }) : null))));
  box.replaceChildren(nav, strip, style === 'paper' ? heftPaper(days) : heftModern(days));
}
const checkBtn = (h, cls = 'check') => el('button', {
  class: `${cls} ${h.done ? 'on' : ''}`, 'aria-label': h.done ? 'Als offen markieren' : 'Als erledigt markieren',
  onclick: (e) => { e.stopPropagation(); toggleHomework(h.id); },
}, h.done ? '✓' : '');

// Modern: klare Tageskarten, freie Tage ganz klein
function heftModern(days) {
  return el('div', { class: 'hm-list' }, days.map((x) => {
    const empty = !x.hw.length && !x.tests.length;
    return el('section', { class: `hm-day ${x.isToday ? 'today' : ''} ${empty ? 'empty' : ''}`, id: `hw-day-${x.d}` },
      el('div', { class: 'hm-head' },
        el('div', { class: 'hm-date' }, el('b', {}, DAY_NAMES[x.d]), el('span', {}, x.date.toLocaleDateString('de-DE', { day: 'numeric', month: 'short' })),
          x.hours && el('span', { class: 'hm-time', title: 'Unterricht' }, `🕗 ${x.hours}`)),
        x.isToday && el('span', { class: 'pill' }, 'Heute'),
        el('span', { class: 'spacer' }),
        empty ? el('span', { class: 'hm-free' }, 'frei') : el('span', { class: `hm-count ${x.open ? '' : 'ok'}` }, x.open ? `${x.open} offen` : 'erledigt ✓'),
        el('button', { class: 'hm-add', 'aria-label': `Aufgabe für ${DAY_NAMES[x.d]} eintragen`, onclick: () => openHomework(null, { due: x.ds }) }, '＋')),
      !empty && el('ul', { class: 'hm-items' },
        x.tests.map((e) => el('li', { class: 'hm-item test', style: `--c:${subjectColor(e.subject)}`, onclick: () => viewTest(e) },
          el('span', { class: 'hm-badge' }, EVENT_TYPES[e.type] || 'Test'),
          el('div', { class: 'hm-main' }, el('span', { class: 'hm-subj' }, e.subject || ''), el('span', { class: 'hm-text' }, topicsOf(e).join(' · ') || 'Themen eintragen')),
          el('span', { class: 'hm-chev' }, '›'))),
        x.hw.map((h) => el('li', { class: `hm-item ${h.done ? 'done' : ''}`, style: `--c:${subjectColor(h.subject)}`, onclick: () => openHomework(h) },
          checkBtn(h),
          el('div', { class: 'hm-main' }, el('span', { class: 'hm-subj' }, h.subject || 'Ohne Fach'), el('span', { class: 'hm-text' }, h.text || '(ohne Text)')))),
      ),
    );
  }));
}

// Heft: liniertes Papier, jede Zeile sitzt genau auf einer Linie
function heftPaper(days) {
  return el('div', { class: 'hp-paper' },
    el('div', { class: 'hp-row hp-colhead' }, el('span', {}, 'Fach'), el('span', {}, 'Aufgabe'), el('span')),
    days.map((x) => el('section', { class: `hp-day ${x.isToday ? 'today' : ''}`, id: `hw-day-${x.d}` },
      el('div', { class: 'hp-row hp-date' },
        el('span', { class: 'hp-dn' }, DAY_NAMES[x.d]),
        el('span', { class: 'hp-dd' }, x.date.toLocaleDateString('de-DE', { day: 'numeric', month: 'numeric' }), x.hours && el('span', { class: 'hp-time' }, ` · ${x.hours} Uhr`), x.isToday && el('em', {}, ' · heute')),
        el('button', { class: 'hp-add', 'aria-label': `Aufgabe für ${DAY_NAMES[x.d]} eintragen`, onclick: () => openHomework(null, { due: x.ds }) }, '＋')),
      x.tests.map((e) => el('div', { class: 'hp-row hp-test', onclick: () => viewTest(e) },
        el('span', { class: 'hp-subj' }, e.subject || ''),
        el('span', { class: 'hp-text' }, `${EVENT_TYPES[e.type] || 'Test'}!`, topicsOf(e).length ? ` ${topicsOf(e).join(', ')}` : ''),
        el('span'))),
      x.hw.map((h) => el('div', { class: `hp-row ${h.done ? 'done' : ''}`, onclick: () => openHomework(h) },
        el('span', { class: 'hp-subj', style: `--c:${subjectColor(h.subject)}` }, h.subject || ''),
        el('span', { class: 'hp-text' }, h.text || ''),
        checkBtn(h, 'hp-check'))),
      !x.hw.length && !x.tests.length && el('div', { class: 'hp-row hp-none' }, el('span'), el('span', { class: 'hp-text' }, 'frei'), el('span')),
    )));
}

// Eine Hausaufgabe im Heft: Fach als farbige Marke, Text gut lesbar
function heftHomework(h) {
  return el('li', { class: `heft-item ${h.done ? 'done' : ''}`, onclick: () => openHomework(h) },
    el('button', {
      class: `check ${h.done ? 'on' : ''}`,
      'aria-label': h.done ? 'Als offen markieren' : 'Als erledigt markieren',
      onclick: (e) => { e.stopPropagation(); toggleHomework(h.id); },
    }, h.done ? '✓' : ''),
    el('span', { class: 'subj-tag', style: `--c:${subjectColor(h.subject)}` }, h.subject || 'Ohne Fach'),
    el('span', { class: 'heft-text' }, h.text || '(ohne Text)'),
  );
}

function renderHomework() {
  const box = $('#homework-list');
  const today = todayIso();
  if (homeworkFilter === 'week') { renderHeftWeek(box); return; }
  const list = state.homework.filter((h) => (homeworkFilter === 'done' ? h.done : !h.done));
  if (!list.length) {
    box.replaceChildren(homeworkFilter === 'open' && typeof ncEmpty === 'function'
      ? ncEmpty('✅', state.homework.length ? 'Alles erledigt!' : 'Noch keine Hausaufgaben', state.homework.length ? 'Stark! Neue Aufgaben trägst du mit ＋ ein.' : 'Trag deine erste Aufgabe ein. Ich erinnere dich, bevor sie fällig ist.', state.homework.length ? [] : ['📐 Mathe · S. 42 Nr. 3 a–c · bis morgen', '🇬🇧 Englisch · Vokabeln Unit 4 · bis Freitag'], '＋ Hausaufgabe eintragen')
      : el('div', { class: 'empty-state' }, homeworkFilter === 'open' ? 'Keine offenen Hausaufgaben. Tippe auf ＋, um eine einzutragen.' : 'Noch nichts erledigt.'));
    return;
  }
  if (homeworkFilter === 'done') {
    list.sort((a, b) => b.due.localeCompare(a.due));
    box.replaceChildren(el('div', { class: 'list-card' }, el('ul', { class: 'list' }, list.map(homeworkItem))));
    return;
  }
  list.sort((a, b) => a.due.localeCompare(b.due));
  const groups = [
    ['Überfällig', (h) => h.due < today, 'overdue'],
    ['Heute', (h) => h.due === today],
    ['Morgen', (h) => daysBetween(today, h.due) === 1],
    ['Diese Woche', (h) => { const d = daysBetween(today, h.due); return d > 1 && d < 7; }],
    ['Später', (h) => daysBetween(today, h.due) >= 7],
  ];
  const parts = [];
  for (const [name, test, cls] of groups) {
    const items = list.filter(test);
    if (!items.length) continue;
    parts.push(el('h3', { class: `group ${cls || ''}` }, name));
    parts.push(el('div', { class: 'list-card' }, el('ul', { class: 'list' }, items.map(homeworkItem))));
  }
  box.replaceChildren(...parts);
}

/* Termine */
function eventItem(e) {
  const days = daysBetween(todayIso(), e.date);
  const countdown = days === 0 ? 'heute' : days === 1 ? 'morgen' : days > 0 ? `in ${days} Tagen` : '';
  return el('li', { class: 'clickable', onclick: () => openEvent(e) },
    el('span', { class: 'dot', style: `background:${subjectColor(e.subject)}` }),
    el('div', { class: 'main' },
      el('div', { class: 'title' }, e.title || EVENT_TYPES[e.type]),
      el('div', { class: 'sub' }, [formatDate(e.date), e.subject, countdown].filter(Boolean).join(' · ')),
    ),
    el('span', { class: `pill ${e.type}` }, EVENT_TYPES[e.type] || 'Termin'),
  );
}

function renderEvents() {
  const box = $('#events-list');
  const today = todayIso();
  const upcoming = state.events.filter((e) => e.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  const past = state.events.filter((e) => e.date < today).sort((a, b) => b.date.localeCompare(a.date));
  if (!upcoming.length && !past.length) {
    box.replaceChildren(typeof ncEmpty === 'function' ? ncEmpty('📆', 'Noch keine Termine', 'Trag Tests und Klassenarbeiten ein. Dann siehst du immer, wie viele Tage noch bleiben.', ['📝 Mathe-Klassenarbeit · Do, 15. Jan · noch 9 Tage', '🎤 Referat Bio · Mo, 19. Jan'], '＋ Termin eintragen') : el('div', { class: 'empty-state' }, 'Noch keine Termine. Tippe auf ＋, um z. B. eine Klassenarbeit einzutragen.'));
    return;
  }
  const parts = [];
  // nach Monat gruppieren
  let month = '';
  let ul = null;
  for (const e of upcoming) {
    const m = parseIso(e.date).toLocaleDateString('de-DE', { month: 'long', year: 'numeric' });
    if (m !== month) {
      month = m;
      ul = el('ul', { class: 'list' });
      parts.push(el('h3', { class: 'group' }, m), el('div', { class: 'list-card' }, ul));
    }
    ul.append(eventItem(e));
  }
  if (!upcoming.length) parts.push(el('div', { class: 'empty-state' }, 'Keine kommenden Termine.'));
  if (past.length) {
    parts.push(el('h3', { class: 'group' }, 'Vergangen'), el('div', { class: 'list-card' }, el('ul', { class: 'list' }, past.slice(0, 20).map(eventItem))));
  }
  box.replaceChildren(...parts);
}

/* Einstellungen */
function renderSettings() {
  renderInstallCard();
  renderNotifyInfo();
  renderPatternPicker();
  renderBackupInfo();
  if (typeof renderWidgetCard === 'function') renderWidgetCard();
  $('#p-name').value = state.profile?.name || '';
  $('#p-school').value = state.profile?.school || '';
  $('#p-grade-label').textContent = fillGradeSelect($('#p-grade'), state.profile?.school, state.profile?.grade, '–').label;
  $('#p-land').value = state.profile?.land || '';
  $('#p-city').value = state.profile?.weatherPlace?.name || '';
  $$('#accent-picker button').forEach((b) => {
    b.classList.toggle('active', b.dataset.accent === (state.settings.accent || 'lila'));
    const locked = !state.rewards.ownedAccents.includes(b.dataset.accent);
    b.classList.toggle('locked', locked);
    b.textContent = locked ? '🔒' : '';
  });
  refreshAccountCard();
  $$('#theme-switch button').forEach((b) => b.classList.toggle('active', b.dataset.theme === state.settings.theme));
}

// Zeigen, wenn einzelne Tage eigene Uhrzeiten haben (sonst wundert man sich über andere Schlusszeiten)
function renderDayTimesNote() {
  const box = $('#tt-daytimes');
  if (!box) return;
  if (box) { box.replaceChildren(); return; }
  const own = Object.keys(state.dayTimes).filter((k) => {
    const [d, i] = k.split('-').map(Number); const p = state.periods[i];
    return p && d < state.settings.days && (state.dayTimes[k].start !== p.start || state.dayTimes[k].end !== p.end);
  });
  if (!own.length) { box.replaceChildren(); return; }
  const byDay = {};
  own.forEach((k) => { const [d, i] = k.split('-').map(Number); (byDay[d] = byDay[d] || []).push(i); });
  box.replaceChildren(el('div', { class: 'card daytimes-note' },
    el('b', {}, '⚠️ Achtung: Einige Tage haben andere Uhrzeiten'),
    el('p', { class: 'muted small' }, Object.entries(byDay).map(([d, is]) => `${DAY_NAMES[d]}: ${is.sort((a, b) => a - b).map((i) => `${i + 1}. Std. ${state.dayTimes[`${d}-${i}`].start}–${state.dayTimes[`${d}-${i}`].end}`).join(', ')}`).join(' · ')),
    el('p', { class: 'muted small' }, 'Diese Zeiten gelten an diesen Tagen statt der normalen Zeiten links. Das passiert, wenn man eine Pause nur für einen Tag ändert. Stimmt das nicht? Dann tipp auf den Tag:'),
    el('div', { class: 'row gap wrap' }, Object.keys(byDay).map((d) => el('button', { class: 'btn primary small-btn', onclick: () => {
      for (const k of Object.keys(state.dayTimes)) if (k.startsWith(`${d}-`)) delete state.dayTimes[k];
      save(); render(); toast(`${DAY_NAMES[d]} hat wieder die normalen Zeiten ✓`);
    } }, `${DAY_NAMES[d]} wie die anderen Tage`))),
    el('button', { class: 'btn small-btn', onclick: () => {
      if (!confirm('Alle Tage auf die normalen Uhrzeiten (links) zurücksetzen?')) return;
      state.dayTimes = {}; save(); render(); toast('Alle Tage haben wieder die normalen Zeiten');
    } }, 'Alle Tage auf normale Zeiten setzen')));
}
function renderTimetableSettings() {
  $$('#days-switch button').forEach((b) => b.classList.toggle('active', Number(b.dataset.days) === state.settings.days));
  $$('#ab-switch button').forEach((b) => b.classList.toggle('active', (b.dataset.ab === 'on') === abEnabled()));
  $('#ab-current').hidden = !abEnabled();
  const cw = weekOf(new Date());
  $$('#ab-week-switch button').forEach((b) => b.classList.toggle('active', b.dataset.week === cw));


  const names = Object.keys(state.subjects).sort((a, b) => a.localeCompare(b, 'de'));
  $('#subjects-editor').replaceChildren(...(names.length ? names.map((n) => el('li', {},
    el('input', { type: 'color', value: state.subjects[n].color, 'aria-label': `Farbe für ${n}`, onchange: (e) => { state.subjects[n].color = e.target.value; save(); } }),
    el('div', { class: 'main' }, el('div', { class: 'title' }, n),
      el('input', { class: 'bring-input', value: state.subjects[n].bring ?? '', placeholder: bringDefault(n) ? `Mitbringen: ${bringDefault(n)}` : 'Mitbringen, z. B. Atlas, Zirkel',
        'aria-label': `Was du für ${n} mitbringen musst`, onchange: (e) => { state.subjects[n].bring = e.target.value.trim(); save(); } })),
    el('button', { class: 'btn danger-text', onclick: () => removeSubject(n) }, 'Entfernen'),
  )) : [emptyItem('Noch keine Fächer.')]));
}

function removeSubject(name) {
  const inUse = Object.values(state.timetable).some((c) => c.subject === name);
  if (inUse && !confirm(`„${name}“ steht noch im Stundenplan. Trotzdem entfernen? Die Felder im Stundenplan werden geleert.`)) return;
  for (const [k, c] of Object.entries(state.timetable)) if (c.subject === name) delete state.timetable[k];
  delete state.subjects[name];
  save();
  render();
}

$$('#theme-switch button').forEach((b) => b.addEventListener('click', () => {
  state.settings.theme = b.dataset.theme;
  save(); applyTheme(); renderSettings();
}));
$$('#days-switch button').forEach((b) => b.addEventListener('click', () => {
  state.settings.days = Number(b.dataset.days);
  save(); render();
}));
function addPeriod() {
  const last = state.periods[state.periods.length - 1];
  const start = last ? toMinutes(last.end) + 5 : 8 * 60;
  state.periods.push({ start: fmtMinutes(start), end: fmtMinutes(start + 45) });
  save(); render();
}
function removePeriod() {
  if (state.periods.length <= 1) return;
  const i = state.periods.length - 1;
  const inPeriod = (k) => Number(k.split('-')[1]) === i;
  const used = Object.keys(state.timetable).some(inPeriod);
  if (used && !confirm(`In der ${i + 1}. Stunde ist noch Unterricht eingetragen. Trotzdem entfernen?`)) return;
  for (const k of Object.keys(state.timetable)) if (inPeriod(k)) delete state.timetable[k];
  for (const k of Object.keys(state.dayTimes)) if (inPeriod(k)) delete state.dayTimes[k];
  state.periods.pop();
  save(); render();
}
$$('#ab-switch button').forEach((b) => b.addEventListener('click', () => {
  const ab = abSettings();
  state.settings.ab = { ...ab, enabled: b.dataset.ab === 'on', refMonday: ab.refMonday || iso(mondayOf(new Date())) };
  ttWeek = null;
  save(); render();
}));
$$('#ab-week-switch button').forEach((b) => b.addEventListener('click', () => {
  state.settings.ab = { ...abSettings(), refMonday: iso(mondayOf(new Date())), refWeek: b.dataset.week };
  ttWeek = null;
  save(); render();
}));
$('#tt-period-add').addEventListener('click', addPeriod);
$('#tt-period-remove').addEventListener('click', removePeriod);
$('#reset-all').addEventListener('click', () => {
  if (!confirm('Wirklich alle Daten auf diesem Gerät löschen? Das kann nicht rückgängig gemacht werden. Tipp: Erstelle vorher einen Sicherungscode.')) return;
  state = defaultState();
  save(); applyTheme(); render();
  toast('Alle Daten gelöscht');
});

/* ---------- Dialoge ---------- */

// Ein Formular-Dialog: ruft onAction(aktion, formular) auf.
function setupDialog(dlg, onAction) {
  const form = $('form', dlg);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    // Enter-Taste (kein Knopf) = Speichern
    const action = e.submitter ? e.submitter.value : 'save';
    const keepOpen = onAction(action, form) === false;
    if (!keepOpen) dlg.close();
  });
  // Enter in einem Eingabefeld = Speichern (nicht der erste Knopf im Formular)
  form.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.isComposing || e.target.tagName !== 'INPUT') return;
    e.preventDefault();
    const save = form.querySelector('button[value="save"], button[value="import"]:not([hidden])');
    if (save) form.requestSubmit(save);
    else e.target.blur();
  });
  // Tippen neben den Dialog schließt ihn
  dlg.addEventListener('click', (e) => { if (e.target === dlg && dlg.id !== 'dlg-focus') dlg.close(); });
}

/* Stundenplan-Feld */
let lessonCtx = null;
const dlgLesson = $('#dlg-lesson');
function openLesson(day, period) {
  const l = lessonAt(day, period, ttWeek);
  const start = l ? l.start : period;
  lessonCtx = { day, period: start, key: l ? l.key : null };
  const cell = l ? l.cell : {};
  const p = state.periods[start];
  $('#lesson-title').textContent = `${DAY_NAMES[day]}, ${start + 1}. Stunde (${p.start}–${p.end})`;
  const f = $('form', dlgLesson);
  f.subject.value = cell.subject || '';
  f.room.value = cell.room || '';
  f.teacher.value = cell.teacher || '';
  f.bring.value = (cell.subject && state.subjects[cell.subject]?.bring) || '';
  f.bring.placeholder = bringDefault(cell.subject) || 'z. B. Zirkel, Geodreieck, Atlas';
  f.span.value = l && l.span === 2 ? '2' : '1';
  // Uhrzeiten direkt anzeigen, damit man sieht, was "Block" bedeutet
  const t1 = periodTime(day, start), t2 = start + 1 < state.periods.length ? periodTime(day, start + 1) : null;
  f.span.options[0].textContent = `Einzelstunde (${t1.start}–${t1.end})`;
  f.span.options[1].textContent = t2 ? `Block über 2 Stunden (${t1.start}–${t2.end}, Pause zählt nicht)` : 'Block (Doppelstunde)';
  f.span.closest('label').hidden = start + 1 >= state.periods.length;
  f.nobreak.checked = !!cell.nobreak;
  const nbWrap = $('#nobreak-wrap');
  const syncNb = () => { nbWrap.hidden = f.span.value !== '2' || !t2; };
  f.span.onchange = syncNb; syncNb();
  f.weeks.value = l && /-[AB]$/.test(l.key) ? l.key.slice(-1) : (l ? 'all' : (ttWeek && hasOtherWeek(day, start) ? ttWeek : 'all'));
  f.weeks.closest('label').hidden = !abEnabled();
  f.skip.replaceChildren(...Object.entries(SKIP_OPTIONS).filter(([k]) => abEnabled() || !['A', 'B'].includes(k)).map(([k, n]) => el('option', { value: k }, n)));
  f.skip.value = cell.skip || '';
  lessonColor = null;
  renderLessonColors();
  dlgLesson.showModal();
}
// Farbe direkt beim Fach auswählen
let lessonColor = null;
function lessonSubjectName() {
  const v = $('form', dlgLesson).subject.value.trim();
  return Object.keys(state.subjects).find((s) => s.toLowerCase() === v.toLowerCase()) || v;
}
function renderLessonColors() {
  const name = lessonSubjectName();
  const cur = lessonColor || (name && state.subjects[name]?.color) || null;
  const usedBy = {};
  Object.entries(state.subjects).forEach(([n, x]) => { if (n !== name && x?.color) usedBy[x.color.toLowerCase()] = n; });
  const custom = cur && !PALETTE.includes(cur.toLowerCase()) ? cur : '#888888';
  $('#lesson-colors').replaceChildren(
    ...PALETTE.map((c) => el('button', {
      type: 'button', class: `swatch ${cur && cur.toLowerCase() === c ? 'on' : ''} ${usedBy[c] ? 'used' : ''}`, style: `--c:${c}`, role: 'radio',
      'aria-checked': cur && cur.toLowerCase() === c ? 'true' : 'false', title: usedBy[c] ? `schon bei ${usedBy[c]}` : 'frei',
      'aria-label': usedBy[c] ? `Farbe, schon bei ${usedBy[c]}` : 'Farbe, noch frei',
      onclick: () => { lessonColor = c; renderLessonColors(); buzz(6); },
    })),
    el('label', { class: `swatch custom ${cur && !PALETTE.includes(cur.toLowerCase()) ? 'on' : ''}`, title: 'Eigene Farbe', style: `--c:${custom}` },
      el('input', { type: 'color', value: custom, oninput: (e) => { lessonColor = e.target.value; renderLessonColors(); } }), '＋'));
  const used = cur && usedBy[cur.toLowerCase()];
  $('#lesson-colors').append(el('p', { class: 'color-hint small' }, !name ? 'Gib zuerst das Fach ein.' : used ? `⚠︎ Diese Farbe hat schon ${used}.` : 'Ein Punkt in der Ecke heißt: Die Farbe hat schon ein anderes Fach.'));
}
$('form', dlgLesson).subject.addEventListener('input', () => renderLessonColors());
// Gibt es in der anderen Woche schon etwas Eigenes in diesem Feld?
function hasOtherWeek(day, i) {
  const other = ttWeek === 'A' ? 'B' : 'A';
  return !!state.timetable[`${day}-${i}-${other}`];
}
function deleteSlot(day, i, weeks) {
  if (weeks === 'all') ['', '-A', '-B'].forEach((x) => delete state.timetable[`${day}-${i}${x}`]);
  else delete state.timetable[`${day}-${i}-${weeks}`];
}
setupDialog(dlgLesson, (action, f) => {
  const { day, period, key } = lessonCtx;
  if (action === 'save') {
    const subject = f.subject.value.trim();
    if (key) delete state.timetable[key];
    if (subject) {
      // gleiche Schreibweise wie ein schon vorhandenes Fach verwenden
      const existing = Object.keys(state.subjects).find((s) => s.toLowerCase() === subject.toLowerCase());
      const name = existing || subject;
      ensureSubject(name);
      if (lessonColor) state.subjects[name] = { ...state.subjects[name], color: lessonColor };
      const weeks = abEnabled() ? f.weeks.value : 'all';
      const span = f.span.value === '2' && period + 1 < state.periods.length ? 2 : 1;
      deleteSlot(day, period, weeks);
      if (span === 2) deleteSlot(day, period + 1, weeks); // Platz für den Block
      state.subjects[name].bring = f.bring.value.trim();
      const entry = { subject: name, room: f.room.value.trim(), teacher: f.teacher.value.trim() };
      if (span === 2) entry.span = 2;
      if (span === 2 && f.nobreak.checked) entry.nobreak = true;
      if (f.skip.value) entry.skip = f.skip.value;
      state.timetable[weeks === 'all' ? `${day}-${period}` : `${day}-${period}-${weeks}`] = entry;
    }
  } else if (action === 'clear') {
    if (key) delete state.timetable[key];
  } else return;
  save(); render();
});

/* Stundenzeit */
let periodIndex = 0;
const dlgPeriod = $('#dlg-period');
function openPeriod(i) {
  periodIndex = i;
  const p = state.periods[i];
  const f = $('form', dlgPeriod);
  $('#period-title').textContent = `${i + 1}. Stunde`;
  f.start.value = p.start;
  f.end.value = p.end;
  f.shift.checked = false;
  f.shift.closest('label').hidden = i === state.periods.length - 1;
  $('#period-msg').textContent = '';
  dlgPeriod.showModal();
  periodPreview();
}
setupDialog(dlgPeriod, (action, f) => {
  if (action !== 'save') return;
  const start = toMinutes(f.start.value);
  const end = toMinutes(f.end.value);
  if (!f.start.value || !f.end.value || end <= start) {
    $('#period-msg').textContent = 'Das Ende muss nach dem Beginn liegen.';
    return false;
  }
  const p = state.periods[periodIndex];
  const prev = state.periods[periodIndex - 1], nxt = state.periods[periodIndex + 1];
  if (prev && start < toMinutes(prev.end)) {
    $('#period-msg').textContent = `Die ${periodIndex}. Stunde geht bis ${prev.end}. Diese Stunde kann erst danach anfangen.`;
    return false;
  }
  if (nxt && !f.shift.checked && end > toMinutes(nxt.start)) {
    $('#period-msg').textContent = `Die ${periodIndex + 2}. Stunde fängt schon um ${nxt.start} an. Setz den Haken „Folgende Stunden mitverschieben“ oder wähl ein früheres Ende.`;
    return false;
  }
  // Folgende Stunden so verschieben, dass die Pause danach gleich bleibt (bezogen auf das neue Ende)
  const delta = end - toMinutes(p.end);
  p.start = f.start.value;
  p.end = f.end.value;
  // Diese Uhrzeit gilt jetzt für alle Tage (alte Sonderzeiten dieser Stunde löschen)
  for (let d = 0; d < 7; d++) delete state.dayTimes[`${d}-${periodIndex}`];
  if (f.shift.checked && delta !== 0) {
    for (let j = periodIndex + 1; j < state.periods.length; j++) {
      state.periods[j] = shiftTime(state.periods[j], delta);
      for (let d = 0; d < 7; d++) { const k = `${d}-${j}`; if (state.dayTimes[k]) state.dayTimes[k] = shiftTime(state.dayTimes[k], delta); }
    }
  }
  save(); render();
  const before = periodIndex > 0 ? gapAfter(null, periodIndex - 1) : null, after = periodIndex < state.periods.length - 1 ? gapAfter(null, periodIndex) : null;
  toast([before != null && `Pause davor: ${before} Min.`, after != null && `danach: ${after} Min.`].filter(Boolean).join(' · ') || 'Gespeichert');
});
// Im Dialog live zeigen, wie lang die Pausen werden
function periodPreview() {
  const f = $('form', dlgPeriod), i = periodIndex;
  const s = toMinutes(f.start.value), e = toMinutes(f.end.value);
  if (!f.start.value || !f.end.value) return;
  const parts = [];
  if (i > 0) parts.push(`Pause davor: ${s - toMinutes(state.periods[i - 1].end)} Min.`);
  if (i < state.periods.length - 1) parts.push(`Pause danach: ${f.shift.checked ? gapAfter(null, i) : toMinutes(state.periods[i + 1].start) - e} Min.`);
  parts.push(`Stunde: ${e - s} Min.`);
  $('#period-msg').textContent = parts.join(' · ');
}
['start', 'end', 'shift'].forEach((n) => $('form', dlgPeriod)[n].addEventListener('input', periodPreview));

/* Hausaufgabe */
let editingHomework = null;
const dlgHomework = $('#dlg-homework');
/* Vortrag / Referat: eigener Typ mit Countdown und Vorbereitungsplan */
const VT_STEPS = ['🔎 Thema recherchieren', '🧩 Gliederung machen', '🖼 Folien oder Plakat erstellen', '🗣 Laut üben (mit Uhr)'];
function vtStepDates(due) {
  const n = Math.max(0, daysBetween(todayIso(), due));
  const back = [Math.ceil(n * 0.8), Math.ceil(n * 0.55), Math.ceil(n * 0.3), 1];
  return back.map((b) => iso(addDays(parseIso(due), -Math.min(Math.max(b, 0), n))));
}
function setHwKind(f, kind) {
  f.kind.value = kind;
  const vt = kind === 'vortrag';
  $$('#hw-kind button').forEach((b) => b.classList.toggle('active', b.dataset.kind === kind));
  $('#homework-title').textContent = editingHomework ? (vt ? 'Vortrag bearbeiten' : 'Hausaufgabe bearbeiten') : (vt ? 'Neuer Vortrag' : 'Neue Hausaufgabe');
  $('#hw-text-label').textContent = vt ? 'Thema' : 'Aufgabe';
  f.text.placeholder = vt ? 'z. B. Die Französische Revolution' : 'z. B. Buch S. 42, Nr. 3';
  $('#hw-due-label').textContent = vt ? 'Vortrag am' : 'Fällig am';
  $('#vt-plan').hidden = !vt || !!(editingHomework && editingHomework.steps);
  renderVtPreview(f);
}
function renderVtPreview(f) {
  if ($('#vt-plan').hidden || !f.due.value) return;
  const ds = vtStepDates(f.due.value);
  $('#vt-preview').replaceChildren(...VT_STEPS.map((t, i) => el('li', {}, t, el('span', { class: 'muted small' }, ` · ${relativeDay(ds[i])}`))));
  $('#vt-preview').hidden = !f.vtplan.checked;
}
$$('#hw-kind button').forEach((b) => b.addEventListener('click', () => setHwKind($('form', dlgHomework), b.dataset.kind)));
$('#dlg-homework form').due.addEventListener('change', () => renderVtPreview($('form', dlgHomework)));
$('#dlg-homework form').vtplan.addEventListener('change', () => renderVtPreview($('form', dlgHomework)));
function toggleVtStep(h, i) {
  const st = h.steps[i]; st.done = !st.done;
  if (st.done) { buzz(8); if (!st.rewarded) { st.rewarded = true; earn(3, 'Vortrag vorbereitet', null); } }
  if (h.steps.every((x) => x.done) && st.done) toast('Super vorbereitet! Jetzt kann der Vortrag kommen 🎤');
  save(); render();
}
function openHomework(h = null, preset = null) {
  editingHomework = h;
  const f = $('form', dlgHomework);
  setTimeout(() => setHwKind(f, h ? (h.kind || '') : (preset?.kind || '')), 0);
  $('#homework-title').textContent = h ? 'Hausaufgabe bearbeiten' : 'Neue Hausaufgabe';
  $('#homework-delete').hidden = !h;
  f.subject.value = h ? h.subject : (preset?.subject || '');
  f.text.value = h ? h.text : '';
  f.due.value = h ? h.due : (preset?.due || iso(addDays(new Date(), 1)));
  f.due.dataset.touched = h || preset?.due ? '1' : '';
  $('#homework-due-hint').textContent = preset?.due ? `Fällig: ${relativeDay(preset.due)}` : '';
  renderHwChips(f);
  dlgHomework.showModal();
  if (preset?.subject) f.text.focus();
}
// Schnellauswahl: Fächer des Fällig-Tages (oder alle Fächer)
function renderHwChips(f) {
  const due = f.due.value ? parseIso(f.due.value) : null;
  let subs = due && weekdayIndex(due) < state.settings.days ? [...new Set(lessonsOfDay(weekdayIndex(due), weekOf(due)).map((l) => l.cell.subject))] : [];
  if (!subs.length) subs = Object.keys(state.subjects).slice(0, 10);
  $('#hw-subj-chips').replaceChildren(...subs.map((sub) => el('button', {
    type: 'button', class: `chip-pick ${sameSubject(f.subject.value, sub) ? 'on' : ''}`, style: `--c:${subjectColor(sub)}`,
    onclick: () => { f.subject.value = sub; f.subject.dispatchEvent(new Event('change')); renderHwChips(f); f.text.focus(); },
  }, sub)));
}
// Fällig-Datum automatisch auf die nächste Stunde des Fachs setzen
$('#dlg-homework form').subject.addEventListener('change', (e) => {
  const f = e.target.form;
  if (f.due.dataset.touched) return;
  const typed = e.target.value.trim();
  const name = Object.keys(state.subjects).find((s) => s.toLowerCase() === typed.toLowerCase()) || typed;
  const next = nextLessonDate(name);
  if (next) {
    f.due.value = next;
    $('#homework-due-hint').textContent = `Automatisch: nächste ${name}-Stunde (${relativeDay(next)}).`;
  }
});
$('#dlg-homework form').due.addEventListener('input', (e) => { e.target.dataset.touched = '1'; $('#homework-due-hint').textContent = ''; });
$('#dlg-homework form').due.addEventListener('change', (e) => renderHwChips(e.target.form));

setupDialog(dlgHomework, (action, f) => {
  if (action === 'delete' && editingHomework) {
    state.homework = state.homework.filter((x) => x.id !== editingHomework.id);
    save(); render(); toast('Gelöscht');
    return;
  }
  if (action !== 'save') return;
  const text = f.text.value.trim();
  const subjectRaw = f.subject.value.trim();
  if (!text && !subjectRaw) return;
  const existing = Object.keys(state.subjects).find((s) => s.toLowerCase() === subjectRaw.toLowerCase());
  const subject = existing || subjectRaw;
  ensureSubject(subject);
  const due = f.due.value || todayIso();
  let savedHw = editingHomework;
  const kind = f.kind.value || undefined;
  if (editingHomework) {
    Object.assign(editingHomework, { subject, text, due, kind });
    if (kind === 'vortrag' && !editingHomework.steps && f.vtplan.checked) editingHomework.steps = vtStepDates(due).map((d, i) => ({ t: VT_STEPS[i], date: d, done: false }));
  } else {
    savedHw = { id: uid(), subject, text, due, done: false, created: new Date().toISOString(), kind };
    if (kind === 'vortrag' && f.vtplan.checked) savedHw.steps = vtStepDates(due).map((d, i) => ({ t: VT_STEPS[i], date: d, done: false }));
    state.homework.push(savedHw);
    toast('Hausaufgabe gespeichert');
  }
  if (f.tocal.checked) setTimeout(() => addToCalendar(calItem('hw', savedHw)), 0);
  save(); render();
});

/* Termin */
let editingEvent = null;
const dlgEvent = $('#dlg-event');
function openEvent(e = null, preset = null) {
  editingEvent = e;
  const f = $('form', dlgEvent);
  $('#event-title').textContent = e ? 'Test bearbeiten' : 'Test eintragen';
  $('#event-delete').hidden = !e;
  f.type.value = e ? e.type : 'test';
  f.title.value = e ? e.title : '';
  f.subject.value = e ? e.subject : (preset?.subject || '');
  f.date.value = e ? e.date : (preset?.date || iso(addDays(new Date(), 7)));
  f.note.value = e ? e.note || '' : '';
  dlgEvent.showModal();
}
/* ---------- Kalender: Tests und Hausaufgaben in den eigenen Kalender ---------- */
// .ics-Datei: öffnet sich auf dem iPhone direkt im Apple-Kalender, funktioniert auch mit Outlook und Android
const icsEsc = (t) => String(t || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');
const icsDay = (d) => d.replace(/-/g, '');
const nextDayIso = (d) => { const x = parseIso(d); x.setDate(x.getDate() + 1); return iso(x); };
function calItem(kind, x) {
  if (kind === 'test') {
    const title = x.title || [EVENT_TYPES[x.type], x.subject].filter(Boolean).join(' ') || 'Test';
    const topics = typeof topicsOf === 'function' ? topicsOf(x) : [];
    return { id: x.id, date: x.date, title: `📝 ${title}`, desc: [topics.length ? 'Themen: ' + topics.join(', ') : '', x.note || ''].filter(Boolean).join('\n') };
  }
  return { id: x.id, date: x.due, title: `✎ ${[x.subject, x.text].filter(Boolean).join(': ') || 'Hausaufgabe'}`, desc: 'Hausaufgabe aus NextClassmate' };
}
function addToCalendar(item) {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//NextClassmate//DE', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VEVENT', `UID:${item.id || uid()}@nextclassmate`, `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${icsDay(item.date)}`, `DTEND;VALUE=DATE:${icsDay(nextDayIso(item.date))}`,
    `SUMMARY:${icsEsc(item.title)}`, item.desc ? `DESCRIPTION:${icsEsc(item.desc)}` : null,
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${icsEsc(item.title)}`, 'TRIGGER:-PT6H', 'END:VALARM', // Vortag 18 Uhr
    'END:VEVENT', 'END:VCALENDAR'].filter(Boolean).join('\r\n');
  const name = `${item.title.replace(/[^\wäöüÄÖÜß -]+/g, '').trim().slice(0, 40) || 'Termin'}.ics`;
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (ios) { location.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics); return; }
  const a = el('a', { href: URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })), download: name });
  document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  toast('Kalender-Datei geladen. Öffne sie, um den Termin einzutragen.');
}
function googleCalendarUrl(item) {
  const q = new URLSearchParams({ action: 'TEMPLATE', text: item.title, dates: `${icsDay(item.date)}/${icsDay(nextDayIso(item.date))}`, details: item.desc || '' });
  return `https://calendar.google.com/calendar/render?${q}`;
}
$('#tv-ics').addEventListener('click', () => viewingTest && addToCalendar(calItem('test', viewingTest)));
$('#tv-gcal').addEventListener('click', () => viewingTest && window.open(googleCalendarUrl(calItem('test', viewingTest)), '_blank', 'noopener'));
// Häkchen „Auch in meinen Kalender“ merkt sich die letzte Wahl
['#dlg-event', '#dlg-homework'].forEach((id) => {
  const cb = $(`${id} input[name=tocal]`);
  cb.addEventListener('change', () => { state.settings.toCal = cb.checked; save(); });
  $(id).addEventListener('toggle', () => { cb.checked = !!state.settings.toCal; });
  new MutationObserver(() => { if ($(id).open) cb.checked = !!state.settings.toCal; }).observe($(id), { attributes: true, attributeFilter: ['open'] });
});
setupDialog(dlgEvent, (action, f) => {
  if (action === 'delete' && editingEvent) {
    state.events = state.events.filter((x) => x.id !== editingEvent.id);
    save(); render(); toast('Gelöscht');
    return;
  }
  if (action !== 'save') return;
  const subjectRaw = f.subject.value.trim();
  const existing = Object.keys(state.subjects).find((s) => s.toLowerCase() === subjectRaw.toLowerCase());
  const subject = existing || subjectRaw;
  ensureSubject(subject);
  const data = {
    type: f.type.value,
    title: f.title.value.trim() || [EVENT_TYPES[f.type.value], subject].filter(Boolean).join(' '),
    subject,
    date: f.date.value || todayIso(),
    note: f.note.value.trim(),
  };
  let saved = editingEvent;
  if (editingEvent) Object.assign(editingEvent, data);
  else { saved = { id: uid(), ...data }; state.events.push(saved); toast('Test gespeichert'); }
  save(); render();
  if (f.tocal.checked) addToCalendar(calItem('test', saved));
});

/* ---------- Sicherungscode ---------- */
// Format: "SP1." + Base64 der komprimierten Daten (oder "SP0." unkomprimiert)

function bytesToB64(bytes) {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
function b64ToBytes(b64) {
  const s = atob(b64.replace(/\s+/g, ''));
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}
async function streamBytes(bytes, transform) {
  const stream = new Blob([bytes]).stream().pipeThrough(transform);
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

async function createBackupCode() {
  const json = new TextEncoder().encode(JSON.stringify(state));
  if ('CompressionStream' in window) {
    try {
      return 'SP1.' + bytesToB64(await streamBytes(json, new CompressionStream('deflate-raw')));
    } catch (e) { /* weiter ohne Kompression */ }
  }
  return 'SP0.' + bytesToB64(json);
}

async function readBackupCode(code) {
  code = code.trim();
  const m = code.match(/^SP([01])\.(.+)$/s);
  if (!m) throw new Error('Das ist kein gültiger Sicherungscode.');
  let bytes = b64ToBytes(m[2]);
  if (m[1] === '1') {
    if (!('DecompressionStream' in window)) throw new Error('Dieser Browser kann den Code nicht lesen. Bitte aktualisiere ihn.');
    bytes = await streamBytes(bytes, new DecompressionStream('deflate-raw'));
  }
  return normalize(JSON.parse(new TextDecoder().decode(bytes)));
}

const dlgBackup = $('#dlg-backup');
let backupMode = 'create';
function openBackup(mode, code = '') {
  backupMode = mode;
  const f = $('form', dlgBackup);
  $('#backup-title').textContent = mode === 'create' ? 'Dein Sicherungscode' : 'Sicherungscode einfügen';
  $('#backup-text').textContent = mode === 'create'
    ? 'Kopiere diesen Code und bewahre ihn gut auf, z. B. in einer Notiz oder schick ihn dir selbst. Damit kannst du deine Daten später wiederherstellen.'
    : 'Füge hier deinen Sicherungscode ein. Achtung: Die aktuellen Daten auf diesem Gerät werden dabei ersetzt.';
  f.code.value = code;
  f.code.readOnly = mode === 'create';
  $('#backup-copy').hidden = mode !== 'create';
  $('#backup-import').hidden = mode !== 'restore';
  const msg = $('#backup-msg');
  msg.textContent = '';
  msg.className = 'small';
  dlgBackup.showModal();
  if (mode === 'create') { f.code.focus(); f.code.select(); }
}

/* Sicherung als Datei (z. B. in iCloud Drive) */
const BACKUP_KEY = 'schulplaner.lastBackup';
function renderBackupInfo() {
  const last = localStorage.getItem(BACKUP_KEY);
  const el2 = $('#backup-last');
  if (!last) { el2.textContent = 'Du hast noch keine Sicherung gespeichert.'; el2.className = 'small warn-text'; return; }
  const days = daysBetween(last.slice(0, 10), todayIso());
  el2.textContent = `Letzte Sicherung: ${days === 0 ? 'heute' : days === 1 ? 'gestern' : `vor ${days} Tagen`}`;
  el2.className = `small ${days > 14 ? 'warn-text' : 'muted'}`;
}
$('#backup-save').addEventListener('click', async () => {
  const json = JSON.stringify({ app: 'schulplaner', saved: new Date().toISOString(), data: state }, null, 1);
  const name = `nextclassmate-sicherung-${todayIso()}.json`;
  const file = new File([json], name, { type: 'application/json' });
  const done = () => { localStorage.setItem(BACKUP_KEY, new Date().toISOString()); renderBackupInfo(); toast('Sicherung gespeichert ✓'); };
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'NextClassmate-Sicherung' }); done(); return; }
    catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = el('a', { href: URL.createObjectURL(file), download: name });
  document.body.append(a); a.click(); a.remove();
  done();
});
$('#backup-load').addEventListener('click', () => $('#backup-file').click());
$('#backup-file').addEventListener('change', async (e) => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  try {
    const parsed = JSON.parse(await f.text());
    const data = normalize(parsed.data || parsed);
    if (!confirm('Sicherung laden? Die aktuellen Daten auf diesem Gerät werden dabei ersetzt.')) return;
    state = data;
    save(); applyTheme(); applyPattern(); render();
    toast('Sicherung geladen ✓');
  } catch (err) {
    toast('Diese Datei ist keine gültige Sicherung.');
  }
});

setupDialog(dlgBackup, (action, f) => {
  const msg = $('#backup-msg');
  if (action === 'copy') {
    const code = f.code.value;
    const done = () => { msg.textContent = 'Kopiert ✓'; msg.className = 'small ok'; };
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code).then(done, () => { f.code.select(); document.execCommand('copy'); done(); });
    } else { f.code.select(); document.execCommand('copy'); done(); }
    return false;
  }
  if (action === 'import' || (action === 'save' && backupMode === 'restore')) {
    readBackupCode(f.code.value).then((data) => {
      state = data;
      save(); applyTheme(); render();
      dlgBackup.close();
      toast('Daten wiederhergestellt ✓');
    }).catch((err) => {
      msg.textContent = err.message.includes('kein gültiger') || err.message.includes('Browser') ? err.message : 'Der Code ist unvollständig oder beschädigt.';
      msg.className = 'small err';
    });
    return false;
  }
  if (action === 'save') return false; // Enter im Erstellen-Modus: offen lassen
});

/* ---------- Konto: Benutzername + Passwort (Supabase) ---------- */
// Passwort ändern (angemeldet): neues Passwort direkt bei Supabase setzen
setTimeout(() => setupDialog($('#dlg-password'), (action, f) => {
  if (action !== 'save') return;
  const pw = f.pw1.value;
  if (pw.length < 8) { $('#pw-msg').textContent = 'Mindestens 8 Zeichen.'; return false; }
  if (pw !== f.pw2.value) { $('#pw-msg').textContent = 'Die beiden Passwörter sind nicht gleich.'; return false; }
  const b = $('#dlg-password .btn.primary');
  withBusy(b, async () => {
    try { await sb('/auth/v1/user', { method: 'PUT', token: await accessToken(), body: { password: pw } }); $('#dlg-password').close(); toast('Passwort geändert ✓'); }
    catch (err) { $('#pw-msg').textContent = err.code === 'same_password' ? 'Das ist dein altes Passwort. Nimm ein neues.' : err.code === 'weak_password' ? 'Das Passwort ist zu schwach.' : 'Hat nicht geklappt. Prüf dein Internet und versuch es nochmal.'; }
  });
  return false;
}), 0);
// Ohne Werte in config.js läuft die App im "Nur dieses Gerät"-Modus.
const AUTH_KEY = 'schulplaner.auth';
const SYNC_KEY = 'schulplaner.sync';
const CFG = window.KLASSLY_CONFIG || {};
const ACCOUNTS_READY = !!(CFG.supabaseUrl && CFG.supabaseAnonKey);
const API = (CFG.supabaseUrl || '').replace(/\/+$/, '');
const USERNAME_RE = /^[a-zA-Z0-9_.-]{3,20}$/;
// Unter 16: kein Konto, keine Klasse, alles bleibt auf dem Gerät
const isUnder16 = () => localStorage.getItem('schulplaner.age') === 'under';
const accountsOn = () => ACCOUNTS_READY && !isUnder16();
const AUTH_DOMAIN = CFG.authDomain || 'klassly.local';

function getAuth() {
  try { return JSON.parse(localStorage.getItem(AUTH_KEY)); } catch (e) { return null; }
}
function setAuth(a) {
  if (a) localStorage.setItem(AUTH_KEY, JSON.stringify(a)); else localStorage.removeItem(AUTH_KEY);
}
function isAccount() { const a = getAuth(); return !!(a && a.mode === 'account' && ACCOUNTS_READY); }
function getSync() { try { return JSON.parse(localStorage.getItem(SYNC_KEY)) || {}; } catch (e) { return {}; } }
function setSync(patch) { localStorage.setItem(SYNC_KEY, JSON.stringify({ ...getSync(), ...patch })); }
const usernameToEmail = (u) => `${u.toLowerCase()}@${AUTH_DOMAIN}`;

class ApiError extends Error {
  constructor(status, code, msg) { super(msg || code || String(status)); this.status = status; this.code = code; }
}
// Kleiner fetch-Helfer für Supabase (Auth + Datenbank), ganz ohne Zusatz-Bibliothek
async function sb(path, { method = 'GET', body, token, headers = {}, keepalive = false } = {}) {
  const h = { apikey: CFG.supabaseAnonKey, 'Content-Type': 'application/json', ...headers };
  if (token) h.Authorization = `Bearer ${token}`;
  let res;
  try {
    const payload = body === undefined ? undefined : JSON.stringify(body);
    res = await fetch(API + path, { method, headers: h, body: payload, keepalive: keepalive && !!payload && payload.length < 60000 });
  } catch (e) { throw new ApiError(0, 'offline', 'Keine Verbindung'); }
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch (e) { data = text; }
  if (!res.ok) throw new ApiError(res.status, data?.error_code || data?.code || data?.error, data?.msg || data?.message || data?.error_description || '');
  return data;
}
function saveSession(s, username) {
  try { localStorage.setItem('schulplaner.hadAccount', '1'); } catch (e) { /* egal */ }
  const old = getAuth() || {};
  setAuth({
    mode: 'account',
    username: username || s.user?.user_metadata?.username || old.username,
    userId: s.user?.id || old.userId,
    access: s.access_token,
    refresh: s.refresh_token,
    expires: Date.now() + (s.expires_in || 3600) * 1000,
  });
}
// Gültiges Zugangs-Token holen (läuft nach 1 Stunde ab und wird erneuert)
async function accessToken() {
  const a = getAuth();
  if (!a || a.mode !== 'account') throw new ApiError(401, 'no_session');
  if (a.expires - Date.now() > 60000) return a.access;
  try {
    const s = await sb('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: a.refresh } });
    saveSession(s, a.username);
    return s.access_token;
  } catch (e) {
    if (e.status === 400 || e.status === 401) { sessionExpired(); }
    throw e;
  }
}
function sessionExpired() {
  const a = getAuth();
  setAuth(null);
  toast('Bitte melde dich erneut an');
  showLogin(a?.username);
}
async function sha256Hex(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
function makeRecoveryCode() {
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // ohne 0/O und 1/I
  const r = crypto.getRandomValues(new Uint8Array(16));
  const c = [...r].map((n) => abc[n % abc.length]).join('');
  return c.match(/.{4}/g).join('-');
}
const normCode = (c) => c.toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/(.{4})(?=.)/g, '$1-');

function authErrorText(e, mode) {
  if (e.code === 'offline') return 'Keine Internetverbindung. Versuch es gleich nochmal.';
  if (e.status === 429 || e.code === 'over_request_rate_limit' || /too_many/.test(e.message || '')) return 'Zu viele Versuche. Warte kurz und probier es dann nochmal.';
  if (mode === 'login' && (e.code === 'invalid_credentials' || e.status === 400)) return 'Benutzername oder Passwort stimmt nicht.';
  if (e.code === 'user_already_exists' || /already registered|already exists/i.test(e.message)) return 'Diesen Benutzernamen gibt es schon. Nimm bitte einen anderen.';
  if (e.code === 'weak_password') return 'Das Passwort ist zu schwach. Nimm mindestens 8 Zeichen.';
  if (/database error/i.test(e.message)) return 'Dieser Benutzername ist nicht möglich oder schon vergeben.';
  if (e.code === 'signup_disabled' || e.code === 'email_provider_disabled') return 'Neue Konten sind gerade ausgeschaltet. Bitte versuch es später nochmal.';
  return 'Das hat nicht geklappt. Versuch es gleich nochmal.';
}

/* --- Anmelde-Bildschirm --- */
let loginMode = 'login';
function loadLoginImage() {
  const img = new Image();
  img.onload = () => { $('#login-img').style.backgroundImage = `url("${img.src}")`; $('#login-img').classList.add('photo'); };
  img.src = 'img/login.jpg';
}
function loginPanel(id) {
  ['#login-account', '#login-reset', '#login-recovery', '#login-profile'].forEach((p) => { $(p).hidden = p !== id; });
  $('.login-legal').hidden = id === '#login-profile' || id === '#login-recovery';
}
function setLoginMode(mode) {
  loginMode = mode;
  const f = $('#login-account');
  $$('.login-seg button').forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
  f.password2.hidden = mode !== 'signup';
  f.password.autocomplete = mode === 'signup' ? 'new-password' : 'current-password';
  $('#login-hint').hidden = mode !== 'signup';
  $('#login-forgot').hidden = mode !== 'login';
  $('#login-submit span').textContent = mode === 'signup' ? '✨ Konto erstellen' : 'Anmelden';
  $('#login-mode-title').textContent = mode === 'signup' ? 'Neues Konto erstellen' : 'Willkommen zurück 👋';
  $('#login-mode-sub').textContent = mode === 'signup'
    ? 'Du bist neu? Denk dir einen Benutzernamen und ein Passwort aus. Ein Konto brauchst du nur einmal.'
    : 'Du hast schon ein Konto? Melde dich mit deinem Benutzernamen und Passwort an.';
  $('#login-switch').innerHTML = mode === 'signup'
    ? 'Du hast schon ein Konto? <b>Hier anmelden</b>'
    : 'Noch kein Konto? <b>Neues Konto erstellen</b>';
  $('#login-account').dataset.mode = mode;
  loginError('');
}
$('#login-switch').addEventListener('click', () => setLoginMode(loginMode === 'signup' ? 'login' : 'signup'));
function loginErrorAction(msg, label, fn) {
  loginError(msg);
  const p = $('#login-account .login-error');
  p.append(el('button', { type: 'button', class: 'login-error-btn', onclick: fn }, label));
}
function loginError(msg, form = '#login-account') {
  const p = $(`${form} .login-error`);
  p.textContent = msg; p.hidden = !msg;
  if (msg) buzz?.([20, 40, 20]);
}
function showLogin(prefill = '') {
  loadLoginImage();
  document.body.classList.add('logged-out');
  $('#login').hidden = false;
  loginPanel('#login-account');
  const f = $('#login-account');
  // Neue Geräte starten mit "Konto erstellen", wer hier schon ein Konto hatte, mit "Anmelden"
  setLoginMode(prefill || localStorage.getItem('schulplaner.hadAccount') ? 'login' : 'signup');
  // Ohne Supabase-Werte: nur "Ohne Konto starten" anbieten
  const on = accountsOn();
  $('#login-offline-note').hidden = on;
  $('#login-offline-note').textContent = isUnder16()
    ? '🔒 Unter 16 nutzt du NextClassmate ohne Konto. Das geht genauso gut: Alles bleibt sicher auf diesem Gerät.'
    : '🔧 Konten werden gerade eingerichtet. Bis dahin kannst du NextClassmate schon ohne Konto nutzen, deine Daten bleiben dann auf diesem Gerät.';
  [f.username, f.password, f.password2, $('.login-seg'), $('#login-submit'), $('#login-hint'), $('#login-mode-head'), $('#login-switch')].forEach((n) => { if (!on) n.hidden = true; else if (n !== f.password2 && n.id !== 'login-hint') n.hidden = false; });
  if (!on) $('#login-forgot').hidden = true;
  $('#login-local').textContent = on ? 'Ohne Konto weiter' : 'Ohne Konto starten';
  $('#login-local').classList.toggle('login-btn', !on);
  $('#login-local').classList.toggle('primary', !on);
  f.username.value = prefill || '';
  f.password.value = ''; f.password2.value = '';
}
function enterApp() {
  document.body.classList.remove('logged-out');
  $('#login').hidden = true;
  if (isAccount()) { ClassStore.loaded = false; ClassStore.refresh(); setTimeout(collectReferrals, 1500); }
  updateShareCard();
  showView('today');
  maybeTutorial();
  setTimeout(maybeBetaNotice, 900);
}
function afterLogin() {
  if (!state.profile?.name) { showProfileStep(); return; }
  enterApp();
}
function showProfileStep() {
  fillGradeSelect($('#login-profile').grade, $('#login-profile').school.value, '');
  loginPanel('#login-profile');
  $('#login-profile').name.focus();
}
$('#login-profile').school.addEventListener('change', (e) => fillGradeSelect($('#login-profile').grade, e.target.value, $('#login-profile').grade.value));
$('#login-profile').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target;
  state.profile = { name: f.name.value.trim(), school: f.school.value, grade: Number(f.grade.value), land: f.land.value };
  save();
  loadHolidays();
  enterApp();
});
$$('.login-seg button').forEach((b) => b.addEventListener('click', () => setLoginMode(b.dataset.mode)));
$('#login-local').addEventListener('click', () => {
  setAuth({ mode: 'local', at: new Date().toISOString() });
  afterLogin();
});

async function withBusy(btn, fn) {
  btn.disabled = true;
  try { return await fn(); } finally { btn.disabled = false; }
}
$('#login-account').addEventListener('submit', (e) => {
  e.preventDefault();
  if (!accountsOn()) return;
  const f = e.target;
  const username = f.username.value.trim();
  const pw = f.password.value;
  if (!USERNAME_RE.test(username)) return loginError('Benutzername: 3 bis 20 Zeichen, nur Buchstaben (ohne Umlaute), Zahlen und _ . -');
  if (pw.length < 8) return loginError('Das Passwort braucht mindestens 8 Zeichen.');
  if (loginMode === 'signup' && pw !== f.password2.value) return loginError('Die beiden Passwörter sind nicht gleich.');
  loginError('');
  const wait = loginWait();
  if (loginMode === 'login' && wait > 0) return loginError(`Zu viele falsche Versuche. Warte noch ${wait} Sekunden.`);
  withBusy($('#login-submit'), () => (loginMode === 'signup' ? signUp(username, pw) : signIn(username, pw)));
});

// Nach 5 falschen Passwörtern in 10 Minuten: 60 Sekunden warten (der Server hat zusätzlich eigene Grenzen)
const LOGIN_FAILS = 'schulplaner.loginFails';
function loginFails() { try { return (JSON.parse(localStorage.getItem(LOGIN_FAILS)) || []).filter((t) => Date.now() - t < 600000); } catch (e) { return []; } }
function loginWait() { const f = loginFails(); return f.length >= 5 ? Math.max(0, Math.ceil((f[f.length - 1] + 60000 - Date.now()) / 1000)) : 0; }
function loginFailed() { const f = loginFails(); f.push(Date.now()); localStorage.setItem(LOGIN_FAILS, JSON.stringify(f.slice(-10))); }
async function signIn(username, pw, { newRecovery = false } = {}) {
  try {
    const s = await sb('/auth/v1/token?grant_type=password', { method: 'POST', body: { email: usernameToEmail(username), password: pw } });
    saveSession(s);
    localStorage.removeItem(LOGIN_FAILS);
    adoptUsername();
    await syncAfterLogin();
    if (newRecovery) { await showRecovery(); return; }
    afterLogin();
  } catch (e) {
    // Gibt es den Namen überhaupt? Sonst direkt zum Konto-Erstellen schicken
    if (e.code === 'invalid_credentials' || e.status === 400) {
      loginFailed();
      try {
        const free = await sb('/rest/v1/rpc/username_available', { method: 'POST', body: { name: username } });
        if (free === true) {
          return loginErrorAction(`Den Namen „${username}“ gibt es noch nicht. Willst du damit ein neues Konto erstellen?`, '✨ Ja, Konto erstellen', () => {
            const f = $('#login-account'); const pw = f.password.value;
            setLoginMode('signup'); f.password.value = pw; f.password2.value = ''; f.password2.focus();
          });
        }
      } catch (x) { /* dann normale Meldung */ }
    }
    loginError(authErrorText(e, 'login'));
  }
}
async function signUp(username, pw) {
  try {
    const free = await sb('/rest/v1/rpc/username_available', { method: 'POST', body: { name: username } });
    if (free === false) return loginError('Diesen Benutzernamen gibt es schon. Nimm bitte einen anderen.');
    const s = await sb('/auth/v1/signup', { method: 'POST', body: { email: usernameToEmail(username), password: pw, data: { username } } });
    if (!s.access_token) return loginError('Konto erstellt, aber die Anmeldung ist blockiert. In Supabase muss „Confirm email“ ausgeschaltet sein.');
    saveSession(s, username);
    adoptUsername();
    await pushNow(true); // Daten dieses Geräts ins neue Konto
    await claimReferral();
    await showRecovery();
  } catch (e) { loginError(authErrorText(e, 'signup')); }
}
// Neuen Wiederherstellungscode erzeugen, nur den Hash speichern, Code einmal anzeigen
async function showRecovery() {
  const code = makeRecoveryCode();
  try {
    const a = getAuth();
    await sb(`/rest/v1/profiles?id=eq.${a.userId}`, { method: 'PATCH', token: await accessToken(), body: { recovery_hash: await sha256Hex(code.replace(/-/g, '')) }, headers: { Prefer: 'return=minimal' } });
  } catch (e) { toast('Notfall-Code konnte nicht gespeichert werden'); afterLogin(); return; }
  document.body.classList.add('logged-out');
  $('#login').hidden = false;
  $('#recovery-code').textContent = code;
  loginPanel('#login-recovery');
}
// Code sichern: kopieren, als Bild speichern oder teilen. Danach geht es weiter.
const recOk = () => { $('#recovery-ok').checked = true; $('#recovery-done').disabled = false; };
$('#recovery-ok').addEventListener('change', (e) => { $('#recovery-done').disabled = !e.target.checked; });
const recText = () => `Mein Notfall-Code für NextClassmate (Benutzername: ${getAuth()?.username || ''}): ${$('#recovery-code').textContent}\nDamit kann ich mein Passwort zurücksetzen.`;
$('#recovery-copy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(recText()); toast('Kopiert ✓ Füg ihn z. B. in deine Notizen ein.'); recOk(); } catch (e) { toast('Bitte markieren und kopieren'); }
});
$('#recovery-share').addEventListener('click', async () => {
  if (navigator.share) { try { await navigator.share({ title: 'Mein Notfall-Code', text: recText() }); recOk(); } catch (e) { /* abgebrochen */ } }
  else $('#recovery-copy').click();
});
$('#recovery-image').addEventListener('click', async () => {
  const code = $('#recovery-code').textContent, user = getAuth()?.username || '';
  const c = document.createElement('canvas'); c.width = 900; c.height = 520;
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 900, 520); g.addColorStop(0, '#7c3aed'); g.addColorStop(1, '#4f46e5');
  x.fillStyle = g; x.fillRect(0, 0, 900, 520);
  x.fillStyle = '#fff'; x.textAlign = 'center';
  x.font = 'bold 44px system-ui, sans-serif'; x.fillText('🔑 Mein Notfall-Code', 450, 100);
  x.font = '28px system-ui, sans-serif'; x.globalAlpha = .85; x.fillText(`NextClassmate · Benutzername: ${user}`, 450, 150); x.globalAlpha = 1;
  x.fillStyle = 'rgba(255,255,255,.15)'; x.beginPath(); x.roundRect ? x.roundRect(90, 200, 720, 130, 28) : x.rect(90, 200, 720, 130); x.fill();
  x.fillStyle = '#fff'; x.font = 'bold 58px ui-monospace, Menlo, monospace'; x.fillText(code, 450, 285);
  x.font = '26px system-ui, sans-serif'; x.fillText('Damit setzt du dein Passwort zurück, falls du es vergisst.', 450, 400);
  x.globalAlpha = .75; x.fillText('Nicht weitergeben! 🦊', 450, 450);
  const blob = await new Promise((r) => c.toBlob(r, 'image/png'));
  const file = new File([blob], 'NextClassmate-Notfall-Code.png', { type: 'image/png' });
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Mein Notfall-Code' }); toast('Tipp: Wähle „Bild sichern“, dann ist er in deinen Fotos.'); recOk(); return; }
  } catch (e) { if (e.name === 'AbortError') return; }
  const a = el('a', { href: URL.createObjectURL(blob), download: file.name }); document.body.append(a); a.click(); setTimeout(() => a.remove(), 500);
  toast('Bild gespeichert ✓'); recOk();
});
$('#recovery-done').addEventListener('click', () => { $('#recovery-code').textContent = ''; $('#recovery-ok').checked = false; $('#recovery-done').disabled = true; afterLogin(); });

$('#login-forgot').addEventListener('click', () => {
  const r = $('#login-reset');
  r.username.value = $('#login-account').username.value.trim();
  loginPanel('#login-reset');
  loginError('', '#login-reset');
  (r.username.value ? r.code : r.username).focus();
});
$('#login-reset-back').addEventListener('click', () => loginPanel('#login-account'));
$('#login-reset').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target;
  const username = f.username.value.trim();
  const code = normCode(f.code.value);
  const pw = f.password.value;
  if (!USERNAME_RE.test(username)) return loginError('Bitte gib deinen Benutzernamen ein.', '#login-reset');
  if (code.replace(/-/g, '').length !== 16) return loginError('Der Code hat 16 Zeichen, z. B. ABCD-EFGH-JKLM-NPQR.', '#login-reset');
  if (pw.length < 8) return loginError('Das neue Passwort braucht mindestens 8 Zeichen.', '#login-reset');
  withBusy($('#login-reset .login-btn.primary'), async () => {
    try {
      const ok = await sb('/rest/v1/rpc/reset_password_with_code', { method: 'POST', body: { name: username, code: code.replace(/-/g, ''), new_password: pw } });
      if (!ok) return loginError('Benutzername oder Code stimmt nicht.', '#login-reset');
      toast('Passwort geändert');
      // Der alte Code ist verbraucht: gleich anmelden und einen neuen zeigen
      await signIn(username, pw, { newRecovery: true });
    } catch (err) { loginError(authErrorText(err, 'reset'), '#login-reset'); }
  });
});

// Der Konto-Benutzername gilt auch in der Klasse
function adoptUsername() {
  const a = getAuth();
  if (a?.username && state.klasse) { state.klasse.username = a.username; save(); }
}

/* --- Sync: ein Datensatz pro Konto in der Tabelle "planner" --- */
let pushTimer = null;
let syncing = false;
let applyingRemote = false;
const hasData = (s) => !!s && (['homework', 'events', 'decks', 'grades'].some((k) => (s[k] || []).length > 0)
  || Object.keys(s.timetable || {}).length > 0 || Object.keys(s.subjects || {}).length > 0
  || (s.rewards?.flixOwned || []).length > 0 || (Number(s.rewards?.total) || 0) > 0);
function markDirty() {
  if (!isAccount() || applyingRemote) return;
  setSync({ dirty: true, rev: (getSync().rev || 0) + 1 });
  clearTimeout(pushTimer);
  pushTimer = setTimeout(() => pushNow(), 2000);
}
async function pushNow(force = false, leaving = false) {
  if (!isAccount() || (syncing && !force && !leaving)) return false;
  clearTimeout(pushTimer);
  syncing = true;
  // Merkt sich, welcher Stand hochgeladen wird: Kommt währenddessen eine neue Änderung
  // (z. B. ein Kauf im Flix-Shop), bleibt "dirty" stehen und sie wird gleich nachgeschoben.
  const rev = getSync().rev || 0;
  try {
    const a = getAuth();
    const now = new Date().toISOString();
    await sb('/rest/v1/planner?on_conflict=user_id', {
      method: 'POST', token: await accessToken(), keepalive: leaving,
      headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: { user_id: a.userId, data: state, updated_at: now },
    });
    const changed = (getSync().rev || 0) !== rev;
    setSync({ dirty: changed, serverAt: now, lastSync: Date.now(), error: '' });
    if (changed) { clearTimeout(pushTimer); pushTimer = setTimeout(() => pushNow(), 1000); }
    return true;
  } catch (e) {
    setSync({ error: e.code === 'offline' ? 'offline' : 'fehler' });
    return false;
  } finally { syncing = false; refreshAccountCard(); }
}
async function fetchRemote() {
  const a = getAuth();
  const rows = await sb(`/rest/v1/planner?select=data,updated_at&user_id=eq.${a.userId}`, { token: await accessToken() });
  return rows && rows[0] ? rows[0] : null;
}
// Gekauftes darf nie verloren gehen: Was nur auf diesem Gerät gekauft ist, bleibt erhalten
const OWNED_LISTS = ['flixOwned', 'ownedAccents', 'ownedPatterns', 'ownedCharts', 'redeemed'];
function keepPurchases(local, remote) {
  const L = local?.rewards, R = remote?.rewards;
  if (!L || !R) return false;
  let extra = false;
  for (const k of OWNED_LISTS) {
    if (!Array.isArray(L[k])) continue;
    const r = Array.isArray(R[k]) ? R[k] : [];
    const missing = L[k].filter((x) => !r.includes(x));
    if (missing.length) { R[k] = [...r, ...missing]; extra = true; }
  }
  if (extra) {
    // Münzen: der kleinere Stand, sonst gäbe es die ausgegebenen Münzen zurück
    R.coins = Math.min(Number(L.coins) || 0, Number(R.coins) || 0);
    R.flixWear = { ...(R.flixWear || {}), ...(L.flixWear || {}) };
  }
  return extra;
}
function applyRemote(row) {
  const local = state;
  let next = normalize(row.data);
  const kept = keepPurchases(local, next);
  applyingRemote = true;
  state = next;
  save();
  applyingRemote = false;
  if (kept) setTimeout(() => { markDirty(); }, 0);
  setSync({ dirty: false, serverAt: row.updated_at, lastSync: Date.now(), error: '' });
  adoptUsername();
  applyTheme();
  render();
}
// Direkt nach dem Anmelden: Konto-Daten und Geräte-Daten zusammenbringen
async function syncAfterLogin() {
  let row = null;
  try { row = await fetchRemote(); } catch (e) { return; }
  if (!row || !hasData(row.data)) { await pushNow(true); return; }
  if (!hasData(state) || JSON.stringify(row.data) === JSON.stringify(state)) { applyRemote(row); return; }
  const choice = await askWhichData(row);
  if (choice === 'server') applyRemote(row); else await pushNow(true);
}
function askWhichData(row) {
  const d = $('#dlg-sync');
  const count = (s) => `${(s.homework || []).length} Hausaufgaben, ${(s.events || []).length} Termine, ${Object.keys(s.subjects || {}).length} Fächer`;
  $('#sync-compare').innerHTML = `<b>Konto:</b> ${escapeHtml(count(row.data))}<br><b>Dieses Gerät:</b> ${escapeHtml(count(state))}`;
  return new Promise((resolve) => {
    const onClose = () => { d.removeEventListener('close', onClose); resolve(d.returnValue === 'local' ? 'local' : 'server'); };
    d.addEventListener('close', onClose);
    d.returnValue = '';
    d.showModal();
  });
}
// Beim Öffnen und beim Zurückkehren zur App: neuere Daten holen bzw. eigene hochladen
async function syncNow({ quiet = true } = {}) {
  if (!isAccount() || syncing) return;
  try {
    if (getSync().dirty) { await pushNow(); if (!quiet) toast('Synchronisiert'); return; }
    const row = await fetchRemote();
    if (row && row.updated_at !== getSync().serverAt && hasData(row.data) && !getSync().dirty) {
      if (!document.querySelector('dialog[open]')) { applyRemote(row); if (!quiet) toast('Neue Daten geladen'); }
    } else if (!row) await pushNow();
    else { setSync({ lastSync: Date.now(), error: '' }); if (!quiet) toast('Alles aktuell'); }
  } catch (e) {
    setSync({ error: e.code === 'offline' ? 'offline' : 'fehler' });
    if (!quiet) toast(e.code === 'offline' ? 'Offline: wird später synchronisiert' : 'Synchronisieren fehlgeschlagen');
  }
  refreshAccountCard();
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) syncNow(); else if (getSync().dirty) pushNow(false, true); });
window.addEventListener('pagehide', () => { if (isAccount() && getSync().dirty) pushNow(false, true); });
window.addEventListener('online', () => syncNow());

/* --- Konto-Karte in den Einstellungen --- */
function refreshAccountCard() {
  const info = $('#account-info'), sync = $('#account-sync'), box = $('#account-actions');
  if (!info) return;
  const a = getAuth();
  const btn = (label, onclick, cls = 'btn') => el('button', { class: cls, onclick }, label);
  if (isAccount()) {
    info.replaceChildren(el('span', { class: 'acc-row' }, el('span', { class: 'sm-avatar big' }, (state.profile?.name || a.username).slice(0, 1).toUpperCase()), el('span', {}, el('b', {}, state.profile?.name || a.username), el('br'), el('span', { class: 'muted' }, `Benutzername: @${a.username}`), el('br'), el('span', { class: 'muted' }, 'Passwort: •••••••• (wird nie angezeigt)'))));
    const s = getSync();
    const when = s.lastSync ? new Date(s.lastSync).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : 'noch nie';
    sync.replaceChildren(el('span', { class: `sync-dot ${s.error || s.dirty ? 'warn' : ''}` }),
      s.error === 'offline' ? 'Offline, wird synchronisiert, sobald du wieder Internet hast.'
        : s.error ? 'Letzter Sync hat nicht geklappt.'
          : `Deine Daten sind auf all deinen Geräten gleich. Zuletzt synchronisiert: ${when}`);
    box.replaceChildren(
      btn('Jetzt synchronisieren', () => syncNow({ quiet: false }), 'btn primary'),
      btn('✏️ Benutzernamen ändern', () => openRename()),
      btn('🔒 Passwort ändern', () => { const f = $('form', $('#dlg-password')); f.reset(); $('#pw-msg').textContent = ''; $('#dlg-password').showModal(); }),
      btn('🔑 Neuen Notfall-Code erstellen', async () => { if (confirm('Neuen Notfall-Code erstellen? Der alte Code gilt danach nicht mehr.')) await showRecovery(); }),
      btn('Abmelden', async () => {
        if (getSync().dirty) await pushNow(true);
        setAuth(null); setSync({ dirty: false, serverAt: null, lastSync: null });
        showLogin(a.username);
      }),
      btn('Konto löschen', deleteAccount, 'btn danger'));
  } else {
    info.textContent = 'Du nutzt NextClassmate ohne Konto.';
    sync.textContent = isUnder16()
      ? 'Unter 16 nutzt du NextClassmate ohne Konto. Deine Daten sind nur auf diesem Gerät gespeichert. Tipp: Mach ab und zu eine Sicherung.'
      : ACCOUNTS_READY
      ? 'Verknüpfe ein Konto, dann sind deine Daten auf Handy, Tablet und Computer gleich, und nichts geht verloren, wenn du das Gerät wechselst.'
      : 'Deine Daten sind nur auf diesem Gerät gespeichert. Konten kommen bald.';
    box.replaceChildren(...[
      accountsOn() && btn('Konto verknüpfen', () => { showLogin(); setLoginMode('signup'); }, 'btn primary'),
      accountsOn() && btn('Mit bestehendem Konto anmelden', () => { showLogin(); setLoginMode('login'); }),
      btn('Abmelden', () => { setAuth(null); ClassStore.online = false; ClassStore.loaded = false; state.klasse.cls = null; state.klasse.posts = []; state.klasse.members = []; save(); showLogin(); toast('Abgemeldet. Deine Daten bleiben auf diesem Gerät.'); }),
    ].filter(Boolean));
  }
}
$('#dlg-sync').addEventListener('cancel', (e) => e.preventDefault());
// Weltweite Bestenliste (supabase/bestenliste.sql): Ergebnis eintragen und Top 10 holen.
// box = Objekt, das den Zustand bekommt ({ wbState, wb }); redraw = neu zeichnen.
function worldBoard(game, score, box, redraw) {
  box.wbState = 'none';
  if (typeof isAccount !== 'function' || !isAccount()) return;
  box.wbState = 'loading';
  (async () => {
    try {
      const res = await sb('/rest/v1/rpc/submit_score', { method: 'POST', token: await accessToken(), body: { pgame: String(game).toLowerCase().slice(0, 24), pscore: Math.max(0, Math.min(1000, Math.round(score))) } });
      box.wb = res || { top: [] }; box.wbState = 'ok';
    } catch (e) { box.wbState = e.status === 404 || e.code === 'PGRST202' ? 'setup' : 'off'; }
    redraw?.();
  })();
}
function worldBoardCard(box, unit = 'P.') {
  const st = box?.wbState || 'none', wb = box?.wb;
  const row = (x, i) => el('li', { class: x.me ? 'me' : '' }, el('span', { class: 'rank-pos' }, ['🥇', '🥈', '🥉'][i] || `${i + 1}.`), el('span', { class: 'grow' }, `@${x.name}`), el('b', {}, `${x.best} ${unit}`));
  return el('div', { class: 'card wb-card' }, el('h2', {}, '🌍 Weltweite Bestenliste'),
    st === 'none' ? el('p', { class: 'muted small' }, 'Mit einem Konto kommst du in die Bestenliste für alle und siehst, wer weltweit vorne liegt.')
      : st === 'loading' ? el('p', { class: 'muted small' }, 'Lädt …')
        : st === 'setup' ? el('p', { class: 'muted small' }, 'Die weltweite Bestenliste wird gerade eingerichtet. Bald geht’s los!')
          : st === 'off' ? el('p', { class: 'muted small' }, 'Gerade nicht erreichbar. Versuch es später nochmal.')
            : !wb?.top?.length ? el('p', { class: 'muted small' }, 'Noch keine Ergebnisse. Du bist der Erste!')
              : el('div', {}, el('ol', { class: 'rank-list' }, wb.top.map(row)),
                wb.me && !wb.top.some((x) => x.me) ? el('p', { class: 'wb-me' }, `Du bist auf Platz ${wb.me.rank} von ${wb.players} mit ${wb.me.best} ${unit}`)
                  : wb.players ? el('p', { class: 'muted small' }, `${wb.players} ${wb.players === 1 ? 'Spieler' : 'Spieler'} weltweit`) : null));
}
// Benutzernamen ändern (Server-Funktion change_username, siehe supabase/benutzername.sql)
function openRename() {
  const box = $('#account-rename'), a = getAuth();
  const input = el('input', { value: a?.username || '', maxlength: 20, autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', 'aria-label': 'Neuer Benutzername' });
  const msg = el('p', { class: 'small acc-rename-msg' }, '3 bis 20 Zeichen: Buchstaben, Zahlen, _ . -  Danach meldest du dich mit dem neuen Namen an. Höchstens 3-mal im Monat.');
  const ok = el('button', { class: 'btn primary', type: 'submit' }, 'Speichern');
  const form = el('form', { class: 'acc-rename', onsubmit: (e) => { e.preventDefault(); withBusy(ok, () => changeUsername(input.value, msg)); } },
    el('label', { class: 'small' }, 'Neuer Benutzername', input), msg,
    el('div', { class: 'row gap' }, el('button', { class: 'btn', type: 'button', onclick: () => { box.hidden = true; box.replaceChildren(); } }, 'Abbrechen'), ok));
  box.replaceChildren(form); box.hidden = false; input.focus(); input.select();
}
async function changeUsername(raw, msg) {
  const nm = String(raw || '').trim().toLowerCase(), a = getAuth();
  const fail = (t) => { msg.textContent = t; msg.classList.add('err'); };
  if (!USERNAME_RE.test(nm)) return fail('Der Name braucht 3 bis 20 Zeichen: Buchstaben, Zahlen, _ . -');
  if (nm === a.username) return fail('Das ist schon dein Benutzername.');
  try {
    const res = await sb('/rest/v1/rpc/change_username', { method: 'POST', token: await accessToken(), body: { new_name: nm } });
    if (res === 'taken') return fail('Dieser Name ist leider schon vergeben.');
    if (res === 'too_many') return fail('Du hast deinen Namen diesen Monat schon 3-mal geändert. Versuch es später nochmal.');
    if (res === 'invalid') return fail('Der Name braucht 3 bis 20 Zeichen: Buchstaben, Zahlen, _ . -');
    if (res !== 'ok') return fail('Das hat nicht geklappt. Versuch es später nochmal.');
    setAuth({ ...getAuth(), username: nm, expires: 0 }); // neue Sitzung holen, damit überall der neue Name gilt
    try { await accessToken(); } catch (e) { /* klappt beim nächsten Mal */ }
    if (state.klasse) state.klasse.username = nm;
    save();
    $('#account-rename').hidden = true; $('#account-rename').replaceChildren();
    refreshAccountCard();
    toast(`Du heißt jetzt @${nm} 🎉`); confetti?.(40);
  } catch (e) {
    if (e.status === 404 || e.code === 'PGRST202') return fail('Das Umbenennen wird gerade noch eingerichtet. Bitte versuch es später nochmal.');
    fail(e.code === 'offline' ? 'Keine Internetverbindung.' : 'Das hat nicht geklappt. Versuch es später nochmal.');
  }
}
async function deleteAccount() {
  if (!confirm('Konto wirklich löschen? Deine Daten im Konto werden gelöscht. Auf diesem Gerät bleiben sie erhalten.')) return;
  try {
    await sb('/rest/v1/rpc/delete_my_account', { method: 'POST', token: await accessToken(), body: {} });
    setAuth({ mode: 'local', at: new Date().toISOString() });
    setSync({ dirty: false, serverAt: null, lastSync: null });
    toast('Konto gelöscht');
    refreshAccountCard();
  } catch (e) { toast('Löschen hat nicht geklappt'); }
}




/* ---------- Schulart und Klasse ---------- */
// Welche Stufen es je nach Schulart gibt
function gradeLevels(school) {
  const r = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  switch (school) {
    case 'Grundschule': return { label: 'Klasse', unit: (n) => `${n}. Klasse`, list: r(1, 4) };
    case 'Hauptschule': return { label: 'Klasse', unit: (n) => `${n}. Klasse`, list: r(5, 10) };
    case 'Realschule': return { label: 'Klasse', unit: (n) => `${n}. Klasse`, list: r(5, 10) };
    case 'Berufsschule': return { label: 'Lehrjahr', unit: (n) => `${n}. Lehrjahr`, list: r(1, 4) };
    case 'Uni / Hochschule': return { label: 'Semester', unit: (n) => `${n}. Semester`, list: r(1, 14) };
    default: return { label: 'Klasse', unit: (n) => `${n}. Klasse`, list: r(1, 13) };
  }
}
function fillGradeSelect(select, school, current, emptyText) {
  const g = gradeLevels(school);
  select.replaceChildren(el('option', { value: '' }, emptyText || `${g.label} wählen`), ...g.list.map((n) => el('option', { value: n }, g.unit(n))));
  select.value = g.list.includes(Number(current)) ? String(current) : '';
  return g;
}

/* ---------- Profil und App-Farbe ---------- */
$('#p-name').addEventListener('change', (e) => { state.profile = { ...state.profile, name: e.target.value.trim() }; save(); });
$('#p-school').addEventListener('change', (e) => { state.profile = { ...state.profile, school: e.target.value }; save(); renderSettings(); });
$('#p-grade').addEventListener('change', (e) => { state.profile = { ...state.profile, grade: Number(e.target.value) || null }; save(); });
$('#p-land').addEventListener('change', (e) => { state.profile = { ...state.profile, land: e.target.value }; save(); loadHolidays(); loadWeather(true); });
$$('#accent-picker button').forEach((b) => b.addEventListener('click', () => {
  const a = b.dataset.accent;
  if (!state.rewards.ownedAccents.includes(a)) { buyAccent(a); return; }
  state.settings.accent = a;
  save(); applyTheme(); renderSettings();
}));

/* ---------- Noten ---------- */
// Notensystem: ab Klasse 11 (Oberstufe) Punkte, sonst Noten – kann man umstellen
function gradeScale() {
  if (state.gradeSettings.scale) return state.gradeSettings.scale;
  const school = state.profile?.school;
  const upper = !school || school === 'Gymnasium' || school === 'Gesamtschule';
  return upper && (state.profile?.grade || 0) >= 11 ? 'punkte' : 'noten';
}
const NOTEN_VALUES = ['1+', '1', '1-', '2+', '2', '2-', '3+', '3', '3-', '4+', '4', '4-', '5+', '5', '5-', '6'];
function notenToNumber(v) {
  const base = parseInt(v, 10);
  if (v.endsWith('+')) return base - 0.3;
  if (v.endsWith('-')) return base + 0.3;
  return base;
}
function gradeNumber(g) {
  return g.scale === 'punkte' ? Number(g.value) : notenToNumber(String(g.value));
}
function fmtAvg(n, scale) {
  if (n == null || Number.isNaN(n)) return '–';
  return n.toLocaleString('de-DE', { minimumFractionDigits: scale === 'punkte' ? 1 : 2, maximumFractionDigits: scale === 'punkte' ? 1 : 2 });
}
function weightFor(subject) {
  const w = state.gradeSettings.perSubject?.[subject];
  return w == null ? state.gradeSettings.weight : w;
}
function mean(arr) {
  return arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null;
}
// Durchschnitt eines Fachs: schriftlich und mündlich getrennt, dann gewichtet
function subjectAverage(subject) {
  const scale = gradeScale();
  const gs = state.grades.filter((g) => sameSubject(g.subject, subject) && (g.scale || 'noten') === scale);
  const s = mean(gs.filter((g) => g.kind === 'schriftlich').map(gradeNumber));
  const m = mean(gs.filter((g) => g.kind === 'muendlich').map(gradeNumber));
  const w = weightFor(subject) / 100;
  let avg = null;
  if (s != null && m != null) avg = w * s + (1 - w) * m;
  else avg = s != null ? s : m;
  return { avg, s, m, count: gs.length, grades: gs };
}
// Fächer kommen automatisch aus dem Stundenplan
function gradeSubjects() {
  const fromPlan = new Set(Object.values(state.timetable).map((c) => c.subject).filter(Boolean));
  state.grades.forEach((g) => fromPlan.add(g.subject));
  return [...fromPlan].sort((a, b) => a.localeCompare(b, 'de'));
}
function avgClass(n, scale) {
  if (n == null) return '';
  const good = scale === 'punkte' ? n >= 10 : n <= 2.5;
  const bad = scale === 'punkte' ? n < 5 : n > 4;
  return good ? 'good' : bad ? 'bad' : 'mid';
}

function renderGrades() {
  const scale = gradeScale();
  $$('#scale-switch button').forEach((b) => b.classList.toggle('active', b.dataset.scale === scale));
  $('#weight-default').value = state.gradeSettings.weight;
  $('#w-s').textContent = `${state.gradeSettings.weight} %`;
  $('#w-m').textContent = `${100 - state.gradeSettings.weight} %`;

  const subjects = gradeSubjects();
  const avgs = subjects.map((name) => ({ ...subjectAverage(name), name }));
  const withAvg = avgs.filter((a) => a.avg != null);
  const total = mean(withAvg.map((a) => a.avg));
  const allGrades = state.grades.filter((g) => (g.scale || 'noten') === scale);
  renderChartCard(avgs, scale);
  const best = withAvg.slice().sort((a, b) => goodness(b.avg, scale) - goodness(a.avg, scale))[0];
  $('#grades-hero').replaceChildren(
    el('div', { class: 'ring-row' },
      gradeRing(total, scale),
      el('div', { class: 'ring-side' },
        el('p', { class: 'date' }, scale === 'punkte' ? 'Punkteschnitt' : 'Notendurchschnitt'),
        best && el('p', { class: 'ring-best' }, `Stärkstes Fach: ${best.name}`),
        el('p', { class: 'hero-motivate' }, motivation(allGrades, total, scale)))),
    el('div', { class: 'chips' },
      el('span', { class: 'chip' }, `${state.grades.filter((g) => (g.scale || 'noten') === scale).length} Noten`),
      el('span', { class: 'chip' }, `${withAvg.length} von ${subjects.length} Fächern bewertet`)),
  );
  if (!subjects.length) {
    $('#grades-list').replaceChildren(el('div', { class: 'empty-state' }, 'Trag zuerst deinen Stundenplan ein. Die Fächer erscheinen dann automatisch hier.'));
    return;
  }
  $('#grades-list').replaceChildren(...avgs.map((a) => el('button', {
    class: 'card grade-card', style: `--c:${subjectColor(a.name)}`, onclick: () => openGrades(a.name),
  },
  el('div', { class: 'gc-head' },
    el('span', { class: 'subj-tag' }, a.name),
    el('span', { class: 'spacer' }),
    a.grades.length > 1 && trendBadge(gradeTrend(a.grades, scale)),
    el('b', { class: `g-avg ${avgClass(a.avg, scale)}` }, fmtAvg(a.avg, scale))),
  a.grades.length > 0 && (() => { const d = el('div', { class: 'gc-chart' }); d.innerHTML = subjectMiniChart(a.grades, scale, subjectColor(a.name), a.avg); return d; })(),
  el('div', { class: 'gc-sub muted small' }, a.count
    ? `Schriftlich ${fmtAvg(a.s, scale)} · Mündlich ${fmtAvg(a.m, scale)}`
    : 'Noch keine Noten · tippen zum Eintragen'),
  a.count > 0 && el('div', { class: 'gc-chips' }, a.grades.map((g) => el('span', { class: `g-chip ${g.kind}` }, String(g.value)))),
  )));
}

$$('#scale-switch button').forEach((b) => b.addEventListener('click', () => {
  state.gradeSettings.scale = b.dataset.scale;
  save(); renderGrades();
}));
$('#weight-default').addEventListener('input', (e) => {
  state.gradeSettings.weight = Number(e.target.value);
  save(); renderGrades();
});

let gradeSubject = null;
let gradeKind = 'schriftlich';
const dlgGrades = $('#dlg-grades');
function openGrades(subject) {
  gradeSubject = subject;
  $('#g-title').textContent = subject;
  $('#g-tag').style.setProperty('--c', subjectColor(subject));
  $('#g-tag').textContent = '';
  $('form', dlgGrades).label.value = '';
  $('form', dlgGrades).gdate.value = todayIso();
  renderGradeDialog();
  dlgGrades.showModal();
}
function renderGradeDialog() {
  const scale = gradeScale();
  const a = subjectAverage(gradeSubject);
  $('#g-avg').textContent = fmtAvg(a.avg, scale);
  $('#g-avg').className = `g-avg ${avgClass(a.avg, scale)}`;
  $('#g-motivate').textContent = motivation(a.grades, a.avg, scale);
  $('#g-chart').innerHTML = gradeLineChart(a.grades, scale, subjectColor(gradeSubject));
  $('#g-list').replaceChildren(...(a.grades.length ? a.grades.map((g) => el('li', {},
    el('span', { class: `g-chip ${g.kind}` }, String(g.value)),
    el('span', { class: 'main' }, el('b', {}, g.kind === 'schriftlich' ? 'Schriftlich' : 'Mündlich'), g.label ? ` · ${g.label}` : '',
      el('label', { class: 'g-date', title: 'Datum ändern' }, el('input', { type: 'date', value: g.date || todayIso(), 'aria-label': 'Datum der Note',
        onchange: (e) => { if (!e.target.value) return; g.date = e.target.value; save(); renderGradeDialog(); renderGrades(); toast('Datum geändert ✓'); } }))),
    el('button', { type: 'button', class: 'btn danger-text', onclick: () => {
      state.grades = state.grades.filter((x) => x.id !== g.id); save(); renderGradeDialog(); renderGrades();
    } }, 'Löschen'),
  )) : [el('li', { class: 'muted' }, 'Noch keine Noten. Wähle unten eine Note aus.')]));
  $$('#g-kind button').forEach((b) => b.classList.toggle('active', b.dataset.kind === gradeKind));
  const values = scale === 'punkte' ? Array.from({ length: 16 }, (_, i) => String(15 - i)) : NOTEN_VALUES;
  $('#g-values').replaceChildren(...values.map((v) => el('button', {
    type: 'button', class: 'g-value', onclick: () => addGrade(v),
  }, v)));
  const w = weightFor(gradeSubject);
  $('#g-weight').value = w;
  $('#gw-s').textContent = `${w} %`;
  $('#gw-m').textContent = `${100 - w} %`;
  $('#g-weight-reset').hidden = state.gradeSettings.perSubject?.[gradeSubject] == null;
  setupCalc();
}
function addGrade(v) {
  const f = $('form', dlgGrades);
  state.grades.push({ id: uid(), subject: gradeSubject, value: v, scale: gradeScale(), kind: gradeKind, label: f.label.value.trim(), date: f.gdate.value || todayIso() });
  f.label.value = '';
  save(); renderGradeDialog(); renderGrades();
  toast(`Note ${v} eingetragen`);
}
$$('#g-kind button').forEach((b) => b.addEventListener('click', () => { gradeKind = b.dataset.kind; renderGradeDialog(); }));
$('#g-weight').addEventListener('input', (e) => {
  state.gradeSettings.perSubject = { ...state.gradeSettings.perSubject, [gradeSubject]: Number(e.target.value) };
  save(); renderGradeDialog(); renderGrades();
});
$('#g-weight-reset').addEventListener('click', () => {
  delete state.gradeSettings.perSubject[gradeSubject];
  save(); renderGradeDialog(); renderGrades();
});
setupDialog(dlgGrades, () => {});


/* ---------- Tests und Klassenarbeiten ---------- */
function countdownText(date) {
  const d = daysBetween(todayIso(), date);
  if (d === 0) return 'heute';
  if (d === 1) return 'morgen';
  if (d < 0) return 'vorbei';
  return `in ${d} Tagen`;
}
function topicsOf(e) {
  return (e.note || '').split('\n').map((t) => t.replace(/^[-•*]\s*/, '').trim()).filter(Boolean);
}
// Kachel für einen Test: kurz, antippen zeigt die Themen
function testItem(e) {
  const n = topicsOf(e).length;
  return el('button', { class: `test-item ${e.type}`, style: `--c:${subjectColor(e.subject)}`, onclick: () => viewTest(e) },
    el('span', { class: 'test-icon' }, '✎'),
    el('span', { class: 'main' },
      el('b', {}, `${EVENT_TYPES[e.type] || 'Test'}${e.subject ? ' · ' + e.subject : ''}`),
      el('span', { class: 'small' }, [e.title && e.title !== `${EVENT_TYPES[e.type]} ${e.subject}`.trim() ? e.title : null, n ? `${n} ${n === 1 ? 'Thema' : 'Themen'}` : 'Themen eintragen'].filter(Boolean).join(' · '))),
    el('span', { class: 'test-count' }, countdownText(e.date)),
  );
}
let viewingTest = null;
const dlgTestView = $('#dlg-test-view');
function viewTest(e) {
  viewingTest = e;
  $('#tv-type').textContent = EVENT_TYPES[e.type] || 'Test';
  $('#tv-type').className = `pill ${e.type}`;
  $('#tv-count').textContent = countdownText(e.date);
  $('#tv-title').textContent = e.title || [EVENT_TYPES[e.type], e.subject].filter(Boolean).join(' ');
  $('#tv-date').textContent = formatDate(e.date);
  const topics = topicsOf(e);
  $('#tv-topics').replaceChildren(...(topics.length ? topics.map((t) => el('li', {}, t)) : [el('li', { class: 'muted' }, 'Noch keine Themen eingetragen. Tippe auf „Bearbeiten“.')]));
  dlgTestView.showModal();
}
setupDialog(dlgTestView, (action) => {
  if (action === 'edit') setTimeout(() => openEvent(viewingTest), 0);
});

/* ---------- Ferien-Countdown ---------- */
// Ferientermine kommen von ferien-api.de (nur das Bundesland wird gesendet) und werden gespeichert.
const LAND_CODES = {
  'Baden-Württemberg': 'BW', 'Bayern': 'BY', 'Berlin': 'BE', 'Brandenburg': 'BB', 'Bremen': 'HB', 'Hamburg': 'HH',
  'Hessen': 'HE', 'Mecklenburg-Vorpommern': 'MV', 'Niedersachsen': 'NI', 'Nordrhein-Westfalen': 'NW',
  'Rheinland-Pfalz': 'RP', 'Saarland': 'SL', 'Sachsen': 'SN', 'Sachsen-Anhalt': 'ST', 'Schleswig-Holstein': 'SH', 'Thüringen': 'TH',
};
const HOLIDAY_KEY = 'schulplaner.ferien';
function holidayCache() {
  try { return JSON.parse(localStorage.getItem(HOLIDAY_KEY)) || null; } catch (e) { return null; }
}
function niceHolidayName(n) {
  const first = (n || 'Ferien').split(' ')[0];
  return first.charAt(0).toUpperCase() + first.slice(1);
}
async function loadHolidays() {
  const code = LAND_CODES[state.profile?.land];
  if (!code) return;
  const cache = holidayCache();
  if (cache && cache.code === code && Date.now() - cache.at < 7 * 86400000) return;
  const year = new Date().getFullYear();
  const list = [];
  for (const y of [year, year + 1]) {
    try {
      const r = await fetch(`https://ferien-api.de/api/v1/holidays/${code}/${y}`);
      if (r.ok) list.push(...(await r.json()));
    } catch (e) { /* offline oder Dienst nicht erreichbar */ }
  }
  if (!list.length) return;
  const items = list.map((h) => ({ name: niceHolidayName(h.name), start: h.start.slice(0, 10), end: h.end.slice(0, 10) }));
  localStorage.setItem(HOLIDAY_KEY, JSON.stringify({ code, at: Date.now(), items }));
  if (currentView === 'today') renderToday();
}
// Text für den Countdown, z. B. "Weihnachtsferien in 9 Tagen"
function holidayInfo(now) {
  const cache = holidayCache();
  const code = LAND_CODES[state.profile?.land];
  if (!cache || cache.code !== code) return null;
  const today = iso(now);
  const items = cache.items.slice().sort((a, b) => a.start.localeCompare(b.start));
  const current = items.find((h) => h.start <= today && today <= h.end);
  if (current) {
    const left = daysBetween(today, current.end);
    return `${current.name}! Noch ${left + 1} ${left === 0 ? 'Tag' : 'Tage'} frei`;
  }
  const next = items.find((h) => h.start > today);
  if (!next) return null;
  const d = daysBetween(today, next.start);
  return `${next.name} in ${d} ${d === 1 ? 'Tag' : 'Tagen'}`;
}


/* ---------- Münzen, Streaks und Shop ---------- */
const ACCENT_PRICE = 50;
const TREES = [
  { kind: 'baum', icon: '🌳', name: 'Laubbaum', price: 30 },
  { kind: 'tanne', icon: '🌲', name: 'Tanne', price: 30 },
  { kind: 'palme', icon: '🌴', name: 'Palme', price: 40 },
  { kind: 'kirsche', icon: '🌸', name: 'Kirschblüte', price: 60 },
  { kind: 'kaktus', icon: '🌵', name: 'Kaktus', price: 20 },
];
const ACCENT_NAMES = { lila: 'Lila', blau: 'Blau', gruen: 'Grün', gelb: 'Gelb', pink: 'Pink', rot: 'Rot' };

function normalizeRewards(r = {}, settings = {}) {
  const owned = new Set(['lila', ...(r.ownedAccents || [])]);
  if (settings.accent) owned.add(settings.accent); // bereits gewählte Farbe bleibt
  return {
    coins: Number(r.coins) || 0,
    total: Number(r.total) || 0,
    days: Array.isArray(r.days) ? r.days : [],     // Tage mit Aktivität
    packed: r.packed && typeof r.packed === 'object' ? r.packed : {},
    ownedAccents: [...owned],
    trees: Array.isArray(r.trees) ? r.trees : [],
    focusMinutes: Number(r.focusMinutes) || 0,
    quests: r.quests || null,
    ownedPatterns: Array.isArray(r.ownedPatterns) ? r.ownedPatterns : null,
    ownedCharts: Array.isArray(r.ownedCharts) ? r.ownedCharts : ['bars', 'radar'],
    freezes: Number(r.freezes) || 0,                 // Serien-Retter im Vorrat
    frozen: Array.isArray(r.frozen) ? r.frozen : [],  // Tage, die ein Serien-Retter gerettet hat
    rescueAsked: r.rescueAsked || '',
    flixOwned: Array.isArray(r.flixOwned) ? r.flixOwned : [],
    flixWear: r.flixWear && typeof r.flixWear === 'object' ? r.flixWear : {},
    trophies: Math.max(0, Number(r.trophies) || 0),      // 🏆 aus Lernspielen, für die Spiele-Ecke
    trophiesTotal: Math.max(0, Number(r.trophiesTotal) || 0),
    trophyStart: r.trophyStart || '',                     // Startbonus schon bekommen?
    redeemed: Array.isArray(r.redeemed) ? r.redeemed : [], // eingelöste Gutschein-Codes
  };
}

function earn(amount, reason, kind) {
  const r = state.rewards;
  // Serien-Bonus: ab 3 Tagen in Folge bringt Lernen 50 % mehr
  if (LEARN_KINDS.includes(kind) && streak() >= 3) { amount = Math.round(amount * 1.5); reason += ' · Serien-Bonus'; }
  const levelBefore = levelInfo(r.total).level;
  r.coins += amount;
  r.total += amount;
  const today = todayIso();
  let bonus = 0;
  // Tagesziele
  const q = todayQuests();
  if (kind && q[kind] !== undefined) q[kind] = true;
  if (LEARN_KINDS.includes(kind)) q.focus = true;
  if (q.hw && q.pack && q.focus && !q.bonus) {
    q.bonus = true; r.coins += 15; r.total += 15;
    setTimeout(() => { toast('🎉 Alle Tagesziele geschafft! +15 🪙'); confetti(60); buzz([20, 40, 20, 40, 60]); }, 1200);
  }
  if (!r.days.includes(today)) {
    r.days.push(today);
    r.days = r.days.slice(-120);
    const s = streak();
    if (s > 0 && s % 5 === 0) { bonus = 20; r.coins += bonus; r.total += bonus; }
  }
  save();
  renderCoins();
  toast(bonus ? `+${amount} 🪙 ${reason} · Bonus +${bonus} für ${streak()} Tage in Folge!` : `+${amount} 🪙 ${reason}`);
  const lv = levelInfo(r.total);
  if (lv.level > levelBefore) setTimeout(() => { toast(`⭐ Level ${lv.level}: ${lv.name}!`); confetti(50); }, 1200);
  coinBurst(amount);
  buzz(15);
  const btn = $('#coin-btn');
  btn.classList.remove('pop'); void btn.offsetWidth; btn.classList.add('pop');
}

// Tage in Folge mit Aktivität (Wochenenden/schulfreie Tage unterbrechen nicht)
function streak() {
  const days = new Set([...state.rewards.days, ...(state.rewards.frozen || [])]);
  let d = new Date();
  if (!days.has(iso(d))) d = addDays(d, -1); // heute noch nichts gemacht: ab gestern zählen
  let n = 0;
  for (let i = 0; i < 400; i++) {
    if (days.has(iso(d))) n++;
    else if (weekdayIndex(d) < state.settings.days) break;
    d = addDays(d, -1);
  }
  return n;
}

/* --- Serien-Retter: verpasste Schultage mit Münzen überbrücken --- */
const FREEZE_PRICE = 50, FREEZE_MAX = 3, RESCUE_PRICE = 40;
// Welche Schultage seit der letzten Aktivität fehlen? (höchstens 3, sonst ist die Serie weg)
function missedStreakDays() {
  const r = state.rewards;
  const active = new Set([...r.days, ...(r.frozen || [])]);
  const missed = [];
  let d = addDays(new Date(), -1);
  for (let i = 0; i < 14; i++) {
    if (active.has(iso(d))) break;
    if (weekdayIndex(d) < state.settings.days) missed.push(iso(d));
    if (missed.length > 3) return null;
    d = addDays(d, -1);
  }
  if (!missed.length || !active.has(iso(d))) return null;
  // Länge der Serie vor der Lücke
  let n = 0, x = d;
  for (let i = 0; i < 400; i++) {
    if (active.has(iso(x))) n++; else if (weekdayIndex(x) < state.settings.days) break;
    x = addDays(x, -1);
  }
  return n >= 2 ? { missed, before: n } : null;
}
function checkStreakRescue() {
  const r = state.rewards;
  const gap = missedStreakDays();
  if (!gap || r.rescueAsked === todayIso()) return;
  const need = gap.missed.length;
  if (r.freezes >= need) {
    r.freezes -= need; r.frozen.push(...gap.missed); save();
    toast(`🧊 Serie gerettet! ${need} ${need === 1 ? 'Serien-Retter' : 'Serien-Retter'} benutzt · 🔥 ${streak()}`);
    renderCoins();
    return;
  }
  r.rescueAsked = todayIso(); save();
  const price = (need - r.freezes) * RESCUE_PRICE;
  showRescueOffer(gap, price);
}
function showRescueOffer(gap, price) {
  const r = state.rewards;
  const need = gap.missed.length;
  const box = el('div', { class: 'rescue', role: 'dialog', 'aria-label': 'Serie retten' },
    el('div', { class: 'rescue-card' },
      el('div', { class: 'rescue-art' }, '🧊🔥'),
      el('h2', {}, `Deine Serie von ${gap.before} Tagen ist in Gefahr!`),
      el('p', {}, `Du warst ${need === 1 ? 'einen Schultag' : `${need} Schultage`} nicht da. Willst du deine Serie mit Münzen retten?`),
      el('button', { class: 'btn primary', disabled: r.coins < price, onclick: () => {
        if (!spend(price, 'Serie gerettet')) return;
        r.frozen.push(...gap.missed); r.freezes = Math.max(0, r.freezes - need);
        save(); box.remove(); confetti?.(30); buzz?.([20, 40, 20]); renderCoins(); render();
        toast(`🔥 Serie gerettet: ${streak()} Tage!`);
      } }, r.coins >= price ? `Für ${price} 🪙 retten` : `Dir fehlen ${price - r.coins} 🪙`),
      el('button', { class: 'btn', onclick: () => { box.remove(); toast('Neue Serie, neues Glück! 💪'); } }, 'Neu anfangen'),
      el('p', { class: 'muted small' }, `Tipp: Kauf im Shop Serien-Retter auf Vorrat (${FREEZE_PRICE} 🪙). Die werden dann automatisch benutzt.`)));
  document.body.append(box);
}
function buyFreeze() {
  const r = state.rewards;
  if (r.freezes >= FREEZE_MAX) { toast(`Du hast schon ${FREEZE_MAX} Serien-Retter`); return; }
  if (!spend(FREEZE_PRICE, 'Serien-Retter')) return;
  r.freezes++; save(); buzz?.(10); toast('🧊 Serien-Retter gekauft'); renderRewards();
}

function renderCoins() {
  $('#coin-count').textContent = state.rewards.coins;
  const s = streak();
  $('#streak-mini').textContent = s > 0 ? `🔥${s}` : '';
}
$('#coin-btn').addEventListener('click', () => showView('rewards'));

function spend(price, what) {
  if (state.rewards.coins < price) {
    toast(`Dir fehlen noch ${price - state.rewards.coins} 🪙`);
    return false;
  }
  state.rewards.coins -= price;
  save();
  toast(`${what} gekauft!`);
  return true;
}
/* Vorschau vor dem Kaufen: sofort ausprobieren, dann kaufen oder abbrechen */
let shopPreview = null;
function previewBuy({ name, price, apply, revert, buy }) {
  endPreview(false);
  apply();
  const bar = el('div', { class: 'preview-bar', role: 'dialog', 'aria-label': 'Vorschau' },
    el('div', { class: 'pv-text' }, el('b', {}, `👀 Vorschau: ${name}`), el('span', {}, `${price} 🪙 · Du hast ${state.rewards.coins} 🪙`)),
    el('button', { class: 'btn', onclick: () => endPreview(false) }, 'Abbrechen'),
    el('button', { class: 'btn primary', onclick: () => { const ok = spend(price, name); if (!ok) return; shopPreview.bought = true; buy(); endPreview(true); confetti(40); } }, 'Kaufen'));
  document.body.append(bar);
  shopPreview = { bar, revert, bought: false };
  document.body.classList.add('previewing');
  buzz(6);
}
function endPreview(bought) {
  if (!shopPreview) return;
  const p = shopPreview; shopPreview = null;
  document.body.classList.remove('previewing');
  p.bar.classList.add('out'); setTimeout(() => p.bar.remove(), 250);
  if (!bought) p.revert();
}
function buyAccent(a) {
  previewBuy({ name: `Farbe ${ACCENT_NAMES[a]}`, price: ACCENT_PRICE,
    apply: () => { document.documentElement.dataset.accent = a; },
    revert: () => applyTheme(),
    buy: () => { state.rewards.ownedAccents.push(a); state.settings.accent = a; save(); applyTheme(); render(); } });
}
function buyTree(t) {
  if (!spend(t.price, t.name)) return;
  state.rewards.trees.push({ kind: t.kind, date: todayIso() });
  save(); render();
}

function renderRewards() {
  const r = state.rewards;
  const s = streak();
  const lv = levelInfo(r.total);
  $('#rewards-quests').replaceChildren(questsCard());
  renderPatternShop();
  $('#rewards-hero').replaceChildren(
    el('div', { class: 'lv-row' },
      el('div', {}, el('p', { class: 'date' }, 'Deine Münzen'), el('div', { class: 'big-avg' }, `🪙 ${r.coins}`)),
      el('div', { class: 'lv-badge' }, el('b', {}, lv.level), el('span', {}, 'Level'))),
    el('div', { class: 'lv-name' }, `${lv.name} · noch ${lv.toNext} 🪙 bis Level ${lv.level + 1}`),
    el('div', { class: 'lv-bar' }, el('span', { style: `width:${Math.round(lv.progress * 100)}%` })),
    el('div', { class: 'chips' },
      el('span', { class: 'chip' }, s ? `🔥 ${s} ${s === 1 ? 'Tag' : 'Tage'} in Folge` : '🔥 Starte heute eine Serie'),
      r.freezes > 0 && el('span', { class: 'chip' }, `🧊 ${r.freezes} Serien-Retter`),
      el('span', { class: 'chip' }, `${r.total} insgesamt verdient`),
      r.focusMinutes > 0 && el('span', { class: 'chip' }, `⏱ ${r.focusMinutes} Min. Fokus`)),
  );
  $('#shop-freeze').replaceChildren(
    el('div', { class: 'freeze-info' },
      el('span', { class: 'freeze-art' }, '🧊'),
      el('div', { class: 'grow' },
        el('b', {}, 'Serien-Retter'),
        el('p', { class: 'muted small' }, 'Warst du mal nicht da? Dann rettet er automatisch deine Serie für einen Schultag.'),
        el('div', { class: 'freeze-slots' }, Array.from({ length: FREEZE_MAX }, (_, i) => el('span', { class: i < r.freezes ? 'on' : '' }, '🧊')))),
      el('button', { class: 'btn primary', disabled: r.freezes >= FREEZE_MAX, onclick: buyFreeze }, r.freezes >= FREEZE_MAX ? 'Voll' : `${FREEZE_PRICE} 🪙`)));
  $('#focus-start').replaceChildren(...FOCUS_OPTIONS.map((o) => el('button', { class: 'btn primary', onclick: () => startFocus(o.min) }, `${o.min} Min. (+${o.coins} 🪙)`)));
  $('#shop-colors').replaceChildren(...Object.keys(ACCENT_NAMES).map((a) => {
    const owned = r.ownedAccents.includes(a);
    return el('button', { class: `shop-item ${owned ? 'owned' : ''}`, onclick: () => {
      if (owned) { state.settings.accent = a; save(); applyTheme(); render(); } else buyAccent(a);
    } },
    el('span', { class: 'shop-swatch', 'data-accent-swatch': a }), el('span', {}, ACCENT_NAMES[a]),
    el('b', {}, owned ? (state.settings.accent === a ? 'aktiv' : 'gekauft') : `${ACCENT_PRICE} 🪙`));
  }));
}

/* --- Fokus-Szene: animierter Hintergrund passend zum Geräusch --- */
const FocusScene = {
  raf: 0, kind: 'none', t0: 0, parts: [], w: 0, h: 0, ctx: null, progress: 0,
  reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
  start(kind) {
    const c = $('#focus-scene');
    this.ctx = c.getContext('2d');
    this.kind = kind; this.t0 = performance.now();
    this.resize();
    this.seed();
    cancelAnimationFrame(this.raf);
    const loop = (now) => { this.draw((now - this.t0) / 1000); this.raf = requestAnimationFrame(loop); };
    this.raf = requestAnimationFrame(loop);
    $('#dlg-focus').dataset.scene = kind;
  },
  stop() { cancelAnimationFrame(this.raf); this.raf = 0; },
  resize() {
    const c = $('#focus-scene'), dpr = Math.min(devicePixelRatio || 1, 2);
    this.w = innerWidth; this.h = innerHeight;
    c.width = this.w * dpr; c.height = this.h * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  },
  seed() {
    const { w, h } = this, R = Math.random, n = this.reduced ? 0.3 : 1;
    const area = (w * h) / (390 * 844);
    if (this.kind === 'rain') this.parts = Array.from({ length: Math.round(170 * area * n) }, () => ({ x: R() * w, y: R() * h, l: 10 + R() * 18, v: 500 + R() * 500, z: 0.4 + R() * 0.6 }));
    else if (this.kind === 'forest') this.parts = Array.from({ length: Math.round(34 * n) }, () => ({ x: R() * w, y: h * (0.35 + R() * 0.6), r: 1.5 + R() * 2.2, p: R() * 6.28, s: 0.3 + R() * 0.7 }));
    else if (this.kind === 'sea') this.parts = Array.from({ length: Math.round(30 * n) }, () => ({ x: R() * w, y: h * (0.62 + R() * 0.36), l: 6 + R() * 22, p: R() * 6.28 }));
    else this.parts = Array.from({ length: Math.round(110 * area * n) }, () => ({ x: R() * w, y: R() * h, r: R() * 1.6 + 0.3, p: R() * 6.28, s: 0.5 + R() }));
    this.ripples = [];
  },
  grad(stops) { const g = this.ctx.createLinearGradient(0, 0, 0, this.h); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; },
  draw(t) {
    const { ctx, w, h } = this;
    const k = this.kind, P = this.progress;
    if (k === 'rain') {
      ctx.fillStyle = this.grad([[0, '#1b2440'], [1, '#2f3f63']]); ctx.fillRect(0, 0, w, h);
      // weiche Lichter hinter der Scheibe
      for (let i = 0; i < 5; i++) {
        const x = w * ((i * 0.23 + 0.1) % 1), y = h * (0.3 + 0.12 * Math.sin(i * 2.1));
        const g = ctx.createRadialGradient(x, y, 0, x, y, 120); g.addColorStop(0, `rgba(${i % 2 ? '255,190,120' : '140,180,255'},.18)`); g.addColorStop(1, 'transparent');
        ctx.fillStyle = g; ctx.fillRect(x - 120, y - 120, 240, 240);
      }
      ctx.strokeStyle = 'rgba(190,210,255,.5)'; ctx.lineCap = 'round';
      const dt = 1 / 60;
      for (const d of this.parts) {
        d.y += d.v * dt * d.z; d.x -= d.v * dt * 0.08 * d.z;
        if (d.y > h) { if (Math.random() < 0.25 && this.ripples.length < 40) this.ripples.push({ x: d.x, y: h - Math.random() * h * 0.18, r: 0, a: 0.5 }); d.y = -d.l; d.x = Math.random() * w * 1.1; }
        ctx.lineWidth = d.z * 1.4; ctx.globalAlpha = d.z;
        ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + d.l * 0.08, d.y - d.l); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      this.ripples = this.ripples.filter((r) => { r.r += 0.8; r.a -= 0.012; if (r.a <= 0) return false;
        ctx.strokeStyle = `rgba(190,210,255,${r.a})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r * 2, r.r * 0.6, 0, 0, 6.283); ctx.stroke(); return true; });
    } else if (k === 'forest') {
      ctx.fillStyle = this.grad([[0, '#0f2a24'], [0.55, '#1f4a35'], [1, '#0b1f18']]); ctx.fillRect(0, 0, w, h);
      // Lichtstrahlen
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4; i++) {
        const x = w * (0.15 + i * 0.25) + Math.sin(t * 0.2 + i) * 20;
        const g = ctx.createLinearGradient(x, 0, x + 120, h * 0.8); g.addColorStop(0, 'rgba(255,240,180,.10)'); g.addColorStop(1, 'transparent');
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 30, 0); ctx.lineTo(x + 30, 0); ctx.lineTo(x + 220, h); ctx.lineTo(x + 80, h); ctx.fill();
      }
      ctx.restore();
      // Baumreihen (hinten hell, vorne dunkel), wiegen sich leicht
      const rows = [['#2b5e45', 0.62, 70, 0.3], ['#1c4433', 0.74, 95, 0.55], ['#10291f', 0.88, 130, 1]];
      rows.forEach(([col, base, size, par], ri) => {
        ctx.fillStyle = col;
        for (let x = -size; x < w + size; x += size * 0.62) {
          const sway = Math.sin(t * 0.6 + x * 0.02 + ri) * 3 * par;
          const hh = size * (1.4 + 0.5 * Math.sin(x * 1.7 + ri * 3));
          const by = h * base;
          ctx.beginPath(); ctx.moveTo(x - size * 0.45, by); ctx.lineTo(x + sway, by - hh); ctx.lineTo(x + size * 0.45, by); ctx.fill();
        }
        ctx.fillRect(0, h * base - 1, w, h);
      });
      // Glühwürmchen
      for (const f of this.parts) {
        const x = f.x + Math.sin(t * f.s + f.p) * 30, y = f.y + Math.cos(t * f.s * 0.8 + f.p) * 20;
        const a = 0.35 + 0.65 * Math.max(0, Math.sin(t * 1.5 * f.s + f.p));
        const g = ctx.createRadialGradient(x, y, 0, x, y, f.r * 6); g.addColorStop(0, `rgba(230,255,150,${a})`); g.addColorStop(1, 'transparent');
        ctx.fillStyle = g; ctx.fillRect(x - f.r * 6, y - f.r * 6, f.r * 12, f.r * 12);
      }
    } else if (k === 'sea') {
      ctx.fillStyle = this.grad([[0, '#2b2f6b'], [0.38, '#c9668a'], [0.58, '#ffb27a'], [0.6, '#2c6e94'], [1, '#0f3554']]); ctx.fillRect(0, 0, w, h);
      // Sonne sinkt mit dem Fortschritt langsam
      const sy = h * (0.42 + P * 0.14), sx = w * 0.5;
      const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, 90); g.addColorStop(0, 'rgba(255,240,200,1)'); g.addColorStop(0.35, 'rgba(255,200,140,.9)'); g.addColorStop(1, 'rgba(255,170,120,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy, 90, 0, 6.283); ctx.fill();
      // Wellen
      const layers = [[0.6, '#2f7aa3', 8, 0.5], [0.68, '#24648b', 11, 0.8], [0.78, '#1a4f73', 14, 1.1], [0.9, '#123c5b', 18, 1.5]];
      layers.forEach(([base, col, amp, sp], i) => {
        ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, h);
        for (let x = 0; x <= w + 10; x += 10) ctx.lineTo(x, h * base + Math.sin(x * 0.012 + t * sp + i) * amp + Math.sin(x * 0.031 - t * sp * 0.7) * amp * 0.4);
        ctx.lineTo(w, h); ctx.fill();
      });
      // Glitzern auf dem Wasser
      for (const s of this.parts) {
        const a = Math.max(0, Math.sin(t * 2 + s.p)) * 0.7;
        ctx.strokeStyle = `rgba(255,225,180,${a})`; ctx.lineWidth = 2;
        const x = sx + (s.x - w / 2) * 0.35;
        ctx.beginPath(); ctx.moveTo(x - s.l / 2, s.y); ctx.lineTo(x + s.l / 2, s.y); ctx.stroke();
      }
    } else {
      // Stille / Rauschen: Nachthimmel mit Polarlicht
      ctx.fillStyle = this.grad([[0, '#120c2e'], [1, k === 'brown' ? '#2a1838' : '#24175a']]); ctx.fillRect(0, 0, w, h);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const cols = k === 'brown' ? ['rgba(255,140,90,.16)', 'rgba(200,90,160,.14)'] : ['rgba(90,255,200,.14)', 'rgba(140,110,255,.18)'];
      cols.forEach((c, i) => {
        ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, h * 0.2);
        for (let x = 0; x <= w; x += 12) ctx.lineTo(x, h * (0.22 + i * 0.08) + Math.sin(x * 0.006 + t * 0.35 + i * 2) * 60 + Math.sin(x * 0.017 - t * 0.5) * 18);
        ctx.lineTo(w, h * 0.65); ctx.lineTo(0, h * 0.65); ctx.fill();
      });
      ctx.restore();
      for (const s of this.parts) {
        const a = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * s.s + s.p));
        ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.beginPath(); ctx.arc(s.x, (s.y + t * 4 * s.s) % h, s.r, 0, 6.283); ctx.fill();
      }
    }
  },
};
window.addEventListener('resize', () => { if (FocusScene.raf) { FocusScene.resize(); FocusScene.seed(); } });

/* ---------- Fokus-Timer ---------- */
const FOCUS_OPTIONS = [{ min: 15, coins: 15 }, { min: 25, coins: 30 }, { min: 45, coins: 60 }];
const FOCUS_KEY = 'schulplaner.focus';
const dlgFocus = $('#dlg-focus');
let focusTick = null;
let focusRaf = 0;
function openFocusPicker() { showView('rewards'); }
function startFocus(min) {
  localStorage.setItem(FOCUS_KEY, JSON.stringify({ min, end: Date.now() + min * 60000 }));
  showFocus();
}
function showFocus() {
  let f;
  try { f = JSON.parse(localStorage.getItem(FOCUS_KEY)); } catch (e) { f = null; }
  if (!f) return;
  const opt = FOCUS_OPTIONS.find((o) => o.min === f.min) || { coins: 5 };
  $('#focus-label').textContent = `Fokus · ${f.min} Minuten`;
  $('#focus-reward').textContent = `Halte durch: +${opt.coins} 🪙`;
  if (!dlgFocus.open) {
    $('#focus-done').hidden = true;
    dlgFocus.classList.remove('done');
    dlgFocus.showModal();
    renderSoundPicker();
    const snd = localStorage.getItem(SOUND_KEY) || 'none';
    startSound(snd);
    FocusScene.start(snd);
  }
  clearInterval(focusTick); cancelAnimationFrame(focusRaf);
  const total = f.min * 60000;
  const R = 104, bar = $('#fr-bar'), head = $('#fr-head');
  // Ring flüssig füllen (60 Bilder pro Sekunde), Zeit jede Sekunde
  const smooth = () => {
    const left = Math.max(0, f.end - Date.now());
    const p = 1 - left / total;
    FocusScene.progress = p;
    bar.style.strokeDashoffset = String(1000 * (1 - p));
    const ang = p * 2 * Math.PI - Math.PI / 2;
    head.setAttribute('cx', (120 + R * Math.cos(ang)).toFixed(2));
    head.setAttribute('cy', (120 + R * Math.sin(ang)).toFixed(2));
    if (left > 0) focusRaf = requestAnimationFrame(smooth);
  };
  smooth();
  const tick = () => {
    const left = Math.max(0, f.end - Date.now());
    const m = Math.floor(left / 60000), s = Math.floor((left % 60000) / 1000);
    $('#focus-time').textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    const p = 1 - left / total;
    $('#focus-sub').textContent = p < 0.05 ? 'Handy weg, los geht\'s' : p < 0.5 ? 'Du bist im Flow' : p < 0.85 ? 'Mehr als die Hälfte geschafft' : 'Gleich geschafft!';
    if (left <= 0) {
      clearInterval(focusTick);
      localStorage.removeItem(FOCUS_KEY);
      state.rewards.focusMinutes += f.min;
      track('focusMin', f.min);
      // kurzer Jubel-Moment, dann schließen
      $('#focus-done-text').textContent = `${f.min} Minuten konzentriert · +${opt.coins} 🪙`;
      $('#focus-done').hidden = false;
      dlgFocus.classList.add('done');
      confetti?.(60); buzz?.([30, 60, 30, 60, 80]);
      setTimeout(() => {
        dlgFocus.close();
        earn(opt.coins, `${f.min} Min. Fokus geschafft`, 'focus');
        render();
      }, 2200);
    }
  };
  tick();
  focusTick = setInterval(tick, 1000);
}
setupDialog(dlgFocus, (action) => {
  if (action === 'stop') {
    clearInterval(focusTick);
    localStorage.removeItem(FOCUS_KEY);
    toast('Fokus abgebrochen');
    return;
  }
  return false; // Tippen daneben schließt nicht
});
dlgFocus.addEventListener('cancel', (e) => e.preventDefault());
// Läuft noch ein Timer (z. B. nach dem Neuladen)?
showFocus();


/* ---------- Pausen ---------- */
let pauseCtx = null;
const dlgPause = $('#dlg-pause');
function openPause(i, scope) {
  pauseCtx = { i };
  const f = $('form', dlgPause);
  $('#pause-title').textContent = `Pause nach der ${i + 1}. Stunde`;
  f.scope.replaceChildren(
    el('option', { value: 'all' }, 'Alle Tage'),
    ...Array.from({ length: state.settings.days }, (_, d) => el('option', { value: String(d) }, `Nur ${DAY_NAMES[d]}`)));
  f.scope.value = 'all'; f.scope.closest('label').hidden = true; // Pausen gelten immer für alle Tage
  const fillMinutes = () => {
    const sc = f.scope.value;
    f.minutes.value = gapAfter(sc === 'all' ? null : Number(sc), i);
    $('#pause-reset').hidden = sc === 'all' || !Object.keys(state.dayTimes).some((k) => k.startsWith(`${sc}-`));
    $('#pause-remove').hidden = Number(f.minutes.value) <= 0;
  };
  f.scope.onchange = fillMinutes;
  fillMinutes();
  dlgPause.showModal();
}
function shiftTime(t, delta) {
  return { start: fmtMinutes(toMinutes(t.start) + delta), end: fmtMinutes(toMinutes(t.end) + delta) };
}
setupDialog(dlgPause, (action, f) => {
  const { i } = pauseCtx;
  const sc = f.scope.value;
  if (action === 'reset' && sc !== 'all') {
    for (const k of Object.keys(state.dayTimes)) if (k.startsWith(`${sc}-`)) delete state.dayTimes[k];
    save(); render(); toast(`${DAY_NAMES[Number(sc)]} hat wieder die normalen Zeiten`);
    return;
  }
  if (action === 'remove') {
    // Pause gibt es nicht: die Stunde davor geht bis zum Beginn der nächsten. Die Zeiten danach bleiben, wie du sie eingestellt hast.
    if (sc === 'all') {
      state.periods[i] = { ...state.periods[i], end: state.periods[i + 1].start };
      for (let d = 0; d < 7; d++) { const k = `${d}-${i}`; if (state.dayTimes[k]) state.dayTimes[k] = { ...state.dayTimes[k], end: periodTime(d, i + 1).start }; }
    } else {
      const d = Number(sc), t = { ...periodTime(d, i), end: periodTime(d, i + 1).start }, def = state.periods[i];
      if (t.start === def.start && t.end === def.end) delete state.dayTimes[`${d}-${i}`]; else state.dayTimes[`${d}-${i}`] = t;
    }
    save(); render();
    setTimeout(() => toast(`Pause entfernt. Die ${i + 1}. Stunde geht jetzt direkt bis ${(sc === 'all' ? state.periods[i] : periodTime(Number(sc), i)).end}, die Zeiten danach bleiben gleich.`), 50);
    return;
  }
  if (action !== 'save') return;
  const want = Math.max(0, Math.round(Number(f.minutes.value) || 0));
  if (sc === 'all') {
    const delta = want - gapAfter(null, i);
    if (!delta) return;
    for (let j = i + 1; j < state.periods.length; j++) {
      state.periods[j] = shiftTime(state.periods[j], delta);
      // eigene Tageszeiten mitverschieben
      for (let d = 0; d < 7; d++) {
        const k = `${d}-${j}`;
        if (state.dayTimes[k]) state.dayTimes[k] = shiftTime(state.dayTimes[k], delta);
      }
    }
  } else {
    const d = Number(sc);
    const delta = want - gapAfter(d, i);
    if (!delta) return;
    for (let j = i + 1; j < state.periods.length; j++) {
      const t = shiftTime(periodTime(d, j), delta);
      const def = state.periods[j];
      if (t.start === def.start && t.end === def.end) delete state.dayTimes[`${d}-${j}`];
      else state.dayTimes[`${d}-${j}`] = t;
    }
  }
  save(); render();
});


/* ---------- Noten: Diagramme und Motivation ---------- */
function escapeHtml(t) {
  return String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
// besser = größer (Noten: 1 ist gut, Punkte: 15 ist gut)
function goodness(n, scale) {
  return scale === 'punkte' ? n / 15 : (6 - n) / 5;
}

// Mini-Diagramm in jeder Fach-Karte: Verlauf (geglättet), Punkte, Durchschnittslinie
function subjectMiniChart(grades, scale, color, avg) {
  if (!grades.length) return '';
  const W = 320, H = 92, L = 18, R = 46, T = 10, B = 10;
  const pts = grades.slice().sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  const x = (i) => (pts.length === 1 ? L + (W - L - R) / 2 : L + (i * (W - L - R)) / (pts.length - 1));
  const y = (n) => T + (1 - goodness(n, scale)) * (H - T - B);
  const ticks = scale === 'punkte' ? [15, 10, 5, 0] : [1, 2, 3, 4, 5, 6];
  const id = 'mc' + uid();
  let svg = `<svg viewBox="0 0 ${W} ${H}" class="mini-chart" role="img" aria-label="Notenverlauf">`;
  svg += `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${color}" stop-opacity=".28"/><stop offset="100%" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>`;
  for (const t of ticks) svg += `<line x1="${L}" x2="${W - R + 6}" y1="${y(t)}" y2="${y(t)}" class="mc-grid"/><text x="${L - 6}" y="${y(t) + 3}" class="mc-axis" text-anchor="end">${t}</text>`;
  const P = pts.map((g, i) => [x(i), y(gradeNumber(g))]);
  if (P.length > 1) {
    // weiche Kurve (Catmull-Rom)
    let d = `M${P[0][0].toFixed(1)},${P[0][1].toFixed(1)}`;
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      const clampY = (v) => Math.min(H - B, Math.max(T, v));
      d += ` C${c1[0].toFixed(1)},${clampY(c1[1]).toFixed(1)} ${c2[0].toFixed(1)},${clampY(c2[1]).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
    }
    svg += `<path d="${d} L${P[P.length - 1][0].toFixed(1)},${H - B} L${P[0][0].toFixed(1)},${H - B} Z" fill="url(#${id})"/>`;
    svg += `<path class="g-line" pathLength="1" d="${d}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round"/>`;
  }
  if (avg != null) {
    const ay = y(avg);
    svg += `<line x1="${L}" x2="${W - R + 6}" y1="${ay}" y2="${ay}" class="mc-avg"/><text x="${W - R + 10}" y="${ay + 4}" class="mc-avg-label">Ø ${fmtAvg(avg, scale)}</text>`;
  }
  P.forEach(([cx, cy], i) => {
    const g = pts[i];
    const tip = `${g.value} · ${g.kind === 'schriftlich' ? 'schriftlich' : 'mündlich'}${g.label ? ' · ' + g.label : ''} · ${formatDate(g.date, false)}`;
    svg += `<g><title>${escapeHtml(tip)}</title><circle cx="${cx}" cy="${cy}" r="12" fill="transparent"/>` + (g.kind === 'schriftlich'
      ? `<circle cx="${cx}" cy="${cy}" r="4.5" fill="${color}" stroke="var(--card)" stroke-width="2"/>`
      : `<circle cx="${cx}" cy="${cy}" r="4" fill="var(--card)" stroke="${color}" stroke-width="2"/>`) + '</g>';
  });
  return svg + '</svg>';
}

// Verlauf eines Fachs als Liniendiagramm (gute Noten oben)
function gradeLineChart(grades, scale, color) {
  if (grades.length < 1) return '';
  const W = 440, H = 170, L = 30, R = 12, T = 12, B = 26;
  const pts = grades.slice().sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  const x = (i) => (pts.length === 1 ? L + (W - L - R) / 2 : L + (i * (W - L - R)) / (pts.length - 1));
  const y = (n) => T + (1 - goodness(n, scale)) * (H - T - B);
  const ticks = scale === 'punkte' ? [0, 5, 10, 15] : [1, 2, 3, 4, 5, 6];
  let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Notenverlauf">`;
  for (const t of ticks) {
    svg += `<line x1="${L}" x2="${W - R}" y1="${y(t)}" y2="${y(t)}" class="grid"/>`;
    svg += `<text x="${L - 8}" y="${y(t) + 4}" class="axis" text-anchor="end">${t}</text>`;
  }
  const line = pts.map((g, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(gradeNumber(g)).toFixed(1)}`).join(' ');
  if (pts.length > 1) {
    const gid = 'lg' + uid();
    svg += `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${color}" stop-opacity=".32"/><stop offset="100%" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>`;
    svg += `<path class="g-area" d="${line} L${x(pts.length - 1).toFixed(1)},${H - B} L${x(0).toFixed(1)},${H - B} Z" fill="url(#${gid})"/>`;
    svg += `<path class="g-line" pathLength="1" d="${line}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
  }
  pts.forEach((g, i) => {
    const cx = x(i), cy = y(gradeNumber(g));
    const tip = `${g.value} · ${g.kind === 'schriftlich' ? 'schriftlich' : 'mündlich'}${g.label ? ' · ' + g.label : ''} · ${formatDate(g.date, false)}`;
    // schriftlich = gefüllter Punkt, mündlich = Ring
    svg += `<g class="pt"><title>${escapeHtml(tip)}</title><circle cx="${cx}" cy="${cy}" r="14" fill="transparent"/>` +
      (g.kind === 'schriftlich'
        ? `<circle cx="${cx}" cy="${cy}" r="5" fill="${color}" stroke="var(--card)" stroke-width="2"/>`
        : `<circle cx="${cx}" cy="${cy}" r="4.5" fill="var(--card)" stroke="${color}" stroke-width="2"/>`) + '</g>';
    if (pts.length <= 12) svg += `<text x="${cx}" y="${H - 8}" class="axis" text-anchor="middle">${escapeHtml(String(g.value))}</text>`;
  });
  svg += '</svg>';
  return svg + '<div class="g-legend small muted"><span class="lg-dot filled"></span>schriftlich <span class="lg-dot ring"></span>mündlich · gute Noten oben</div>';
}

// Fächer-Vergleich als Balken (länger = besser)
function gradeBars(avgs, scale) {
  const rows = avgs.filter((a) => a.avg != null).sort((a, b) => goodness(b.avg, scale) - goodness(a.avg, scale));
  if (!rows.length) return '<p class="muted small">Sobald du Noten einträgst, siehst du hier, wo du stark bist.</p>';
  return '<div class="bars">' + rows.map((a) => {
    const w = Math.max(4, goodness(a.avg, scale) * 100);
    return `<div class="bar-row" title="${escapeHtml(a.name)}: ${fmtAvg(a.avg, scale)}">
      <span class="bar-name">${escapeHtml(a.name)}</span>
      <span class="bar-track"><span class="bar" style="width:${w}%;background:${subjectColor(a.name)}"></span></span>
      <b class="bar-val">${fmtAvg(a.avg, scale)}</b></div>`;
  }).join('') + '</div>';
}

// Ein motivierender Satz, passend zur Lage
function motivation(grades, avg, scale) {
  if (!grades.length) return 'Trag deine erste Note ein, dann siehst du hier deinen Verlauf. 📈';
  const sorted = grades.slice().sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  const last = gradeNumber(sorted[sorted.length - 1]);
  const prev = sorted.length > 1 ? mean(sorted.slice(0, -1).map(gradeNumber)) : null;
  const g = goodness(avg, scale);
  if (prev != null && goodness(last, scale) > goodness(prev, scale) + 0.03) return 'Stark! Deine letzte Note ist besser als dein bisheriger Schnitt. Weiter so! 💪';
  if (prev != null && goodness(last, scale) < goodness(prev, scale) - 0.1) return 'Eine schwächere Note passiert jedem. Mit ein paar Fokus-Runden holst du das wieder rein! 🚀';
  if (g >= 0.8) return 'Richtig gut! Du gehörst hier zu den Besten. 🌟';
  if (g >= 0.6) return 'Solide Leistung! Mit etwas Übung ist noch mehr drin. 👍';
  if (g >= 0.4) return 'Du bist auf dem Weg. Kleine Schritte jeden Tag machen den Unterschied. 🌱';
  return 'Nicht aufgeben! Frag nach, übe mit dem Fokus-Timer, und die nächste Note wird besser. 💡';
}


/* ---------- Meine Schrift: getippter Text in eigener Handschrift ---------- */
// Jedes Zeichen wird als Striche gespeichert (Punkte von 0 bis 1 im Feld).
// Im Feld: Grundlinie bei 0.72, Höhe kleiner Buchstaben bei 0.45, Oberlänge bei 0.18.
const GLYPH_CHARS = [
  ...'abcdefghijklmnopqrstuvwxyz', ...'äöüß',
  ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ', ...'ÄÖÜ',
  ...'0123456789', ...'.,!?-:;()"\'+=/%',
];
const BASE = 0.72, XH = 0.45, ASC = 0.18;
let capIndex = 0;
let capStrokes = [];
let fontMode = 'write';

function glyphs() { return state.font.glyphs; }

/* --- Aufnehmen --- */
const capCanvas = $('#cap-canvas');
function drawCapGuides(ctx, w, h) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, h);
  const line = (y, color, dash) => {
    ctx.beginPath(); ctx.setLineDash(dash || []); ctx.strokeStyle = color; ctx.lineWidth = 2;
    ctx.moveTo(0, y * h); ctx.lineTo(w, y * h); ctx.stroke(); ctx.setLineDash([]);
  };
  line(ASC, '#e5e7eb', [8, 8]);
  line(XH, '#cbd5e1', [10, 8]);
  line(BASE, '#3b82f6');
  line(0.9, '#e5e7eb', [8, 8]);
}
function drawStrokes(ctx, strokes, map, width, color) {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const s of strokes) {
    if (!s.length) continue;
    if (s.length > 2 && s[0].length > 2) {
      // mit Druckstärke: Stück für Stück mit wechselnder Dicke
      const m = s.map(map);
      for (let i = 1; i < s.length; i++) {
        const pr = ((s[i - 1][2] || 0.5) + (s[i][2] || 0.5)) / 2;
        ctx.lineWidth = width * (0.45 + pr * 1.1);
        ctx.beginPath();
        const a = i > 1 ? [(m[i - 2][0] + m[i - 1][0]) / 2, (m[i - 2][1] + m[i - 1][1]) / 2] : m[0];
        const b = i < s.length - 1 ? [(m[i - 1][0] + m[i][0]) / 2, (m[i - 1][1] + m[i][1]) / 2] : m[i];
        ctx.moveTo(a[0], a[1]);
        ctx.quadraticCurveTo(m[i - 1][0], m[i - 1][1], b[0], b[1]);
        if (i === s.length - 1) ctx.lineTo(m[i][0], m[i][1]);
        ctx.stroke();
      }
      ctx.lineWidth = width;
      continue;
    }
    ctx.beginPath();
    const [x0, y0] = map(s[0]);
    ctx.moveTo(x0, y0);
    if (s.length === 1) { ctx.lineTo(x0 + 0.1, y0 + 0.1); }
    for (let i = 1; i < s.length; i++) {
      const [x1, y1] = map(s[i]);
      if (i < s.length - 1) {
        const [x2, y2] = map(s[i + 1]);
        ctx.quadraticCurveTo(x1, y1, (x1 + x2) / 2, (y1 + y2) / 2);
      } else ctx.lineTo(x1, y1);
    }
    ctx.stroke();
  }
}
function redrawCapture() {
  const ctx = capCanvas.getContext('2d');
  const w = capCanvas.width, h = capCanvas.height;
  drawCapGuides(ctx, w, h);
  drawStrokes(ctx, capStrokes, ([x, y]) => [x * w, y * h], w * 0.018, '#111');
}
function capPoint(e) {
  const r = capCanvas.getBoundingClientRect();
  const pt = [Math.round(((e.clientX - r.left) / r.width) * 1000) / 1000, Math.round(((e.clientY - r.top) / r.height) * 1000) / 1000];
  // Apple Pencil: Druckstärke mitspeichern (dicker, wenn man fester drückt)
  if (e.pointerType === 'pen' && e.pressure > 0) pt.push(Math.round(e.pressure * 100) / 100);
  return pt;
}
let capDrawing = false;
capCanvas.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  capCanvas.setPointerCapture(e.pointerId);
  capDrawing = true;
  capStrokes.push([capPoint(e)]);
  redrawCapture();
});
capCanvas.addEventListener('pointermove', (e) => {
  if (!capDrawing) return;
  const s = capStrokes[capStrokes.length - 1];
  const p = capPoint(e);
  const last = s[s.length - 1];
  if (Math.hypot(p[0] - last[0], p[1] - last[1]) > 0.008) { s.push(p); redrawCapture(); }
});
const capEnd = () => { if (capDrawing) { capDrawing = false; storeCapture(); } };
capCanvas.addEventListener('pointerup', capEnd);
capCanvas.addEventListener('pointercancel', capEnd);

// Jedes Zeichen kann mehrmals geschrieben werden: "strokes" (1.), "alt" (2.) und "more" (3. bis 5.).
// 2 Versionen sind empfohlen, je mehr, desto echter wirkt die Schrift.
const GLYPH_MAX_VARIANTS = 5, GLYPH_RECOMMENDED = 2;
let capVariant = 0;
function variantsOf(g) {
  if (!g) return [];
  return [g.strokes, g.alt, ...(Array.isArray(g.more) ? g.more : [])].filter((v) => Array.isArray(v) && v.length);
}
function capProgressText() {
  const ready = GLYPH_CHARS.filter((c) => variantsOf(glyphs()[c]).length >= GLYPH_RECOMMENDED).length;
  const extra = GLYPH_CHARS.filter((c) => variantsOf(glyphs()[c]).length > GLYPH_RECOMMENDED).length;
  return `${ready} von ${GLYPH_CHARS.length} Zeichen mindestens ${GLYPH_RECOMMENDED}× geschrieben${extra ? ` · ${extra} mit Extra-Versionen` : ''}`;
}
function setVariants(ch, vs) {
  vs = vs.filter((v) => Array.isArray(v) && v.length).slice(0, GLYPH_MAX_VARIANTS);
  if (!vs.length) { delete state.font.glyphs[ch]; return; }
  const g = { strokes: vs[0] };
  if (vs[1]) g.alt = vs[1];
  if (vs.length > 2) g.more = vs.slice(2);
  state.font.glyphs[ch] = g;
}
function storeCapture() {
  const ch = GLYPH_CHARS[capIndex];
  const vs = variantsOf(glyphs()[ch]);
  if (capStrokes.length) vs[capVariant] = capStrokes; else vs.splice(capVariant, 1);
  // Lücken schließen (leere Versionen rücken nach)
  const clean = vs.filter((v) => Array.isArray(v) && v.length);
  if (capVariant > clean.length) capVariant = clean.length;
  setVariants(ch, clean);
  save();
  renderGlyphGrid();
  renderCapVariants();
  $('#cap-progress').textContent = capProgressText();
}
function capVariantText(v, n) {
  if (v === 0) return '1. Mal';
  if (v === 1) return '2. Mal – schreib es ruhig etwas anders';
  return `${v + 1}. Mal – Extra-Version, macht die Schrift noch echter`;
}
// Knöpfe 1, 2, 3 … und „+“ für eine weitere Version
function renderCapVariants() {
  const box = $('#cap-variants'); if (!box) return;
  const n = variantsOf(glyphs()[GLYPH_CHARS[capIndex]]).length;
  const slots = Math.max(GLYPH_RECOMMENDED, Math.min(GLYPH_MAX_VARIANTS, Math.max(n, capVariant + 1)));
  const btns = [];
  for (let i = 0; i < slots; i++) {
    btns.push(el('button', { class: `cap-v ${i === capVariant ? 'active' : ''} ${i < n ? 'done' : ''} ${i >= GLYPH_RECOMMENDED ? 'extra' : ''}`, 'aria-label': `${i + 1}. Version`, onclick: () => selectGlyph(capIndex, i) }, i < n ? `${i + 1} ✓` : String(i + 1)));
  }
  if (slots < GLYPH_MAX_VARIANTS && n >= slots) btns.push(el('button', { class: 'cap-v add', 'aria-label': 'Weitere Version schreiben', onclick: () => selectGlyph(capIndex, n) }, '+ noch eine'));
  box.replaceChildren(...btns);
}
function selectGlyph(i, v = 0) {
  capIndex = (i + GLYPH_CHARS.length) % GLYPH_CHARS.length;
  const vs = variantsOf(glyphs()[GLYPH_CHARS[capIndex]]);
  capVariant = Math.max(0, Math.min(v, vs.length, GLYPH_MAX_VARIANTS - 1));
  const src = vs[capVariant];
  capStrokes = src ? src.map((s) => s.slice()) : [];
  $('#cap-char').textContent = GLYPH_CHARS[capIndex];
  $('#cap-variant').textContent = capVariantText(capVariant, vs.length);
  $('#cap-progress').textContent = capProgressText();
  redrawCapture();
  renderGlyphGrid();
  renderCapVariants();
}
// Weiter: erst bis zur 2. Version (bzw. zur nächsten schon geschriebenen), dann nächstes Zeichen
$('#cap-next').addEventListener('click', () => {
  const n = variantsOf(glyphs()[GLYPH_CHARS[capIndex]]).length;
  const last = Math.max(GLYPH_RECOMMENDED, n) - 1;
  if (capVariant < last) selectGlyph(capIndex, capVariant + 1); else selectGlyph(capIndex + 1, 0);
});
$('#cap-prev').addEventListener('click', () => {
  if (capVariant > 0) { selectGlyph(capIndex, capVariant - 1); return; }
  const pi = (capIndex - 1 + GLYPH_CHARS.length) % GLYPH_CHARS.length;
  selectGlyph(pi, Math.max(GLYPH_RECOMMENDED, variantsOf(glyphs()[GLYPH_CHARS[pi]]).length) - 1);
});
$('#cap-clear').addEventListener('click', () => { capStrokes = []; storeCapture(); redrawCapture(); });

function renderGlyphGrid() {
  $('#glyph-grid').replaceChildren(...GLYPH_CHARS.map((ch, i) => {
    const vs = variantsOf(glyphs()[ch]);
    const b = el('button', { class: `glyph-cell ${vs.length ? 'has' : ''} ${vs.length >= GLYPH_RECOMMENDED ? 'both' : ''} ${vs.length > GLYPH_RECOMMENDED ? 'extra' : ''} ${i === capIndex ? 'active' : ''}`, onclick: () => selectGlyph(i, vs.length === 1 ? 1 : 0), 'aria-label': `Zeichen ${ch}` });
    if (vs.length) {
      const c = document.createElement('canvas');
      c.width = 80; c.height = 80;
      drawStrokes(c.getContext('2d'), vs[0], ([x, y]) => [x * 80, y * 80], 2.4, '#111');
      b.append(c, el('span', { class: 'v-count' }, vs.length > GLYPH_RECOMMENDED ? `${vs.length}★` : `${vs.length}/${GLYPH_RECOMMENDED}`));
    } else b.append(el('span', {}, ch));
    return b;
  }));
}

/* --- Text setzen --- */
// Breite eines Zeichens aus seinen Strichen
function glyphBox(strokes) {
  let min = 1, max = 0;
  for (const s of strokes) for (const [x] of s) { if (x < min) min = x; if (x > max) max = x; }
  if (max < min) { min = 0.4; max = 0.6; }
  return { min, max, w: max - min };
}
// kleiner Zufall, damit gleiche Buchstaben nicht identisch aussehen (immer gleich pro Text)
function seeded(n) {
  let x = Math.sin(n * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}
// Satzzeichen stehen enger am Buchstaben davor, so wie man es von Hand schreibt
const TIGHT_BEFORE = new Set([...'.,;:!?)%"\'']);
const TIGHT_AFTER = new Set([...'("\'']);
function layoutText(text, size, maxWidth, ctxFallback) {
  // size = Höhe eines Feldes in Pixeln
  const o = typeof fontOpts === 'function' ? fontOpts() : FONT_DEFAULTS;
  const spacing = (o.gap ?? 6) / 100;
  const gap = size * spacing, space = size * (0.22 + spacing * 0.6) * (o.word ?? 1);
  const v = o.vary ?? 1;
  const lines = [];
  const lastVariant = {}, useCount = {};
  let k = 0; // Zähler für die Auswahl der Variante
  for (const para of text.split('\n')) {
    let line = [], lineW = 0;
    const words = para.split(/ +/);
    for (const word of words) {
      const chars = [...word].map((ch) => {
        const vs = variantsOf(glyphs()[ch] || glyphs()[ch.toLowerCase()]);
        k++;
        if (vs.length) {
          // Version wählen: nie zweimal hintereinander dieselbe, und alle Versionen kommen etwa gleich oft dran
          const prev = lastVariant[ch], cnt = (useCount[ch] = useCount[ch] || vs.map(() => 0));
          let vi = 0;
          if (vs.length > 1) {
            const cand = vs.map((_, i) => i).filter((i) => i !== prev);
            const minC = Math.min(...cand.map((i) => cnt[i]));
            const pool = cand.filter((i) => cnt[i] <= minC + 1);
            vi = pool[Math.floor(seeded(k * 3 + 1) * pool.length) % pool.length];
          }
          lastVariant[ch] = vi; cnt[vi] = (cnt[vi] || 0) + 1;
          const strokes = vs[vi];
          const b = glyphBox(strokes);
          // jedes Mal minimal andere Breite und Abstand
          const ws = 1 + (seeded(k * 7 + 5) - 0.5) * 0.08 * v;
          return { ch, g: { strokes }, b, ws, w: b.w * size * ws + gap * (1 + (seeded(k * 11 + 3) - 0.5) * 0.5 * v) };
        }
        ctxFallback.font = `${size * 0.5}px "Segoe Print", "Bradley Hand", "Noteworthy", cursive`;
        return { ch, w: ctxFallback.measureText(ch).width + gap };
      });
      // Satzzeichen enger setzen
      for (let i = 0; i < chars.length; i++) {
        if (i + 1 < chars.length && TIGHT_BEFORE.has(chars[i + 1].ch)) chars[i].w -= gap * 0.6;
        if (TIGHT_AFTER.has(chars[i].ch)) chars[i].w -= gap * 0.5;
        chars[i].w = Math.max(chars[i].w, size * 0.04);
      }
      const wordW = chars.reduce((a, c) => a + c.w, 0);
      const sp = space * (1 + (seeded(k * 13 + 7) - 0.5) * 0.3 * v); // Wortabstand schwankt leicht
      if (line.length && lineW + sp + wordW > maxWidth) { lines.push(line); line = []; lineW = 0; }
      if (line.length) lineW += sp;
      line.push({ chars, x: lineW });
      lineW += wordW;
    }
    lines.push(line);
  }
  return lines;
}

/* --- Meine Schrift: echte Größe in mm, A4-Seiten, PDF --- */
const MM = 96 / 25.4; // Pixel pro Millimeter (bei 96 dpi)
const PAPER_SIZES = { a4: { w: 210, h: 297, pt: [595.28, 841.89] }, card: { w: 148, h: 105, pt: [419.53, 297.64] } };
const PEN_COLORS = [
  ['#2747c9', 'Königsblau'], ['#1b1b1f', 'Schwarz'], ['#5d6169', 'Bleistift'], ['#0f7b86', 'Türkis'],
  ['#1e7a4e', 'Grün'], ['#6b3fc9', 'Lila'], ['#c2185b', 'Pink'], ['#c62828', 'Rot'],
];
const FONT_DEFAULTS = { paper: 'lined', color: '#2747c9', size: 9, slant: 0, gap: 6, weight: 1, vary: 1, scale: 1, word: 1 };
function fontOpts() {
  state.settings.font = { ...FONT_DEFAULTS, ...(state.settings.font || {}) };
  return state.settings.font;
}
function setFontOpt(k, v) { fontOpts()[k] = v; save(); }

// Seiten-Maße in Pixeln (logisch); Karteikarte = A6 quer
function pageGeom(paper) {
  const sz = paper === 'card' ? PAPER_SIZES.card : PAPER_SIZES.a4;
  const lineH = fontOpts().size * MM;
  return {
    w: sz.w * MM, h: sz.h * MM, pt: sz.pt, lineH, size: (lineH / 0.75) * (fontOpts().scale || 1),
    left: (paper === 'lined' ? 22 : paper === 'card' ? 10 : 15) * MM,
    right: (paper === 'card' ? 10 : 15) * MM,
    top: (paper === 'card' ? 16 : 15) * MM,
    bottom: (paper === 'card' ? 6 : 15) * MM,
  };
}
function drawPaper(ctx, g, paper) {
  const { w, h, lineH, top, left } = g;
  ctx.fillStyle = paper === 'card' ? '#fffdf6' : '#ffffff';
  ctx.fillRect(0, 0, w, h);
  if (paper === 'lined' || paper === 'card') {
    ctx.strokeStyle = paper === 'card' ? '#b9d3f7' : '#bcc8f2'; ctx.lineWidth = 1;
    for (let y = top + lineH * BASE; y < h - 4; y += lineH) { ctx.beginPath(); ctx.moveTo(paper === 'card' ? 0 : 0, y); ctx.lineTo(w, y); ctx.stroke(); }
    ctx.strokeStyle = '#f19999'; ctx.lineWidth = 1.4;
    ctx.beginPath();
    if (paper === 'card') { ctx.moveTo(0, top * 0.7); ctx.lineTo(w, top * 0.7); }
    else { ctx.moveTo(left - 4 * MM, 0); ctx.lineTo(left - 4 * MM, h); }
    ctx.stroke();
  } else if (paper === 'grid') {
    const step = 5 * MM; // echte 5-mm-Kästchen
    ctx.strokeStyle = '#d5deec'; ctx.lineWidth = 0.8;
    for (let x = step / 2; x < w; x += step) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = step / 2; y < h; y += step) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  }
}
const FALLBACK_FONT = '"Segoe Print", "Bradley Hand", "Noteworthy", "Comic Sans MS", cursive';
// Text in Seiten aufteilen
function fontPagesLayout() {
  const o = fontOpts();
  const g = pageGeom(o.paper);
  const measure = document.createElement('canvas').getContext('2d');
  const text = $('#font-text').value || (Object.keys(glyphs()).length ? 'Hallo! Das ist meine Handschrift.' : 'Hallo! So sieht dein Text aus. Nimm unter „Buchstaben aufnehmen“ deine eigene Schrift auf.');
  const lines = layoutText(text, g.size, g.w - g.left - g.right, measure);
  const per = Math.max(1, Math.floor((g.h - g.top - g.bottom) / g.lineH));
  const pages = [];
  for (let i = 0; i < lines.length; i += per) pages.push(lines.slice(i, i + per));
  if (!pages.length) pages.push([]);
  return { g, pages, o };
}
// Eine Seite zeichnen; k = Auflösung (Pixel pro logischem Pixel)
function paintFontPage(canvas, g, lines, o, k, pageNo) {
  canvas.width = Math.round(g.w * k); canvas.height = Math.round(g.h * k);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(k, 0, 0, k, 0, 0);
  drawPaper(ctx, g, o.paper);
  const size = g.size;
  const slant = Math.tan((o.slant * Math.PI) / 180);
  const width = Math.max(0.9, size * 0.02) * o.weight;
  const v = o.vary; // wie stark die Schrift natürlich schwankt (0 = exakt gleich)
  const lineW = g.w - g.left - g.right;
  let n = pageNo * 10007;
  lines.forEach((line, li) => {
    const boxTop = g.top + li * g.lineH + g.lineH * BASE - size * BASE; // Grundlinie auf die Linie
    const drift = (seeded(li * 13 + pageNo * 31 + 3) - 0.5) * size * 0.035 * v; // Zeile läuft leicht schräg
    for (const word of line) {
      let x = g.left + word.x;
      ctx.globalAlpha = 1 - seeded(n + 91) * 0.1 * v; // Tinte mal etwas heller
      for (const c of word.chars) {
        n++;
        const jy = (seeded(n) - 0.5) * size * 0.03 * v + drift * ((x - g.left) / lineW);
        const jx = (seeded(n + 3) - 0.5) * size * 0.02 * v;
        const rot = (seeded(n + 7) - 0.5) * 0.06 * v;
        const sc = 1 + (seeded(n + 11) - 0.5) * 0.08 * v; // mal etwas größer, mal kleiner
        const ph = seeded(n + 17) * 6.28, amp = size * 0.006 * v;
        // sanfte Verformung: jeder Buchstabe ist minimal anders, auch wenn es nur 2 Versionen gibt
        const ph2 = seeded(n + 29) * 6.28, ph3 = seeded(n + 31) * 6.28, amp2 = size * 0.012 * v;
        const shear = (seeded(n + 37) - 0.5) * 0.06 * v, ws = c.ws || 1;
        const baseY = boxTop + BASE * size;
        if (c.g) {
          const ox = x - c.b.min * size * ws + jx;
          const cx = x + (c.b.w * size * ws) / 2;
          drawStrokes(ctx, c.g.strokes, ([px, py]) => {
            // leichtes Zittern wie mit echter Hand + langsame Verformung über den ganzen Buchstaben
            const wx = Math.sin(py * 9 + ph) * amp + Math.sin(py * 3.1 + ph2) * amp2, wy = Math.cos(px * 7 + ph) * amp + Math.sin(px * 2.7 + ph3) * amp2 * 0.7;
            const X = ox + px * size * ws + (BASE - py) * size * (slant + shear) + wx, Y = boxTop + py * size + wy;
            const dx = (X - cx) * sc, dy = (Y - baseY) * sc;
            return [cx + dx * Math.cos(rot) - dy * Math.sin(rot), baseY + jy + dx * Math.sin(rot) + dy * Math.cos(rot)];
          }, width * (1 + (seeded(n + 23) - 0.5) * 0.15 * v), o.color);
        } else {
          ctx.save();
          ctx.translate(x, baseY + jy);
          ctx.transform(1, 0, -slant, 1, 0, 0); // Neigung auch für die Ersatzschrift
          ctx.fillStyle = o.color;
          ctx.font = `${o.weight > 1.3 ? 'bold ' : ''}${size * 0.5}px ${FALLBACK_FONT}`;
          ctx.fillText(c.ch, 0, 0);
          ctx.restore();
        }
        x += c.w;
      }
    }
  });
  ctx.globalAlpha = 1;
  return canvas;
}
function renderHandwriting() {
  const wrap = $('#font-pages-wrap');
  if (!wrap) return;
  const { g, pages, o } = fontPagesLayout();
  const dispW = Math.min(wrap.clientWidth || 700, g.w);
  const k = (dispW / g.w) * Math.min(window.devicePixelRatio || 1, 2);
  const canvases = pages.map((lines, i) => {
    const c = paintFontPage(document.createElement('canvas'), g, lines, o, k, i);
    c.className = 'paper'; c.style.width = `${dispW}px`;
    return c;
  });
  wrap.replaceChildren(...canvases);
  $('#font-pages').textContent = `${o.paper === 'card' ? 'Karteikarte (A6)' : 'A4'} · ${pages.length} ${pages.length === 1 ? (o.paper === 'card' ? 'Karte' : 'Seite') : (o.paper === 'card' ? 'Karten' : 'Seiten')} · so groß wie auf echtem Papier`;
  // Werte neben den Reglern
  $('#font-size-out').textContent = `${String(o.size).replace('.', ',')} mm${o.size >= 8 && o.size <= 10 ? ' · wie im Schulheft' : ''}`;
  $('#font-slant-out').textContent = o.slant === 0 ? 'gerade' : `${o.slant > 0 ? 'nach rechts' : 'nach links'} ${Math.abs(o.slant)}°`;
  $('#font-gap-out').textContent = `${o.gap <= 3 ? 'eng' : o.gap <= 9 ? 'normal' : 'weit'} · ${o.gap}`;
  if ($('#font-scale-out')) $('#font-scale-out').textContent = `${Math.round(o.scale * 100)} %${o.scale === 1 ? ' · passt in die Zeile' : o.scale < 1 ? ' · kleiner' : ' · größer'}`;
  if ($('#font-word-out')) $('#font-word-out').textContent = `${Math.round(o.word * 100)} %${o.word < 0.8 ? ' · eng' : o.word > 1.3 ? ' · weit' : ' · normal'}`;
  $('#font-vary-out').textContent = o.vary < 0.3 ? 'wie gedruckt' : o.vary <= 1.2 ? 'natürlich' : 'locker';
  $('#font-weight-out').textContent = o.weight < 0.8 ? 'fein' : o.weight <= 1.2 ? 'normal' : o.weight <= 1.6 ? 'kräftig' : 'Filzstift';
}
function syncFontControls() {
  const o = fontOpts();
  $('#font-size').value = o.size; $('#font-slant').value = o.slant; $('#font-gap').value = o.gap; $('#font-weight').value = o.weight; $('#font-vary').value = o.vary;
  if ($('#font-scale')) $('#font-scale').value = o.scale; if ($('#font-word')) $('#font-word').value = o.word;
  $$('#font-paper button').forEach((x) => x.classList.toggle('active', x.dataset.paper === o.paper));
  const box = $('#font-colors');
  box.replaceChildren(...PEN_COLORS.map(([c, name]) => el('button', {
    class: c === o.color ? 'active' : '', style: `--ink:${c}`, 'aria-label': name, title: name,
    onclick: () => { setFontOpt('color', c); buzz?.(6); syncFontControls(); renderHandwriting(); },
  })));
  $('#font-color-name').textContent = (PEN_COLORS.find(([c]) => c === o.color) || [0, 'Eigene Farbe'])[1];
}

function renderFont() {
  $$('#font-mode button').forEach((b) => b.classList.toggle('active', b.dataset.mode === fontMode));
  $('#font-write').hidden = fontMode !== 'write';
  $('#font-letters').hidden = fontMode !== 'letters';
  const done = GLYPH_CHARS.filter((c) => glyphs()[c]).length;
  if (fontMode === 'letters') { selectGlyph(capIndex); return; }
  $('#font-status').replaceChildren(done
    ? `${done} von ${GLYPH_CHARS.length} Zeichen sind in deiner Handschrift. Fehlende Zeichen erscheinen in einer Ersatzschrift.`
    : el('span', {}, 'Du hast noch keine Buchstaben geschrieben. ', el('a', { href: '#', onclick: (e) => { e.preventDefault(); fontMode = 'letters'; renderFont(); } }, 'Jetzt deine Buchstaben aufnehmen ›')));
  syncFontControls();
  renderHandwriting();
}
$$('#font-mode button').forEach((b) => b.addEventListener('click', () => { fontMode = b.dataset.mode; renderFont(); }));
$$('#font-paper button').forEach((b) => b.addEventListener('click', () => { setFontOpt('paper', b.dataset.paper); syncFontControls(); renderHandwriting(); }));
[['#font-size', 'size'], ['#font-slant', 'slant'], ['#font-gap', 'gap'], ['#font-weight', 'weight'], ['#font-vary', 'vary'], ['#font-scale', 'scale'], ['#font-word', 'word']].forEach(([id, key]) => {
  $(id).addEventListener('input', (e) => { fontOpts()[key] = Number(e.target.value); renderHandwriting(); });
  $(id).addEventListener('change', () => save());
});
$('#font-reset').addEventListener('click', () => {
  state.settings.font = { ...FONT_DEFAULTS, paper: fontOpts().paper, color: fontOpts().color }; save();
  syncFontControls(); renderHandwriting(); toast('Zurückgesetzt');
});
let fontTextTimer = null;
$('#font-text').addEventListener('input', () => { clearTimeout(fontTextTimer); fontTextTimer = setTimeout(renderHandwriting, 120); });
window.addEventListener('resize', () => { if (currentView === 'font' && fontMode === 'write') renderHandwriting(); });

// Seiten in hoher Auflösung (ca. 240 dpi) für PDF, Bild und Druck
function fontExportPages(k = 2.5) {
  const { g, pages, o } = fontPagesLayout();
  return { g, canvases: pages.map((lines, i) => paintFontPage(document.createElement('canvas'), g, lines, o, k, i)) };
}
const canvasBlob = (c, type, q) => new Promise((res) => c.toBlob(res, type, q));
// Kleines PDF ohne Bibliothek: jede Seite ist ein JPEG-Bild
async function buildPdf(canvases, pt) {
  const enc = new TextEncoder();
  const chunks = []; let len = 0; const offs = [];
  const push = (x) => { const b = typeof x === 'string' ? enc.encode(x) : x; chunks.push(b); len += b.length; };
  const obj = (id, fn) => { offs[id] = len; push(`${id} 0 obj\n`); fn(); push('\nendobj\n'); };
  push('%PDF-1.4\n%âãÏÓ\n');
  const n = canvases.length;
  obj(1, () => push('<< /Type /Catalog /Pages 2 0 R >>'));
  obj(2, () => push(`<< /Type /Pages /Count ${n} /Kids [${canvases.map((_, i) => `${3 + 3 * i} 0 R`).join(' ')}] >>`));
  for (let i = 0; i < n; i++) {
    const c = canvases[i], id = 3 + 3 * i;
    const jpg = new Uint8Array(await (await canvasBlob(c, 'image/jpeg', 0.9)).arrayBuffer());
    const [pw, ph] = pt;
    obj(id, () => push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im${i} ${id + 2} 0 R >> >> /Contents ${id + 1} 0 R >>`));
    const cs = `q ${pw} 0 0 ${ph} 0 0 cm /Im${i} Do Q`;
    obj(id + 1, () => push(`<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`));
    obj(id + 2, () => { push(`<< /Type /XObject /Subtype /Image /Width ${c.width} /Height ${c.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`); push(jpg); push('\nendstream'); });
  }
  const xref = len, total = 3 + 3 * n;
  let x = `xref\n0 ${total}\n0000000000 65535 f \n`;
  for (let id = 1; id < total; id++) x += `${String(offs[id]).padStart(10, '0')} 00000 n \n`;
  push(x + `trailer\n<< /Size ${total} /Root 1 0 R /Info << /Title (Meine Schrift - NextClassmate) /Producer (NextClassmate) >> >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(chunks, { type: 'application/pdf' });
}
async function shareOrDownload(blob, name, title) {
  const file = new File([blob], name, { type: blob.type });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const url = URL.createObjectURL(blob);
  const a = el('a', { href: url, download: name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
$('#font-pdf').addEventListener('click', async (e) => {
  const btn = e.currentTarget; btn.disabled = true;
  try {
    const { g, canvases } = fontExportPages();
    const blob = await buildPdf(canvases, g.pt);
    await shareOrDownload(blob, 'meine-schrift.pdf', 'Meine Schrift');
    buzz?.(10);
  } catch (err) { toast('PDF konnte nicht erstellt werden'); }
  btn.disabled = false;
});
$('#font-save').addEventListener('click', async () => {
  const { canvases } = fontExportPages(2);
  // alle Seiten untereinander in ein Bild
  const out = document.createElement('canvas');
  out.width = canvases[0].width; out.height = canvases.reduce((a, c) => a + c.height, 0) + (canvases.length - 1) * 20;
  const ctx = out.getContext('2d'); ctx.fillStyle = '#e9e6f2'; ctx.fillRect(0, 0, out.width, out.height);
  let y = 0; canvases.forEach((c) => { ctx.drawImage(c, 0, y); y += c.height + 20; });
  await shareOrDownload(await canvasBlob(out, 'image/png'), 'meine-schrift.png', 'Meine Schrift');
});
$('#font-print').addEventListener('click', () => {
  const { canvases } = fontExportPages(2);
  $$('.print-page').forEach((x) => x.remove());
  canvases.forEach((c) => { const img = el('img', { class: 'print-page', alt: '' }); img.src = c.toDataURL('image/png'); document.body.append(img); });
  document.body.classList.add('printing');
  setTimeout(() => { window.print(); document.body.classList.remove('printing'); $$('.print-page').forEach((x) => x.remove()); }, 150);
});


/* ---------- Tagesziele und Level ---------- */
const LEVEL_NAMES = ['Neuling', 'Starter', 'Fleißig', 'Lernprofi', 'Ass', 'Meister', 'Champion', 'Legende'];
function levelInfo(total) {
  // Level n braucht 50 · n · (n+1) / 2 Münzen insgesamt
  let n = 1;
  while (50 * n * (n + 1) / 2 <= total) n++;
  const from = 50 * (n - 1) * n / 2, to = 50 * n * (n + 1) / 2;
  return { level: n, name: LEVEL_NAMES[Math.min(n - 1, LEVEL_NAMES.length - 1)], progress: (total - from) / (to - from), toNext: to - total };
}
function todayQuests() {
  const r = state.rewards;
  if (!r.quests || r.quests.date !== todayIso()) r.quests = { date: todayIso(), hw: false, pack: false, focus: false, bonus: false };
  return r.quests;
}
function questsCard(compact = false) {
  const q = todayQuests();
  const items = [
    { k: 'hw', icon: '✎', text: 'Eine Hausaufgabe abhaken', coins: 10, go: () => showView('homework') },
    { k: 'pack', icon: '🎒', text: 'Ranzen für morgen packen', coins: 5, go: () => showView('today') },
    { k: 'focus', icon: '❏', text: 'Lernen: Karten, Quiz, Lernplan oder Fokus', coins: '5+', go: () => showView('cards') },
  ];
  const done = items.filter((i) => q[i.k]).length;
  return el('div', { class: `card quests ${compact ? 'compact' : ''}` },
    el('div', { class: 'q-head' },
      questRing(items, q),
      el('h2', {}, 'Tagesziele'),
      el('span', { class: 'spacer' }),
      el('span', { class: `q-count ${done === 3 ? 'all' : ''}` }, done === 3 ? 'Alles geschafft! 🎉' : 'Bonus +15 🪙')),
    el('div', { class: 'q-list' }, items.map((i) => el('button', { class: `q-item ${q[i.k] ? 'done' : ''}`, onclick: i.go },
      el('span', { class: 'q-icon' }, q[i.k] ? '✓' : i.icon),
      el('span', { class: 'q-text' }, i.text),
      el('span', { class: 'q-coins' }, `+${i.coins}`)))),
  );
}
// kleine Münzen fliegen zum Zähler
function coinBurst(n) {
  const target = $('#coin-btn').getBoundingClientRect();
  const count = Math.min(8, Math.max(3, Math.round(n / 3)));
  for (let i = 0; i < count; i++) {
    const c = el('span', { class: 'fly-coin' }, '🪙');
    const sx = window.innerWidth / 2 + (Math.random() - 0.5) * 160;
    const sy = window.innerHeight * 0.6 + (Math.random() - 0.5) * 80;
    c.style.left = `${sx}px`; c.style.top = `${sy}px`;
    document.body.append(c);
    requestAnimationFrame(() => {
      c.style.transitionDelay = `${i * 60}ms`;
      c.style.transform = `translate(${target.left + target.width / 2 - sx}px, ${target.top + target.height / 2 - sy}px) scale(.6)`;
      c.style.opacity = '0.2';
    });
    setTimeout(() => c.remove(), 1200 + i * 60);
  }
}


/* ---------- Hintergrund-Muster ---------- */
// Die Muster sind kleine SVG-Kacheln. Sie werden als Maske benutzt und nehmen so automatisch die App-Farbe an.
const svgUrl = (w, h, body) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${body}</svg>`)}")`;
const S = "fill='none' stroke='#000'";
const PATTERNS = {
  keins: { name: 'Keins', price: 0 },
  orbs: { name: 'Orbs', price: 0 },
  punkte: { name: 'Punkte', price: 0, w: 22, h: 22, svg: "<circle cx='11' cy='11' r='1.8'/>" },
  linien: { name: 'Linien', price: 0, w: 24, h: 24, svg: `<path ${S} stroke-width='1.4' d='M0 24L24 0M-6 6L6 -6M18 30L30 18'/>` },
  karo: { name: 'Karo', price: 0, w: 28, h: 28, svg: `<path ${S} stroke-width='1.2' d='M28 0H0V28'/>` },
  wellen: { name: 'Wellen', price: 40, w: 60, h: 24, svg: `<path ${S} stroke-width='2' d='M0 12Q15 2 30 12T60 12'/>` },
  struktur: { name: 'Struktur', price: 40, w: 220, h: 220, svg: "<filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.6 -0.55'/></filter><rect width='220' height='220' filter='url(%23n)'/>".replace('%23', '#') },
  blasen: { name: 'Blasen', price: 40, w: 160, h: 160, svg: `<g ${S} stroke-width='1.6'><circle cx='30' cy='34' r='18'/><circle cx='112' cy='26' r='9'/><circle cx='96' cy='104' r='26'/><circle cx='28' cy='128' r='7'/><circle cx='148' cy='150' r='12'/><circle cx='62' cy='82' r='5'/></g>` },
  waben: { name: 'Waben', price: 50, w: 56, h: 98, svg: `<path ${S} stroke-width='1.4' d='M28 66L0 49.5V16.5L28 0L56 16.5V49.5L28 66V98M0 82.5L-28 66M56 82.5L84 66'/>` },
  streifen: { name: 'Streifen', price: 50, w: 40, h: 40, svg: "<path d='M0 0H10L0 10ZM0 30L30 0H40V0L0 40V30ZM40 30V40H30Z M0 20L20 0H25L0 25Z M15 40L40 15V20L20 40Z'/>" },
  tropen: { name: 'Tropen', price: 60, w: 180, h: 180, svg: "<path d='M0 0C12 -16 40 -16 54 0C40 16 12 16 0 0Z' transform='translate(10 30) rotate(-30)'/><path d='M0 0C12 -16 40 -16 54 0C40 16 12 16 0 0Z' transform='translate(70 10) rotate(20)'/><path d='M0 0C12 -16 40 -16 54 0C40 16 12 16 0 0Z' transform='translate(120 60) rotate(-60)'/><path d='M0 0C12 -16 40 -16 54 0C40 16 12 16 0 0Z' transform='translate(30 110) rotate(40)'/><path d='M0 0C12 -16 40 -16 54 0C40 16 12 16 0 0Z' transform='translate(100 130) rotate(-10)'/><path d='M0 0C12 -16 40 -16 54 0C40 16 12 16 0 0Z' transform='translate(150 10) rotate(70)'/><path d='M0 0C12 -16 40 -16 54 0C40 16 12 16 0 0Z' transform='translate(60 70) rotate(110)'/><path d='M0 0C12 -16 40 -16 54 0C40 16 12 16 0 0Z' transform='translate(140 150) rotate(-120)'/>" },
  leo: { name: 'Leo', price: 60, w: 160, h: 170, svg: "<ellipse cx='20.9' cy='33.5' rx='4.7' ry='2.6' transform='rotate(205 20.9 33.5)'/><ellipse cx='19.4' cy='18.2' rx='6.5' ry='2.6' transform='rotate(321 19.4 18.2)'/><ellipse cx='33.9' cy='23.4' rx='6.1' ry='3.3' transform='rotate(440 33.9 23.4)'/><ellipse cx='85.1' cy='28.5' rx='6.1' ry='3.2' transform='rotate(179 85.1 28.5)'/><ellipse cx='76.7' cy='21.3' rx='5.8' ry='3.2' transform='rotate(248 76.7 21.3)'/><ellipse cx='84.5' cy='7.4' rx='4.7' ry='3.1' transform='rotate(357 84.5 7.4)'/><ellipse cx='94.4' cy='16.7' rx='4.9' ry='3.0' transform='rotate(442 94.4 16.7)'/><ellipse cx='140.6' cy='57.9' rx='6.2' ry='2.6' transform='rotate(439 140.6 57.9)'/><ellipse cx='129.3' cy='70.1' rx='5.1' ry='3.2' transform='rotate(544 129.3 70.1)'/><ellipse cx='122.1' cy='55.2' rx='5.1' ry='3.0' transform='rotate(661 122.1 55.2)'/><ellipse cx='46.1' cy='92.1' rx='4.6' ry='3.1' transform='rotate(209 46.1 92.1)'/><ellipse cx='43.0' cy='78.4' rx='5.4' ry='2.9' transform='rotate(313 43.0 78.4)'/><ellipse cx='58.6' cy='85.6' rx='5.3' ry='2.8' transform='rotate(454 58.6 85.6)'/><ellipse cx='97.0' cy='114.7' rx='5.7' ry='3.1' transform='rotate(240 97.0 114.7)'/><ellipse cx='100.5' cy='102.2' rx='6.2' ry='3.2' transform='rotate(330 100.5 102.2)'/><ellipse cx='113.6' cy='105.5' rx='6.2' ry='2.7' transform='rotate(422 113.6 105.5)'/><ellipse cx='106.4' cy='118.8' rx='4.6' ry='2.9' transform='rotate(531 106.4 118.8)'/><ellipse cx='29.3' cy='130.8' rx='6.4' ry='2.6' transform='rotate(425 29.3 130.8)'/><ellipse cx='22.6' cy='145.6' rx='6.1' ry='2.9' transform='rotate(526 22.6 145.6)'/><ellipse cx='11.9' cy='129.3' rx='6.1' ry='2.8' transform='rotate(665 11.9 129.3)'/><ellipse cx='146.3' cy='133.9' rx='5.7' ry='2.7' transform='rotate(406 146.3 133.9)'/><ellipse cx='141.0' cy='149.0' rx='5.4' ry='2.9' transform='rotate(534 141.0 149.0)'/><ellipse cx='130.5' cy='134.4' rx='5.6' ry='3.0' transform='rotate(660 130.5 134.4)'/><ellipse cx='68.4' cy='154.8' rx='4.6' ry='2.7' transform='rotate(234 68.4 154.8)'/><ellipse cx='76.1' cy='141.6' rx='4.6' ry='3.0' transform='rotate(368 76.1 141.6)'/><ellipse cx='84.9' cy='154.7' rx='4.7' ry='3.0' transform='rotate(475 84.9 154.7)'/>" },
  terrazzo: { name: 'Terrazzo', price: 60, w: 160, h: 160, svg: "<path d='M12 20l14-6 4 12-12 4z M70 12l10 2-2 9-9-3z M120 30l16 4-6 14-12-6z M40 70l8-10 10 8-8 8z M96 78l18-2 2 12-16 4z M20 120l12 4-4 12-12-6z M70 130l10-8 8 10-10 6z M134 120l10 6-6 10-8-8z M150 70l6 4-4 6-5-4z M60 100l4 2-2 4-4-2z M100 150l6-2 2 6-6 2z M8 90l5 1-1 5-5-1z'/>" },
};
const PATTERN_KEYS = Object.keys(PATTERNS);
function ownedPatterns() {
  const r = state.rewards;
  if (!r.ownedPatterns) r.ownedPatterns = PATTERN_KEYS.filter((k) => PATTERNS[k].price === 0);
  return r.ownedPatterns;
}
function patternMask(k) {
  const p = PATTERNS[k];
  return p && p.svg ? svgUrl(p.w, p.h, p.svg) : null;
}
function applyPattern() {
  const k = state.settings.pattern || 'orbs';
  const root = document.documentElement;
  root.dataset.pattern = k;
  const m = patternMask(k);
  if (m) {
    root.style.setProperty('--pat-img', m);
    root.style.setProperty('--pat-size', `${PATTERNS[k].w}px ${PATTERNS[k].h}px`);
  } else root.style.removeProperty('--pat-img');
}
function patternTile(k, onclick, extra) {
  const m = patternMask(k);
  return el('button', { class: `pat-tile ${extra || ''}`, onclick, 'aria-label': PATTERNS[k].name },
    el('span', { class: `pat-preview pat-${k}`, style: m ? `-webkit-mask-image:${m};mask-image:${m};-webkit-mask-size:${PATTERNS[k].w / 2}px ${PATTERNS[k].h / 2}px;mask-size:${PATTERNS[k].w / 2}px ${PATTERNS[k].h / 2}px` : '' }),
    el('span', { class: 'pat-name' }, PATTERNS[k].name));
}
function choosePattern(k) {
  if (!ownedPatterns().includes(k)) { buyPattern(k); return; }
  state.settings.pattern = k;
  save(); applyPattern(); render();
}
function buyPattern(k) {
  const p = PATTERNS[k];
  const withPattern = (key, fn) => { const old = state.settings.pattern; state.settings.pattern = key; try { fn(); } finally { state.settings.pattern = old; } };
  previewBuy({ name: `Hintergrund ${p.name}`, price: p.price,
    apply: () => withPattern(k, applyPattern),
    revert: () => applyPattern(),
    buy: () => { ownedPatterns().push(k); state.settings.pattern = k; save(); applyPattern(); render(); } });
}
function renderPatternPicker() {
  const cur = state.settings.pattern || 'orbs';
  $('#pattern-picker').replaceChildren(...PATTERN_KEYS.map((k) => {
    const owned = ownedPatterns().includes(k);
    const t = patternTile(k, () => choosePattern(k), `${k === cur ? 'active' : ''} ${owned ? '' : 'locked'}`);
    if (!owned) t.append(el('span', { class: 'pat-price' }, `🔒 ${PATTERNS[k].price}`));
    return t;
  }));
}
function renderPatternShop() {
  $('#shop-patterns').replaceChildren(...PATTERN_KEYS.filter((k) => PATTERNS[k].price > 0).map((k) => {
    const owned = ownedPatterns().includes(k);
    const t = patternTile(k, () => choosePattern(k), owned ? 'owned' : '');
    t.append(el('b', { class: 'pat-cost' }, owned ? ((state.settings.pattern === k) ? 'aktiv' : 'gekauft') : `${PATTERNS[k].price} 🪙`));
    return t;
  }));
}
applyPattern();


/* ---------- Benachrichtigungen und Zahl am App-Symbol ---------- */
// Ohne eigenen Server kann die App nur Hinweise zeigen, wenn sie geöffnet wird.
// Auf dem iPad geht das nur, wenn die App zum Home-Bildschirm hinzugefügt ist.
const NOTIFY_KEY = 'schulplaner.notified';
let swReg = null;
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').then((r) => { swReg = r; r.update().catch(() => {}); }).catch(() => {});
}
window.addEventListener('offline', () => toast('Offline – keine Sorge, alles funktioniert weiter'));
window.addEventListener('online', () => toast('Wieder online ✓'));
// Hinweis zum Installieren, solange die App im Browser läuft
function renderInstallCard() {
  const card = $('#install-card');
  if (!card) return;
  card.hidden = isStandalone();
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  $('#install-steps').replaceChildren(...(ios
    ? ['Tippe in Safari unten (iPhone) bzw. oben (iPad) auf das Teilen-Symbol ⬆︎.', 'Wähle „Zum Home-Bildschirm“.', 'Tippe auf „Hinzufügen“. Fertig!']
    : ['Öffne das Browser-Menü (⋮ oder ⋯).', 'Wähle „App installieren“ oder „Zum Startbildschirm hinzufügen“.', 'Bestätigen. Fertig!']).map((t) => el('li', {}, t)));
}
function isStandalone() {
  return window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
}
function notifySupported() {
  return 'Notification' in window && 'serviceWorker' in navigator;
}
async function notify(title, body, tag) {
  if (!notifySupported() || Notification.permission !== 'granted') return false;
  const reg = swReg || await navigator.serviceWorker.ready;
  await reg.showNotification(title, { body, tag, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', data: { url: './#today' } });
  return true;
}
function renderNotifyInfo() {
  const info = $('#notify-info');
  const on = $('#notify-on'), test = $('#notify-test');
  if (!notifySupported()) {
    info.textContent = isStandalone()
      ? 'Dieses Gerät unterstützt keine Benachrichtigungen. Auf dem iPad braucht man iPadOS 16.4 oder neuer.'
      : 'Auf dem iPad gehen Benachrichtigungen nur, wenn du die App zum Home-Bildschirm hinzugefügt hast. Öffne sie dann von dort.';
    on.hidden = true; test.hidden = true; return;
  }
  const p = Notification.permission;
  info.textContent = p === 'granted'
    ? 'An. Wenn du die App öffnest, erinnert sie dich an offene Hausaufgaben und Tests für morgen. Die Zahl am App-Symbol zeigt, wie viele Aufgaben bis morgen offen sind.'
    : p === 'denied'
      ? 'Du hast Benachrichtigungen abgelehnt. Du kannst sie in den iPad-Einstellungen unter „Mitteilungen“ wieder einschalten.'
      : 'Lass dich an Hausaufgaben und Tests für morgen erinnern. Außerdem zeigt das App-Symbol die Zahl der offenen Aufgaben.';
  on.hidden = p !== 'default';
  test.hidden = p !== 'granted';
}
$('#notify-on').addEventListener('click', async () => {
  try { await Notification.requestPermission(); } catch (e) { /* alte Browser */ }
  renderNotifyInfo();
  if (Notification.permission === 'granted') { updateBadge(); toast('Benachrichtigungen sind an ✓'); }
});
$('#notify-test').addEventListener('click', () => notify('NextClassmate', 'So sehen deine Erinnerungen aus. 📚', 'test'));

// Zahl am App-Symbol: offene Hausaufgaben bis morgen
function updateBadge() {
  const limit = iso(nextSchoolDay(new Date()));
  const n = state.homework.filter((h) => !h.done && h.due <= limit).length;
  if ('setAppBadge' in navigator) {
    (n ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(() => {});
  }
}
// Einmal am Tag (ab 14 Uhr) an Hausaufgaben und Tests für den nächsten Schultag erinnern
async function dailyReminder() {
  if (!notifySupported() || Notification.permission !== 'granted') return;
  const now = new Date();
  if (now.getHours() < 14 || localStorage.getItem(NOTIFY_KEY) === todayIso()) return;
  const next = iso(nextSchoolDay(now));
  const hw = state.homework.filter((h) => !h.done && h.due === next);
  const tests = state.events.filter((e) => e.date === next);
  const nd = parseIso(next);
  const bring = bringList(effectiveSubjects(lessonsOfDay(weekdayIndex(nd), weekOf(nd)), next));
  if (!hw.length && !tests.length && !bring.length) return;
  const parts = [];
  if (bring.length) parts.push(`einpacken: ${bring.map((b) => b.text).join(', ')}`);
  if (hw.length) parts.push(hw.length === 1 ? `1 Hausaufgabe (${hw[0].subject})` : `${hw.length} Hausaufgaben`);
  if (tests.length) parts.push(`${tests.length === 1 ? 'ein Test' : tests.length + ' Tests'}: ${tests.map((e) => e.subject || EVENT_TYPES[e.type]).join(', ')}`);
  if (await notify(`Für ${relativeDay(next)}`, `${parts.join(' · ')}. Du schaffst das! 💪`, 'daily')) {
    localStorage.setItem(NOTIFY_KEY, todayIso());
  }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) { updateBadge(); dailyReminder(); } });
setTimeout(() => { updateBadge(); dailyReminder(); }, 1500);

/* ---------- Karteikarten (Lernkartei) ---------- */
// Leitner-System: jede Karte liegt in einem Fach 0–5. Gewusst = ein Fach weiter,
// nicht gewusst = zurück auf 0. Je höher das Fach, desto später kommt die Karte wieder.
const CARD_INTERVALS = [0, 1, 3, 7, 14, 30];
const BOX_NAMES = ['Neu', '1 Tag', '3 Tage', '1 Woche', '2 Wochen', 'Sitzt'];
let openDeckId = null;

function decks() { return state.decks; }
function deckById(id) { return state.decks.find((d) => d.id === id); }
function isDue(c) { return !c.due || c.due <= todayIso(); }
function dueCards(deck) { return deck.cards.filter(isDue); }
function deckStats(deck) {
  const boxes = [0, 0, 0, 0, 0, 0];
  deck.cards.forEach((c) => boxes[Math.min(5, c.box || 0)]++);
  return { boxes, total: deck.cards.length, due: dueCards(deck).length, known: boxes[4] + boxes[5] };
}
function boxBar(deck) {
  const s = deckStats(deck);
  if (!s.total) return el('div', { class: 'box-bar empty' });
  return el('div', { class: 'box-bar', title: BOX_NAMES.map((n, i) => `${n}: ${s.boxes[i]}`).join(' · ') },
    s.boxes.map((n, i) => n ? el('span', { class: `b${i}`, style: `flex:${n}` }) : null));
}

function renderCards() {
  const all = decks();
  const dueTotal = all.reduce((n, d) => n + dueCards(d).length, 0);
  const deck = openDeckId && deckById(openDeckId);
  if (!deck) openDeckId = null;
  $('#view-cards').dataset.title = deck ? deck.name : 'Karteikarten';
  $('#view-title').textContent = $('#view-cards').dataset.title;

  // Kopfkarte
  const hero = $('#cards-hero');
  if (deck) {
    const s = deckStats(deck);
    hero.replaceChildren(
      el('button', { class: 'hero-back', onclick: () => { openDeckId = null; renderCards(); } }, '‹ Alle Stapel'),
      el('p', { class: 'date' }, [deck.subject, `${deck.front || 'Vorderseite'} → ${deck.back || 'Rückseite'}`].filter(Boolean).join(' · ')),
      el('div', { class: 'cards-big' }, el('b', {}, s.due), el('span', {}, s.due === 1 ? 'Karte fällig' : 'Karten fällig')),
      el('div', { class: 'hero-actions' },
        el('button', { class: 'hero-btn', disabled: !s.due, onclick: () => startLearn([deck], false) }, s.due ? '▶ Jetzt lernen' : 'Heute alles gelernt ✓'),
        s.total > 0 && el('button', { class: 'hero-btn ghost', onclick: () => startLearn([deck], true) }, 'Alle üben')),
    );
  } else if (!all.length) {
    hero.replaceChildren(
      el('p', { class: 'date' }, 'Karteikarten'),
      el('p', { class: 'greet' }, 'Vokabeln lernen, ohne abzuschreiben'),
      el('p', { class: 'hero-motivate' }, 'Fotografier deine Vokabelliste, die App macht daraus Karten. Was du schon weißt, kommt seltener dran.'),
      el('div', { class: 'hero-actions' }, el('button', { class: 'hero-btn', onclick: () => openDeck() }, '＋ Ersten Stapel anlegen')),
    );
  } else {
    hero.replaceChildren(
      el('p', { class: 'date' }, 'Heute zu lernen'),
      el('div', { class: 'cards-big' }, el('b', {}, dueTotal), el('span', {}, dueTotal === 1 ? 'Karte fällig' : 'Karten fällig')),
      el('div', { class: 'hero-actions' },
        el('button', { class: 'hero-btn', disabled: !dueTotal, onclick: () => startLearn(all, false) }, dueTotal ? '▶ Alles Fällige lernen' : 'Für heute alles gelernt 🎉')),
    );
  }

  const main = $('#cards-main');
  if (deck) { main.replaceChildren(...deckDetail(deck)); return; }
  main.replaceChildren(
    el('div', { class: 'deck-grid' },
      all.map((d) => {
        const s = deckStats(d);
        return el('button', { class: 'card deck-card', style: `--c:${subjectColor(d.subject)}`, onclick: () => { openDeckId = d.id; renderCards(); window.scrollTo(0, 0); } },
          el('div', { class: 'gc-head' },
            el('span', { class: 'deck-name' }, d.name),
            el('span', { class: 'spacer' }),
            s.due > 0 && el('span', { class: 'due-pill' }, `${s.due} fällig`)),
          el('div', { class: 'muted small' }, [d.subject, `${s.total} ${s.total === 1 ? 'Karte' : 'Karten'}`, s.total ? `${s.known} sitzen` : null].filter(Boolean).join(' · ')),
          boxBar(d));
      }),
      el('button', { class: 'card deck-card add', onclick: () => openDeck() }, el('span', { class: 'plus' }, '＋'), 'Neuer Stapel')),
    el('div', { class: 'card how-card' },
      el('h2', {}, 'So funktioniert’s'),
      el('div', { class: 'boxes-explain' }, BOX_NAMES.map((n, i) => el('span', { class: `bx b${i}` }, n))),
      el('p', { class: 'muted small' }, 'Weißt du eine Karte, rutscht sie ein Fach weiter und kommt erst später wieder (nach 1, 3, 7, 14 und 30 Tagen). Weißt du sie nicht, fängt sie wieder vorne an. So übst du genau das, was noch nicht sitzt.')),
  );
}

function deckDetail(deck) {
  const s = deckStats(deck);
  const rows = deck.cards.map((c) => el('li', { class: 'card-row' },
    el('span', { class: `box-dot b${Math.min(5, c.box || 0)}`, title: BOX_NAMES[Math.min(5, c.box || 0)] }),
    el('input', { value: c.q, 'aria-label': deck.front || 'Vorderseite', onchange: (e) => { c.q = e.target.value.trim(); save(); } }),
    el('input', { value: c.a, 'aria-label': deck.back || 'Rückseite', onchange: (e) => { c.a = e.target.value.trim(); save(); } }),
    el('button', { class: 'row-del', 'aria-label': 'Karte löschen', onclick: () => { deck.cards = deck.cards.filter((x) => x !== c); save(); renderCards(); } }, '×')));
  return [
    el('div', { class: 'row gap wrap deck-tools' },
      el('button', { class: 'btn primary', onclick: () => openImport(deck) }, '📷 Karten hinzufügen'),
      s.total >= 2 && el('button', { class: 'btn', onclick: () => startQuiz(deck) }, '🎯 Quiz'),
      el('span', { class: 'spacer' }),
      el('button', { class: 'btn dir-btn', title: 'Abfrage-Richtung umdrehen', onclick: () => { deck.dir = deck.dir === 'ba' ? 'ab' : 'ba'; save(); renderCards(); toast('Abfrage-Richtung gewechselt'); } },
        'Abfrage: ', el('b', {}, deck.dir === 'ba' ? `${deck.back} → ${deck.front}` : `${deck.front} → ${deck.back}`), ' ⇄'),
      el('button', { class: 'btn', onclick: () => openDeck(deck) }, '✎ Stapel')),
    el('div', { class: 'card' },
      el('div', { class: 'deck-stats' },
        el('div', {}, el('b', {}, s.boxes[0]), el('span', {}, 'neu')),
        el('div', {}, el('b', {}, s.boxes[1] + s.boxes[2] + s.boxes[3]), el('span', {}, 'am Lernen')),
        el('div', {}, el('b', {}, s.known), el('span', {}, 'sitzen'))),
      boxBar(deck)),
    el('div', { class: 'card' },
      el('h2', {}, `${s.total} ${s.total === 1 ? 'Karte' : 'Karten'}`),
      s.total
        ? el('ul', { class: 'card-list' }, el('li', { class: 'card-row head' }, el('span'), el('span', {}, deck.front || 'Vorderseite'), el('span', {}, deck.back || 'Rückseite'), el('span')), rows)
        : el('div', { class: 'empty-state' }, 'Noch keine Karten. Tippe auf „Karten hinzufügen“ und fotografiere deine Vokabelliste.')),
  ];
}

/* Stapel anlegen / bearbeiten */
const dlgDeck = $('#dlg-deck');
let editingDeck = null;
function guessSides(subject) {
  const s = (subject || '').toLowerCase();
  if (s.startsWith('engl')) return ['Englisch', 'Deutsch'];
  if (s.startsWith('franz')) return ['Französisch', 'Deutsch'];
  if (s.startsWith('latein')) return ['Latein', 'Deutsch'];
  if (s.startsWith('span')) return ['Spanisch', 'Deutsch'];
  return ['Frage', 'Antwort'];
}
function openDeck(deck = null) {
  editingDeck = deck;
  const f = $('form', dlgDeck);
  $('#deck-dlg-title').textContent = deck ? 'Stapel bearbeiten' : 'Neuer Stapel';
  $('#deck-delete').hidden = !deck;
  f.name.value = deck?.name || '';
  f.subject.value = deck?.subject || '';
  f.front.value = deck?.front || '';
  f.back.value = deck?.back || '';
  dlgDeck.showModal();
}
$('form', dlgDeck).subject.addEventListener('input', (e) => {
  const f = $('form', dlgDeck);
  const [a, b] = guessSides(e.target.value);
  f.front.placeholder = a; f.back.placeholder = b;
});
setupDialog(dlgDeck, (action, f) => {
  if (action === 'delete' && editingDeck) {
    if (!confirm(`Stapel „${editingDeck.name}“ mit allen Karten löschen?`)) return false;
    state.decks = state.decks.filter((d) => d !== editingDeck);
    openDeckId = null; save(); render(); toast('Stapel gelöscht');
    return;
  }
  if (action !== 'save') return;
  const subject = f.subject.value.trim();
  const [ga, gb] = guessSides(subject);
  const name = f.name.value.trim() || (subject ? `${subject} Vokabeln` : 'Neuer Stapel');
  const front = f.front.value.trim() || ga;
  const back = f.back.value.trim() || gb;
  if (editingDeck) Object.assign(editingDeck, { name, subject, front, back });
  else {
    const d = { id: uid(), name, subject, front, back, dir: 'ab', created: todayIso(), cards: [] };
    state.decks.push(d);
    openDeckId = d.id;
    setTimeout(() => openImport(d), 50);
  }
  save(); render();
});

/* Lernen */
const dlgLearn = $('#dlg-learn');
let learn = null;
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function startLearn(deckList, practice) {
  const queue = [];
  deckList.forEach((d) => (practice ? d.cards : dueCards(d)).forEach((c) => { if (c.q && c.a) queue.push({ deck: d, card: c, tries: 0 }); }));
  if (!queue.length) { toast('Keine Karten zum Lernen'); return; }
  shuffle(queue);
  learn = { queue, practice, total: queue.length, done: 0, right: 0, wrong: new Set(), flipped: false, title: deckList.length === 1 ? deckList[0].name : 'Alle Stapel' };
  $('#learn-deck').textContent = learn.title + (practice ? ' · Üben' : '');
  dlgLearn.showModal();
  renderLearn();
}
function renderLearn() {
  const stage = $('#learn-stage');
  $('#learn-bar').style.width = `${(learn.done / learn.total) * 100}%`;
  if (!learn.queue.length) return finishLearn();
  $('#learn-count').textContent = `${learn.done} / ${learn.total}`;
  const { deck, card } = learn.queue[0];
  const rev = deck.dir === 'ba';
  const [qSide, aSide] = rev ? [deck.back, deck.front] : [deck.front, deck.back];
  const [q, a] = rev ? [card.a, card.q] : [card.q, card.a];
  const flip = () => {
    if (learn.flipped) return;
    learn.flipped = true;
    $('.flash', stage).classList.add('flipped');
    $('.learn-answer', stage).hidden = false;
    $('.learn-tap', stage).hidden = true;
  };
  learn.flipped = false;
  stage.replaceChildren(
    el('div', { class: 'flash-wrap', onclick: flip },
      el('div', { class: 'flash', style: `--c:${subjectColor(deck.subject)}` },
        el('div', { class: 'face front' }, el('span', { class: 'side' }, qSide || 'Frage'), el('div', { class: 'word' }, q)),
        el('div', { class: 'face back' }, el('span', { class: 'side' }, aSide || 'Antwort'), el('div', { class: 'word' }, a), el('div', { class: 'small muted' }, q)))),
    el('p', { class: 'learn-tap muted center small' }, 'Tippe auf die Karte zum Umdrehen'),
    el('div', { class: 'learn-answer', hidden: true },
      el('button', { type: 'button', class: 'ans no', onclick: () => answer(false) }, '✗ Nicht gewusst'),
      el('button', { type: 'button', class: 'ans yes', onclick: () => answer(true) }, '✓ Gewusst')),
  );
}
function answer(knew) {
  const item = learn.queue.shift();
  const c = item.card;
  if (knew) {
    learn.done++;
    buzz(8);
    if (!learn.wrong.has(c)) learn.right++;
    if (!learn.practice) {
      c.box = Math.min(5, (c.box || 0) + 1);
      c.due = iso(addDays(new Date(), CARD_INTERVALS[c.box]));
    }
  } else {
    learn.wrong.add(c);
    if (!learn.practice) { c.box = 0; c.due = todayIso(); }
    item.tries++;
    // kommt gleich noch einmal dran (nach ein paar anderen Karten)
    learn.queue.splice(Math.min(learn.queue.length, 3), 0, item);
  }
  c.seen = (c.seen || 0) + 1;
  track('cards');
  save();
  renderLearn();
}
function finishLearn() {
  $('#learn-count').textContent = `${learn.total} / ${learn.total}`;
  const pct = Math.round((learn.right / learn.total) * 100);
  if (pct >= 90) setTimeout(() => confetti(), 200);
  const stats = state.cardStats.date === todayIso() ? state.cardStats : (state.cardStats = { date: todayIso(), sessions: 0 });
  let coins = 0;
  if (learn.total >= 5 && stats.sessions < 3) { stats.sessions++; coins = 5; }
  $('#learn-stage').replaceChildren(
    el('div', { class: 'learn-done' },
      el('div', { class: 'done-emoji' }, pct >= 90 ? '🏆' : pct >= 60 ? '💪' : '🌱'),
      el('h2', {}, pct >= 90 ? 'Super gemacht!' : pct >= 60 ? 'Gut geübt!' : 'Dranbleiben lohnt sich!'),
      el('p', {}, `Beim ersten Versuch gewusst: ${learn.right} von ${learn.total} (${pct} %)`),
      !learn.practice && el('p', { class: 'muted small' }, 'Was du gewusst hast, kommt erst in ein paar Tagen wieder.'),
      el('button', { type: 'button', class: 'btn primary', onclick: () => dlgLearn.close() }, 'Fertig')),
  );
  save();
  if (coins) setTimeout(() => earn(coins, 'Karteikarten gelernt', 'cards'), 300);
}
setupDialog(dlgLearn, () => {});
dlgLearn.addEventListener('close', () => { learn = null; if (currentView === 'cards') renderCards(); });
document.addEventListener('keydown', (e) => {
  if (!learn || !dlgLearn.open || !learn.queue.length) return;
  if ((e.key === ' ' || e.key === 'Enter') && !learn.flipped) { e.preventDefault(); $('.flash-wrap').click(); }
  else if (learn.flipped && (e.key === 'ArrowRight' || e.key === 'j')) answer(true);
  else if (learn.flipped && (e.key === 'ArrowLeft' || e.key === 'n')) answer(false);
});

/* Karten hinzufügen: Foto, Liste oder einzeln, danach prüfen */
const dlgImport = $('#dlg-import');
let importDeck = null;
function importStep(step) {
  $('#imp-start').hidden = step !== 'start';
  $('#imp-paste').hidden = step !== 'paste';
  $('#imp-progress').hidden = step !== 'progress';
  $('#imp-review').hidden = step !== 'review';
  $('#imp-back').hidden = step === 'start' || step === 'progress';
  $('#imp-next').hidden = step !== 'paste';
  $('#imp-save').hidden = step !== 'review';
  $('#imp-title').textContent = { start: 'Karten hinzufügen', paste: 'Liste einfügen', progress: 'Foto wird gelesen', review: 'Prüfen und korrigieren' }[step];
}
function langForDeck(deck) {
  const s = `${deck.front} ${deck.subject}`.toLowerCase();
  if (s.includes('franz')) return 'fra';
  if (s.includes('latein')) return 'lat';
  if (s.includes('span')) return 'spa';
  if (s.includes('engl')) return 'eng';
  return localStorage.getItem('schulplaner.ocrLang') || 'eng';
}
function openImport(deck) {
  importDeck = deck;
  $('#imp-lang').value = langForDeck(deck);
  $('#imp-text').value = '';
  $('#imp-front-h').textContent = deck.front || 'Vorderseite';
  $('#imp-back-h').textContent = deck.back || 'Rückseite';
  importStep('start');
  dlgImport.showModal();
}
function reviewRow(q = '', a = '') {
  const row = el('div', { class: 'imp-row' },
    el('input', { value: q, class: 'q', autocomplete: 'off', autocapitalize: 'off' }),
    el('input', { value: a, class: 'a', autocomplete: 'off', autocapitalize: 'off' }),
    el('button', { type: 'button', class: 'row-del', 'aria-label': 'Zeile löschen', onclick: () => { row.remove(); updateImportCount(); } }, '×'));
  row.addEventListener('input', updateImportCount);
  return row;
}
function updateImportCount() {
  const n = importPairs().length;
  $('#imp-save').textContent = n ? `${n} ${n === 1 ? 'Karte' : 'Karten'} speichern` : 'Speichern';
  $$('#imp-rows .imp-row').forEach((r) => {
    const q = $('.q', r).value.trim(), a = $('.a', r).value.trim();
    r.classList.toggle('incomplete', !!(q || a) && !(q && a));
  });
}
function showReview(pairs, hint) {
  $('#imp-rows').replaceChildren(...(pairs.length ? pairs : [['', ''], ['', ''], ['', '']]).map(([q, a]) => reviewRow(q, a)));
  $('#imp-hint').textContent = hint;
  importStep('review');
  updateImportCount();
}
function importPairs() {
  return $$('#imp-rows .imp-row').map((r) => [$('.q', r).value.trim(), $('.a', r).value.trim()]).filter(([q, a]) => q && a);
}
$('#imp-photo-btn').addEventListener('click', () => { $('#imp-file').value = ''; $('#imp-file').click(); });
$('#imp-paste-btn').addEventListener('click', () => { importStep('paste'); setTimeout(() => $('#imp-text').focus(), 50); });
$('#imp-one-btn').addEventListener('click', () => { showReview([], 'Tippe die Vorderseite links und die Rückseite rechts ein. Enter springt weiter.'); setTimeout(() => $('#imp-rows .q').focus(), 50); });
$('#imp-lang').addEventListener('change', (e) => localStorage.setItem('schulplaner.ocrLang', e.target.value));
$('#imp-add-row').addEventListener('click', () => { const r = reviewRow(); $('#imp-rows').append(r); $('.q', r).focus(); });
$('#imp-swap').addEventListener('click', () => {
  $$('#imp-rows .imp-row').forEach((r) => { const q = $('.q', r), a = $('.a', r); [q.value, a.value] = [a.value, q.value]; });
});
// Enter in der Prüfliste: ins nächste Feld springen statt speichern
$('#imp-rows').addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' || e.isComposing) return;
  e.preventDefault(); e.stopPropagation();
  const inputs = $$('#imp-rows input');
  const i = inputs.indexOf(e.target);
  if (i === inputs.length - 1) $('#imp-add-row').click();
  else inputs[i + 1].focus();
});
$('#imp-file').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  importStep('progress');
  const url = URL.createObjectURL(file);
  $('#imp-preview').src = url;
  try {
    const pairs = await ocrVocab(file, $('#imp-lang').value, (text, p) => {
      $('#imp-status').textContent = text;
      $('#imp-bar').style.width = `${Math.round(p * 100)}%`;
    });
    if (!dlgImport.open) return;
    showReview(pairs, pairs.length
      ? `${pairs.length} Zeilen erkannt. Schau kurz drüber: Tippfehler korrigieren, falsche Zeilen mit × löschen. Rot = eine Seite fehlt noch.`
      : 'Ich konnte leider keinen Text erkennen. Versuch ein schärferes Foto mit gutem Licht, oder tippe die Karten ein.');
  } catch (err) {
    console.error(err);
    showReview([], 'Die Texterkennung hat nicht geklappt. Prüf deine Internetverbindung und versuch es nochmal, oder tippe die Karten ein.');
  } finally {
    URL.revokeObjectURL(url);
  }
});
setupDialog(dlgImport, (action) => {
  if (action === 'back') { importStep('start'); return false; }
  if (action === 'next') {
    const pairs = parseVocabText($('#imp-text').value);
    showReview(pairs, pairs.length ? `${pairs.length} Karten erkannt. Prüf kurz, ob alles stimmt.` : 'Keine Zeilen gefunden. Tippe die Karten hier ein.');
    return false;
  }
  if (action !== 'import') return;
  const pairs = importPairs();
  const deck = importDeck;
  if (!pairs.length) { toast('Keine vollständigen Karten'); return false; }
  pairs.forEach(([q, a]) => deck.cards.push({ id: uid(), q, a, box: 0, due: todayIso() }));
  save(); render();
  toast(`${pairs.length} ${pairs.length === 1 ? 'Karte' : 'Karten'} gespeichert`);
});

/* Texterkennung (läuft komplett auf dem Gerät, das Foto wird nicht hochgeladen) */
const OCR_VERSION = '7.0.0';
let ocrWorker = null, ocrWorkerLangs = '', ocrLog = null;
function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src; s.onload = resolve; s.onerror = () => reject(new Error('Script nicht geladen: ' + src));
    document.head.append(s);
  });
}
async function getOcrWorker(lang) {
  if (!window.Tesseract) await loadScript(`vendor/tesseract/tesseract.min.js?v=${OCR_VERSION}`);
  const langs = lang === 'deu' ? ['deu'] : [lang, 'deu'];
  if (ocrWorker && ocrWorkerLangs === langs.join('+')) return ocrWorker;
  if (ocrWorker) { await ocrWorker.terminate(); ocrWorker = null; }
  const base = new URL('vendor/tesseract/', location.href).href;
  ocrWorker = await window.Tesseract.createWorker(langs, 1, {
    workerPath: base + 'worker.min.js',
    corePath: base + 'core/',
    langPath: base + 'lang',
    logger: (m) => ocrLog && ocrLog(m),
  });
  await ocrWorker.setParameters({ tessedit_pageseg_mode: '6', preserve_interword_spaces: '1' });
  ocrWorkerLangs = langs.join('+');
  return ocrWorker;
}
// Foto verkleinern/vergrößern, damit die Schrift gut lesbar ist
async function prepareImage(file, crop, flatten = false) {
  const img = new Image();
  const url = URL.createObjectURL(file);
  try {
    img.src = url;
    await img.decode();
  } finally { URL.revokeObjectURL(url); }
  const sw = img.naturalWidth * (crop ? crop.w : 1), sh = img.naturalHeight * (crop ? crop.h : 1);
  const long = Math.max(sw, sh);
  const scale = long > 2400 ? 2400 / long : long < 1400 ? 1400 / long : 1;
  const c = document.createElement('canvas');
  c.width = Math.round(sw * scale);
  c.height = Math.round(sh * scale);
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.filter = flatten ? 'grayscale(1)' : 'grayscale(1) contrast(1.25)';
  if (crop) ctx.drawImage(img, crop.x * img.naturalWidth, crop.y * img.naturalHeight, crop.w * img.naturalWidth, crop.h * img.naturalHeight, 0, 0, c.width, c.height);
  else ctx.drawImage(img, 0, 0, c.width, c.height);
  ctx.filter = 'none';
  // Schatten und ungleichmäßiges Licht ausgleichen: jedes Pixel durch den weichgezeichneten Hintergrund teilen
  if (flatten) try {
    const bg = document.createElement('canvas');
    const k = 0.25; bg.width = Math.max(1, Math.round(c.width * k)); bg.height = Math.max(1, Math.round(c.height * k));
    const bctx = bg.getContext('2d', { willReadFrequently: true });
    bctx.filter = `blur(${Math.round(Math.max(bg.width, bg.height) / 40)}px)`;
    bctx.drawImage(c, 0, 0, bg.width, bg.height);
    const B = bctx.getImageData(0, 0, bg.width, bg.height).data;
    const im = ctx.getImageData(0, 0, c.width, c.height), D = im.data;
    for (let y = 0; y < c.height; y++) {
      const by = Math.min(bg.height - 1, Math.floor(y * k));
      for (let x = 0; x < c.width; x++) {
        const i = (y * c.width + x) * 4, bi = (by * bg.width + Math.min(bg.width - 1, Math.floor(x * k))) * 4;
        const v = Math.min(255, (D[i] / Math.max(40, B[bi])) * 255);
        const o = v > 232 ? 255 : v * 0.7; // Papier weiß, Schrift etwas kräftiger
        D[i] = D[i + 1] = D[i + 2] = o;
      }
    }
    ctx.putImageData(im, 0, 0);
  } catch (e) { /* alter Browser: Foto bleibt wie es ist */ }
  return c;
}
function rotateCanvas(c, rot) {
  const r = document.createElement('canvas'), q = ((rot % 360) + 360) % 360;
  r.width = q % 180 ? c.height : c.width; r.height = q % 180 ? c.width : c.height;
  const x = r.getContext('2d');
  x.translate(r.width / 2, r.height / 2); x.rotate(q * Math.PI / 180); x.drawImage(c, -c.width / 2, -c.height / 2);
  return r;
}
async function ocrVocab(file, lang, onStatus, opts = {}) {
  const STATUS = {
    'loading tesseract core': 'Texterkennung wird geladen …',
    'initializing tesseract': 'Texterkennung startet …',
    'loading language traineddata': 'Sprache wird geladen …',
    'initializing api': 'Fast bereit …',
    'recognizing text': 'Lese die Vokabeln …',
  };
  ocrLog = (m) => onStatus(STATUS[m.status] || 'Einen Moment …', m.status === 'recognizing text' ? 0.3 + 0.7 * (m.progress || 0) : 0.3 * (m.progress || 0));
  onStatus('Foto wird vorbereitet …', 0.02);
  const worker = await getOcrWorker(lang);
  const read = async (flatten) => {
    let canvas = await prepareImage(file, opts.crop, flatten);
    if (opts.rot) canvas = rotateCanvas(canvas, opts.rot);
    const { data } = await worker.recognize(canvas, {}, { text: true, blocks: true });
    return pairsFromOcr(data);
  };
  // Wie gut ist das Ergebnis? Vollständige Paare zählen, halbe Zeilen und Kurzschnipsel abziehen
  const score = (ps) => ps.reduce((n, [q, a]) => n + (q && a ? (q.length > 1 && a.length > 1 ? 1 : 0.3) : -0.5), 0);
  let best = await read(false);
  if (best.length < 3 || score(best) < best.length * 0.85) {
    onStatus('Ich schau noch genauer hin …', 0.6);
    ocrLog = (m) => m.status === 'recognizing text' && onStatus('Ich schau noch genauer hin …', 0.6 + 0.4 * (m.progress || 0));
    const second = await read(true);
    if (score(second) > score(best)) best = second;
  }
  ocrLog = null;
  return best;
}

// Trennzeichen zwischen Vokabel und Übersetzung
const VOCAB_SEP = /\s*(?:\t|=|;|\|| [-–—]+ |:\s|\s[–—]|[–—]\s| {3,})\s*/;
function cleanSide(t) {
  return t.replace(/\[[^\]]*\]|(^|\s)\/[^/\s][^/]*\/(?=\s|$)/g, ' ').replace(/^[\s|_~•·*»«>\-–—.,]+|[\s|_~•·*»«<\-–—,]+$/g, '').replace(/^\d{1,3}[.)]\s*/, '').replace(/\s{2,}/g, ' ').trim();
}
function splitVocabLine(line) {
  const m = line.match(VOCAB_SEP);
  if (!m || m.index === 0) return null;
  return [line.slice(0, m.index), line.slice(m.index + m[0].length)];
}
function parseVocabText(text) {
  return text.split(/\r?\n/).map((line) => {
    const parts = splitVocabLine(line.trim());
    return parts ? [cleanSide(parts[0]), cleanSide(parts[1])] : [cleanSide(line), ''];
  }).filter(([q, a]) => q.length > 0 || a.length > 0);
}
// Lautschrift wie [ˈhaʊs] oder /haʊs/ entfernen (auch wenn sie über mehrere Wörter geht)
function stripPhonetics(words) {
  const out = [];
  let inside = null;
  for (const w of words) {
    if (inside) { if (w.t.includes(inside)) inside = null; continue; }
    const m = w.t.match(/^[\[/(]/);
    if (m && /[\[/]/.test(m[0])) {
      const close = m[0] === '[' ? ']' : '/';
      if (!w.t.slice(1).includes(close)) inside = close;
      continue;
    }
    out.push(w);
  }
  return out;
}
// Aus den erkannten Wörtern (mit Position) Paare machen: links = Vokabel, rechts = Übersetzung
function pairsFromOcr(data) {
  const lines = [];
  for (const b of data.blocks || []) for (const p of b.paragraphs || []) for (const l of p.lines || []) {
    let words = (l.words || []).filter((w) => w.text.trim() && w.confidence > 15)
      .map((w) => ({ t: w.text.trim(), x0: w.bbox.x0, x1: w.bbox.x1, c: w.confidence }));
    const lh = Math.max(8, l.bbox.y1 - l.bbox.y0);
    // Störungen weg: kurze, unsichere Schnipsel (Linien, Ränder, Spiralbindung) und Lautschrift [ ... ] / ... /
    words = words.filter((w, i) => !(w.t.replace(/[^\p{L}\d]/gu, '').length <= 2 && w.c < 72 && !/^(a|I|to|of|in|on|at|be|do|go|le|la|un|et|il|y|à|de|du|el|en|es|lo|me|se|tu|ad|et|in|ut)$/i.test(w.t)));
    words = stripPhonetics(words);
    // einzelne kurze Schnipsel weit rechts (z. B. Heftrand) weglassen
    while (words.length > 1) {
      const w = words[words.length - 1], g = w.x0 - words[words.length - 2].x1;
      if (w.t.length <= 3 && g > lh * 2.2) words.pop(); else break;
    }
    if (!words.length) continue;
    // Zeilen, bei denen sich die Erkennung sehr unsicher ist (z. B. Ränder), weglassen
    if (mean(words.map((w) => w.c)) < 50) continue;
    lines.push({ words, h: lh, text: words.map((w) => w.t).join(' ') });
  }
  // 1. Lücken messen: die größte Lücke in einer Zeile trennt meist die Spalten
  const splits = [];
  lines.forEach((ln) => {
    let best = -1, gap = 0;
    for (let i = 1; i < ln.words.length; i++) {
      const g = ln.words[i].x0 - ln.words[i - 1].x1;
      if (g > gap) { gap = g; best = i; }
    }
    ln.gapAt = gap > ln.h * 1.1 ? best : -1;
    if (ln.gapAt > 0) splits.push((ln.words[best - 1].x1 + ln.words[best].x0) / 2);
  });
  splits.sort((a, b) => a - b);
  const colX = splits.length >= 2 ? splits[Math.floor(splits.length / 2)] : null;
  const out = [];
  lines.forEach((ln) => {
    const words = ln.words.map((w) => w.t);
    let q, a;
    const textSplit = splitVocabLine(words.join(' ').replace(/ ([=;|]) /g, '$1'));
    const sepWord = ln.words.findIndex((w, i) => i > 0 && i < ln.words.length - 1 && /^[-–—=:;|]+$/.test(w.t));
    const cuts = [];
    for (let i = 1; i < ln.words.length; i++) if (ln.words[i].x0 - ln.words[i - 1].x1 > ln.h * 1.1) cuts.push(i);
    if (sepWord > 0) { q = words.slice(0, sepWord).join(' '); a = words.slice(sepWord + 1).join(' '); }
    else if (cuts.length >= 2) { q = words.slice(0, cuts[0]).join(' '); a = words.slice(cuts[0], cuts[1]).join(' '); } // 3 Spalten: die dritte ist meist ein Beispielsatz
    else if (ln.gapAt > 0) { q = words.slice(0, ln.gapAt).join(' '); a = words.slice(ln.gapAt).join(' '); }
    else if (textSplit) { [q, a] = textSplit; }
    else if (colX != null) {
      const i = ln.words.findIndex((w) => w.x0 >= colX - ln.h * 0.5);
      if (i > 0) { q = words.slice(0, i).join(' '); a = words.slice(i).join(' '); }
      else if (i === 0) { q = ''; a = words.join(' '); }
      else { q = words.join(' '); a = ''; }
    } else { q = words.join(' '); a = ''; }
    q = cleanSide(q); a = cleanSide(a);
    // reine Störzeichen weglassen
    if (!/[\p{L}\d]{2,}/u.test(q + ' ' + a)) return;
    out.push([q, a]);
  });
  // Zeilen, bei denen nur rechts etwas steht, gehören oft zur Zeile darüber
  const merged = [];
  out.forEach(([q, a]) => {
    const prev = merged[merged.length - 1];
    if (!q && prev && prev[1]) prev[1] += ' ' + a;
    else if (!q && prev && !prev[1]) prev[1] = a;
    else merged.push([q, a]);
  });
  return merged;
}


/* ---------- Notenrechner: Welche Note brauche ich? ---------- */
function neededGrade(subject, target, kind) {
  const scale = gradeScale();
  const a = subjectAverage(subject);
  const own = a.grades.filter((g) => g.kind === kind).map(gradeNumber);
  const other = a.grades.filter((g) => g.kind !== kind).map(gradeNumber);
  const w = weightFor(subject) / 100;
  let ow = kind === 'schriftlich' ? w : 1 - w;
  const O = mean(other);
  if (O == null) ow = 1;
  if (ow <= 0) return { scale, noEffect: true };
  const sumOwn = own.reduce((x, y) => x + y, 0);
  const xx = O == null ? target * (own.length + 1) - sumOwn : ((target - (1 - ow) * O) / ow) * (own.length + 1) - sumOwn;
  return { scale, x: xx, avg: a.avg };
}
function calcResult() {
  if (!gradeSubject) return;
  const scale = gradeScale();
  const target = parseFloat(String($('#calc-target').value).replace(',', '.'));
  const box = $('#calc-result');
  if (Number.isNaN(target)) { box.replaceChildren(el('p', { class: 'muted small' }, 'Trag deinen Ziel-Schnitt ein.')); return; }
  const r = neededGrade(gradeSubject, target, $('#calc-kind').value);
  const fmtT = fmtAvg(target, scale);
  if (r.noEffect) { box.replaceChildren(el('p', {}, 'Diese Notenart zählt in diesem Fach gerade gar nicht (Gewichtung 0 %).')); return; }
  let big, text, cls = 'ok';
  if (scale === 'punkte') {
    const need = Math.max(0, Math.ceil(r.x - 1e-9));
    if (r.x > 15) { big = '✗'; text = `Mit einer einzigen Note schaffst du ${fmtT} Punkte nicht mehr. Aber jede gute Note bringt dich näher ran!`; cls = 'hard'; }
    else if (r.x <= 0) { big = '✓'; text = `Du liegst sicher über ${fmtT} Punkten, egal was kommt. 😎`; cls = 'easy'; }
    else { big = String(need); text = `Du brauchst mindestens ${need} ${need === 1 ? 'Punkt' : 'Punkte'}, damit dein Schnitt ${fmtT} oder besser ist.`; cls = need >= 13 ? 'hard' : need <= 5 ? 'easy' : 'ok'; }
  } else {
    const ok = NOTEN_VALUES.slice().reverse().find((v) => notenToNumber(v) <= r.x + 1e-9);
    if (r.x >= 6) { big = '✓'; text = `Du schaffst ${fmtT} sicher, selbst mit einer 6. 😎`; cls = 'easy'; }
    else if (!ok) { big = '✗'; text = `Mit einer einzigen Note schaffst du ${fmtT} nicht mehr. Aber jede gute Note bringt dich näher ran!`; cls = 'hard'; }
    else { big = ok; text = `Du brauchst mindestens eine ${ok}, damit dein Schnitt ${fmtT} oder besser ist.`; cls = notenToNumber(ok) <= 1.7 ? 'hard' : notenToNumber(ok) >= 4 ? 'easy' : 'ok'; }
  }
  box.replaceChildren(el('div', { class: `calc-big ${cls}` }, big), el('p', {}, text));
}
function setupCalc() {
  const scale = gradeScale();
  const a = subjectAverage(gradeSubject);
  const t = $('#calc-target');
  if (scale === 'punkte') {
    t.min = 0; t.max = 15; t.step = 1;
    t.value = a.avg == null ? 10 : Math.min(15, Math.floor(a.avg) + 1);
  } else {
    t.min = 1; t.max = 6; t.step = 0.1;
    t.value = a.avg == null ? '2.0' : Math.max(1, Math.ceil(a.avg * 2) / 2 - 0.5).toFixed(1);
  }
  $('#calc-kind').value = gradeKind;
  calcResult();
}
$('#calc-target').addEventListener('input', calcResult);
$('#calc-kind').addEventListener('change', calcResult);


/* ---------- Ausfall und Vertretung ---------- */
function changeKey(date, l) { return `${date}|${l.start}`; }
function changeOf(date, l) {
  const own = state.changes[changeKey(date, l)];
  if (own && own.type === 'normal') return null; // regulären Entfall an diesem Tag aufgehoben
  return own || classChangeOf(date, l) || regularSkip(date, l);
}
// Regulärer Entfall: Stunde fällt in bestimmten Wochen immer aus
const SKIP_OPTIONS = { '': 'Nie', even: 'In geraden Kalenderwochen', odd: 'In ungeraden Kalenderwochen', A: 'In der A-Woche', B: 'In der B-Woche' };
function isoWeekNo(d) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return Math.ceil(((t - y0) / 86400000 + 1) / 7);
}
function skipsOn(cell, date) {
  const sk = cell && cell.skip;
  if (!sk) return false;
  const d = parseIso(date);
  if (sk === 'even' || sk === 'odd') return (isoWeekNo(d) % 2 === 0) === (sk === 'even');
  if (sk === 'A' || sk === 'B') return weekOf(d) === sk;
  return false;
}
function regularSkip(date, l) {
  return l && l.cell && skipsOn(l.cell, date) ? { type: 'ausfall', note: `Regulärer Entfall (${SKIP_OPTIONS[l.cell.skip].replace(/^In /, 'in ')})`, auto: true } : null;
}
// Vertretungen aus der Klasse gelten für alle, die den Klassen-Stundenplan nutzen
function classFollowing() {
  const k = state.klasse;
  return !!(k && k.cls && k.cls.timetable && k.followClass && !isUnder16());
}
function classChangeOf(date, l) {
  if (!classFollowing()) return null;
  return (state.klasse.cls.changes || {})[changeKey(date, l)] || null;
}
const dlgChange = $('#dlg-change');
let changeCtx = null;
let changeType = '';
function openChange(l, date, opts = {}) {
  changeCtx = { key: changeKey(date, l), l, date, classOnly: !!opts.classOnly };
  const ch = (opts.classOnly ? (state.klasse.cls.changes || {})[changeCtx.key] : changeOf(date, l)) || {};
  $('#chg-class-wrap').hidden = opts.classOnly || !classFollowing();
  changeType = ch.type || '';
  const f = $('form', dlgChange);
  $('#chg-title').textContent = `${l.cell.subject} · ${lessonLabel(l)} Std.`;
  $('#chg-sub').textContent = `${formatDate(date)} · nur an diesem Tag`;
  f.subject.value = ch.subject || '';
  f.teacher.value = ch.teacher || '';
  f.room.value = ch.room || '';
  f.note.value = ch.note || '';
  f.subject.placeholder = l.cell.subject;
  f.room.placeholder = l.cell.room || '';
  f.teacher.placeholder = l.cell.teacher || '';
  renderChangeType();
  dlgChange.showModal();
}
function renderChangeType() {
  $$('#chg-type button').forEach((b) => b.classList.toggle('active', b.dataset.type === changeType));
  $('#chg-fields').hidden = changeType !== 'vertretung';
}
$$('#chg-type button').forEach((b) => b.addEventListener('click', () => { changeType = b.dataset.type; renderChangeType(); }));
setupDialog(dlgChange, (action, f) => {
  if (action !== 'save' || !changeCtx) return;
  const entry = changeType ? {
    type: changeType,
    subject: changeType === 'vertretung' ? f.subject.value.trim() : '',
    teacher: changeType === 'vertretung' ? f.teacher.value.trim() : '',
    room: changeType === 'vertretung' ? f.room.value.trim() : '',
    note: f.note.value.trim(),
  } : null;
  if (!changeCtx.classOnly) {
    if (!entry && regularSkip(changeCtx.date, changeCtx.l)) state.changes[changeCtx.key] = { type: 'normal' };
    else if (!entry) delete state.changes[changeCtx.key];
    else state.changes[changeCtx.key] = entry;
  }
  const toClass = changeCtx.classOnly || (classFollowing() && f.forClass.checked);
  if (toClass) ClassStore.setChange(changeCtx.key, entry);
  // alte Einträge aufräumen
  const limit = iso(addDays(new Date(), -30));
  Object.keys(state.changes).forEach((k) => { if (k.split('|')[0] < limit) delete state.changes[k]; });
  save(); render();
  toast((changeType === 'ausfall' ? 'Als Ausfall markiert' : changeType === 'vertretung' ? 'Vertretung eingetragen' : 'Stunde wieder normal') + (toClass ? ' · für die Klasse' : ''));
  if (currentView === 'klasse') renderKlasse();
});
// Fächer, die an einem Tag wirklich stattfinden (Ausfall weg, Vertretungsfach dazu)
function effectiveSubjects(lessons, date) {
  const out = [];
  lessons.forEach((l) => {
    const ch = changeOf(date, l);
    if (ch?.type === 'ausfall') return;
    out.push(ch?.type === 'vertretung' && ch.subject ? ch.subject : l.cell.subject);
  });
  return [...new Set(out)];
}


/* ---------- Noten-Grafiken: Ring, Netz, Trend ---------- */
// Trend: letzte Note gegenüber dem Schnitt davor
function gradeTrend(grades, scale) {
  if (grades.length < 2) return 0;
  const sorted = grades.slice().sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  const last = goodness(gradeNumber(sorted[sorted.length - 1]), scale);
  const prev = goodness(mean(sorted.slice(0, -1).map(gradeNumber)), scale);
  if (last > prev + 0.04) return 1;
  if (last < prev - 0.04) return -1;
  return 0;
}
function trendBadge(t) {
  if (!t) return el('span', { class: 'trend flat', title: 'Gleichbleibend' }, '→');
  return el('span', { class: `trend ${t > 0 ? 'up' : 'down'}`, title: t > 0 ? 'Wird besser' : 'Wird schlechter' }, t > 0 ? '↗' : '↘');
}
// großer Ring für den Gesamtschnitt
function gradeRing(avg, scale) {
  const g = avg == null ? 0 : Math.max(0.02, goodness(avg, scale));
  const R = 54, C = 2 * Math.PI * R;
  const wrap = el('div', { class: 'ring' });
  wrap.innerHTML = `<svg viewBox="0 0 140 140" aria-hidden="true">
    <circle cx="70" cy="70" r="${R}" class="ring-track"/>
    <circle cx="70" cy="70" r="${R}" class="ring-val" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${C.toFixed(1)}" transform="rotate(-90 70 70)"/>
  </svg>`;
  wrap.append(el('div', { class: 'ring-text' }, el('b', {}, fmtAvg(avg, scale)), el('span', {}, scale === 'punkte' ? 'Punkte' : 'Schnitt')));
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const v = $('.ring-val', wrap);
    if (v) v.style.strokeDashoffset = (C * (1 - g)).toFixed(1);
  }));
  return wrap;
}
// Netzdiagramm über alle Fächer (außen = besser)
function gradeRadar(avgs, scale) {
  const rows = avgs.filter((a) => a.avg != null);
  if (rows.length < 3) {
    return `<p class="muted small">Sobald du in mindestens drei Fächern Noten hast, entsteht hier dein persönliches Fächer-Netz. (${rows.length} von 3)</p>`;
  }
  const W = 520, H = 330, cx = W / 2, cy = H / 2 + 4, R = 112;
  const n = rows.length;
  const ang = (i) => -Math.PI / 2 + (i * 2 * Math.PI) / n;
  const pt = (i, r) => [cx + Math.cos(ang(i)) * r, cy + Math.sin(ang(i)) * r];
  const id = 'rg' + uid();
  let svg = `<svg viewBox="0 0 ${W} ${H}" class="radar" role="img" aria-label="Fächer-Netz">
    <defs><radialGradient id="${id}"><stop offset="0%" stop-color="var(--accent)" stop-opacity=".15"/><stop offset="100%" stop-color="var(--accent)" stop-opacity=".45"/></radialGradient></defs>`;
  [0.25, 0.5, 0.75, 1].forEach((f) => {
    svg += `<polygon class="r-grid" points="${rows.map((_, i) => pt(i, R * f).map((v) => v.toFixed(1)).join(',')).join(' ')}"/>`;
  });
  rows.forEach((_, i) => { const [x, y] = pt(i, R); svg += `<line class="r-grid" x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`; });
  const poly = rows.map((a, i) => pt(i, R * Math.max(0.05, goodness(a.avg, scale))).map((v) => v.toFixed(1)).join(',')).join(' ');
  svg += `<g class="r-shape" style="transform-origin:${cx}px ${cy}px"><polygon points="${poly}" fill="url(#${id})" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round"/>`;
  rows.forEach((a, i) => {
    const [x, y] = pt(i, R * Math.max(0.05, goodness(a.avg, scale)));
    svg += `<g><title>${escapeHtml(a.name)}: ${fmtAvg(a.avg, scale)}</title><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="12" fill="transparent"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="${subjectColor(a.name)}" stroke="var(--card)" stroke-width="2"/></g>`;
  });
  svg += '</g>';
  rows.forEach((a, i) => {
    const [x, y] = pt(i, R + 22);
    const anchor = Math.abs(x - cx) < 8 ? 'middle' : x > cx ? 'start' : 'end';
    const name = a.name.length > 11 ? a.name.slice(0, 10) + '…' : a.name;
    svg += `<text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="${anchor}" class="r-label">${escapeHtml(name)}<tspan class="r-val" dx="4">${fmtAvg(a.avg, scale)}</tspan></text>`;
  });
  return svg + '</svg>';
}
// kleine Verlaufslinie für die Fach-Kacheln
function sparkline(grades, scale, color) {
  if (grades.length < 2) return '';
  const W = 120, H = 34, P = 4;
  const pts = grades.slice().sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  const x = (i) => P + (i * (W - 2 * P)) / (pts.length - 1);
  const y = (g) => P + (1 - goodness(gradeNumber(g), scale)) * (H - 2 * P);
  const d = pts.map((g, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(g).toFixed(1)}`).join(' ');
  const id = 'sp' + uid();
  return `<svg viewBox="0 0 ${W} ${H}" class="spark" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${color}" stop-opacity=".35"/><stop offset="100%" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>
    <path d="${d} L${x(pts.length - 1).toFixed(1)},${H} L${x(0).toFixed(1)},${H} Z" fill="url(#${id})"/>
    <path d="${d}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
}



function fmtDuration(m) {
  if (!m) return '0 Min.';
  if (m < 60) return `${m} Min.`;
  return `${Math.floor(m / 60)} Std.${m % 60 ? ` ${m % 60} Min.` : ''}`;
}
/* ---------- Aktivität mitzählen (für Wochenrückblick) ---------- */
function track(kind, n = 1) {
  const d = todayIso();
  const day = state.stats[d] || (state.stats[d] = {});
  day[kind] = (day[kind] || 0) + n;
  // nur die letzten 60 Tage behalten
  const limit = iso(addDays(new Date(), -60));
  Object.keys(state.stats).forEach((k) => { if (k < limit) delete state.stats[k]; });
}
const LEARN_KINDS = ['cards', 'quiz', 'plan', 'focus'];

/* ---------- Test-Countdown mit Lernplan ---------- */
const PLAN_TYPES = ['test', 'klassenarbeit', 'klausur', 'referat'];
// Themen gleichmäßig auf die Tage bis zum Test verteilen; der letzte Tag ist zum Wiederholen
function studyPlan(e) {
  const today = todayIso();
  const left = daysBetween(today, e.date);
  if (left < 1) return null;
  const nDays = Math.min(left, 7);
  const start = iso(addDays(parseIso(e.date), -nDays));
  const topics = topicsOf(e);
  const items = topics.length ? topics : ['Stoff durchgehen'];
  const learnDays = nDays > items.length && nDays > 1 ? nDays - 1 : nDays;
  const days = Array.from({ length: nDays }, (_, i) => ({ date: iso(addDays(parseIso(start), i)), topics: [] }));
  items.forEach((t, i) => days[Math.min(learnDays - 1, Math.floor((i * learnDays) / items.length))].topics.push(t));
  if (learnDays < nDays) days[nDays - 1].topics.push('Alles nochmal wiederholen');
  // Tage vor heute (falls der Plan schon läuft) bleiben drin, damit man sieht, was war
  return { days, todayIdx: days.findIndex((d) => d.date === today) };
}
function planCard(e) {
  const plan = studyPlan(e);
  if (!plan) return null;
  e.learned = Array.isArray(e.learned) ? e.learned : [];
  const today = todayIso();
  const todayDay = plan.days[plan.todayIdx];
  const doneToday = e.learned.includes(today);
  const deck = state.decks.find((d) => sameSubject(d.subject, e.subject) && d.cards.length);
  const left = daysBetween(today, e.date);
  return el('div', { class: 'card plan-card', style: `--c:${subjectColor(e.subject)}` },
    el('div', { class: 'plan-head' },
      el('div', { class: 'plan-count' }, el('b', {}, left), el('span', {}, left === 1 ? 'Tag' : 'Tage')),
      el('div', { class: 'plan-title' },
        el('span', { class: 'muted small' }, `${EVENT_TYPES[e.type] || 'Test'} · ${formatDate(e.date, false)}`),
        el('b', {}, e.subject || e.title || 'Test')),
      el('button', { class: 'btn small-btn', onclick: () => viewTest(e) }, 'Themen')),
    el('div', { class: 'plan-days' }, plan.days.map((d, i) => el('span', {
      class: `pd ${d.date === today ? 'today' : ''} ${e.learned.includes(d.date) ? 'done' : ''} ${d.date < today && !e.learned.includes(d.date) ? 'missed' : ''}`,
      title: `${formatDate(d.date, false)}: ${d.topics.join(', ') || 'frei'}`,
    }, el('i', {}, DAY_NAMES[weekdayIndex(parseIso(d.date))].slice(0, 2)), el('span', {}, e.learned.includes(d.date) ? '✓' : d.topics.length ? '•' : '–')))),
    el('div', { class: 'plan-today' },
      el('span', { class: 'mini-label' }, 'Heute dran'),
      todayDay && todayDay.topics.length
        ? el('ul', {}, todayDay.topics.map((t) => el('li', {}, t)))
        : el('p', { class: 'muted small' }, 'Heute ist nichts geplant. Gönn dir eine Pause oder wiederhole kurz.')),
    el('div', { class: 'plan-actions' },
      deck && el('button', { class: 'btn', onclick: () => startQuiz(deck) }, '❏ Quiz zu ' + deck.name),
      el('button', {
        class: `btn ${doneToday ? 'done-btn' : 'primary'}`, disabled: doneToday,
        onclick: () => { e.learned.push(today); track('plan'); save(); earn(5, 'Für den Test gelernt', 'plan'); render(); },
      }, doneToday ? 'Heute gelernt ✓' : 'Heute gelernt (+5 🪙)')),
  );
}
function renderPlans() {
  const limit = iso(addDays(new Date(), 21));
  const tests = state.events.filter((e) => PLAN_TYPES.includes(e.type) && e.date > todayIso() && e.date <= limit)
    .sort((a, b) => a.date.localeCompare(b.date));
  $('#today-plan').replaceChildren(...tests.map(planCard).filter(Boolean));
}

/* ---------- Quiz aus Karteikarten ---------- */
function normAnswer(t) {
  return t.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/\b(der|die|das|the|to|le|la|les|el|los|las)\b/g, '').replace(/[^a-z0-9äöüß ]/g, '').replace(/\s+/g, ' ').trim();
}
function editDistance(a, b) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  }
  return dp[a.length][b.length];
}
// richtig, fast richtig (Tippfehler) oder falsch; mehrere Bedeutungen mit Komma erlaubt
function checkAnswer(given, correct) {
  const g = normAnswer(given);
  if (!g) return 'wrong';
  const options = correct.split(/[,;/]/).map(normAnswer).filter(Boolean);
  if (options.includes(g) || normAnswer(correct) === g) return 'right';
  if (options.some((o) => o.length > 3 && editDistance(o, g) <= (o.length > 7 ? 2 : 1))) return 'almost';
  return 'wrong';
}
let quiz = null;
function startQuiz(deck) {
  const cards = deck.cards.filter((c) => c.q && c.a);
  if (cards.length < 2) { toast('Für ein Quiz brauchst du mindestens 2 Karten'); return; }
  const qs = shuffle(cards.slice()).slice(0, 15);
  quiz = { deck, qs, i: 0, right: 0, mode: cards.length >= 4 ? 'choice' : 'type', answered: false, cards };
  learn = null;
  $('#learn-deck').textContent = `Quiz · ${deck.name}`;
  dlgLearn.showModal();
  renderQuiz();
}
function renderQuiz() {
  const stage = $('#learn-stage');
  $('#learn-bar').style.width = `${(quiz.i / quiz.qs.length) * 100}%`;
  $('#learn-count').textContent = `${quiz.i} / ${quiz.qs.length}`;
  if (quiz.i >= quiz.qs.length) return finishQuiz();
  const deck = quiz.deck;
  const c = quiz.qs[quiz.i];
  const rev = deck.dir === 'ba';
  const [q, a] = rev ? [c.a, c.q] : [c.q, c.a];
  const [qSide, aSide] = rev ? [deck.back, deck.front] : [deck.front, deck.back];
  quiz.answered = false;
  const next = () => { quiz.i++; renderQuiz(); };
  const mark = (ok, chosen) => {
    if (quiz.answered) return;
    quiz.answered = true;
    if (ok) quiz.right++;
    track('quiz');
    $('.quiz-q', stage).classList.add(ok ? 'ok' : 'bad');
    setTimeout(next, ok ? 650 : 1600);
  };
  const modeSwitch = quiz.cards.length < 4 ? '' : el('div', { class: 'segmented quiz-mode' },
    el('button', { type: 'button', class: quiz.mode === 'choice' ? 'active' : '', onclick: () => { quiz.mode = 'choice'; renderQuiz(); } }, 'Auswählen'),
    el('button', { type: 'button', class: quiz.mode === 'type' ? 'active' : '', onclick: () => { quiz.mode = 'type'; renderQuiz(); } }, 'Eintippen'));
  const head = el('div', { class: 'quiz-q' }, el('span', { class: 'side' }, `${qSide} → ${aSide}`), el('div', { class: 'word' }, q));
  if (quiz.mode === 'choice') {
    const pool = shuffle(quiz.cards.filter((x) => x !== c).map((x) => (rev ? x.q : x.a)).filter((t, i, arr) => t !== a && arr.indexOf(t) === i)).slice(0, 3);
    const opts = shuffle([a, ...pool]);
    stage.replaceChildren(modeSwitch, head, el('div', { class: 'quiz-opts' }, opts.map((o) => el('button', {
      type: 'button', class: 'quiz-opt',
      onclick: (ev) => {
        if (quiz.answered) return;
        const ok = o === a;
        ev.currentTarget.classList.add(ok ? 'ok' : 'bad');
        if (!ok) $$('.quiz-opt', stage).find((b) => b.textContent === a)?.classList.add('ok');
        mark(ok);
      },
    }, o))));
  } else {
    const input = el('input', { class: 'quiz-input', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: `${aSide} eintippen …` });
    const fb = el('p', { class: 'quiz-fb' });
    const submit = () => {
      if (quiz.answered) return;
      const res = checkAnswer(input.value, a);
      if (res === 'right') fb.textContent = 'Richtig! ✓';
      else if (res === 'almost') fb.textContent = `Fast! Richtig geschrieben: ${a}`;
      else fb.textContent = `Richtig wäre: ${a}`;
      fb.className = `quiz-fb ${res}`;
      input.disabled = true;
      mark(res !== 'wrong');
    };
    input.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); ev.stopPropagation(); submit(); } });
    stage.replaceChildren(modeSwitch, head, input, fb,
      el('div', { class: 'quiz-actions' },
        el('button', { type: 'button', class: 'btn', onclick: () => { input.value = ''; submit(); } }, 'Weiß ich nicht'),
        el('button', { type: 'button', class: 'btn primary', onclick: submit }, 'Prüfen')));
    setTimeout(() => input.focus(), 60);
  }
}
function finishQuiz() {
  const pct = Math.round((quiz.right / quiz.qs.length) * 100);
  if (pct >= 90) setTimeout(() => confetti(), 200);
  const stats = state.cardStats.date === todayIso() ? state.cardStats : (state.cardStats = { date: todayIso(), sessions: 0 });
  let coins = 0;
  if (quiz.qs.length >= 5 && stats.sessions < 3) { stats.sessions++; coins = pct >= 80 ? 8 : 5; }
  const deck = quiz.deck;
  $('#learn-stage').replaceChildren(el('div', { class: 'learn-done' },
    el('div', { class: 'done-emoji' }, pct >= 90 ? '🏆' : pct >= 60 ? '💪' : '🌱'),
    el('h2', {}, `${quiz.right} von ${quiz.qs.length} richtig`),
    el('div', { class: 'score-bar' }, el('span', { style: `width:${pct}%` })),
    el('p', { class: 'muted' }, pct >= 90 ? 'Das sitzt! Bereit für den Test.' : pct >= 60 ? 'Schon gut. Ein Durchgang mehr, dann sitzt es.' : 'Lern die Karten nochmal mit „Jetzt lernen“, dann klappt das Quiz besser.'),
    el('div', { class: 'row gap center-row' },
      el('button', { type: 'button', class: 'btn', onclick: () => startQuiz(deck) }, 'Nochmal'),
      el('button', { type: 'button', class: 'btn primary', onclick: () => dlgLearn.close() }, 'Fertig'))));
  quiz = null;
  save();
  if (coins) setTimeout(() => earn(coins, 'Quiz geschafft', 'quiz'), 300);
}
dlgLearn.addEventListener('close', () => { quiz = null; });

/* ---------- Wochenrückblick ---------- */
function weekCard() {
  const mon = mondayOf(new Date());
  const days = Array.from({ length: 7 }, (_, i) => iso(addDays(mon, i)));
  const sum = (k) => days.reduce((n, d) => n + (state.stats[d]?.[k] || 0), 0);
  const hw = sum('hw'), cards = sum('cards') + sum('quiz'), focus = sum('focusMin'), plan = sum('plan');
  const score = (d) => { const s = state.stats[d] || {}; return (s.hw || 0) * 3 + (s.cards || 0) * 0.3 + (s.quiz || 0) * 0.3 + (s.focusMin || 0) * 0.2 + (s.plan || 0) * 4; };
  const max = Math.max(1, ...days.map(score));
  const today = todayIso();
  const total = hw + cards + focus + plan;
  return el('div', { class: 'card week-card' },
    el('div', { class: 'q-head' }, el('h2', {}, 'Deine Woche'), el('span', { class: 'spacer' }), el('span', { class: 'muted small' }, streak() ? `🔥 ${streak()} ${streak() === 1 ? 'Tag' : 'Tage'} in Folge` : 'Starte heute deine Serie 🔥')),
    el('div', { class: 'week-bars' }, days.map((d, i) => el('div', { class: `wb ${d === today ? 'today' : ''} ${d > today ? 'future' : ''}`, title: formatDate(d, false) },
      el('span', { class: 'wb-bar' }, el('i', { style: `height:${Math.max(score(d) ? 10 : 0, (score(d) / max) * 100)}%` })),
      el('span', { class: 'wb-day' }, DAY_NAMES[i].slice(0, 2))))),
    total
      ? el('div', { class: 'week-stats' },
        el('div', {}, el('b', {}, hw), el('span', {}, 'Hausaufgaben')),
        el('div', {}, el('b', {}, cards), el('span', {}, 'Karten geübt')),
        el('div', {}, el('b', {}, fmtDuration(focus)), el('span', {}, 'Fokus')),
        el('div', {}, el('b', {}, plan), el('span', {}, 'Lerntage')))
      : el('p', { class: 'muted small' }, 'Hier siehst du, was du diese Woche geschafft hast. Hak eine Hausaufgabe ab oder lerne ein paar Karten, dann geht’s los.'));
}


/* ---------- Fokus-Karte bei den Hausaufgaben ---------- */
function renderHwFocus() {
  const r = state.rewards;
  const open = state.homework.filter((h) => !h.done && h.due >= todayIso()).length;
  $('#hw-focus').replaceChildren(
    el('div', { class: 'fc-text' },
      el('b', {}, '⏱ Fokus-Zeit'),
      el('span', {}, open ? `${open} ${open === 1 ? 'Aufgabe wartet' : 'Aufgaben warten'}. Handy weg, Timer an.` : 'Ungestört lernen und Münzen sammeln.'),
      r.focusMinutes > 0 && el('span', { class: 'fc-total' }, `Schon ${fmtDuration(r.focusMinutes)} fokussiert`)),
    el('div', { class: 'fc-btns' }, FOCUS_OPTIONS.map((o) => el('button', { class: 'fc-btn', onclick: () => startFocus(o.min) },
      el('b', {}, o.min), el('span', {}, 'Min.'), el('i', {}, `+${o.coins} 🪙`)))),
  );
}

/* ---------- Einführung (Tutorial) ---------- */
const TUTORIAL_KEY = 'schulplaner.tutorial';
const TUT_STEPS = [
  { art: '🦊', title: 'Willkommen bei NextClassmate!', text: 'Ich bin Flix, dein Lern-Fuchs! Ich zeig dir alles, folg mir einfach. In zwei Minuten kennst du dich aus. Du kannst die Einführung jederzeit in den Einstellungen nochmal ansehen.' },
  { art: '▦', view: 'timetable', title: 'Zuerst: dein Stundenplan', text: 'Tippe auf ein leeres Feld und trag Fach, Raum und Lehrer ein. Die Farbe des Fachs wählst du direkt dort aus. Alles andere baut auf dem Plan auf.' },
  { art: '☀︎', view: 'today', title: 'Heute', text: 'Hier siehst du deine Stunden, das Wetter, was fällig ist und was morgen in den Ranzen muss. Mit ⇄ markierst du Ausfall oder Vertretung.' },
  { art: '✎', view: 'homework', title: 'Hausaufgaben', text: 'Trag Aufgaben mit ＋ ein und hak sie ab. Mit dem Fokus-Timer arbeitest du ungestört, mit Regen-, Wald- oder Meer-Szene, und sammelst Münzen.' },
  { art: '❏', view: 'cards', title: 'Karteikarten', text: 'Fotografier deine Vokabelliste, die App macht Karten daraus. Was du schon kannst, kommt seltener dran.' },
  { art: '☺︎', view: 'klasse', title: 'Klasse', text: 'Teilt Hausaufgaben, Tests und euren Stundenplan mit der Klasse. Einer stellt den Plan ein, alle anderen übernehmen ihn mit einem Tipp, und Ausfälle sehen alle sofort. Dafür brauchst du ein Konto (ab 16).' },
  { art: '★', view: 'grades', title: 'Noten', text: 'Trag Noten ein und sieh deinen Schnitt mit Diagramm für jedes Fach. Der Notenrechner sagt dir, welche Note du für dein Ziel brauchst.' },
  { art: '✍︎', view: 'font', title: 'Deine Schrift', text: 'Schreib jeden Buchstaben mindestens zweimal (je öfter, desto echter), dann setzt die App Texte in deiner Handschrift. Größe, Neigung und Farbe stellst du ein und speicherst alles als PDF.' },
  { art: '∑', view: 'calc', title: 'Mathe-Rechner', text: 'Ein Rechner für alles bis zum Abitur: Gleichungen mit Rechenweg, Graphen, Ableitungen und Integrale, Vektoren, Matrizen und Stochastik. Die letzten 10 Rechnungen merkt er sich.' },
  { art: '♪', view: 'music', title: 'Musik', text: 'Ein Mini-Klavier mit Noten darüber. Ich erkenne Intervalle und Akkorde, transponiere für dich, und unter „Noten schreiben“ tippst du Notennamen ein, ich zeichne sie im Violin-, Bass- oder Altschlüssel.' },
  { art: '🪙', target: '#coin-btn', title: 'Münzen und Serien', text: 'Für Hausaufgaben, gepackten Ranzen, Fokus und Lernen gibt es Münzen. Damit schaltest du Farben und Diagramme frei. Warst du mal einen Tag nicht da, rettest du deine Serie mit Münzen. Und für jeden Freund, den du einlädst, gibt es 100 Münzen.' },
];
let tutStep = 0;
function showTutorial(fromStart = true) {
  if (fromStart) tutStep = 0;
  const s = TUT_STEPS[tutStep];
  if (s.view && currentView !== s.view) showView(s.view);
  const card = $('.tut-card');
  card.classList.remove('in'); void card.offsetWidth; card.classList.add('in');
  $('#tut-art').textContent = s.art;
  setTimeout(() => tutFlix(s), 30);
  $('#tut-title').textContent = s.title;
  $('#tut-text').textContent = s.text;
  $('#tut-dots').replaceChildren(...TUT_STEPS.map((_, i) => el('span', { class: i === tutStep ? 'on' : '' })));
  $('#tut-next').textContent = tutStep === TUT_STEPS.length - 1 ? 'Los geht’s' : 'Weiter';
  $('#tut-skip').hidden = tutStep === TUT_STEPS.length - 1;
  $('#tutorial').hidden = false;
}
// Flix führt durch die Einführung: Er läuft zum passenden Tab, zeigt darauf und erklärt
function tutFlix(s) {
  const fx = $('#tut-flix'), spot = $('#tut-spot'), card = $('.tut-card');
  const hasFox = typeof FLIX_SVG === 'string';
  $('#tutorial').classList.toggle('with-flix', hasFox);
  if (!hasFox) return;
  if (!fx.firstChild) { const b = el('div', { class: 'flix-fox' }); b.innerHTML = FLIX_SVG; fx.append(b); }
  const target = s.target ? $(s.target) : s.view ? ($(`.tabbar button[data-view="${s.view}"]`) || (getComputedStyle($('.tabbar')).display === 'none' ? $(`.side-menu button[data-view="${s.view}"]`) : $('#tab-menu'))) : null;
  if (target && target.closest('.tabbar')) target.scrollIntoView({ block: 'nearest', inline: 'center' });
  const last = tutStep === TUT_STEPS.length - 1;
  fx.dataset.mood = tutStep === 0 ? 'wave' : last ? 'jump' : target ? 'tip' : 'happy';
  fx.classList.remove('react'); void fx.offsetWidth; fx.classList.add('react');
  const cr = card.getBoundingClientRect();
  if (target) {
    setTimeout(() => {
      const r = target.getBoundingClientRect();
      spot.hidden = false;
      Object.assign(spot.style, { left: `${r.left - 4}px`, top: `${r.top - 4}px`, width: `${r.width + 8}px`, height: `${r.height + 8}px` });
      // Flix läuft auf der Karte zu der Stelle über dem Tab
      const x = Math.min(Math.max(r.left + r.width / 2 - cr.left - 40, 4), cr.width - 84);
      const old = parseFloat(fx.style.left || '0');
      fx.classList.toggle('walking', Math.abs(old - x) > 8);
      fx.style.left = `${x}px`;
      fx.classList.toggle('below', r.top > cr.bottom); // Ziel ist unter der Karte: Flix zeigt nach unten
      fx.classList.toggle('above', r.bottom < cr.top);
      setTimeout(() => fx.classList.remove('walking'), 650);
    }, 120);
  } else {
    spot.hidden = true;
    fx.classList.remove('below', 'above');
    fx.style.left = `${cr.width / 2 - 40}px`;
  }
}
window.addEventListener('resize', () => { if (!$('#tutorial').hidden) tutFlix(TUT_STEPS[tutStep]); });
function endTutorial() {
  $('#tut-spot').hidden = true;
  $('#tutorial').hidden = true;
  localStorage.setItem(TUTORIAL_KEY, '1');
  showView(Object.keys(state.timetable).length ? 'today' : 'timetable');
  setTimeout(maybeBetaNotice, 500);
}
/* Beta-Hinweis: einmal zeigen */
const BETA_KEY = 'schulplaner.beta';
function maybeBetaNotice() {
  if (localStorage.getItem(BETA_KEY) || document.body.classList.contains('logged-out') || !$('#tutorial').hidden || document.querySelector('dialog[open]')) return;
  $('#dlg-beta').showModal();
}
$('#dlg-beta').addEventListener('close', () => localStorage.setItem(BETA_KEY, '1'));
$('#feedback-btn').addEventListener('click', () => {
  const body = `\n\n---\nVersion: ${document.querySelector('#view-settings .muted.small.center')?.textContent.match(/Version [\d.]+/)?.[0] || ''}\nGerät: ${navigator.userAgent}`;
  location.href = `mailto:leopold.beuer@icloud.com?subject=${encodeURIComponent('NextClassmate Beta: Feedback')}&body=${encodeURIComponent('Was ist passiert oder was wünschst du dir?' + body)}`;
});
$('#tut-next').addEventListener('click', () => {
  if (tutStep >= TUT_STEPS.length - 1) endTutorial();
  else { tutStep++; showTutorial(false); }
});
$('#tut-skip').addEventListener('click', endTutorial);
$('#tutorial-again').addEventListener('click', () => showTutorial(true));
function maybeTutorial() {
  if (!localStorage.getItem(TUTORIAL_KEY) && !document.body.classList.contains('logged-out')) setTimeout(() => showTutorial(true), 400);
}


/* ---------- Packliste für morgen ---------- */
// Aus Stundenplan, „Mitbringen“ pro Fach, Hausaufgaben und Tests; alles zum Abhaken
function splitBring(t) { return String(t || '').split(/\s*[,;\n]\s*|\s+und\s+/).map((x) => x.trim()).filter(Boolean); }
function packItems(date, subjects) {
  const items = [];
  subjects.forEach((s) => {
    if (!/^(sport|schwimm)/i.test(s)) items.push({ key: `s:${s}`, subject: s, text: `${s}-Sachen (Buch, Heft)`, base: true });
    const own = state.subjects[s]?.bring;
    splitBring(own != null && own !== '' ? own : bringDefault(s)).forEach((t) => items.push({ key: `b:${s}:${t.toLowerCase()}`, subject: s, text: t }));
  });
  state.homework.filter((h) => h.due === date).forEach((h) => items.push({ key: `h:${h.id}`, subject: h.subject, text: h.kind === 'vortrag' ? `Vortrag: ${h.text} (Folien/Plakat)` : `Hausaufgabe ${h.subject} einpacken`, hw: h }));
  state.events.filter((e) => e.date === date).forEach((e) => items.push({ key: `e:${e.id}`, subject: e.subject, text: `Für den Test ${e.subject}: Stifte, Lineal, Lernzettel` }));
  const pk = state.pack?.[date];
  (pk?.extra || []).forEach((t, i) => items.push({ key: `x:${i}:${t}`, text: t, extra: i }));
  return items;
}
let packEditing = null, packDraft = null;
function packList(date, subjects) {
  state.pack = state.pack || {};
  const pk = state.pack[date] || (state.pack[date] = { checked: {}, extra: [] });
  const items = packItems(date, subjects);
  const done = items.filter((i) => pk.checked[i.key]).length;
  const packed = !!state.rewards.packed[date];
  const missingBring = subjects.filter((s) => !(state.subjects[s]?.bring) && !bringDefault(s));
  const toggle = (it) => {
    pk.checked[it.key] = !pk.checked[it.key]; buzz(6); save();
    const all = packItems(date, subjects).every((i) => pk.checked[i.key]);
    if (all && !state.rewards.packed[date]) { state.rewards.packed[date] = true; earn(5, 'Ranzen gepackt', 'pack'); confetti(30); }
    render();
  };
  const editBring = (s) => { packEditing = s; render(); setTimeout(() => $('.pack-edit input')?.focus(), 30); };
  const bringEditor = (s) => {
    const inp = el('input', { value: packDraft ?? state.subjects[s]?.bring ?? bringDefault(s), oninput: (e) => { packDraft = e.target.value; }, placeholder: 'z. B. Zirkel, Geodreieck, Atlas', 'aria-label': `Was du für ${s} mitbringen musst`, enterkeyhint: 'done' });
    const ok = () => { if (packEditing !== s) return; packEditing = null; packDraft = null; ensureSubject(s); state.subjects[s].bring = inp.value.trim(); save(); render(); if (inp.value.trim()) toast(`Gemerkt: Für ${s} steht das jetzt immer auf der Packliste ✓`); };
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); ok(); } });
    return el('div', { class: 'pack-edit' }, el('span', { class: 'muted small' }, `🎒 Was brauchst du für ${s}? Mehreres mit Komma trennen.`), el('div', { class: 'row gap' }, inp, el('button', { class: 'btn primary small-btn', onclick: ok }, 'Fertig')));
  };
  const box = el('div', { class: `pack-list ${packed ? 'all-done' : ''}` },
    el('div', { class: 'pack-head' }, el('b', {}, '🎒 Packliste'), el('span', { class: 'pack-count' }, `${done}/${items.length}`),
      el('div', { class: 'pack-bar' }, el('i', { style: `width:${items.length ? Math.round(done / items.length * 100) : 0}%` }))),
    missingBring.length > 0 && el('p', { class: 'pack-tip' }, '💡 ', el('b', {}, 'Tipp: '), 'Tipp bei einem Fach auf ', el('b', {}, '„＋ Mitbringen“'), ' und trag ein, was du dafür brauchst. Dann steht es jedes Mal automatisch hier.'),
    ...subjects.map((s) => el('div', { class: 'pack-subj', style: `--c:${subjectColor(s)}` },
      el('div', { class: 'pack-subj-head' }, el('span', { class: 'pack-dot' }), el('b', {}, s),
        packEditing !== s && el('button', { class: `pack-add ${state.subjects[s]?.bring || bringDefault(s) ? '' : 'empty'}`, onclick: () => editBring(s) }, state.subjects[s]?.bring || bringDefault(s) ? '✎ Mitbringen' : '＋ Mitbringen')),
      packEditing === s && bringEditor(s),
      items.filter((i) => i.subject === s && !i.extra && i.extra !== 0).map((it) => packRow(it, pk, toggle)))),
    ...items.filter((i) => !subjects.includes(i.subject) && i.extra == null).map((it) => packRow(it, pk, toggle)),
    ...items.filter((i) => i.extra != null).map((it) => packRow(it, pk, toggle, () => { pk.extra.splice(it.extra, 1); delete pk.checked[it.key]; save(); render(); })),
    (() => {
      const inp = el('input', { placeholder: '＋ Nur für morgen, z. B. Elternbrief, Geld', 'aria-label': 'Etwas nur für morgen einpacken', enterkeyhint: 'done' });
      const add = () => { const v = inp.value.trim(); if (!v) return; pk.extra.push(v); save(); render(); };
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } });
      return el('div', { class: 'pack-extra' }, inp, el('button', { class: 'btn small-btn', onclick: add }, 'Dazu'));
    })(),
    packed ? el('p', { class: 'pack-done' }, '✓ Ranzen gepackt! Super 🦊')
      : el('button', { class: 'pack-btn', onclick: () => { items.forEach((i) => { pk.checked[i.key] = true; }); state.rewards.packed[date] = true; earn(5, 'Ranzen gepackt', 'pack'); save(); render(); } }, 'Alles eingepackt (+5 🪙)'));
  return box;
}
function packRow(it, pk, toggle, del) {
  const on = !!pk.checked[it.key];
  return el('div', { class: `pack-row ${on ? 'on' : ''}` },
    el('button', { class: 'pack-check', role: 'checkbox', 'aria-checked': String(on), onclick: () => toggle(it) }, el('span', { class: 'pack-box' }, on ? '✓' : ''), el('span', { class: 'pack-txt' }, it.text)),
    del && el('button', { class: 'icon-btn pack-del', 'aria-label': 'Entfernen', onclick: del }, '×'));
}

/* ---------- Mitbringen pro Fach ---------- */
function bringDefault(subject) {
  const s = (subject || '').toLowerCase();
  if (s.startsWith('sport')) return 'Sportzeug, Trinkflasche';
  if (s.startsWith('schwimm')) return 'Badesachen, Handtuch';
  return '';
}
function bringIcon(subject) {
  const s = (subject || '').toLowerCase();
  if (s.startsWith('sport')) return '🎽';
  if (s.startsWith('schwimm')) return '🩱';
  if (s.startsWith('kunst')) return '🎨';
  if (s.startsWith('musik')) return '🎵';
  return '🎒';
}
function bringList(subjects) {
  return subjects.map((s) => {
    const own = state.subjects[s]?.bring;
    const text = own != null && own !== '' ? own : bringDefault(s);
    return text ? { subject: s, text } : null;
  }).filter(Boolean);
}

/* ---------- Haptik: Vibration und Konfetti ---------- */
function buzz(pattern = 12) {
  try { if (navigator.vibrate) navigator.vibrate(pattern); } catch (e) { /* nicht unterstützt */ }
}
// Konfetti fliegt in Bögen nach oben und fällt wieder
function confetti(n = 36) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const colors = ['var(--accent)', '#f5b546', '#2cc39d', '#e5566f', '#5aa2ff', '#d55db0'];
  for (let i = 0; i < n; i++) {
    const c = el('span', { class: 'confetto' });
    c.style.background = colors[i % colors.length];
    c.style.left = `${50 + (Math.random() - 0.5) * 20}vw`;
    document.body.append(c);
    const dx = (Math.random() - 0.5) * 520, up = 260 + Math.random() * 260, rot = (Math.random() - 0.5) * 900;
    c.animate([
      { transform: 'translate(0,0) rotate(0)', opacity: 1 },
      { transform: `translate(${dx * 0.6}px, ${-up}px) rotate(${rot / 2}deg)`, opacity: 1, offset: 0.45 },
      { transform: `translate(${dx}px, ${-up + 520}px) rotate(${rot}deg)`, opacity: 0 },
    ], { duration: 1400 + Math.random() * 600, easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = () => c.remove();
  }
}

/* ---------- Tagesziele als Ring ---------- */
function questRing(items, q) {
  const R = 30, C = 2 * Math.PI * R, gap = 6, seg = C / items.length;
  const colors = ['#5aa2ff', '#f5b546', 'var(--accent)'];
  let arcs = '';
  items.forEach((it, i) => {
    const len = seg - gap;
    arcs += `<circle cx="40" cy="40" r="${R}" fill="none" stroke="var(--line)" stroke-width="9" stroke-linecap="round" stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-i * seg}" transform="rotate(-90 40 40)"/>`;
    if (q[it.k]) arcs += `<circle class="qr-on" cx="40" cy="40" r="${R}" fill="none" stroke="${colors[i % 3]}" stroke-width="9" stroke-linecap="round" stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-i * seg}" transform="rotate(-90 40 40)"/>`;
  });
  const done = items.filter((i) => q[i.k]).length;
  const wrap = el('div', { class: 'q-ring' });
  wrap.innerHTML = `<svg viewBox="0 0 80 80" aria-hidden="true">${arcs}</svg>`;
  wrap.append(el('div', { class: 'q-ring-text' }, el('b', {}, `${done}/${items.length}`)));
  return wrap;
}

/* ---------- Fokus-Sounds (werden im Browser erzeugt, keine Dateien, keine Lizenzfragen) ---------- */
const SOUNDS = [
  { id: 'none', icon: '🔇', name: 'Stille' },
  { id: 'rain', icon: '🌧', name: 'Regen' },
  { id: 'forest', icon: '🌲', name: 'Wald' },
  { id: 'sea', icon: '🌊', name: 'Meer' },
  { id: 'brown', icon: '〰️', name: 'Rauschen' },
];
const SOUND_KEY = 'schulplaner.sound';
let audio = null;
function noiseBuffer(ctx, type) {
  const len = ctx.sampleRate * 4;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0, b0 = 0, b1 = 0, b2 = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    if (type === 'brown') { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
    else if (type === 'pink') { b0 = 0.99765 * b0 + w * 0.099; b1 = 0.963 * b1 + w * 0.2965; b2 = 0.57 * b2 + w * 1.0527; d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.11; }
    else d[i] = w * 0.5;
  }
  return buf;
}
function loopNoise(ctx, type, dest) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(ctx, type); src.loop = true; src.connect(dest); src.start();
  return src;
}
function startSound(id) {
  stopSound();
  if (id === 'none' || !(window.AudioContext || window.webkitAudioContext)) return;
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const master = ctx.createGain();
  master.gain.setValueAtTime(0, ctx.currentTime);
  master.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 2); // sanft einblenden
  master.connect(ctx.destination);
  const timers = [];
  if (id === 'rain') {
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 600;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 7000;
    hp.connect(lp); lp.connect(master);
    loopNoise(ctx, 'pink', hp);
    // einzelne Tropfen
    const drop = () => {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
      o.frequency.setValueAtTime(1800 + Math.random() * 2500, t);
      o.frequency.exponentialRampToValueAtTime(400, t + 0.05);
      g.gain.setValueAtTime(0.04 * Math.random(), t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.07);
      timers.push(setTimeout(drop, 20 + Math.random() * 120));
    };
    drop();
  } else if (id === 'sea') {
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900;
    const wave = ctx.createGain(); wave.gain.value = 0.5;
    const lfo = ctx.createOscillator(), lfoGain = ctx.createGain();
    lfo.frequency.value = 0.09; lfoGain.gain.value = 0.45; lfo.connect(lfoGain); lfoGain.connect(wave.gain); lfo.start();
    lp.connect(wave); wave.connect(master);
    loopNoise(ctx, 'pink', lp);
  } else if (id === 'forest') {
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 500;
    const wind = ctx.createGain(); wind.gain.value = 0.35;
    lp.connect(wind); wind.connect(master);
    loopNoise(ctx, 'brown', lp);
    // Vogelzwitschern: kurze, schnelle Tonbögen
    const bird = () => {
      const t0 = ctx.currentTime, n = 2 + Math.floor(Math.random() * 4), base = 2200 + Math.random() * 1800;
      for (let i = 0; i < n; i++) {
        const o = ctx.createOscillator(), g = ctx.createGain(), t = t0 + i * 0.13;
        o.type = 'sine';
        o.frequency.setValueAtTime(base, t);
        o.frequency.exponentialRampToValueAtTime(base * (1.3 + Math.random() * 0.4), t + 0.05);
        o.frequency.exponentialRampToValueAtTime(base * 0.9, t + 0.1);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
        o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.12);
      }
      timers.push(setTimeout(bird, 1500 + Math.random() * 5000));
    };
    timers.push(setTimeout(bird, 800));
  } else if (id === 'brown') {
    loopNoise(ctx, 'brown', master);
  }
  audio = { ctx, master, timers };
}
function stopSound() {
  if (!audio) return;
  const a = audio; audio = null;
  a.timers.forEach(clearTimeout);
  try {
    a.master.gain.cancelScheduledValues(a.ctx.currentTime);
    a.master.gain.setValueAtTime(a.master.gain.value, a.ctx.currentTime);
    a.master.gain.linearRampToValueAtTime(0, a.ctx.currentTime + 0.6);
  } catch (e) { /* egal */ }
  setTimeout(() => a.ctx.close().catch(() => {}), 700);
}
function renderSoundPicker() {
  const cur = localStorage.getItem(SOUND_KEY) || 'none';
  $('#focus-sounds').replaceChildren(...SOUNDS.map((s) => el('button', {
    type: 'button', class: `sound-btn ${s.id === cur ? 'on' : ''}`,
    onclick: () => { localStorage.setItem(SOUND_KEY, s.id); startSound(s.id); FocusScene.start(s.id); renderSoundPicker(); buzz(8); },
  }, el('span', { class: 'si' }, s.icon), el('span', {}, s.name))));
}
dlgFocus.addEventListener('close', () => { stopSound(); FocusScene.stop(); cancelAnimationFrame(focusRaf); clearInterval(focusTick); });

/* ---------- Klasse: gemeinsamer Klassen-Feed ---------- */
// Vorschau-Modus: alles bleibt auf diesem Gerät, bis die Server-Verbindung (Supabase) steht.
// Alle Zugriffe laufen über ClassStore, damit später nur dieser Teil ausgetauscht werden muss.
const POST_TYPES = {
  hw: { name: 'Hausaufgabe', icon: '✎' },
  test: { name: 'Test', icon: '📝' },
  protokoll: { name: 'Protokoll', icon: '📒' },
  frage: { name: 'Was war heute?', icon: '🙋' },
};
const REPORT_REASONS = ['Beleidigung oder Mobbing', 'Spam', 'Falsche Infos', 'Private Daten oder Fotos', 'Sonstiges'];
// Fehlertexte vom Server in einfache Sätze übersetzen
function classErrorText(e) {
  if (e?.code === 'offline') return 'Keine Internetverbindung. Versuch es gleich nochmal.';
  if (/too_many/.test(e?.message || '')) return 'Langsam! Du hast gerade sehr viel gepostet. Warte ein bisschen.';
  if (/not_member/.test(e?.message || '')) return 'Du bist nicht mehr in dieser Klasse.';
  if (/not_allowed/.test(e?.message || '')) return 'Diese Nachricht ist nicht erlaubt.';
  if (/too_big/.test(e?.message || '')) return 'Das ist zu groß zum Teilen.';
  return 'Das hat nicht geklappt. Versuch es gleich nochmal.';
}
const ClassStore = {
  online: false,   // true = die Klasse läuft über den Server
  missing: false,  // Server-Funktionen noch nicht eingerichtet (klasse.sql fehlt)
  loaded: false,
  data() { return state.klasse; },
  canServer() { return accountsOn() && isAccount() && !this.missing; },
  async rpc(fn, body = {}) {
    return sb(`/rest/v1/rpc/${fn}`, { method: 'POST', token: await accessToken(), body });
  },
  // Vor jeder Änderung sicherstellen, dass der Server-Modus feststeht.
  // Früher landete ein Beitrag direkt nach dem Öffnen nur lokal und verschwand beim nächsten Neuladen.
  async srv() {
    if (this.canServer() && !this.online) await this.refresh();
    return this.online;
  },
  // Klasse vom Server holen und in state.klasse eintragen
  async refresh() {
    if (!this.canServer()) { this.online = false; return; }
    try {
      const r = await this.rpc('my_class');
      this.online = true; this.loaded = true;
      this.apply(r);
    } catch (e) {
      if (e.status === 404 || e.code === 'PGRST202') { this.missing = true; this.online = false; }
      else this.online = true; // offline: zwischengespeicherte Klasse zeigen
    }
    const typing = document.activeElement && document.activeElement.closest && document.activeElement.closest('.compose');
    if (currentView === 'klasse' && !(typing && !this.changed)) renderKlasse();
  },
  apply(r) {
    const k = state.klasse;
    const before = JSON.stringify([k.cls, k.members, k.posts, k.banned]);
    k.banned = !!(r && r.banned);
    if (!r || r.banned) { k.cls = null; k.members = []; k.posts = []; }
    else {
      k.username = r.me;
      const tt = r.timetable ? { ...r.timetable, id: String(r.timetable.at) } : null;
      k.cls = { id: r.id, name: r.name, desc: r.desc, code: r.code, owner: r.owner, created: r.created, server: true, timetable: tt, changes: r.changes || {} };
      k.members = (r.members || []).map((m) => ({ ...m, me: m.name === r.me }));
      k.posts = r.posts || [];
      k.pendingJoin = k.pendingJoin && k.pendingJoin !== r.code ? k.pendingJoin : null;
    }
    if (JSON.stringify([k.cls, k.members, k.posts, k.banned]) !== before) { save(); if (currentView !== 'klasse') render(); }
  },
  makeCode() {
    const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    return Array.from({ length: 6 }, () => abc[Math.floor(Math.random() * abc.length)]).join('');
  },
  async create(name, desc) {
    const k = state.klasse;
    if (await this.srv()) { this.apply(await this.rpc('create_class', { pname: name, pdescr: desc })); return; }
    k.cls = { id: uid(), name, desc, code: this.makeCode(), owner: k.username, created: todayIso() };
    k.members = [{ name: k.username, points: 0, ranked: true, me: true }];
    k.posts = [];
    save();
  },
  async join(code) {
    if (!(await this.srv())) return { ok: false, msg: this.canServer() ? 'Keine Verbindung zum Server. Versuch es gleich nochmal.' : 'Beitreten mit einem Code klappt, sobald die Server-Verbindung eingerichtet ist. Bis dahin kannst du eine Klasse gründen und alles ausprobieren.' };
    if (!/^[A-Z0-9]{6}$/.test(code)) return { ok: false, msg: 'Der Code hat 6 Zeichen, zum Beispiel K7QM2P.' };
    try {
      const r = await this.rpc('join_class', { pcode: code });
      if (r?.error === 'not_found') return { ok: false, msg: 'Diesen Code gibt es nicht. Prüf ihn nochmal.' };
      if (r?.error === 'banned') return { ok: false, msg: 'Du wurdest aus dieser Klasse entfernt.' };
      if (r?.error === 'too_many') return { ok: false, msg: 'Zu viele falsche Codes. Versuch es in einer Stunde nochmal.' };
      if (r?.error === 'full') return { ok: false, msg: 'Die Klasse ist voll (60 Mitglieder).' };
      state.klasse.pendingJoin = null;
      this.apply(r);
      return { ok: true, msg: `Willkommen in „${r.name}“! 🎉` };
    } catch (e) { return { ok: false, msg: classErrorText(e) }; }
  },
  async leave() {
    const k = state.klasse;
    if (await this.srv()) await this.rpc('leave_class');
    k.cls = null; k.posts = []; k.members = []; k.followClass = false; save();
  },
  async post(p) {
    const k = state.klasse;
    if (await this.srv()) {
      const pts = await this.rpc('add_post', { cid: k.cls.id, ptype: p.type, psubject: p.subject, pdate: p.date || null, pbody: p.text, preply: p.replyTo || null });
      await this.refresh();
      return pts;
    }
    const post = { id: uid(), author: k.username, created: Date.now(), helpful: [], ...p };
    k.posts.unshift(post);
    const pts = p.type === 'protokoll' ? 15 : p.type === 'frage' ? 0 : 3;
    const me = k.members.find((m) => m.me);
    if (me) me.points += pts;
    save();
    return pts;
  },
  async helpful(post) {
    const k = state.klasse;
    if (post.helpful.includes(k.username) || post.author === k.username) return;
    post.helpful.push(k.username);
    save();
    if (await this.srv()) await this.rpc('mark_helpful', { pid: post.id }).catch(() => {});
  },
  async remove(post) {
    const k = state.klasse;
    k.posts = k.posts.filter((x) => x.id !== post.id); save();
    if (await this.srv()) await this.rpc('delete_post', { pid: post.id });
  },
  async ban(name) {
    const k = state.klasse;
    if (!(await this.srv())) { k.members = k.members.filter((m) => m.name !== name); k.posts = k.posts.filter((p) => p.author !== name); save(); return; }
    await this.rpc('ban_member', { cid: k.cls.id, member_name: name });
    await this.refresh();
  },
  async setRanked(on) {
    const k = state.klasse, me = k.members.find((m) => m.me);
    if (me) me.ranked = on;
    save();
    if (await this.srv()) await this.rpc('set_ranked', { cid: k.cls.id, on_list: on }).catch(() => {});
  },
  // Stundenplan der Klasse: ein Mitglied teilt seinen Plan, alle können ihn übernehmen
  async sharePlan() {
    const k = state.klasse;
    const colors = {};
    Object.keys(state.timetable).forEach((key) => { const n = state.timetable[key]?.subject; if (n) colors[n] = subjectColor(n); });
    const plan = {
      timetable: JSON.parse(JSON.stringify(state.timetable)),
      periods: JSON.parse(JSON.stringify(state.periods)),
      dayTimes: {},
      days: state.settings.days, ab: JSON.parse(JSON.stringify(abSettings())), colors,
    };
    if (await this.srv()) {
      await this.rpc('share_timetable', { cid: k.cls.id, plan });
      await this.refresh();
    } else {
      k.cls.timetable = { ...plan, id: uid(), by: k.username, at: Date.now() };
    }
    k.followClass = true; k.adoptedPlan = k.cls.timetable?.id; save();
  },
  async setChange(key, entry) {
    const c = state.klasse.cls;
    if (!c) return;
    c.changes = c.changes || {};
    if (entry) c.changes[key] = { ...entry, by: state.klasse.username, at: Date.now() };
    else delete c.changes[key];
    const limit = iso(addDays(new Date(), -14));
    Object.keys(c.changes).forEach((x) => { if (x.split('|')[0] < limit) delete c.changes[x]; });
    save();
    if (await this.srv()) {
      try { await this.rpc('set_change', { cid: c.id, ckey: key, pentry: entry }); }
      catch (e) { toast(classErrorText(e)); }
    }
  },
  async report(post, reason, note) {
    if (await this.srv()) { await this.rpc('report_post', { pid: post.id, preason: reason, pnote: note }); return; }
    state.klasse.reports.push({ id: uid(), post: post.id, author: post.author, reason, note, at: Date.now() });
    save();
  },
};
// Klasse regelmäßig auffrischen, solange man sie ansieht
setInterval(() => { if (document.visibilityState === 'visible' && currentView === 'klasse') ClassStore.refresh(); }, 30000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') ClassStore.refresh(); });
let classFilter = 'all';
let klasseTab = 'feed';
let composeOpen = false;
let composeType = 'hw';
let composeReply = null;
function timeAgo(ms) {
  const m = Math.round((Date.now() - ms) / 60000);
  if (m < 1) return 'gerade eben';
  if (m < 60) return `vor ${m} Min.`;
  const h = Math.round(m / 60);
  if (h < 24) return `vor ${h} Std.`;
  return formatDate(iso(new Date(ms)), false);
}
function inviteLink() {
  const ref = isAccount() && getAuth()?.username ? `&ref=${encodeURIComponent(getAuth().username.toLowerCase())}` : '';
  return `${location.origin}${location.pathname}?join=${state.klasse.cls.code}${ref}`;
}
// Teilen über das Teilen-Menü (WhatsApp & Co.), sonst in die Zwischenablage
async function shareText(title, text, url, copiedMsg) {
  try {
    if (navigator.share) { await navigator.share({ title, text, url }); return; }
  } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(`${text}\n${url}`); toast(copiedMsg); }
  catch (e) { toast(url); }
}
const APP_URL = new URL('./', location.href).href;
function shareApp() {
  const me = isAccount() && getAuth()?.username;
  const url = me ? `${APP_URL}?ref=${encodeURIComponent(me.toLowerCase())}` : APP_URL;
  shareText('NextClassmate',
    'Schau mal, was ich gefunden habe! 🦊 NextClassmate ist eine super App für den Schulalltag, quasi dein schlauster Mitschüler: Stundenplan, Hausaufgaben, Noten und Karteikarten an einem Ort. Kostenlos und ohne Werbung.'
      + (me ? ' Wenn du über diesen Link ein Konto erstellst, bekommst du 50 Münzen geschenkt 🪙' : '')
      + ' Und mit dem Code LEOPOLD bekommst du noch 200 Münzen extra (Einstellungen → Gutschein-Code) 🎁 Hier kannst du direkt loslegen:',
    url, 'Text und Link kopiert ✓');
}
async function shareInvite() {
  const k = state.klasse;
  await shareText('Einladung in die Klasse',
    `Hey! 👋 Komm in unsere Klasse „${k.cls.name}“ bei NextClassmate. Da teilen wir Hausaufgaben, Tests und was im Unterricht dran war. Mit diesem Link kannst du direkt beitreten (Code: ${k.cls.code}):`,
    inviteLink(), 'Einladung kopiert ✓');
}
$('#share-app').addEventListener('click', shareApp);

function renderKlasse() {
  const k = state.klasse;
  const box = $('#klasse-main');
  const fill = (node, ...kids) => node.replaceChildren(...kids.flat().filter((x) => x != null && x !== false));
  if (isUnder16()) {
    fill(box, el('div', { class: 'hero klasse-hero' },
      el('p', { class: 'date' }, 'Klasse'),
      el('p', { class: 'greet' }, 'Die Klasse gibt es ab 16'),
      el('p', { class: 'hero-motivate' }, 'Hier teilen Mitschüler Hausaufgaben, Tests und Protokolle. Weil dabei Beiträge mit anderen geteilt werden, ist das erst ab 16 Jahren möglich. Alles andere in NextClassmate kannst du ganz normal nutzen.')),
      el('div', { class: 'card' }, el('h2', {}, 'Tipp'), el('p', { class: 'muted small' }, 'Hausaufgaben, die dir jemand schickt, kannst du unter „Aufgaben“ mit ＋ selbst eintragen.'),
        el('button', { class: 'btn primary', onclick: () => showView('homework') }, 'Zu den Aufgaben')));
    return;
  }
  const preview = !ClassStore.online && el('div', { class: 'preview-note' }, '🔌 Vorschau: Die Klasse ist noch nur auf diesem Gerät. Sobald die Server-Verbindung eingerichtet ist, sehen alle Mitglieder dasselbe.');
  // Mit Konto läuft die Klasse über den Server
  if (ClassStore.canServer() && !ClassStore.loaded) {
    if (!ClassStore._loading) { ClassStore._loading = true; ClassStore.refresh().finally(() => { ClassStore._loading = false; ClassStore.loaded = true; renderKlasse(); }); }
    if (!k.cls) { fill(box, el('div', { class: 'empty-state' }, 'Klasse wird geladen …')); return; }
  }
  if (accountsOn() && !isAccount()) {
    fill(box, el('div', { class: 'hero klasse-hero' },
      el('p', { class: 'date' }, 'Klasse'),
      el('p', { class: 'greet' }, 'Zusammen schafft man mehr'),
      el('p', { class: 'hero-motivate' }, 'Teilt Hausaufgaben, Tests und den Stundenplan mit eurer Klasse. Dafür brauchst du ein kostenloses Konto, damit deine Mitschüler wissen, wer etwas gepostet hat.')),
      el('div', { class: 'card' },
        el('h2', {}, '👤 Konto erstellen'),
        el('p', { class: 'muted small' }, 'Nur Benutzername und Passwort, keine E-Mail. Deine Daten bleiben erhalten.'),
        el('button', { class: 'btn primary', onclick: () => { showLogin(); setLoginMode('signup'); } }, '✨ Konto erstellen'),
        el('button', { class: 'btn', onclick: () => { showLogin(); setLoginMode('login'); } }, 'Ich habe schon ein Konto')));
    return;
  }
  if (k.banned && !k.cls) {
    fill(box, el('div', { class: 'card' }, el('h2', {}, 'Du wurdest aus der Klasse entfernt'),
      el('p', { class: 'muted small' }, 'Der Gründer der Klasse hat dich gesperrt. Du kannst einer anderen Klasse beitreten oder eine eigene gründen.'),
      el('button', { class: 'btn primary', onclick: () => { k.banned = false; save(); renderKlasse(); } }, 'Okay')));
    return;
  }
  // 1. Benutzername (nur ohne Server)
  if (!k.username) {
    const input = el('input', { placeholder: 'z. B. leo_09', maxlength: 20, autocomplete: 'off', autocapitalize: 'off' });
    fill(box, el('div', { class: 'hero klasse-hero' },
      el('p', { class: 'date' }, 'Klasse'),
      el('p', { class: 'greet' }, 'Zusammen schafft man mehr'),
      el('p', { class: 'hero-motivate' }, 'Teilt Hausaufgaben und Tests, fragt nach, was ihr verpasst habt, und schreibt Protokolle für Kranke.')),
    el('div', { class: 'card' },
      el('h2', {}, 'Wähle deinen Benutzernamen'),
      el('p', { class: 'muted small' }, 'Den sehen deine Mitschüler. Tipp: Nimm nicht deinen vollen Namen.'),
      el('div', { class: 'row gap' }, input, el('button', { class: 'btn primary', onclick: () => {
        const v = input.value.trim().replace(/\s+/g, '_');
        if (!/^[\p{L}\d_.-]{3,20}$/u.test(v)) { toast('3 bis 20 Zeichen, nur Buchstaben, Zahlen, _ . -'); return; }
        k.username = v; save(); renderKlasse();
      } }, 'Weiter'))));
    return;
  }
  // 2. Noch keine Klasse
  if (!k.cls) {
    const code = el('input', { class: 'code-input', placeholder: 'CODE', maxlength: 6, autocomplete: 'off', autocapitalize: 'characters', value: k.pendingJoin || '' });
    const name = el('input', { placeholder: 'z. B. 9b Gymnasium Musterstadt', maxlength: 40 });
    const desc = el('textarea', { rows: 2, placeholder: 'Kurze Beschreibung (optional)', maxlength: 160 });
    fill(box, 
      el('div', { class: 'hero klasse-hero' },
        el('p', { class: 'date' }, `Hallo, ${k.username}`),
        el('p', { class: 'greet' }, 'Tritt deiner Klasse bei'),
        el('p', { class: 'hero-motivate' }, 'Mit einem Code oder Einladungslink von einem Mitschüler. Oder gründe selbst eine Klasse.')),
      preview,
      el('div', { class: 'klasse-choice' },
        el('div', { class: 'card' },
          el('h2', {}, '🔑 Klasse beitreten'),
          el('p', { class: 'muted small' }, 'Gib den 6-stelligen Code ein.'),
          code,
          el('button', { class: 'btn primary full', onclick: (e) => {
            withBusy(e.currentTarget, async () => {
              const r = await ClassStore.join(code.value.trim().toUpperCase());
              toast(r.msg);
              if (r.ok) {
                confetti(40); renderKlasse();
                // Gibt es schon einen Klassen-Stundenplan? Dann gleich anbieten
                const t = state.klasse.cls && state.klasse.cls.timetable;
                if (t && state.klasse.adoptedPlan !== t.id) setTimeout(() => {
                  if (confirm(`Die Klasse hat schon einen Stundenplan${t.by ? ` (von ${t.by})` : ''}. Willst du ihn gleich übernehmen? Deinen eigenen kannst du später zurückholen.`)) adoptClassPlan(true);
                }, 400);
              }
            });
          } }, 'Beitreten')),
        el('div', { class: 'card' },
          el('h2', {}, '✨ Klasse gründen'),
          el('label', { class: 'field' }, 'Name', name),
          el('label', { class: 'field' }, 'Beschreibung', desc),
          el('button', { class: 'btn primary full', onclick: (e) => {
            if (name.value.trim().length < 2) { toast('Gib der Klasse einen Namen'); return; }
            withBusy(e.currentTarget, async () => {
              try {
                await ClassStore.create(name.value.trim(), desc.value.trim()); confetti(40); renderKlasse();
                // Faul-Modus: eigenen Stundenplan direkt für alle hochladen
                if (hasOwnPlan()) setTimeout(() => { if (confirm('Deinen Stundenplan gleich für die Klasse hochladen? Dann kann ihn jeder in der Klasse sehen und mit einem Tipp übernehmen.')) shareClassPlan(); }, 400);
              }
              catch (x) { toast(classErrorText(x)); }
            });
          } }, 'Gründen und Code bekommen'))));
    return;
  }
  // 3. In der Klasse: oben kompakt, darunter drei Bereiche
  const posts = k.posts.filter((p) => !isQuick(p) && (classFilter === 'all' || p.type === classFilter));
  const openQuestions = k.posts.filter((p) => p.type === 'frage' && !isQuick(p) && !k.posts.some((x) => x.replyTo === p.id));
  const tabs = [['feed', '📰 Neues'], ['chat', '💬 Chat'], ['plan', '🗓 Plan'], ['rank', '🏆 Rang'], ['info', '👥 Klasse']];
  const header = el('div', { class: 'k-head card' },
    el('div', { class: 'k-avatar' }, (k.cls.name || '?').slice(0, 2).toUpperCase()),
    el('div', { class: 'grow k-title' },
      el('b', {}, k.cls.name),
      el('span', { class: 'muted small' }, `${k.members.length} ${k.members.length === 1 ? 'Mitglied' : 'Mitglieder'} · Code `, el('span', { class: 'k-code' }, k.cls.code))),
    el('button', { class: 'btn primary small-btn', onclick: shareInvite, 'aria-label': 'Einladungslink teilen' }, '🔗 Einladen'));
  const tabBar = el('div', { class: 'segmented k-tabs' }, tabs.map(([id, n]) =>
    el('button', { class: klasseTab === id ? 'active' : '', onclick: () => { klasseTab = id; renderKlasse(); } }, n)));
  let body = [];
  if (klasseTab === 'feed') {
    body = [
      openQuestions.length > 0 && el('div', { class: 'card ask-card' },
        el('h2', {}, `🙋 ${openQuestions.length} ${openQuestions.length === 1 ? 'Frage wartet' : 'Fragen warten'} auf eine Antwort`),
        openQuestions.slice(0, 3).map((q) => el('button', { class: 'ask-item', onclick: () => openCompose('protokoll', q) },
          el('b', {}, q.subject || 'Stunde'), ` · ${formatDate(q.date, false)} · von ${q.author}`, el('span', { class: 'ask-go' }, 'Antworten +15 🪙 ›')))),
      composeOpen ? composeCard() : el('div', { class: 'k-share' },
        el('p', { class: 'k-share-title' }, 'Etwas mit der Klasse teilen'),
        el('div', { class: 'compose-types' }, Object.entries(POST_TYPES).map(([id, t]) => el('button', {
          class: 'ct', onclick: () => openCompose(id),
        }, el('span', {}, t.icon), t.name)))),
      chatTeaser(),
      el('div', { class: 'feed-filter' }, [['all', 'Alle'], ['hw', 'Hausaufgaben'], ['test', 'Tests'], ['protokoll', 'Protokolle'], ['frage', 'Fragen']].map(([id, n]) =>
        el('button', { class: `chip-pick plain ${classFilter === id ? 'on' : ''}`, onclick: () => { classFilter = id; renderKlasse(); } }, n))),
      posts.length ? feedByDay(posts) : el('div', { class: 'empty-state' }, classFilter === 'all' ? 'Noch nichts hier. Teil die erste Hausaufgabe!' : 'Dazu gibt es noch nichts.'),
    ];
  } else if (klasseTab === 'chat') {
    body = [quickChatCard()];
} else if (klasseTab === 'plan') {
    body = classPlanBody();
  } else if (klasseTab === 'rank') {
    body = [rankCard()];
  } else {
    body = [
      el('div', { class: 'card' },
        el('h2', {}, 'Einladen'),
        el('p', { class: 'muted small' }, 'Schick deinen Mitschülern den Link oder sag ihnen den Code.'),
        el('div', { class: 'k-code-big' }, k.cls.code),
        el('button', { class: 'btn primary', onclick: shareInvite }, '🔗 Einladungslink teilen')),
      el('div', { class: 'card' },
        el('h2', {}, `Mitglieder (${k.members.length})`),
        el('ul', { class: 'k-members' }, k.members.map((m) => el('li', {}, el('span', { class: 'avatar' }, (m.name || '?').slice(0, 1).toUpperCase()), el('span', { class: 'grow' }, m.name, m.me ? ' (du)' : ''), m.name === k.cls.owner && el('span', { class: 'chip' }, 'Gründer'),
          k.cls.owner === k.username && !m.me && el('button', { class: 'btn small-btn report', title: 'Aus der Klasse entfernen', 'aria-label': `${m.name} aus der Klasse entfernen`, onclick: () => {
            if (!confirm(`${m.name} aus der Klasse entfernen und sperren? Die Beiträge werden ausgeblendet.`)) return;
            ClassStore.ban(m.name).then(() => toast(`${m.name} wurde entfernt`)).catch((x) => toast(classErrorText(x))).finally(renderKlasse);
          } }, '⛔'))))),
      k.cls.desc && el('div', { class: 'card' }, el('h2', {}, 'Beschreibung'), el('p', {}, k.cls.desc)),
      el('div', { class: 'card rules' },
        el('h2', {}, 'Klassen-Regeln'),
        el('ul', {}, el('li', {}, 'Kein Mobbing, keine Beleidigungen.'), el('li', {}, 'Keine privaten Daten oder Fotos von Personen.'), el('li', {}, 'Nur Schulsachen. Unpassendes mit ⚑ melden.')),
        el('a', { href: 'rechtliches.html#nutzung', class: 'small' }, 'Alle Nutzungsbedingungen ›')),
      el('button', { class: 'btn danger', onclick: () => { if (confirm(`Klasse „${k.cls.name}“ verlassen?`)) { ClassStore.leave().catch((x) => toast(classErrorText(x))).finally(() => { klasseTab = 'feed'; renderKlasse(); }); } } }, 'Klasse verlassen'),
      preview,
    ];
  }
  fill(box, header, tabBar, ...body);
}
/* Klassen-Stundenplan */
let classPlanWeek = 0; // 0 = diese Woche, 1 = nächste
// Kurz den Plan der Klasse einsetzen, damit die normalen Stundenplan-Funktionen ihn lesen
function withPlan(snap, fn) {
  const keep = { tt: state.timetable, p: state.periods, dt: state.dayTimes, d: state.settings.days, ab: state.settings.ab };
  state.timetable = snap.timetable; state.periods = snap.periods; state.dayTimes = {};
  state.settings.days = snap.days; state.settings.ab = snap.ab;
  try { return fn(); } finally {
    state.timetable = keep.tt; state.periods = keep.p; state.dayTimes = keep.dt; state.settings.days = keep.d; state.settings.ab = keep.ab;
  }
}
function hasOwnPlan() { return Object.values(state.timetable).some((c) => c && c.subject); }
function adoptClassPlan(asked = false) {
  const k = state.klasse, snap = k.cls.timetable;
  if (!asked && hasOwnPlan() && k.adoptedPlan !== snap.id && !confirm('Dein jetziger Stundenplan wird durch den der Klasse ersetzt. Du kannst ihn danach wieder zurückholen. Übernehmen?')) return;
  if (hasOwnPlan() && !state.planBackup) state.planBackup = { timetable: state.timetable, periods: state.periods, dayTimes: state.dayTimes, days: state.settings.days, ab: state.settings.ab, at: Date.now() };
  const c = (x) => JSON.parse(JSON.stringify(x));
  state.timetable = c(snap.timetable); state.periods = c(snap.periods); state.dayTimes = {};
  state.settings.days = snap.days; state.settings.ab = c(snap.ab);
  Object.entries(snap.colors || {}).forEach(([n, col]) => { if (!state.subjects[n]) state.subjects[n] = { color: col }; });
  Object.values(state.timetable).forEach((cell) => cell && ensureSubject(cell.subject));
  k.followClass = true; k.adoptedPlan = snap.id;
  save(); confetti(30); buzz([10, 30, 18]);
  toast('Stundenplan übernommen ✓');
  render(); renderKlasse();
}
function restoreOwnPlan() {
  const b = state.planBackup;
  if (!b || !confirm('Deinen alten Stundenplan zurückholen?')) return;
  state.timetable = b.timetable; state.periods = b.periods; state.dayTimes = b.dayTimes; state.settings.days = b.days; state.settings.ab = b.ab;
  delete state.planBackup; state.klasse.followClass = false; state.klasse.adoptedPlan = null;
  save(); toast('Alter Stundenplan ist wieder da'); render(); renderKlasse();
}
function shareClassPlan() {
  const k = state.klasse;
  if (!k || !k.cls) { toast('Tritt zuerst einer Klasse bei oder gründe eine'); showView('klasse'); return; }
  if (!hasOwnPlan()) { toast('Trag zuerst deinen Stundenplan unter „Plan“ ein'); return; }
  if (k.cls.timetable && k.cls.timetable.by !== k.username && !confirm(`Es gibt schon einen Klassen-Stundenplan von ${k.cls.timetable.by}. Durch deinen ersetzen?`)) return;
  ClassStore.sharePlan().then(() => { confetti(30); toast('Stundenplan mit der Klasse geteilt ✓'); })
    .catch((x) => toast(classErrorText(x))).finally(renderKlasse);
}
function classPlanGrid(snap, monday) {
  const changes = state.klasse.cls.changes || {};
  return withPlan(snap, () => {
    const week = weekOf(monday);
    const todayWd = weekdayIndex(new Date());
    const isThisWeek = iso(monday) === iso(mondayOf(new Date()));
    const head = el('tr', {}, el('th', { class: 'period' }, week ? `${week}-Woche` : ''),
      ...Array.from({ length: snap.days }, (_, d) => el('th', { class: isThisWeek && d === todayWd ? 'today' : '' },
        DAY_SHORT[d], el('span', { class: 'cp-date' }, (() => { const x = addDays(monday, d); return `${x.getDate()}.${x.getMonth() + 1}.`; })()))));
    let last = 0;
    snap.periods.forEach((_, i) => { for (let d = 0; d < snap.days; d++) { const l = lessonAt(d, i, week); if (l && l.cell && l.cell.subject) last = Math.max(last, l.start + l.span - 1); } });
    const rows = snap.periods.slice(0, last + 1).map((p, i) => el('tr', {},
      el('th', { class: 'period' }, el('b', {}, `${i + 1}.`), el('span', {}, p.start), el('span', { class: 'cp-end' }, `–${p.end}`)),
      ...Array.from({ length: snap.days }, (_, d) => {
        const l = lessonAt(d, i, week);
        if (l && l.start < i) return null;
        const filled = l && l.cell && l.cell.subject;
        if (!filled) return el('td', { class: 'cp-empty' });
        const date = iso(addDays(monday, d));
        const ch = changes[changeKey(date, l)];
        const subj = ch?.type === 'vertretung' && ch.subject ? ch.subject : l.cell.subject;
        const lesson = { ...l, cell: { ...l.cell } };
        return el('td', {
          class: `filled ${ch ? 'cp-' + ch.type : ''}`, rowspan: l.span === 2 ? 2 : null,
          style: `--c:${snap.colors?.[subj] || subjectColor(subj)}`, role: 'button',
          'aria-label': `${DAY_NAMES[d]}, ${lessonLabel(l)} Stunde: ${l.cell.subject}. Tippen für Ausfall oder Vertretung`,
          onclick: () => openChange(lesson, date, { classOnly: true }),
        },
        el('span', { class: 's' }, subj),
        (() => { const t = lessonTimes(l), d0 = { start: snap.periods[l.start].start, end: snap.periods[l.start + l.span - 1].end };
          return (l.span > 1 || t.start !== d0.start || t.end !== d0.end) ? el('span', { class: 'cp-time' }, `${t.start}–${t.end}`) : null; })(),
        (ch?.type === 'vertretung' && ch.room) || l.cell.room ? el('span', { class: 'r' }, (ch?.type === 'vertretung' && ch.room) || l.cell.room) : null,
        ((ch?.type === 'vertretung' && ch.teacher) || l.cell.teacher) ? el('span', { class: 't' }, (ch?.type === 'vertretung' && ch.teacher) || l.cell.teacher) : null,
        ch && el('span', { class: 'cp-badge' }, ch.type === 'ausfall' ? 'fällt aus' : 'Vertr.'));
      })));
    return el('div', { class: 'table-wrap' }, el('table', { class: 'timetable cp-table' }, el('thead', {}, head), el('tbody', {}, rows)));
  });
}
function classChangeList(snap, monday) {
  const changes = state.klasse.cls.changes || {};
  const from = iso(monday), to = iso(addDays(monday, 6));
  const items = Object.entries(changes).filter(([key]) => { const d = key.split('|')[0]; return d >= from && d <= to; })
    .sort(([a], [b]) => a.localeCompare(b, 'de', { numeric: true }));
  if (!items.length) return el('p', { class: 'muted small' }, 'Keine Ausfälle oder Vertretungen in dieser Woche. Tipp auf eine Stunde, um eine zu melden.');
  return el('ul', { class: 'cp-changes' }, items.map(([key, ch]) => {
    const [date, start] = key.split('|');
    const l = withPlan(snap, () => lessonAt(weekdayIndex(parseIso(date)), +start, weekOf(parseIso(date))));
    const subject = l?.cell?.subject || `${+start + 1}. Stunde`;
    return el('li', { class: `cp-chg ${ch.type}` },
      el('span', { class: 'cp-ico' }, ch.type === 'ausfall' ? '✕' : '⇄'),
      el('div', { class: 'grow' },
        el('b', {}, `${formatDate(date, false)} · ${l ? lessonLabel(l) : +start + 1 + '.'} Std. ${subject}`),
        el('div', { class: 'muted small' }, [ch.type === 'ausfall' ? 'Fällt aus' : `Vertretung${ch.subject && ch.subject !== subject ? ': ' + ch.subject : ''}`,
          ch.teacher && `bei ${ch.teacher}`, ch.room && `Raum ${ch.room}`, ch.note, `gemeldet von ${ch.by}`].filter(Boolean).join(' · '))),
      l && el('button', { class: 'icon-btn', 'aria-label': 'Ändern', onclick: () => openChange(l, date, { classOnly: true }) }, '✎'));
  }));
}
function classPlanBody() {
  const k = state.klasse, snap = k.cls.timetable;
  if (!snap) {
    return [el('div', { class: 'card cp-intro' },
      el('div', { class: 'cp-big' }, '🗓'),
      el('h2', {}, 'Noch kein Klassen-Stundenplan'),
      el('p', { class: 'muted small' }, 'Teil deinen Stundenplan mit der Klasse. Die anderen können ihn dann mit einem Tipp übernehmen und müssen nichts selbst eintragen. Ausfälle und Vertretungen sehen danach alle.'),
      el('button', { class: 'btn primary', onclick: shareClassPlan }, hasOwnPlan() ? '📤 Meinen Stundenplan teilen' : 'Zuerst meinen Plan eintragen'),
      !hasOwnPlan() && el('button', { class: 'btn', onclick: () => showView('timetable') }, 'Zum Stundenplan'))];
  }
  const monday = addDays(mondayOf(new Date()), 7 * classPlanWeek);
  const adopted = k.followClass && k.adoptedPlan === snap.id;
  const mine = snap.by === k.username;
  return [
    el('div', { class: `card cp-status ${adopted ? 'ok' : 'new'}` },
      el('div', { class: 'grow' },
        el('b', {}, adopted ? '✓ Du nutzt den Klassen-Stundenplan' : 'Klassen-Stundenplan verfügbar'),
        el('div', { class: 'muted small' }, `Geteilt von ${mine ? 'dir' : snap.by} · ${timeAgo(snap.at)}`,
          adopted ? '. Vertretungen der Klasse erscheinen auch in deinem Plan und bei Heute.' : '. Übernimm ihn mit einem Tipp in deinen Plan.')),
      !adopted && el('button', { class: 'btn primary', onclick: () => adoptClassPlan() }, '📥 Übernehmen')),
    hasOwnPlan() && adopted && JSON.stringify(state.periods) !== JSON.stringify(snap.periods) &&
      el('div', { class: 'card cp-status new' }, el('div', { class: 'grow' }, el('b', {}, '⏰ Deine Zeiten sind anders als im Klassenplan'),
        el('div', { class: 'muted small' }, 'Du hast Uhrzeiten in deinem Plan geändert. Schick sie an die Klasse, damit alle die richtigen Zeiten sehen.')),
        el('button', { class: 'btn primary', onclick: shareClassPlan }, '🔄 Zeiten aktualisieren')),
    el('div', { class: 'segmented cp-week' }, [['0', 'Diese Woche'], ['1', 'Nächste Woche']].map(([v, n]) =>
      el('button', { class: String(classPlanWeek) === v ? 'active' : '', onclick: () => { classPlanWeek = +v; renderKlasse(); } }, n))),
    classPlanGrid(snap, monday),
    el('div', { class: 'card' },
      el('h2', {}, '⇄ Ausfälle und Vertretungen'),
      classChangeList(snap, monday)),
    el('div', { class: 'row gap wrap cp-actions' },
      el('button', { class: 'btn', onclick: shareClassPlan }, mine ? '🔄 Mit meinem Plan aktualisieren' : '📤 Meinen Plan stattdessen teilen'),
      state.planBackup && el('button', { class: 'btn', onclick: restoreOwnPlan }, '↩︎ Alten Plan zurückholen')),
  ];
}
// Beiträge nach Tagen gruppieren: Heute, Gestern, ältere
function feedByDay(posts) {
  const groups = [];
  const today = todayIso(), yest = iso(addDays(new Date(), -1));
  for (const p of posts) {
    const d = iso(new Date(p.created));
    const label = d === today ? 'Heute' : d === yest ? 'Gestern' : formatDate(d, false);
    let g = groups[groups.length - 1];
    if (!g || g.label !== label) { g = { label, items: [] }; groups.push(g); }
    g.items.push(p);
  }
  return el('div', { class: 'feed' }, groups.map((g) => [el('p', { class: 'feed-day' }, g.label), ...g.items.map(postCard)]).flat());
}
/* Schnell-Chat wie in Spielen: feste Nachrichten mit einem Tipp, ohne freie Texteingabe */
const QUICK_MSGS = ['Was haben wir auf? 📚', 'Fällt morgen was aus? 🤔', 'Kann jemand die Hausaufgabe schicken? 🙏', 'Bin heute krank 🤒', 'Wann ist der nächste Test? 📝', 'Was brauchen wir morgen? 🎒', 'Hab’s verstanden! 💡', 'Danke! 🙏', 'Viel Glück beim Test! 🍀', 'Bis morgen! 👋'];
const QUICK_MARK = '⚡ ';
const isQuick = (p) => typeof p.text === 'string' && p.text.startsWith(QUICK_MARK);
let quickAt = 0;
// Antworten auf eine Chat-Nachricht: feste Reaktionen (kein Freitext). Gespeichert als Schnell-Nachricht mit replyTo.
const CHAT_REACTS = ['✅ Ja', '❌ Nein', '🤷 Weiß nicht', '🙋 Ich auch', '👍 Danke'];
let reactBusy = false;
async function chatReact(msg, label, mineR) {
  if (reactBusy) return;
  reactBusy = true;
  try {
    const same = mineR && mineR.text.slice(QUICK_MARK.length) === label;
    if (mineR) await ClassStore.remove(mineR);
    if (!same) { await ClassStore.post({ type: 'frage', subject: '', date: todayIso(), text: QUICK_MARK + label, replyTo: msg.id }); buzz(8); }
  } catch (x) { toast(classErrorText(x)); }
  finally { reactBusy = false; renderKlasse(); }
}
function chatReactBar(msg, reacts, open) {
  const k = state.klasse;
  const groups = CHAT_REACTS.map((label) => ({ label, who: reacts.filter((r) => r.text.slice(QUICK_MARK.length) === label).map((r) => r.author) }));
  const mineR = reacts.find((r) => r.author === k.username);
  const myLabel = mineR && mineR.text.slice(QUICK_MARK.length);
  const shown = open ? groups : groups.filter((g) => g.who.length);
  if (!shown.length) return null;
  return el('div', { class: `chat-reacts ${open ? 'open' : ''}` },
    shown.map((g) => el('button', { class: `chat-react ${myLabel === g.label ? 'on' : ''}`, title: g.who.join(', '),
      'aria-pressed': myLabel === g.label ? 'true' : 'false',
      'aria-label': `${g.label}${g.who.length ? ` (${g.who.length}: ${g.who.join(', ')})` : ''}`,
      onclick: (ev) => { ev.stopPropagation(); chatReact(msg, g.label, mineR); } },
      el('span', {}, open ? g.label : g.label.split(' ')[0]), g.who.length ? el('b', {}, String(g.who.length)) : null)),
    open && reacts.length ? el('div', { class: 'chat-react-who muted small' }, groups.filter((g) => g.who.length).map((g) => `${g.label.split(' ')[0]} ${g.who.map((n) => n === k.username ? 'Du' : n).join(', ')}`).join(' · ')) : null);
}
let quickOpenAct = null;
function chatTeaser() {
  const k = state.klasse;
  const last = k.posts.filter((p) => isQuick(p) && !p.replyTo).sort((a, b) => new Date(b.created || 0) - new Date(a.created || 0))[0];
  return el('button', { class: 'card chat-teaser', onclick: () => { klasseTab = 'chat'; renderKlasse(); } },
    el('span', { class: 'chat-head-ico' }, '💬'),
    el('span', { class: 'grow' }, el('b', {}, 'Klassen-Chat'),
      el('span', { class: 'muted small' }, last ? `${last.author === k.username ? 'Du' : last.author}: ${last.text.slice(QUICK_MARK.length)}` : 'Schreib deiner Klasse mit einem Tipp')),
    el('span', { class: 'chat-go' }, 'Öffnen ›'));
}
function quickChatCard() {
  const k = state.klasse;
  const ct = (p) => new Date(p.created || 0).getTime() || 0;
  const msgs = k.posts.filter((p) => isQuick(p) && !p.replyTo).sort((a, b) => ct(a) - ct(b)).slice(-40);
  const reactsOf = (id) => k.posts.filter((r) => r.replyTo === id && isQuick(r));
  const items = [];
  let lastDay = '', lastAuthor = '';
  for (const p of msgs) {
    const d = p.created ? iso(new Date(p.created)) : '';
    if (d !== lastDay) { items.push(el('div', { class: 'chat-day' }, el('span', {}, d === todayIso() ? 'Heute' : d === iso(addDays(new Date(), -1)) ? 'Gestern' : formatDate(d, false)))); lastDay = d; lastAuthor = ''; }
    const mine = p.author === k.username, first = p.author !== lastAuthor;
    lastAuthor = p.author;
    const tm = p.created ? new Date(p.created).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }) : '';
    const canDel = mine || k.cls.owner === k.username;
    items.push(el('div', { class: `chat-row ${mine ? 'mine' : ''} ${first ? 'first' : ''}` },
      !mine && el('span', { class: 'avatar chat-av', style: first ? '' : 'visibility:hidden' }, (p.author || '?').slice(0, 1).toUpperCase()),
      el('div', { class: 'chat-col' },
        !mine && first && el('span', { class: 'chat-name' }, p.author),
        el('div', { class: `chat-bubble ${quickOpenAct === p.id ? 'act' : ''} ${Date.now() - ct(p) < 8000 ? 'fresh' : ''}`, role: 'button', tabindex: 0, 'aria-label': `${mine ? 'Du' : p.author}: ${p.text.slice(QUICK_MARK.length)}`,
          onclick: () => { quickOpenAct = quickOpenAct === p.id ? null : p.id; renderKlasse(); } },
          el('span', { class: 'chat-text' }, p.text.slice(QUICK_MARK.length)), el('span', { class: 'chat-time' }, tm, mine ? ' ✓✓' : '')),
        chatReactBar(p, reactsOf(p.id), quickOpenAct === p.id),
        quickOpenAct === p.id && el('div', { class: 'chat-act' },
          canDel && el('button', { class: 'btn small-btn', onclick: () => {
            if (!confirm('Diese Nachricht löschen?')) return;
            ClassStore.remove(p).then(() => toast('Gelöscht')).catch((x) => toast(classErrorText(x))).finally(renderKlasse);
          } }, '🗑 Löschen'),
          !mine && el('button', { class: 'btn small-btn', onclick: () => openReport(p) }, '⚑ Melden')))));
  }
  const area = el('div', { class: 'chat-area' }, items.length ? items : el('div', { class: 'chat-empty' }, el('span', {}, '💬'), 'Noch keine Nachrichten. Schreib als Erstes was!'));
  setTimeout(() => { area.scrollTop = area.scrollHeight; }, 0);
  return el('div', { class: 'card quick-chat chat-card' },
    el('div', { class: 'chat-head' }, el('span', { class: 'chat-head-ico' }, '💬'),
      el('div', { class: 'grow' }, el('b', {}, 'Klassen-Chat'), el('span', { class: 'muted small' }, `${k.members.length} ${k.members.length === 1 ? 'Mitglied' : 'Mitglieder'} · Schnell-Nachrichten`))),
    area,
    el('div', { class: 'chat-compose' },
      el('div', { class: 'quick-msgs' }, QUICK_MSGS.map((m) => el('button', { class: 'quick-msg', onclick: (ev) => {
        if (Date.now() - quickAt < 15000) { toast('Kurz warten, dann kannst du wieder schreiben ⏳'); return; }
        quickAt = Date.now();
        withBusy(ev.currentTarget, async () => {
          try { await ClassStore.post({ type: 'frage', subject: '', date: todayIso(), text: QUICK_MARK + m, replyTo: null }); buzz(8); renderKlasse(); }
          catch (x) { quickAt = 0; toast(classErrorText(x)); }
        });
      } }, m))),
      el('p', { class: 'chat-hint muted small' }, 'Unten tippen = senden · Auf eine Nachricht tippen = mit Ja, Nein … antworten')));
}
// Entwurf merken: die Klasse lädt alle 30 Sekunden neu (und wenn man zurück in die App kommt). Ohne Entwurf war das Getippte dann weg.
let composeDraft = null;
function composeCard() {
  const key = `${composeType}|${composeReply?.id || ''}`;
  if (!composeDraft || composeDraft.key !== key) composeDraft = { key, subject: composeReply?.subject || '', date: composeReply?.date || (composeType === 'frage' || composeType === 'protokoll' ? todayIso() : iso(nextSchoolDay(new Date()))), text: '' };
  const dr = composeDraft;
  const subj = el('input', { list: 'subject-options', placeholder: 'Fach', autocomplete: 'off', value: dr.subject, oninput: (e) => { dr.subject = e.target.value; } });
  const date = el('input', { type: 'date', value: dr.date, onchange: (e) => { dr.date = e.target.value; } });
  const text = el('textarea', { rows: composeType === 'protokoll' ? 5 : 2, maxlength: 1200, placeholder: {
    hw: 'Was ist auf? z. B. Buch S. 42 Nr. 3',
    test: 'Themen, eins pro Zeile',
    protokoll: 'Was war in der Stunde dran? Stichpunkte reichen.',
    frage: 'z. B. Ich war krank. Was habt ihr in Mathe gemacht?',
  }[composeType], oninput: (e) => { dr.text = e.target.value; } }, dr.text);
  return el('div', { class: 'card compose' },
    el('div', { class: 'row gap' }, el('b', { class: 'grow' }, `${POST_TYPES[composeType].icon} ${POST_TYPES[composeType].name} teilen`),
      el('button', { class: 'icon-btn', 'aria-label': 'Schließen', onclick: () => { composeOpen = false; composeReply = null; composeDraft = null; renderKlasse(); } }, '✕')),
    el('div', { class: 'compose-types' }, Object.entries(POST_TYPES).map(([id, t]) => el('button', {
      class: `ct ${composeType === id ? 'on' : ''}`, onclick: () => { composeType = id; if (id !== 'protokoll') composeReply = null; renderKlasse(); },
    }, el('span', {}, t.icon), t.name))),
    composeReply && el('p', { class: 'reply-to small' }, `Antwort auf ${composeReply.author}: ${composeReply.subject || ''} am ${formatDate(composeReply.date, false)}`),
    el('div', { class: 'row gap compose-row' }, subj, date),
    text,
    el('div', { class: 'row gap' },
      el('span', { class: 'muted small grow' }, composeType === 'protokoll' ? '+15 🪙 fürs Protokoll' : composeType === 'frage' ? 'Deine Klasse bekommt die Frage' : '+3 🪙 fürs Teilen'),
      el('button', { class: 'btn primary', onclick: (ev) => {
        const t = text.value.trim();
        if (t.length < 3) { toast('Schreib noch etwas mehr'); return; }
        const type = composeType;
        withBusy(ev.currentTarget, async () => {
          let pts;
          try { pts = await ClassStore.post({ type, subject: subj.value.trim(), date: date.value, text: t, replyTo: composeReply?.id || null }); }
          catch (x) { toast(classErrorText(x)); return; }
          composeReply = null; composeOpen = false; composeDraft = null;
          if (pts) earn(pts, type === 'protokoll' ? 'Protokoll geschrieben' : 'Mit der Klasse geteilt', type === 'protokoll' ? 'plan' : null);
          else toast('Frage gestellt ✓');
          renderKlasse();
        });
      } }, 'Posten')));
}
function openCompose(type, replyTo) {
  composeType = type; composeReply = replyTo || null; composeOpen = true; klasseTab = 'feed';
  renderKlasse();
  setTimeout(() => { $('.compose textarea')?.focus(); $('.compose')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 50);
}
function postCard(p) {
  const k = state.klasse;
  if (isQuick(p)) {
    const mine = p.author === k.username;
    return el('article', { class: `post quick ${mine ? 'mine' : ''}` },
      el('span', { class: 'avatar' }, (p.author || '?').slice(0, 1).toUpperCase()),
      el('div', { class: 'quick-body' }, el('span', { class: 'small muted' }, el('b', {}, p.author), ` · ${timeAgo(p.created)}`), el('p', { class: 'quick-text' }, p.text.slice(QUICK_MARK.length))),
      (mine || k.cls.owner === k.username) && el('button', { class: 'btn small-btn report', title: 'Löschen', 'aria-label': 'Nachricht löschen', onclick: () => {
        if (!confirm('Diese Nachricht löschen?')) return;
        ClassStore.remove(p).then(() => toast('Gelöscht')).catch((x) => toast(classErrorText(x))).finally(renderKlasse);
      } }, '🗑'),
      !mine && el('button', { class: 'btn small-btn report', title: 'Melden', 'aria-label': 'Nachricht melden', onclick: () => openReport(p) }, '⚑'));
  }
  const t = POST_TYPES[p.type];
  const mine = p.author === k.username;
  const taken = p.type === 'hw' ? state.homework.some((h) => h.fromPost === p.id) : p.type === 'test' ? state.events.some((e) => e.fromPost === p.id) : false;
  const reply = p.replyTo && k.posts.find((x) => x.id === p.replyTo);
  return el('article', { class: `post ${p.type}`, style: `--c:${subjectColor(p.subject)}` },
    el('div', { class: 'post-head' },
      el('span', { class: 'post-type' }, t.icon, ' ', t.name),
      p.subject && el('span', { class: 'subj-tag' }, p.subject),
      el('span', { class: 'spacer' }),
      el('span', { class: 'muted small' }, p.date ? (p.type === 'hw' ? `bis ${formatDate(p.date, false)}` : formatDate(p.date, false)) : '')),
    reply && el('p', { class: 'muted small' }, `↳ Antwort auf die Frage von ${reply.author}`),
    el('p', { class: 'post-text' }, p.text),
    el('div', { class: 'post-foot' },
      el('span', { class: 'avatar' }, (p.author || '?').slice(0, 1).toUpperCase()),
      el('span', { class: 'small' }, el('b', {}, p.author), ` · ${timeAgo(p.created)}`),
      el('span', { class: 'spacer' }),
      (p.type === 'hw' || p.type === 'test') && el('button', { class: `btn small-btn ${taken ? '' : 'primary'}`, disabled: taken, onclick: () => takeOver(p) }, taken ? 'Übernommen ✓' : '＋ Übernehmen'),
      p.type === 'frage' && el('button', { class: 'btn small-btn primary', onclick: () => openCompose('protokoll', p) }, 'Antworten'),
      p.type === 'protokoll' && el('button', { class: `btn small-btn ${p.helpful.includes(k.username) ? 'on' : ''}`, disabled: mine, onclick: () => { ClassStore.helpful(p); buzz(8); renderKlasse(); } }, `👍 ${p.helpful.length || ''}`),
      (mine || k.cls.owner === k.username) && el('button', { class: 'btn small-btn report', title: 'Löschen', 'aria-label': 'Beitrag löschen', onclick: () => {
        if (!confirm('Diesen Beitrag löschen?')) return;
        ClassStore.remove(p).then(() => toast('Gelöscht')).catch((x) => toast(classErrorText(x))).finally(renderKlasse);
      } }, '🗑'),
      !mine && el('button', { class: 'btn small-btn report', title: 'Melden', 'aria-label': 'Beitrag melden', onclick: () => openReport(p) }, '⚑')));
}
function takeOver(p) {
  if (p.type === 'hw') state.homework.push({ id: uid(), subject: p.subject, text: p.text, due: p.date || iso(addDays(new Date(), 1)), done: false, fromPost: p.id });
  else state.events.push({ id: uid(), type: 'test', subject: p.subject, title: '', date: p.date, note: p.text, fromPost: p.id });
  if (p.subject) ensureSubject(p.subject);
  save(); buzz(10);
  toast(p.type === 'hw' ? 'In dein Hausaufgabenheft übernommen ✓' : 'Test in deinen Kalender übernommen ✓');
  renderKlasse();
}
function rankCard() {
  const k = state.klasse;
  const me = k.members.find((m) => m.me);
  const list = k.members.filter((m) => m.ranked).sort((a, b) => b.points - a.points);
  return el('div', { class: 'card rank-card' },
    el('div', { class: 'q-head' }, el('h2', {}, '🏆 Rangliste'), el('span', { class: 'spacer' }),
      me && el('label', { class: 'switch-label small' }, el('input', { type: 'checkbox', checked: me.ranked, onchange: (e) => { ClassStore.setRanked(e.target.checked).then(renderKlasse); } }), ' Mich anzeigen')),
    el('p', { class: 'muted small' }, 'Punkte gibt es fürs Teilen (+3) und für Protokolle (+15).'),
    list.length
      ? el('ol', { class: 'rank-list' }, list.map((m, i) => el('li', { class: m.me ? 'me' : '' },
        el('span', { class: 'rank-pos' }, ['🥇', '🥈', '🥉'][i] || `${i + 1}.`),
        el('span', { class: 'grow' }, m.name), el('b', {}, `${m.points} P.`))))
      : el('p', { class: 'muted small' }, 'Niemand wird angezeigt.'));
}
/* Melden */
const dlgReport = $('#dlg-report');
let reportPost = null;
function openReport(p) {
  reportPost = p;
  $('#report-reasons').replaceChildren(...REPORT_REASONS.map((r, i) => el('label', { class: 'radio-row' }, el('input', { type: 'radio', name: 'reason', value: r, checked: i === 0 }), ' ', r)));
  $('form', dlgReport).note.value = '';
  dlgReport.showModal();
}
setupDialog(dlgReport, (action, f) => {
  if (action !== 'save' || !reportPost) return;
  ClassStore.report(reportPost, f.reason.value, f.note.value.trim()).catch(() => toast('Melden hat nicht geklappt. Versuch es nochmal.'));
  toast('Danke! Die Meldung geht an den Admin der App.');
});
// Einladungslink: ?join=CODE
(function handleJoinLink() {
  const code = new URLSearchParams(location.search).get('join');
  if (!code) return;
  state.klasse.pendingJoin = code.toUpperCase().slice(0, 6);
  const ref = new URLSearchParams(location.search).get('ref');
  if (ref && /^[a-z0-9_.-]{3,20}$/i.test(ref)) try { localStorage.setItem('schulplaner.ref', ref.toLowerCase()); } catch (e) { /* egal */ }
  history.replaceState(null, '', location.pathname + '#klasse');
})();

/* ---------- Noten: Diagrammart wählen, weitere mit Münzen freischalten ---------- */
const CHARTS = [
  { id: 'bars', icon: '▤', name: 'Balken', price: 0 },
  { id: 'radar', icon: '✶', name: 'Netz', price: 0 },
  { id: 'columns', icon: '▥', name: 'Säulen', price: 40 },
  { id: 'rings', icon: '◎', name: 'Ringe', price: 60 },
  { id: 'bubbles', icon: '◉', name: 'Blasen', price: 80 },
  { id: 'timeline', icon: '⟋', name: 'Verlauf', price: 100 },
];
function ownedCharts() {
  const r = state.rewards;
  if (!Array.isArray(r.ownedCharts)) r.ownedCharts = ['bars', 'radar'];
  return r.ownedCharts;
}
let chartPreview = null;
function currentChart() {
  if (chartPreview) return chartPreview;
  const c = state.gradeSettings.chart;
  return ownedCharts().includes(c) ? c : 'radar';
}
function pickChart(c) {
  if (!ownedCharts().includes(c.id)) {
    previewBuy({ name: `Diagramm ${c.name}`, price: c.price,
      apply: () => { chartPreview = c.id; renderGrades(); },
      revert: () => { chartPreview = null; renderGrades(); },
      buy: () => { chartPreview = null; ownedCharts().push(c.id); state.gradeSettings.chart = c.id; save(); renderGrades(); } });
    return;
  }
  endPreview(false);
  state.gradeSettings.chart = c.id;
  save(); buzz(8); renderGrades();
}
function renderChartCard(avgs, scale) {
  const cur = currentChart();
  $('#chart-picker').replaceChildren(...CHARTS.map((c) => {
    const owned = ownedCharts().includes(c.id);
    return el('button', { class: `chart-pick ${c.id === cur ? 'on' : ''} ${owned ? '' : 'locked'}`, onclick: () => pickChart(c), title: owned ? c.name : `${c.name} · ${c.price} Münzen` },
      el('span', { class: 'cp-icon' }, c.icon), el('span', {}, c.name), !owned && el('i', {}, `🔒 ${c.price}`));
  }));
  const hints = { bars: 'Länger = besser.', radar: 'Je weiter außen, desto besser.', columns: 'Höher = besser.', rings: 'Ein voller Ring ist die Bestnote.', bubbles: 'Größer = besser.', timeline: 'Alle Noten über die Zeit, gute Noten oben.' };
  $('#chart-hint').textContent = hints[cur];
  const fn = { bars: gradeBars, radar: gradeRadar, columns: gradeColumns, rings: gradeRings, bubbles: gradeBubbles, timeline: gradeTimeline }[cur];
  $('#grades-chart').innerHTML = fn(avgs, scale);
  $('#grades-chart').dataset.chart = cur;
}
const noData = (n) => `<p class="muted small">Sobald du Noten einträgst, erscheint hier dein Diagramm.${n ? ` (${n})` : ''}</p>`;
function gradeColumns(avgs, scale) {
  const rows = avgs.filter((a) => a.avg != null);
  if (!rows.length) return noData();
  const W = 520, H = 240, B = 40, T = 26, gap = 14;
  const w = Math.min(70, (W - gap * (rows.length + 1)) / rows.length);
  const x0 = (W - (rows.length * w + (rows.length - 1) * gap)) / 2;
  let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Säulen">`;
  rows.forEach((a, i) => {
    const g = Math.max(0.04, goodness(a.avg, scale)), h = g * (H - B - T), x = x0 + i * (w + gap), y = H - B - h;
    const id = 'cg' + uid();
    svg += `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${subjectColor(a.name)}"/><stop offset="1" stop-color="${subjectColor(a.name)}" stop-opacity=".55"/></linearGradient></defs>`;
    svg += `<g class="col" style="animation-delay:${i * 60}ms"><title>${escapeHtml(a.name)}: ${fmtAvg(a.avg, scale)}</title><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="url(#${id})"/>`;
    svg += `<text x="${x + w / 2}" y="${y - 8}" text-anchor="middle" class="c-val">${fmtAvg(a.avg, scale)}</text></g>`;
    svg += `<text x="${x + w / 2}" y="${H - 16}" text-anchor="middle" class="c-name">${escapeHtml(a.name.length > 8 ? a.name.slice(0, 7) + '…' : a.name)}</text>`;
  });
  return svg + '</svg>';
}
// Ringe: ein Mini-Ring pro Fach (alle Fächer), bestes Fach zuerst
function gradeRings(avgs, scale) {
  const rows = avgs.filter((a) => a.avg != null).sort((a, b) => goodness(b.avg, scale) - goodness(a.avg, scale));
  if (!rows.length) return noData();
  const r = 30, sw = 8, S = 2 * (r + sw), C = 2 * Math.PI * r;
  return '<div class="mini-rings">' + rows.map((a, i) => {
    const g = Math.max(0.03, goodness(a.avg, scale)), col = subjectColor(a.name);
    return `<div class="mini-ring" title="${escapeHtml(a.name)}: ${fmtAvg(a.avg, scale)}"><svg viewBox="0 0 ${S} ${S}" aria-hidden="true">`
      + `<circle cx="${S / 2}" cy="${S / 2}" r="${r}" fill="none" stroke="${col}" stroke-opacity=".16" stroke-width="${sw}"/>`
      + `<circle class="ring-arc" cx="${S / 2}" cy="${S / 2}" r="${r}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${(C * g).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 ${S / 2} ${S / 2})" style="--len:${(C * g).toFixed(1)};animation-delay:${i * 60}ms"/>`
      + `<text x="${S / 2}" y="${S / 2 + 6}" text-anchor="middle" class="mr-val">${fmtAvg(a.avg, scale)}</text></svg>`
      + `<span class="mr-name">${i === 0 && rows.length > 1 ? '🏆 ' : ''}${escapeHtml(a.name)}</span></div>`;
  }).join('') + '</div>';
}
// Blasen: je besser die Note, desto größer die Blase. Die Blasen werden eng um die größte gepackt.
function gradeBubbles(avgs, scale) {
  const rows = avgs.filter((a) => a.avg != null).map((a) => ({ a, g: goodness(a.avg, scale) })).sort((p, q) => q.g - p.g);
  if (!rows.length) return noData();
  rows.forEach((o) => { o.r = 16 + Math.pow(Math.max(0, o.g), 1.6) * 58; });
  const placed = [];
  for (const o of rows) {
    if (!placed.length) { o.x = 0; o.y = 0; placed.push(o); continue; }
    let best = null;
    for (const p of placed) for (let k = 0; k < 36; k++) {
      const ang = (k / 36) * Math.PI * 2, d = p.r + o.r + 4;
      const x = p.x + Math.cos(ang) * d * 1.25, y = p.y + Math.sin(ang) * d * 0.8; // etwas breiter als hoch
      if (placed.some((q) => Math.hypot(q.x - x, q.y - y) < q.r + o.r + 3)) continue;
      const score = Math.hypot(x / 1.6, y);
      if (!best || score < best.score) best = { x, y, score };
    }
    o.x = best ? best.x : 0; o.y = best ? best.y : 0; placed.push(o);
  }
  const minX = Math.min(...rows.map((o) => o.x - o.r)), maxX = Math.max(...rows.map((o) => o.x + o.r));
  const minY = Math.min(...rows.map((o) => o.y - o.r)), maxY = Math.max(...rows.map((o) => o.y + o.r));
  const pad = 6, W = maxX - minX + pad * 2, H = maxY - minY + pad * 2;
  let svg = `<svg viewBox="${(minX - pad).toFixed(1)} ${(minY - pad).toFixed(1)} ${W.toFixed(1)} ${H.toFixed(1)}" class="bubbles" role="img" aria-label="Blasen: je größer, desto besser" style="max-height:300px">`;
  rows.forEach((o, i) => {
    const { a, r, x: cx, y: cy } = o;
    svg += `<g class="bubble" style="animation-delay:${i * 70}ms;transform-origin:${cx}px ${cy}px"><title>${escapeHtml(a.name)}: ${fmtAvg(a.avg, scale)}</title>`;
    svg += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${subjectColor(a.name)}" fill-opacity=".9"/>`;
    svg += `<circle cx="${cx - r * 0.35}" cy="${cy - r * 0.4}" r="${r * 0.22}" fill="#fff" fill-opacity=".25"/>`;
    const fs = Math.max(10, r * 0.42), nm = r < 26 ? (a.name.length > 5 ? a.name.slice(0, 4) + '…' : a.name) : (a.name.length > 9 ? a.name.slice(0, 8) + '…' : a.name);
    svg += `<text x="${cx}" y="${cy + 2}" text-anchor="middle" class="b-val" style="font-size:${fs}px">${fmtAvg(a.avg, scale)}</text>`;
    svg += `<text x="${cx}" y="${cy + Math.max(12, r * 0.42)}" text-anchor="middle" class="b-name" style="font-size:${Math.max(8, r * 0.24)}px">${escapeHtml(nm)}</text></g>`;
  });
  return svg + '</svg>';
}
function gradeTimeline(avgs, scale) {
  const rows = avgs.filter((a) => a.grades.length > 0);
  const all = rows.flatMap((a) => a.grades);
  if (all.length < 2) return noData('mindestens 2 Noten');
  const dates = all.map((g) => parseIso(g.date || todayIso()).getTime());
  const min = Math.min(...dates), max = Math.max(...dates), span = Math.max(1, max - min);
  const W = 520, H = 230, L = 30, R = 14, T = 14, B = 28;
  // Alle Noten am selben Tag? Dann nebeneinander in der Reihenfolge, statt alle auf einem Punkt
  const sameDay = new Set(dates).size < 2;
  const order = all.slice().sort((p, q) => (p.date || '').localeCompare(q.date || ''));
  const xOf = (g) => sameDay ? L + ((order.indexOf(g) + 0.5) / order.length) * (W - L - R) : L + ((parseIso(g.date || todayIso()).getTime() - min) / span) * (W - L - R);
  const y = (g) => T + (1 - goodness(gradeNumber(g), scale)) * (H - T - B);
  const ticks = scale === 'punkte' ? [0, 5, 10, 15] : [1, 2, 3, 4, 5, 6];
  let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Verlauf">`;
  ticks.forEach((t) => { const yy = T + (1 - goodness(t, scale)) * (H - T - B); svg += `<line x1="${L}" x2="${W - R}" y1="${yy}" y2="${yy}" class="grid"/><text x="${L - 8}" y="${yy + 4}" text-anchor="end" class="axis">${t}</text>`; });
  rows.forEach((a) => {
    const pts = a.grades.slice().sort((p, q) => (p.date || '').localeCompare(q.date || ''));
    const col = subjectColor(a.name);
    if (pts.length > 1) svg += `<path class="g-line" pathLength="1" d="${pts.map((g, i) => `${i ? 'L' : 'M'}${xOf(g).toFixed(1)},${y(g).toFixed(1)}`).join(' ')}" fill="none" stroke="${col}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
    pts.forEach((g) => { svg += `<circle cx="${xOf(g).toFixed(1)}" cy="${y(g).toFixed(1)}" r="4" fill="${col}" stroke="var(--card)" stroke-width="2"><title>${escapeHtml(a.name)} · ${g.value} · ${formatDate(g.date, false)}</title></circle>`; });
  });
  svg += `<text x="${L}" y="${H - 6}" class="axis">${formatDate(iso(new Date(min)), false)}</text><text x="${W - R}" y="${H - 6}" text-anchor="end" class="axis">${formatDate(iso(new Date(max)), false)}</text>`;
  svg += '</svg><div class="tl-legend">' + rows.map((a) => `<span><i style="background:${subjectColor(a.name)}"></i>${escapeHtml(a.name)}</span>`).join('') + '</div>';
  if (sameDay) svg += '<p class="tl-hint">💡 Alle Noten haben das gleiche Datum, deshalb siehst du noch keinen echten Verlauf. Tippe auf ein Fach und bei einer Note auf das Datum, um einzutragen, wann du sie bekommen hast.</p>';
  return svg;
}

/* ---------- Wetter (Open-Meteo, ohne Schlüssel, ohne GPS) ---------- */
const STATE_CAPITALS = {
  'Baden-Württemberg': ['Stuttgart', 48.78, 9.18], 'Bayern': ['München', 48.14, 11.58], 'Berlin': ['Berlin', 52.52, 13.41],
  'Brandenburg': ['Potsdam', 52.40, 13.07], 'Bremen': ['Bremen', 53.08, 8.80], 'Hamburg': ['Hamburg', 53.55, 9.99],
  'Hessen': ['Wiesbaden', 50.08, 8.24], 'Mecklenburg-Vorpommern': ['Schwerin', 53.63, 11.41], 'Niedersachsen': ['Hannover', 52.37, 9.73],
  'Nordrhein-Westfalen': ['Düsseldorf', 51.23, 6.77], 'Rheinland-Pfalz': ['Mainz', 49.99, 8.25], 'Saarland': ['Saarbrücken', 49.24, 6.99],
  'Sachsen': ['Dresden', 51.05, 13.74], 'Sachsen-Anhalt': ['Magdeburg', 52.13, 11.62], 'Schleswig-Holstein': ['Kiel', 54.32, 10.12], 'Thüringen': ['Erfurt', 50.98, 11.03],
};
const WEATHER_KEY = 'schulplaner.weather';
// WMO-Wettercodes -> Symbol (Tag/Nacht) und Text
function weatherInfo(code, day = true) {
  if (code === 0) return [day ? '☀️' : '🌙', 'Klar'];
  if (code <= 2) return [day ? '🌤️' : '🌙', 'Leicht bewölkt'];
  if (code === 3) return ['☁️', 'Bewölkt'];
  if (code <= 48) return ['🌫️', 'Nebel'];
  if (code <= 57) return ['🌦️', 'Nieselregen'];
  if (code <= 67) return ['🌧️', 'Regen'];
  if (code <= 77) return ['🌨️', 'Schnee'];
  if (code <= 82) return ['🌧️', 'Regenschauer'];
  if (code <= 86) return ['🌨️', 'Schneeschauer'];
  return ['⛈️', 'Gewitter'];
}
function weatherPlace() {
  const p = state.profile || {};
  if (p.weatherPlace?.lat) return p.weatherPlace;
  const c = STATE_CAPITALS[p.land];
  return c ? { name: c[0], lat: c[1], lon: c[2] } : null;
}
function cachedWeather() {
  try { return JSON.parse(localStorage.getItem(WEATHER_KEY)); } catch (e) { return null; }
}
let weatherLoading = false;
async function loadWeather(force = false) {
  const place = weatherPlace();
  if (!place || weatherLoading || !navigator.onLine) return;
  const key = `${place.lat},${place.lon}`;
  const c = cachedWeather();
  if (!force && c && c.key === key && Date.now() - c.at < 30 * 60000) return;
  weatherLoading = true;
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${place.lat}&longitude=${place.lon}&current=temperature_2m,weather_code,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Europe%2FBerlin&forecast_days=1`;
    const r = await fetch(url);
    if (!r.ok) throw new Error(r.status);
    const d = await r.json();
    localStorage.setItem(WEATHER_KEY, JSON.stringify({ key, at: Date.now(), place: place.name, data: d }));
    if (currentView === 'today') renderHero(new Date());
  } catch (e) { /* ohne Wetter weiter */ }
  weatherLoading = false;
}
function weatherNow() {
  const c = cachedWeather();
  const place = weatherPlace();
  if (!c || !place || c.key !== `${place.lat},${place.lon}` || Date.now() - c.at > 6 * 3600000) return null;
  const cur = c.data.current || {}, day = c.data.daily || {};
  const [icon, text] = weatherInfo(cur.weather_code, cur.is_day !== 0);
  return {
    icon, text, place: c.place,
    temp: Math.round(cur.temperature_2m), max: Math.round(day.temperature_2m_max?.[0]), min: Math.round(day.temperature_2m_min?.[0]),
    rain: day.precipitation_probability_max?.[0] ?? null,
  };
}
// Eigener Ort: über die Ortssuche von Open-Meteo in Koordinaten umwandeln
$('#p-city').addEventListener('change', async (e) => {
  const q = e.target.value.trim();
  if (!q) { delete state.profile.weatherPlace; save(); loadWeather(true); return; }
  try {
    const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=1&language=de&countryCode=DE`);
    const d = await r.json();
    const hit = d.results?.[0];
    if (!hit) { toast('Ort nicht gefunden'); return; }
    state.profile = { ...state.profile, weatherPlace: { name: hit.name, lat: Math.round(hit.latitude * 100) / 100, lon: Math.round(hit.longitude * 100) / 100 } };
    e.target.value = hit.name;
    save(); toast(`Wetter für ${hit.name} ✓`); loadWeather(true);
  } catch (err) { toast('Ortssuche geht gerade nicht'); }
});

/* ---------- Weiterempfehlen: 100 Münzen für dich, 50 für den neuen Freund ---------- */
const REF_KEY = 'schulplaner.ref';
const REF_REWARD = 100, REF_WELCOME = 50;
(function catchRef() {
  const r = new URLSearchParams(location.search).get('ref');
  if (!r) return;
  if (/^[a-z0-9_.-]{3,20}$/i.test(r)) try { localStorage.setItem(REF_KEY, r.toLowerCase()); } catch (e) { /* egal */ }
  const u = new URL(location.href); u.searchParams.delete('ref');
  history.replaceState(null, '', u.pathname + u.search + u.hash);
})();
async function claimReferral() {
  const ref = localStorage.getItem(REF_KEY);
  if (!ref || !isAccount()) return;
  try {
    const ok = await ClassStore.rpc('claim_referral', { ref });
    localStorage.removeItem(REF_KEY);
    if (ok === true) {
      earn(REF_WELCOME, `Willkommensbonus · eingeladen von ${ref}`);
      setTimeout(() => { toast(`🎁 ${ref} hat dich eingeladen: +${REF_WELCOME} 🪙`); confetti(60); }, 800);
    }
  } catch (e) { /* Server noch nicht eingerichtet: später nochmal */ }
}
async function collectReferrals() {
  if (!accountsOn() || !isAccount()) return;
  try {
    const n = await ClassStore.rpc('collect_referrals');
    if (n > 0) {
      earn(REF_REWARD * n, n === 1 ? 'Ein Freund ist dazugekommen' : `${n} Freunde sind dazugekommen`);
      setTimeout(() => { toast(`🎉 ${n === 1 ? 'Ein Freund hat' : n + ' Freunde haben'} sich über deinen Link angemeldet: +${REF_REWARD * n} 🪙`); confetti(80); buzz([20, 40, 20, 40, 60]); }, 600);
    }
  } catch (e) { /* egal, nächstes Mal */ }
}
function updateShareCard() {
  const p = $('#share-reward');
  if (!p) return;
  const on = accountsOn() && isAccount();
  p.hidden = !accountsOn() || isUnder16();
  p.innerHTML = on
    ? `🪙 Für jeden Freund, der über deinen Link ein Konto erstellt, bekommst du <b>${REF_REWARD} Münzen</b> und er <b>${REF_WELCOME}</b>.`
    : `🪙 Mit einem Konto bekommst du <b>${REF_REWARD} Münzen</b> für jeden Freund, der über deinen Link dazukommt.`;
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') collectReferrals(); });

/* ---------- Start ---------- */

applyTheme();
// Altersschranke: erst ab 16
const AGE_KEY = 'schulplaner.age';
if (!localStorage.getItem(AGE_KEY)) {
  document.body.classList.add('age-check');
  $('#age-gate').hidden = false;
}
$('#age-ok').addEventListener('click', () => {
  localStorage.setItem(AGE_KEY, 'ok');
  $('#age-gate').hidden = true;
  document.body.classList.remove('age-check');
});
$('#age-under').addEventListener('click', () => {
  localStorage.setItem(AGE_KEY, 'under');
  $('#age-gate').hidden = true;
  document.body.classList.remove('age-check');
  if (!$('#login').hidden) showLogin();
});
if (!getAuth()) showLogin();
else if (isAccount()) { adoptUsername(); syncNow(); }
loadHolidays();
setTimeout(() => { if (getAuth() && document.body.classList.contains('logged-out') === false) checkStreakRescue(); }, 1200);
const startView = location.hash.slice(1);
showView(['today', 'timetable', 'homework', 'events', 'font', 'grades', 'rewards', 'settings', 'cards', 'klasse'].includes(startView) ? startView : 'today');
maybeTutorial();
setTimeout(maybeBetaNotice, 1200);

// Jede Minute aktualisieren (z. B. "Jetzt"-Markierung)
setInterval(() => { if (currentView === 'today' && !document.querySelector('dialog[open]')) renderToday(); }, 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && !document.querySelector('dialog[open]')) render(); });

// Plan-Tab: Stundenplan mit einem Tipp für die ganze Klasse hochladen
$('#tt-share-class').addEventListener('click', () => shareClassPlan());

/* ---------- Ziehen zum Aktualisieren (wichtig in der Homescreen-App ohne Neu-laden-Knopf) ---------- */
(function pullToRefresh() {
  const ptr = el('div', { class: 'ptr', 'aria-hidden': 'true' }, el('span', { class: 'ptr-fox' }, '🦊'), el('span', { class: 'ptr-text' }, 'Ziehen zum Aktualisieren'));
  document.body.append(ptr);
  const LIMIT = 80;
  let y0 = null, dy = 0, busy = false;
  const blocked = () => busy || document.body.classList.contains('logged-out') || document.querySelector('dialog[open]') || !$('#tutorial').hidden || window.scrollY > 0;
  window.addEventListener('touchstart', (e) => {
    // nicht im Graphen, auf dem Klavier oder in Listen, die selbst scrollen
    if (blocked() || e.touches.length !== 1 || e.target.closest('canvas, .piano, .table-wrap, .tabbar, input, textarea, .flix')) { y0 = null; return; }
    y0 = e.touches[0].clientY; dy = 0;
  }, { passive: true });
  window.addEventListener('touchmove', (e) => {
    if (y0 == null) return;
    dy = e.touches[0].clientY - y0;
    if (dy <= 0 || window.scrollY > 0) { ptr.style.transform = ''; ptr.classList.remove('show', 'ready'); return; }
    const d = Math.min(130, dy * 0.55);
    ptr.classList.add('show');
    ptr.style.transform = `translate(-50%, ${d}px)`;
    $('.ptr-fox', ptr).style.transform = `rotate(${d * 4}deg)`;
    const ready = d >= LIMIT * 0.75;
    ptr.classList.toggle('ready', ready);
    $('.ptr-text', ptr).textContent = ready ? 'Loslassen zum Aktualisieren' : 'Ziehen zum Aktualisieren';
  }, { passive: true });
  window.addEventListener('touchend', async () => {
    if (y0 == null) return;
    y0 = null;
    if (!ptr.classList.contains('ready')) { ptr.style.transform = ''; ptr.classList.remove('show'); return; }
    busy = true;
    ptr.classList.add('loading'); ptr.style.transform = 'translate(-50%, 70px)';
    $('.ptr-fox', ptr).style.transform = '';
    $('.ptr-text', ptr).textContent = 'Wird aktualisiert …';
    if (typeof buzz === 'function') buzz(10);
    try {
      if (typeof isAccount === 'function' && isAccount() && typeof syncNow === 'function') await Promise.race([syncNow({ quiet: true }), new Promise((r) => setTimeout(r, 4000))]);
      if (swReg) await Promise.race([swReg.update(), new Promise((r) => setTimeout(r, 2500))]).catch(() => {});
    } catch (e) { /* trotzdem neu laden */ }
    // neu laden holt auch eine neue Version der App
    setTimeout(() => location.reload(), 250);
  });
})();


/* ---------- Anleitung: App zum Home-Bildschirm hinzufügen ---------- */
// Gezeichnete Schritte mit Flix, nur im Browser (nicht in der installierten App).
const IG_KEY = 'schulplaner.installguide';
let igStep = 0, igDeferred = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); igDeferred = e; });
function igIsIos() {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}
// Kleine Bausteine für die Zeichnungen
const IG_SHARE = (x, y, s = 1, c = '#0a84ff') => `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M-6 -3 H-9 V12 H9 V-3 H6"/><path d="M0 4 V-12 M-5 -7 L0 -12 L5 -7"/></g>`;
const IG_PLUS = (x, y, c = '#1c1c1e') => `<g transform="translate(${x} ${y})" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"><rect x="-9" y="-9" width="18" height="18" rx="5"/><path d="M0 -4.5 V4.5 M-4.5 0 H4.5"/></g>`;
const IG_PULSE = (x, y, r = 20) => `<g class="ig-target" transform="translate(${x} ${y})"><circle r="${r}" class="ig-ring"/><circle r="${r}" class="ig-ring ig-ring2"/></g>`;
// Pfeil, der auf (x|y) zeigt; dir = Richtung, aus der er kommt
function igArrow(x, y, dir = 'up') {
  const rot = { up: 0, down: 180, left: -90, right: 90 }[dir];
  return `<g transform="translate(${x} ${y}) rotate(${rot})"><g class="ig-arrow"><path d="M0 26 V58" stroke="#ff8a3d" stroke-width="7" stroke-linecap="round"/><path d="M-13 38 L0 22 L13 38" fill="none" stroke="#ff8a3d" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g></g>`;
}
const IG_APPICON = (x, y, s) => `<image href="icons/icon-192.png" x="${x}" y="${y}" width="${s}" height="${s}" style="clip-path: inset(0 round ${s * 0.23}px)"/>`;
// Handy-Rahmen um jede Zeichnung
const igPhone = (inner) => `<svg viewBox="0 0 220 300" class="ig-svg" aria-hidden="true">
  <rect x="8" y="4" width="204" height="292" rx="30" fill="#1c1c1e"/>
  <rect x="14" y="10" width="192" height="280" rx="25" fill="#f2f2f7"/>
  <rect x="84" y="16" width="52" height="14" rx="7" fill="#1c1c1e"/>
  <svg x="14" y="10" width="192" height="280" viewBox="0 0 192 280" overflow="hidden">${inner}</svg></svg>`;
// Eine angedeutete Webseite (NextClassmate im Browser)
const IG_PAGE = `<rect x="0" y="0" width="192" height="280" fill="#fff"/>
  <rect x="0" y="0" width="192" height="64" fill="#7c5cff"/>
  ${IG_APPICON(14, 30, 26)}<text x="48" y="48" font-size="12" font-weight="700" fill="#fff" font-family="system-ui">NextClassmate</text>
  <rect x="12" y="76" width="168" height="44" rx="10" fill="#f2f0ff"/><rect x="22" y="88" width="90" height="8" rx="4" fill="#c9bfff"/><rect x="22" y="102" width="60" height="6" rx="3" fill="#ddd6ff"/>
  <rect x="12" y="128" width="80" height="54" rx="10" fill="#fff4e8"/><rect x="100" y="128" width="80" height="54" rx="10" fill="#e8f7ef"/>
  <rect x="12" y="190" width="168" height="10" rx="5" fill="#eee"/>`;
function igSafariBar() {
  return `<rect x="0" y="222" width="192" height="58" fill="#f9f9fb" opacity=".97"/><line x1="0" y1="222" x2="192" y2="222" stroke="#d1d1d6"/>
  <rect x="12" y="230" width="168" height="22" rx="11" fill="#e5e5ea"/><text x="96" y="245" font-size="9" fill="#3c3c43" text-anchor="middle" font-family="system-ui">🔒 leopoldbeuer-code.github.io</text>
  <g stroke="#0a84ff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M22 264 l-5 5 l5 5"/><path d="M48 264 l5 5 l-5 5" opacity=".35"/>
  <path d="M136 262 h10 a2 2 0 0 1 2 2 v10 h-12 a2 2 0 0 1 -2 -2 v-8 a2 2 0 0 1 2 -2z M139 262 v-2 h10 a2 2 0 0 1 2 2 v10 h-3"/><rect x="164" y="262" width="12" height="12" rx="2"/></g>
  ${IG_SHARE(96, 269, 0.75)}`;
}
function igSheetRow(y, label, icon, hi) {
  return `<rect x="10" y="${y}" width="172" height="30" fill="${hi ? '#eef4ff' : '#fff'}"/>
  <text x="22" y="${y + 19}" font-size="10.5" fill="#1c1c1e" font-family="system-ui"${hi ? ' font-weight="700"' : ''}>${label}</text>${icon}
  <line x1="22" y1="${y + 30}" x2="182" y2="${y + 30}" stroke="#e5e5ea"/>`;
}
function igShareSheet(expanded) {
  const apps = [['#34c759', '💬'], ['#0a84ff', '✉️'], ['#25d366', '📱'], ['#ff9500', '📝']];
  return `${IG_PAGE}<rect x="0" y="0" width="192" height="280" fill="#000" opacity=".25"/>
  <rect x="0" y="${expanded ? 40 : 96}" width="192" height="260" rx="16" fill="#f2f2f7"/>
  <rect x="80" y="${expanded ? 46 : 102}" width="32" height="4" rx="2" fill="#c7c7cc"/>
  ${expanded ? '' : `<g>${apps.map(([c, e], i) => `<rect x="${18 + i * 42}" y="116" width="32" height="32" rx="8" fill="${c}"/><text x="${34 + i * 42}" y="138" font-size="15" text-anchor="middle">${e}</text>`).join('')}</g>`}
  <rect x="10" y="${expanded ? 58 : 160}" width="172" height="${expanded ? 214 : 96}" rx="10" fill="#fff"/>`;
}
function igSteps() {
  const ios = igIsIos();
  const ipad = ios && (/iPad/.test(navigator.userAgent) || navigator.maxTouchPoints > 1 && navigator.platform === 'MacIntel');
  if (!ios) {
    return [
      { title: 'Browser-Menü öffnen', text: 'Tippe oben rechts auf die <b>drei Punkte ⋮</b>.', mood: 'tip',
        svg: igPhone(`${IG_PAGE}<rect x="0" y="0" width="192" height="30" fill="#f1f3f4"/><rect x="10" y="7" width="140" height="16" rx="8" fill="#fff"/>
          <g fill="#3c4043"><circle cx="176" cy="9" r="2"/><circle cx="176" cy="15" r="2"/><circle cx="176" cy="21" r="2"/></g>${IG_PULSE(176, 15, 13)}${igArrow(176, 15, 'up')}`) },
      { title: '„App installieren“', text: 'Wähle <b>„App installieren“</b> oder <b>„Zum Startbildschirm hinzufügen“</b>.', mood: 'think',
        svg: igPhone(`${IG_PAGE}<rect x="0" y="0" width="192" height="280" fill="#000" opacity=".2"/><rect x="60" y="22" width="128" height="150" rx="8" fill="#fff"/>
          ${['Neuer Tab', 'Verlauf', 'Lesezeichen'].map((t, i) => `<text x="72" y="${46 + i * 26}" font-size="10" fill="#3c4043" font-family="system-ui">${t}</text>`).join('')}
          <rect x="60" y="120" width="128" height="30" fill="#e8f0fe"/><text x="72" y="139" font-size="10" font-weight="700" fill="#1a73e8" font-family="system-ui">App installieren</text>${IG_PULSE(124, 135, 16)}${igArrow(124, 135, 'up')}`) },
      { title: '„Installieren“ drücken', text: 'Bestätige mit <b>„Installieren“</b>. Fertig!', mood: 'cheer',
        svg: igPhone(`${IG_PAGE}<rect x="0" y="0" width="192" height="280" fill="#000" opacity=".3"/><rect x="16" y="90" width="160" height="100" rx="14" fill="#fff"/>
          ${IG_APPICON(28, 104, 30)}<text x="66" y="124" font-size="11" font-weight="700" fill="#202124" font-family="system-ui">NextClassmate</text>
          <text x="116" y="174" font-size="10" fill="#1a73e8" font-family="system-ui" text-anchor="middle">Abbrechen</text><rect x="132" y="160" width="38" height="22" rx="11" fill="#1a73e8"/><text x="151" y="175" font-size="8.5" font-weight="700" fill="#fff" font-family="system-ui" text-anchor="middle">Install.</text>
          ${IG_PULSE(151, 171, 18)}${igArrow(151, 171, 'up')}`) },
      IG_DONE
    ];
  }
  return [
    { title: 'Teilen-Symbol antippen', text: ipad
        ? 'Tippe in Safari <b>oben rechts</b> auf das <b>Teilen-Symbol</b>. (Siehst du es nicht? Dann erst auf <b>⋯</b> tippen.)'
        : 'Tippe in Safari <b>unten</b> auf das <b>Teilen-Symbol</b>. (Siehst du es nicht? Dann erst auf <b>⋯</b> tippen.)',
      mood: 'tip', icon: IG_SHARE(0, 0, 1.4),
      svg: ipad
        ? igPhone(`${IG_PAGE}<rect x="0" y="0" width="192" height="30" fill="#f9f9fb"/><rect x="40" y="7" width="112" height="16" rx="8" fill="#e5e5ea"/>${IG_SHARE(172, 16, 0.65)}${IG_PULSE(172, 15, 13)}${igArrow(172, 15, 'up')}`)
        : igPhone(`${IG_PAGE}${igSafariBar()}${IG_PULSE(96, 267, 16)}${igArrow(96, 267, 'down')}`) },
    { title: 'Auf „Mehr“ tippen', text: 'Im Menü, das aufgeht, tippst du auf den <b>Pfeil nach unten ⌄</b> („Mehr“). Dann siehst du alle Möglichkeiten.', mood: 'think',
      svg: igPhone(`${igShareSheet(false)}
        ${igSheetRow(160, 'Kopieren', `<g transform="translate(166 175)" fill="none" stroke="#1c1c1e" stroke-width="1.6"><rect x="-6" y="-4" width="9" height="11" rx="2"/><rect x="-3" y="-7" width="9" height="11" rx="2"/></g>`)}
        ${igSheetRow(190, 'Zur Leseliste', `<g transform="translate(166 205)" fill="none" stroke="#1c1c1e" stroke-width="1.6"><circle r="7"/><path d="M-3 0 h6"/></g>`)}
        <rect x="10" y="220" width="172" height="36" fill="#eef4ff"/><text x="22" y="242" font-size="10.5" font-weight="700" fill="#0a84ff" font-family="system-ui">Mehr</text>
        <path d="M160 234 l6 6 l6 -6" fill="none" stroke="#0a84ff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
        ${IG_PULSE(166, 238, 15)}${igArrow(166, 238, 'down')}`) },
    { title: '„Zum Home-Bildschirm“', text: 'Scroll ein bisschen und tippe auf <b>„Zum Home-Bildschirm“</b> (mit dem Plus-Kästchen).', mood: 'tip',
      svg: igPhone(`${igShareSheet(true)}
        ${['Kopieren', 'Zur Leseliste', 'Lesezeichen hinzufügen', 'Zu Favoriten'].map((t, i) => igSheetRow(58 + i * 30, t, '')).join('')}
        ${igSheetRow(178, 'Zum Home-Bildschirm', IG_PLUS(166, 193, '#0a84ff'), true)}
        ${igSheetRow(208, 'Auf Seite suchen', '')}${igSheetRow(238, 'Drucken', '')}
        ${IG_PULSE(100, 193, 17)}${igArrow(100, 193, 'up')}`) },
    { title: '„Hinzufügen“ drücken', text: 'Oben rechts auf <b>„Hinzufügen“</b> tippen. Das war’s!', mood: 'cheer',
      svg: igPhone(`<rect width="192" height="280" fill="#f2f2f7"/>
        <text x="14" y="92" font-size="10" fill="#0a84ff" font-family="system-ui">Abbrechen</text>
        <text x="178" y="92" font-size="10.5" font-weight="800" fill="#0a84ff" font-family="system-ui" text-anchor="end">Hinzufügen</text>
        <rect x="10" y="108" width="172" height="62" rx="10" fill="#fff"/>${IG_APPICON(20, 118, 42)}
        <text x="72" y="136" font-size="11" fill="#1c1c1e" font-family="system-ui">NextClassmate</text><line x1="72" y1="144" x2="172" y2="144" stroke="#e5e5ea"/>
        <text x="72" y="160" font-size="7.5" fill="#8e8e93" font-family="system-ui">leopoldbeuer-code.github.io</text>
        <text x="20" y="190" font-size="7.5" fill="#8e8e93" font-family="system-ui">Ein Symbol wird zu deinem Home-Bildschirm</text>
        <text x="20" y="200" font-size="7.5" fill="#8e8e93" font-family="system-ui">hinzugefügt, damit du die App schnell öffnest.</text>
        ${IG_PULSE(150, 88, 18)}${igArrow(150, 84, 'down')}`) },
    IG_DONE
  ];
}
const IG_DONE = { title: 'Geschafft! 🎉', text: 'Jetzt ist NextClassmate auf deinem Home-Bildschirm. <b>Öffne die App ab jetzt immer von dort</b>, dann klappen auch Erinnerungen.', mood: 'jump', done: true,
  svg: igPhone(`<defs><linearGradient id="ig-wall" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b8cff"/><stop offset="1" stop-color="#b061ff"/></linearGradient></defs>
    <rect width="192" height="280" fill="url(#ig-wall)"/>
    ${[0, 1, 2, 3].flatMap((r) => [0, 1, 2, 3].map((c) => (r === 1 && c === 2) ? '' : `<rect x="${18 + c * 42}" y="${44 + r * 52}" width="30" height="30" rx="8" fill="#fff" opacity=".28"/>`)).join('')}
    <g class="ig-newapp">${IG_APPICON(102, 96, 30)}</g><text x="117" y="138" font-size="7" fill="#fff" text-anchor="middle" font-family="system-ui">NextClassmate</text>
    ${IG_PULSE(117, 111, 22)}`) };

function showInstallGuide(start = 0) {
  igStep = start;
  const d = $('#dlg-install');
  if (!d.open) d.showModal();
  renderInstallGuide();
}
function renderInstallGuide() {
  const steps = igSteps(), s = steps[igStep];
  $('#ig-stage').innerHTML = s.svg;
  $('#ig-title').textContent = s.title;
  $('#ig-text').innerHTML = s.text;
  $('#ig-num').textContent = s.done ? '✓' : `${igStep + 1}`;
  $('#ig-dots').replaceChildren(...steps.map((_, i) => el('span', { class: i === igStep ? 'on' : '' })));
  $('#ig-back').hidden = igStep === 0 || s.done;
  $('#ig-later').hidden = !!s.done;
  $('#ig-next').textContent = s.done ? 'Super, danke! 🦊' : 'Weiter';
  $('#ig-direct').hidden = !igDeferred || s.done;
  const fx = $('#ig-flix');
  if (typeof FLIX_SVG === 'string') {
    if (!fx.firstChild) { const b = el('div', { class: 'flix-fox' }); b.innerHTML = FLIX_SVG; fx.append(b); }
    fx.dataset.mood = s.mood;
    fx.classList.remove('react'); void fx.offsetWidth; fx.classList.add('react');
    fx.hidden = false;
  } else fx.hidden = true;
  if (s.done) setTimeout(() => typeof confetti === 'function' && confetti(), 250);
  const st = $('#ig-stage');
  st.classList.remove('in'); void st.offsetWidth; st.classList.add('in');
}
$('#ig-next').addEventListener('click', () => {
  if (igStep >= igSteps().length - 1) $('#dlg-install').close();
  else { igStep++; renderInstallGuide(); }
});
$('#ig-back').addEventListener('click', () => { if (igStep > 0) { igStep--; renderInstallGuide(); } });
$('#ig-later').addEventListener('click', () => $('#dlg-install').close());
$('#ig-direct').addEventListener('click', async () => {
  if (!igDeferred) return;
  igDeferred.prompt();
  const r = await igDeferred.userChoice.catch(() => null);
  igDeferred = null;
  if (r && r.outcome === 'accepted') { igStep = igSteps().length - 1; renderInstallGuide(); }
  else renderInstallGuide();
});
$('#dlg-install').addEventListener('close', () => localStorage.setItem(IG_KEY, '1'));
$('#install-guide-btn').addEventListener('click', () => showInstallGuide(0));
// Einmal automatisch zeigen: nur im Browser auf Handy/Tablet, nach Einführung und Beta-Hinweis
function maybeInstallGuide() {
  if (isStandalone() || document.body.classList.contains('logged-out')) return;
  if (!$('#tutorial').hidden || document.querySelector('dialog[open]') || !localStorage.getItem(BETA_KEY)) return;
  if (!(igIsIos() || /Android/i.test(navigator.userAgent) || igDeferred)) return;
  // Erst ankommen lassen: erst wenn der Stundenplan eingetragen ist und man ihn wieder verlassen hat
  if (currentView === 'timetable' || document.querySelector('dialog[open]')) return;
  installAsk();
}
/* Kurze Nachfrage: „Willst du NextClassmate auf dem Home-Bildschirm?“
   Android/Chrome: Ja öffnet direkt den echten Installieren-Dialog.
   iPhone/iPad: Apple erlaubt das nicht per Code, dort führt Ja durch die Anleitung. */
const IA_KEY = 'schulplaner.installAsk';
function iaState() { try { return JSON.parse(localStorage.getItem(IA_KEY)) || {}; } catch (e) { return {}; } }
function iaSet(p) { localStorage.setItem(IA_KEY, JSON.stringify({ ...iaState(), ...p })); }
function installAsk(force = false) {
  const s = iaState(), ios = igIsIos();
  // iPhone/iPad: einmal am Tag fragen, bis die App auf dem Home-Bildschirm ist (nur „Nicht mehr fragen“ stoppt das).
  // Android: höchstens 3-mal, alle 3 Tage.
  const blocked = ios ? (s.neverIos || s.done || (s.at && Date.now() - s.at < 864e5))
    : (s.never || s.done || (s.n || 0) >= 3 || (s.at && Date.now() - s.at < 3 * 864e5));
  if (!force && blocked) return;
  if (document.getElementById('ia-sheet')) return;
  iaSet({ n: (s.n || 0) + 1, at: Date.now() });
  const close = () => { sheet.classList.remove('in'); setTimeout(() => sheet.remove(), 250); };
  const fox = el('div', { class: 'ia-fox' }); if (typeof FLIX_SVG === 'string') { const f = el('div', { class: 'flix-fox' }); f.innerHTML = FLIX_SVG; fox.append(f); } else fox.textContent = '🦊';
  const sheet = el('div', { class: 'ia-sheet', id: 'ia-sheet', role: 'dialog', 'aria-label': 'Zum Home-Bildschirm hinzufügen' },
    fox,
    el('div', { class: 'ia-txt' }, el('b', {}, 'NextClassmate auf deinen Home-Bildschirm?'),
      el('p', { class: 'muted small' }, 'Dann hast du ein eigenes App-Symbol, alles startet schneller und klappt auch ohne Internet.')),
    el('div', { class: 'ia-btns' },
      ios && (s.n || 0) >= 3 ? el('button', { class: 'btn ghost small-btn ia-never', onclick: () => { iaSet({ neverIos: true }); close(); toast('Alles klar. Die Anleitung findest du in den Einstellungen.'); } }, 'Nicht mehr fragen') : null,
      el('button', { class: 'btn', onclick: () => { if (!ios) iaSet({ never: (iaState().n || 0) >= 2 }); close(); } }, 'Später'),
      el('button', { class: 'btn primary', onclick: async () => {
        close();
        if (igDeferred) {
          igDeferred.prompt();
          const r = await igDeferred.userChoice.catch(() => null);
          igDeferred = null;
          if (r && r.outcome === 'accepted') { iaSet({ done: true }); toast('🎉 NextClassmate ist jetzt auf deinem Home-Bildschirm!'); confetti?.(60); }
        } else showInstallGuide(0);
      } }, 'Ja, gerne')));
  document.body.append(sheet);
  requestAnimationFrame(() => sheet.classList.add('in'));
}
window.addEventListener('appinstalled', () => { iaSet({ done: true }); document.getElementById('ia-sheet')?.remove(); });
// Wird die App vom Home-Bildschirm geöffnet, ist sie installiert: dann nie mehr fragen
if (isStandalone()) iaSet({ done: true });
function igPlanCount() { return Object.values(state.timetable || {}).filter((c) => c && c.subject).length; }
// beim Start (z. B. am nächsten Tag) und beim Wechsel weg vom Stundenplan prüfen
setTimeout(maybeInstallGuide, 20000);
{ const sv = showView; showView = function (name) { const from = currentView; sv(name); if (from === 'timetable' && name !== 'timetable') setTimeout(maybeInstallGuide, 1500); }; }

/* ---------- In der Home-App ab und zu fragen, ob Erinnerungen an sollen ---------- */
// Nur in der installierten App, nur solange noch nicht entschieden, höchstens alle 3 Tage.
// Die System-Abfrage kommt erst nach einem Tipp auf „Ja“ (so verlangt es iOS).
const NA_KEY = 'schulplaner.notifyAsk';
function naState() { try { return JSON.parse(localStorage.getItem(NA_KEY)) || {}; } catch (e) { return {}; } }
function maybeAskNotify() {
  if (!isStandalone() || !notifySupported() || Notification.permission !== 'default') return;
  if (!localStorage.getItem('schulplaner.firstwin')) return; // erst nach dem ersten Erfolg fragen
  const st = naState();
  if (st.never || (st.next && Date.now() < st.next)) return;
  if (document.body.classList.contains('logged-out') || !$('#tutorial').hidden || document.querySelector('dialog[open]')) { setTimeout(maybeAskNotify, 20000); return; }
  const fx = $('#na-flix');
  if (typeof FLIX_SVG === 'string' && !fx.firstChild) { const b = el('div', { class: 'flix-fox' }); b.innerHTML = FLIX_SVG; fx.append(b); }
  fx.dataset.mood = 'wave';
  $('#dlg-notify-ask').showModal();
}
function naLater(days) {
  const st = naState();
  localStorage.setItem(NA_KEY, JSON.stringify({ ...st, next: Date.now() + days * 864e5, asked: (st.asked || 0) + 1 }));
  $('#dlg-notify-ask').close();
}
$('#na-later').addEventListener('click', () => { naLater(3); toast('Okay, ich frag in ein paar Tagen nochmal 🦊'); });
$('#na-never').addEventListener('click', () => { localStorage.setItem(NA_KEY, JSON.stringify({ never: true })); $('#dlg-notify-ask').close(); toast('Alles klar. Du kannst es in den Einstellungen jederzeit einschalten.'); });
$('#na-yes').addEventListener('click', async () => {
  try { await Notification.requestPermission(); } catch (e) { /* alte Browser */ }
  $('#dlg-notify-ask').close();
  if (Notification.permission === 'granted') {
    localStorage.setItem(NA_KEY, JSON.stringify({ never: true }));
    updateBadge(); toast('Erinnerungen sind an ✓'); if (typeof confetti === 'function') confetti(30);
  } else if (Notification.permission === 'denied') {
    localStorage.setItem(NA_KEY, JSON.stringify({ never: true }));
    toast('Kein Problem. Einschalten geht später in den iPhone-Einstellungen unter „Mitteilungen“.');
  } else naLater(3);
  if (typeof renderNotifyInfo === 'function') renderNotifyInfo();
});
$('#dlg-notify-ask').addEventListener('cancel', () => naLater(3));
setTimeout(maybeAskNotify, 15000);

// Firmenlogo auf dem Anmeldebildschirm nur zeigen, wenn es ganz hineinpasst
(function fitLoginLogo() {
  const logo = document.querySelector('.login-logo');
  if (!logo) return;
  const fit = () => {
    logo.classList.remove('no-room');
    if (logo.scrollHeight > logo.clientHeight + 1 || logo.clientHeight < 140) logo.classList.add('no-room');
  };
  if ('ResizeObserver' in window) new ResizeObserver(fit).observe(logo);
  window.addEventListener('resize', fit);
  fit();
})();
