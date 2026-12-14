/* Schulplaner – Stundenplan und Hausaufgabenheft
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
const PALETTE = ['#7c3aed', '#2563eb', '#059669', '#ea580c', '#e11d48', '#db2777', '#0891b2', '#4f46e5', '#65a30d', '#c026d3', '#0d9488', '#d97706'];

/* ---------- Daten ---------- */

function defaultState() {
  return {
    version: 1,
    settings: { theme: 'auto', days: 5 },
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

function normalize(data) {
  const base = defaultState();
  if (!data || typeof data !== 'object') throw new Error('Ungültige Daten');
  return {
    version: 1,
    settings: { ...base.settings, ...(data.settings || {}) },
    periods: Array.isArray(data.periods) && data.periods.length ? data.periods : base.periods,
    subjects: data.subjects && typeof data.subjects === 'object' ? data.subjects : {},
    timetable: data.timetable && typeof data.timetable === 'object' ? data.timetable : {},
    homework: Array.isArray(data.homework) ? data.homework : [],
    events: Array.isArray(data.events) ? data.events : [],
    profile: data.profile && typeof data.profile === 'object' ? data.profile : {},
    grades: Array.isArray(data.grades) ? data.grades : [],
    gradeSettings: { scale: null, weight: 50, perSubject: {}, ...(data.gradeSettings || {}) },
    rewards: normalizeRewards(data.rewards, data.settings),
    dayTimes: data.dayTimes && typeof data.dayTimes === 'object' ? data.dayTimes : {},
    font: data.font && typeof data.font === 'object' ? data.font : { glyphs: {} },
  };
}

let state = loadState();

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    if (typeof updateBadge === 'function') updateBadge();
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
  toast._t = setTimeout(() => t.classList.remove('show'), 2200);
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
// Zeit einer Stunde an einem bestimmten Tag (Tage können eigene Pausen haben)
function periodTime(d, i) {
  return state.dayTimes[`${d}-${i}`] || state.periods[i];
}
function lessonTimes(l) {
  return { start: periodTime(l.d, l.start).start, end: periodTime(l.d, l.start + l.span - 1).end };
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
  currentView = name;
  $$('.view').forEach((v) => (v.hidden = v.id !== `view-${name}`));
  $$('.tabbar button').forEach((b) => b.classList.toggle('active', b.dataset.view === name));
  $('#view-title').textContent = $(`#view-${name}`).dataset.title;
  $('#add-btn').hidden = !(name === 'homework' || name === 'events' || name === 'today');
  try { history.replaceState(null, '', `#${name}`); } catch (e) { /* egal */ }
  render();
  window.scrollTo(0, 0);
}

$$('.tabbar button').forEach((b) => b.addEventListener('click', () => showView(b.dataset.view)));

$('#add-btn').addEventListener('click', () => {
  if (currentView === 'events') openEvent();
  else openHomework();
});

/* ---------- Darstellung ---------- */

function render() {
  renderSubjectOptions();
  if (currentView === 'today') renderToday();
  if (currentView === 'timetable') renderTimetable();
  if (currentView === 'homework') renderHomework();
  if (currentView === 'events') renderEvents();
  if (currentView === 'settings') renderSettings();
  if (currentView === 'grades') renderGrades();
  if (currentView === 'rewards') renderRewards();
  if (currentView === 'font') renderFont();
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
  return el('li', { class: `lesson ${isNow ? 'now' : ''}`, style: `--c:${subjectColor(subject)}` },
    el('div', { class: 'lesson-time' }, el('b', {}, t.start), el('span', {}, t.end)),
    el('div', { class: 'main' },
      el('div', { class: 'lesson-head' },
        el('span', { class: 'title' }, subject),
        el('span', { class: 'sub' }, [lessonLabel(l) + ' Std.', l.cell.room && `Raum ${l.cell.room}`].filter(Boolean).join(' · ')),
        isNow && el('span', { class: 'pill' }, 'Jetzt')),
      dueHere.length > 0 && el('ul', { class: 'hw-under' }, dueHere.map((h) => miniHomework(h))),
    ),
    el('button', { class: 'add-mini', 'aria-label': `Hausaufgabe für ${subject} eintragen`, title: 'Hausaufgabe eintragen', onclick: addPreset }, '＋'),
  );
}

function renderToday() {
  const now = new Date();
  renderHero(now);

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
    const isNow = isToday && mins >= toMinutes(t.start) && mins <= toMinutes(t.end);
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
  const subjects2 = [...new Set(lessons2.map((l) => l.cell.subject))];
  const hasPlan = Object.keys(state.timetable).length > 0;
  $('#tomorrow-bag').replaceChildren(...(subjects2.length
    ? subjects2.map((s) => el('span', { class: 'bag-chip', style: `--c:${subjectColor(s)}` }, s))
    : [el('button', { class: 'bag-empty', onclick: () => showView('timetable') },
        hasPlan ? `Für ${dayName(day2)} ist kein Unterricht eingetragen. Zum Stundenplan ›` : 'Trag deinen Stundenplan ein, dann steht hier, was in den Ranzen muss. Zum Stundenplan ›')]));
  const packed = !!state.rewards.packed[d2];
  if (subjects2.length) {
    $('#tomorrow-bag').append(el('button', {
      class: `pack-btn ${packed ? 'done' : ''}`,
      disabled: packed,
      onclick: () => { state.rewards.packed[d2] = true; earn(5, 'Ranzen gepackt', 'pack'); save(); render(); },
    }, packed ? 'Ranzen gepackt ✓' : 'Ranzen gepackt? Abhaken (+5 🪙)'));
  }
  const hw2 = state.homework.filter((h) => h.due === d2).sort((a, b) => Number(a.done) - Number(b.done));
  $('#tomorrow-homework').replaceChildren(...(hw2.length ? hw2.map((h) => miniHomework(h, true)) : [emptyItem('Keine Hausaufgaben.')]));
  const ev2 = state.events.filter((e) => e.date === d2);
  $('#tomorrow-events').replaceChildren(...(ev2.length ? [el('h3', { class: 'mini' }, 'Tests'), el('div', { class: 'test-list' }, ev2.map((e) => testItem(e)))] : []));
  const ev1 = state.events.filter((e) => e.date === d1);
  $('#today-tests').replaceChildren(...ev1.map((e) => testItem(e)));

  // --- Tagesziele ---
  $('#today-quests').replaceChildren(questsCard(true));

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

function renderHero(now) {
  const h = now.getHours();
  const name = state.profile?.name;
  const greet = (h < 11 ? 'Guten Morgen' : h < 17 ? 'Hallo' : 'Guten Abend') + (name ? `, ${name}!` : '!');
  const wd = weekdayIndex(now);
  const mins = nowMinutes();
  const lessons = wd < state.settings.days ? lessonsOfDay(wd, weekOf(now)) : [];
  let k = '', v = '', d = '';
  const cur = lessons.find((l) => { const t = lessonTimes(l); return mins >= toMinutes(t.start) && mins <= toMinutes(t.end); });
  const next = lessons.find((l) => toMinutes(lessonTimes(l).start) > mins);
  if (cur) {
    const t = lessonTimes(cur);
    k = 'Jetzt'; v = cur.cell.subject;
    d = [cur.cell.room && `Raum ${cur.cell.room}`, `bis ${t.end}`, `noch ${toMinutes(t.end) - mins} Min.`].filter(Boolean).join(' · ');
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
  $('#today-hero').replaceChildren(
    el('p', { class: 'date' }, now.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' }) + (week ? ` · ${week}-Woche` : '')),
    el('div', { class: 'greet' }, greet),
    el('div', { class: 'now' }, el('div', { class: 'k' }, k), el('div', { class: 'v' }, v), el('div', { class: 'd' }, d)),
    el('div', { class: 'chips' },
      el('span', { class: 'chip' }, open === 1 ? '1 offene Aufgabe' : `${open} offene Aufgaben`),
      nextTest && el('span', { class: 'chip clickable', onclick: () => viewTest(nextTest) }, `${EVENT_TYPES[nextTest.type] || 'Test'}${nextTest.subject ? ' ' + nextTest.subject : ''} ${countdownText(nextTest.date)}`),
      holiday && el('span', { class: 'chip' }, holiday),
      el('span', { class: 'chip clickable', onclick: () => openFocusPicker() }, '⏱ Fokus starten')),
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
      filled && (only || l.span === 2) && el('span', { class: 'tags' },
        l.span === 2 && el('span', { class: 'tag' }, 'Block'),
        only && el('span', { class: 'tag' }, `nur ${only}`)),
      filled && own && el('span', { class: 'own-time' }, `${own.start}–${own.end}`));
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
          return el('td', { class: `pause-cell ${diff ? 'diff' : ''} ${g >= 10 ? 'long' : ''}`, role: 'button', onclick: () => openPause(i, String(d)),
            'aria-label': `Pause am ${DAY_NAMES[d]} nach der ${i + 1}. Stunde: ${g} Minuten` },
            el('span', {}, g > 0 ? `${g} Min.` : '–'));
        })));
    }
  });
  table.replaceChildren(el('thead', {}, head), el('tbody', {}, rows));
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
      el('div', { class: 'title' }, h.subject || 'Ohne Fach'),
      el('div', { class: 'sub' }, h.text),
    ),
    el('span', { class: `pill ${overdue ? 'overdue' : ''}` }, overdue ? `überfällig · ${relativeDay(h.due)}` : relativeDay(h.due)),
  );
}

function toggleHomework(id) {
  const h = state.homework.find((x) => x.id === id);
  if (!h) return;
  h.done = !h.done;
  // Münzen nur einmal pro Hausaufgabe
  if (h.done && !h.rewarded) {
    h.rewarded = true;
    earn(10, 'Hausaufgabe erledigt', 'hw');
  } else if (h.done) toast('Erledigt ✓');
  save();
  render();
}

function renderHeftWeek(box) {
  const today = new Date();
  if (!heftMonday) {
    // am Wochenende gleich die nächste Woche zeigen
    heftMonday = mondayOf(weekdayIndex(today) >= state.settings.days ? addDays(today, 7) : today);
  }
  const week = weekOf(heftMonday);
  const last = addDays(heftMonday, state.settings.days - 1);
  const label = `${heftMonday.toLocaleDateString('de-DE', { day: 'numeric', month: 'short' })} – ${last.toLocaleDateString('de-DE', { day: 'numeric', month: 'short' })}`;
  const nav = el('div', { class: 'week-nav' },
    el('button', { class: 'btn', 'aria-label': 'Vorige Woche', onclick: () => { heftMonday = addDays(heftMonday, -7); renderHomework(); } }, '‹'),
    el('div', { class: 'week-label' }, el('b', {}, label), week && el('span', { class: 'muted small' }, `${week}-Woche`)),
    el('button', { class: 'btn', 'aria-label': 'Nächste Woche', onclick: () => { heftMonday = addDays(heftMonday, 7); renderHomework(); } }, '›'),
  );
  const days = [];
  for (let d = 0; d < state.settings.days; d++) {
    const date = addDays(heftMonday, d);
    const ds = iso(date);
    const lessons = lessonsOfDay(d, week);
    const evs = state.events.filter((e) => e.date === ds);
    const isToday = ds === todayIso();
    const order = (h) => { const i = lessons.findIndex((l) => sameSubject(l.cell.subject, h.subject)); return i < 0 ? 99 : i; };
    const dueHw = state.homework.filter((h) => h.due === ds).sort((a, b) => order(a) - order(b));
    const subjects = [...new Set(lessons.map((l) => l.cell.subject))];
    // eine leere Zeile zum Eintragen: Fächer des Tages als "Stift-Knöpfe"
    const emptyLine = el('div', { class: 'hl-row hl-empty' },
      el('span', { class: 'hl-subj' }, ''),
      el('span', { class: 'hl-add' },
        subjects.map((sub) => el('button', { class: 'ink-add', style: `--c:${subjectColor(sub)}`, onclick: () => openHomework(null, { subject: sub, due: ds }) }, `+ ${sub}`)),
        el('button', { class: 'ink-add test', onclick: () => openEvent(null, { date: ds }) }, '+ Test'),
        !subjects.length && el('button', { class: 'ink-add', onclick: () => openHomework(null, { due: ds }) }, '+ Aufgabe')));
    days.push(el('section', { class: `hl-day ${isToday ? 'today' : ''}` },
      el('div', { class: 'hl-date' },
        el('span', { class: 'hl-dayname' }, DAY_NAMES[d]),
        el('span', { class: 'hl-datenum' }, date.toLocaleDateString('de-DE', { day: 'numeric', month: 'numeric' })),
        isToday && el('span', { class: 'hl-today' }, 'heute')),
      evs.map((e) => el('div', { class: 'hl-row hl-test', onclick: () => viewTest(e) },
        el('span', { class: 'hl-subj' }, e.subject || ''),
        el('span', { class: 'hl-text' }, `${EVENT_TYPES[e.type] || 'Test'}!`, topicsOf(e).length ? ` (${topicsOf(e).join(', ')})` : ''))),
      dueHw.map((h) => el('div', { class: `hl-row ${h.done ? 'done' : ''}`, onclick: () => openHomework(h) },
        el('span', { class: 'hl-subj', style: `--c:${subjectColor(h.subject)}` }, h.subject || ''),
        el('span', { class: 'hl-text' }, h.text || ''),
        el('button', {
          class: `hl-check ${h.done ? 'on' : ''}`,
          'aria-label': h.done ? 'Als offen markieren' : 'Als erledigt markieren',
          onclick: (e) => { e.stopPropagation(); toggleHomework(h.id); },
        }, h.done ? '✓' : ''))),
      emptyLine,
    ));
  }
  // Wie ein echtes Heft: zwei Seiten mit Spirale in der Mitte (auf dem Handy eine Seite)
  // Eine Seite, alle Tage untereinander über die volle Breite
  const book = el('div', { class: 'hl-book single' },
    el('div', { class: 'hl-spiral top', 'aria-hidden': 'true' }),
    el('div', { class: 'hl-page' }, el('div', { class: 'hl-head' }, el('span', {}, 'Fach'), el('span', {}, 'Aufgabe'), el('span', {}, '✓')), days));
  box.replaceChildren(nav, book);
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
    box.replaceChildren(el('div', { class: 'empty-state' },
      homeworkFilter === 'open' ? 'Keine offenen Hausaufgaben. Tippe auf ＋, um eine einzutragen.' : 'Noch nichts erledigt.'));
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
    box.replaceChildren(el('div', { class: 'empty-state' }, 'Noch keine Termine. Tippe auf ＋, um z. B. eine Klassenarbeit einzutragen.'));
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
  renderNotifyInfo();
  renderPatternPicker();
  renderBackupInfo();
  $('#p-name').value = state.profile?.name || '';
  $('#p-grade').value = state.profile?.grade || '';
  $('#p-land').value = state.profile?.land || '';
  $$('#accent-picker button').forEach((b) => {
    b.classList.toggle('active', b.dataset.accent === (state.settings.accent || 'lila'));
    const locked = !state.rewards.ownedAccents.includes(b.dataset.accent);
    b.classList.toggle('locked', locked);
    b.textContent = locked ? '🔒' : '';
  });
  const auth = getAuth();
  $('#account-info').textContent = auth
    ? `Angemeldet mit ${METHOD_NAMES[auth.method] || auth.method}${auth.email ? ` (${auth.email})` : ''}. Hinweis: Die Anmeldung ist noch eine Vorschau, deine Daten bleiben weiterhin nur auf diesem Gerät.`
    : '';
  $$('#theme-switch button').forEach((b) => b.classList.toggle('active', b.dataset.theme === state.settings.theme));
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
    el('div', { class: 'main' }, el('div', { class: 'title' }, n)),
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
  f.span.value = l && l.span === 2 ? '2' : '1';
  f.span.closest('label').hidden = start + 1 >= state.periods.length;
  f.weeks.value = l && /-[AB]$/.test(l.key) ? l.key.slice(-1) : (l ? 'all' : (ttWeek && hasOtherWeek(day, start) ? ttWeek : 'all'));
  f.weeks.closest('label').hidden = !abEnabled();
  dlgLesson.showModal();
}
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
      const weeks = abEnabled() ? f.weeks.value : 'all';
      const span = f.span.value === '2' && period + 1 < state.periods.length ? 2 : 1;
      deleteSlot(day, period, weeks);
      if (span === 2) deleteSlot(day, period + 1, weeks); // Platz für den Block
      const entry = { subject: name, room: f.room.value.trim(), teacher: f.teacher.value.trim() };
      if (span === 2) entry.span = 2;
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
  f.shift.checked = true;
  f.shift.closest('label').hidden = i === state.periods.length - 1;
  $('#period-msg').textContent = '';
  dlgPeriod.showModal();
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
  const delta = start - toMinutes(p.start);
  p.start = f.start.value;
  p.end = f.end.value;
  // Folgende Stunden um dieselbe Zeit verschieben (Länge und Pausen bleiben gleich)
  if (f.shift.checked && delta !== 0) {
    for (let j = periodIndex + 1; j < state.periods.length; j++) {
      const q = state.periods[j];
      q.start = fmtMinutes(toMinutes(q.start) + delta);
      q.end = fmtMinutes(toMinutes(q.end) + delta);
    }
  }
  save(); render();
});

/* Hausaufgabe */
let editingHomework = null;
const dlgHomework = $('#dlg-homework');
function openHomework(h = null, preset = null) {
  editingHomework = h;
  const f = $('form', dlgHomework);
  $('#homework-title').textContent = h ? 'Hausaufgabe bearbeiten' : 'Neue Hausaufgabe';
  $('#homework-delete').hidden = !h;
  f.subject.value = h ? h.subject : (preset?.subject || '');
  f.text.value = h ? h.text : '';
  f.due.value = h ? h.due : (preset?.due || iso(addDays(new Date(), 1)));
  f.due.dataset.touched = h || preset?.due ? '1' : '';
  $('#homework-due-hint').textContent = preset?.due ? `Fällig: ${relativeDay(preset.due)}` : '';
  dlgHomework.showModal();
  if (preset?.subject) f.text.focus();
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
  if (editingHomework) {
    Object.assign(editingHomework, { subject, text, due });
  } else {
    state.homework.push({ id: uid(), subject, text, due, done: false, created: new Date().toISOString() });
    toast('Hausaufgabe gespeichert');
  }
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
  if (editingEvent) Object.assign(editingEvent, data);
  else { state.events.push({ id: uid(), ...data }); toast('Test gespeichert'); }
  save(); render();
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
  const name = `schulplaner-sicherung-${todayIso()}.json`;
  const file = new File([json], name, { type: 'application/json' });
  const done = () => { localStorage.setItem(BACKUP_KEY, new Date().toISOString()); renderBackupInfo(); toast('Sicherung gespeichert ✓'); };
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'Schulplaner-Sicherung' }); done(); return; }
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

/* ---------- Anmeldung (vorerst nur Design, noch ohne echtes Konto) ---------- */
const AUTH_KEY = 'schulplaner.auth';
const LAST_METHOD_KEY = 'schulplaner.lastMethod';
const METHOD_NAMES = { apple: 'Apple', google: 'Google', email: 'E-Mail' };

function getAuth() {
  try { return JSON.parse(localStorage.getItem(AUTH_KEY)); } catch (e) { return null; }
}
function loadLoginImage() {
  const img = new Image();
  img.onload = () => { $('#login-img').style.backgroundImage = `url("${img.src}")`; $('#login-img').classList.add('photo'); };
  img.src = 'img/login.jpg';
}
function showLogin() {
  loadLoginImage();
  document.body.classList.add('logged-out');
  $('#login').hidden = false;
  $('#login-buttons').hidden = false;
  $('#login-email').hidden = true;
  $('#login-profile').hidden = true;
  $('.login-legal').hidden = false;
  // Badge "Zuletzt verwendet"
  $$('.login-badge').forEach((b) => b.remove());
  const last = localStorage.getItem(LAST_METHOD_KEY);
  const btn = last && $(`.login-btn[data-method="${last}"]`);
  if (btn) btn.append(el('span', { class: 'login-badge' }, 'Zuletzt verwendet'));
}
function finishLogin(method, email = '') {
  localStorage.setItem(AUTH_KEY, JSON.stringify({ method, email, at: new Date().toISOString() }));
  localStorage.setItem(LAST_METHOD_KEY, method);
  if (!state.profile?.name) { showProfileStep(); return; }
  enterApp();
}
function enterApp() {
  document.body.classList.remove('logged-out');
  $('#login').hidden = true;
  showView('today');
}
// Nach der Anmeldung: Name, Klasse, Bundesland
function showProfileStep() {
  $('#login-buttons').hidden = true;
  $('#login-email').hidden = true;
  $('#login-profile').hidden = false;
  $('.login-legal').hidden = true;
  $('#login-profile').name.focus();
}
$('#login-profile').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target;
  state.profile = { name: f.name.value.trim(), grade: Number(f.grade.value), land: f.land.value };
  save();
  loadHolidays();
  $('.login-legal').hidden = false;
  $('#login-profile').hidden = true;
  enterApp();
});
$$('.login-btn[data-method]').forEach((b) => b.addEventListener('click', () => {
  const m = b.dataset.method;
  if (m === 'email') {
    $('#login-buttons').hidden = true;
    $('#login-email').hidden = false;
    $('#login-email').email.focus();
  } else finishLogin(m);
}));
$('#login-email').addEventListener('submit', (e) => {
  e.preventDefault();
  finishLogin('email', e.target.email.value.trim());
});
$('#login-email-back').addEventListener('click', () => {
  $('#login-buttons').hidden = false;
  $('#login-email').hidden = true;
});
$('#link-privacy').addEventListener('click', (e) => { e.preventDefault(); toast('Datenschutzerklärung folgt'); });
$('#link-terms').addEventListener('click', (e) => { e.preventDefault(); toast('AGB folgen'); });
$('#logout').addEventListener('click', () => {
  localStorage.removeItem(AUTH_KEY);
  showLogin();
});


/* ---------- Profil und App-Farbe ---------- */
$('#p-name').addEventListener('change', (e) => { state.profile = { ...state.profile, name: e.target.value.trim() }; save(); });
$('#p-grade').addEventListener('change', (e) => { state.profile = { ...state.profile, grade: Number(e.target.value) || null }; save(); });
$('#p-land').addEventListener('change', (e) => { state.profile = { ...state.profile, land: e.target.value }; save(); loadHolidays(); });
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
  return (state.profile?.grade || 0) >= 11 ? 'punkte' : 'noten';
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
  $('#grades-bars').innerHTML = gradeBars(avgs, scale);
  $('#grades-hero').replaceChildren(
    el('p', { class: 'date' }, scale === 'punkte' ? 'Punkteschnitt' : 'Notendurchschnitt'),
    el('div', { class: 'big-avg' }, fmtAvg(total, scale)),
    el('p', { class: 'hero-motivate' }, motivation(allGrades, total, scale)),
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
    el('b', { class: `g-avg ${avgClass(a.avg, scale)}` }, fmtAvg(a.avg, scale))),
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
      el('span', { class: 'muted small' }, ` · ${formatDate(g.date, false)}`)),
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
}
function addGrade(v) {
  const f = $('form', dlgGrades);
  state.grades.push({ id: uid(), subject: gradeSubject, value: v, scale: gradeScale(), kind: gradeKind, label: f.label.value.trim(), date: todayIso() });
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
  };
}

function earn(amount, reason, kind) {
  const r = state.rewards;
  const levelBefore = levelInfo(r.total).level;
  r.coins += amount;
  r.total += amount;
  const today = todayIso();
  let bonus = 0;
  // Tagesziele
  const q = todayQuests();
  if (kind && q[kind] !== undefined) q[kind] = true;
  if (q.hw && q.pack && q.focus && !q.bonus) {
    q.bonus = true; r.coins += 15; r.total += 15;
    setTimeout(() => toast('🎉 Alle Tagesziele geschafft! +15 🪙'), 2400);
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
  if (lv.level > levelBefore) setTimeout(() => toast(`⭐ Level ${lv.level}: ${lv.name}!`), 1200);
  coinBurst(amount);
  const btn = $('#coin-btn');
  btn.classList.remove('pop'); void btn.offsetWidth; btn.classList.add('pop');
}

// Tage in Folge mit Aktivität (Wochenenden/schulfreie Tage unterbrechen nicht)
function streak() {
  const days = new Set(state.rewards.days);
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
function buyAccent(a) {
  if (!confirm(`Die Farbe „${ACCENT_NAMES[a]}“ für ${ACCENT_PRICE} Münzen kaufen? Du hast ${state.rewards.coins} 🪙.`)) return;
  if (!spend(ACCENT_PRICE, `Farbe ${ACCENT_NAMES[a]}`)) return;
  state.rewards.ownedAccents.push(a);
  state.settings.accent = a;
  save(); applyTheme(); render();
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
      el('span', { class: 'chip' }, `${r.total} insgesamt verdient`),
      r.focusMinutes > 0 && el('span', { class: 'chip' }, `⏱ ${r.focusMinutes} Min. Fokus`)),
  );
  $('#focus-start').replaceChildren(...FOCUS_OPTIONS.map((o) => el('button', { class: 'btn primary', onclick: () => startFocus(o.min) }, `${o.min} Min. (+${o.coins} 🪙)`)));
  $('#shop-trees').replaceChildren(...TREES.map((t) => el('button', { class: 'shop-item', onclick: () => buyTree(t) },
    el('span', { class: 'shop-icon' }, t.icon), el('span', {}, t.name), el('b', {}, `${t.price} 🪙`))));
  $('#shop-colors').replaceChildren(...Object.keys(ACCENT_NAMES).map((a) => {
    const owned = r.ownedAccents.includes(a);
    return el('button', { class: `shop-item ${owned ? 'owned' : ''}`, onclick: () => {
      if (owned) { state.settings.accent = a; save(); applyTheme(); render(); } else buyAccent(a);
    } },
    el('span', { class: 'shop-swatch', 'data-accent-swatch': a }), el('span', {}, ACCENT_NAMES[a]),
    el('b', {}, owned ? (state.settings.accent === a ? 'aktiv' : 'gekauft') : `${ACCENT_PRICE} 🪙`));
  }));
  $('#garden').replaceChildren(...(r.trees.length
    ? r.trees.map((t) => el('span', { class: 'tree', title: t.date }, (TREES.find((x) => x.kind === t.kind) || TREES[0]).icon))
    : [el('p', { class: 'muted small' }, 'Noch leer. Kauf dir im Shop deinen ersten Baum!')]));
}

/* ---------- Fokus-Timer ---------- */
const FOCUS_OPTIONS = [{ min: 15, coins: 5 }, { min: 25, coins: 10 }, { min: 45, coins: 20 }];
const FOCUS_KEY = 'schulplaner.focus';
const dlgFocus = $('#dlg-focus');
let focusTick = null;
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
  if (!dlgFocus.open) dlgFocus.showModal();
  clearInterval(focusTick);
  const tick = () => {
    const left = Math.max(0, f.end - Date.now());
    const m = Math.floor(left / 60000), s = Math.floor((left % 60000) / 1000);
    $('#focus-time').textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    $('#focus-ring').style.setProperty('--p', `${100 - (left / (f.min * 60000)) * 100}%`);
    if (left <= 0) {
      clearInterval(focusTick);
      localStorage.removeItem(FOCUS_KEY);
      state.rewards.focusMinutes += f.min;
      dlgFocus.close();
      earn(opt.coins, `${f.min} Min. Fokus geschafft`, 'focus');
      render();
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
  f.scope.value = scope;
  const fillMinutes = () => {
    const sc = f.scope.value;
    f.minutes.value = gapAfter(sc === 'all' ? null : Number(sc), i);
    $('#pause-reset').hidden = sc === 'all' || !Object.keys(state.dayTimes).some((k) => k.startsWith(`${sc}-`));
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
  if (pts.length > 1) svg += `<path d="${line}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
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
let fontPaper = 'lined';
let fontColor = '#1e3a8a';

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

// Jedes Zeichen wird zweimal geschrieben: "strokes" (1. Mal) und "alt" (2. Mal)
let capVariant = 0;
function variantsOf(g) {
  if (!g) return [];
  return [g.strokes, g.alt].filter((v) => v && v.length);
}
function capProgressText() {
  const total = GLYPH_CHARS.length * 2;
  const done = GLYPH_CHARS.reduce((n, c) => n + variantsOf(glyphs()[c]).length, 0);
  return `${done} von ${total} Feldern geschrieben`;
}
function storeCapture() {
  const ch = GLYPH_CHARS[capIndex];
  const g = { ...(glyphs()[ch] || {}) };
  const key = capVariant === 0 ? 'strokes' : 'alt';
  if (capStrokes.length) g[key] = capStrokes; else delete g[key];
  // war nur die 2. Version da, rückt sie nach vorn
  if (!g.strokes && g.alt) { g.strokes = g.alt; delete g.alt; if (capVariant === 1) capVariant = 0; }
  if (g.strokes) state.font.glyphs[ch] = g; else delete state.font.glyphs[ch];
  save();
  renderGlyphGrid();
  $('#cap-progress').textContent = capProgressText();
}
function selectGlyph(i, v = 0) {
  capIndex = (i + GLYPH_CHARS.length) % GLYPH_CHARS.length;
  capVariant = v;
  const g = glyphs()[GLYPH_CHARS[capIndex]];
  const src = g && (v === 0 ? g.strokes : g.alt);
  capStrokes = src ? src.map((s) => s.slice()) : [];
  $('#cap-char').textContent = GLYPH_CHARS[capIndex];
  $('#cap-variant').textContent = v === 0 ? '1. Mal' : '2. Mal – schreib es ruhig etwas anders';
  $('#cap-progress').textContent = capProgressText();
  redrawCapture();
  renderGlyphGrid();
}
$('#cap-next').addEventListener('click', () => (capVariant === 0 ? selectGlyph(capIndex, 1) : selectGlyph(capIndex + 1, 0)));
$('#cap-prev').addEventListener('click', () => (capVariant === 1 ? selectGlyph(capIndex, 0) : selectGlyph(capIndex - 1, 1)));
$('#cap-clear').addEventListener('click', () => { capStrokes = []; storeCapture(); redrawCapture(); });

function renderGlyphGrid() {
  $('#glyph-grid').replaceChildren(...GLYPH_CHARS.map((ch, i) => {
    const vs = variantsOf(glyphs()[ch]);
    const b = el('button', { class: `glyph-cell ${vs.length ? 'has' : ''} ${vs.length === 2 ? 'both' : ''} ${i === capIndex ? 'active' : ''}`, onclick: () => selectGlyph(i, vs.length === 1 ? 1 : 0), 'aria-label': `Zeichen ${ch}` });
    if (vs.length) {
      const c = document.createElement('canvas');
      c.width = 80; c.height = 80;
      drawStrokes(c.getContext('2d'), vs[0], ([x, y]) => [x * 80, y * 80], 2.4, '#111');
      b.append(c, el('span', { class: 'v-count' }, `${vs.length}/2`));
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
function layoutText(text, size, maxWidth, ctxFallback) {
  // size = Höhe eines Feldes in Pixeln
  const spacing = Number($('#font-gap')?.value ?? 6) / 100;
  const gap = size * spacing, space = size * (0.26 + spacing);
  const lines = [];
  let k = 0; // Zähler für die Auswahl der Variante
  for (const para of text.split('\n')) {
    let line = [], lineW = 0;
    const words = para.split(/ +/);
    for (const word of words) {
      const chars = [...word].map((ch) => {
        const vs = variantsOf(glyphs()[ch] || glyphs()[ch.toLowerCase()]);
        k++;
        if (vs.length) {
          // abwechselnd die 1. oder 2. Version nehmen, damit es natürlich aussieht
          const strokes = vs[Math.floor(seeded(k * 3 + 1) * vs.length) % vs.length];
          const b = glyphBox(strokes);
          return { ch, g: { strokes }, b, w: b.w * size + gap };
        }
        ctxFallback.font = `${size * 0.5}px "Segoe Print", "Bradley Hand", "Noteworthy", cursive`;
        return { ch, w: ctxFallback.measureText(ch).width + gap };
      });
      const wordW = chars.reduce((a, c) => a + c.w, 0);
      if (line.length && lineW + space + wordW > maxWidth) { lines.push(line); line = []; lineW = 0; }
      if (line.length) lineW += space;
      line.push({ chars, x: lineW });
      lineW += wordW;
    }
    lines.push(line);
  }
  return lines;
}

const fontCanvas = $('#font-canvas');
function drawPaper(ctx, w, h, lineH, top, left) {
  ctx.fillStyle = fontPaper === 'card' ? '#fffdf5' : '#ffffff';
  ctx.fillRect(0, 0, w, h);
  if (fontPaper === 'lined' || fontPaper === 'card') {
    ctx.strokeStyle = fontPaper === 'card' ? '#bfdbfe' : '#c7d2fe'; ctx.lineWidth = 1.5;
    for (let y = top + lineH * BASE; y < h - 4; y += lineH) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    if (fontPaper === 'card') {
      ctx.strokeStyle = '#fca5a5'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, top * 0.75); ctx.lineTo(w, top * 0.75); ctx.stroke();
    } else {
      ctx.strokeStyle = '#fca5a5'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(left - 10, 0); ctx.lineTo(left - 10, h); ctx.stroke();
    }
  } else if (fontPaper === 'grid') {
    const step = lineH / 4;
    ctx.strokeStyle = '#dbe3ef'; ctx.lineWidth = 1;
    for (let x = 0; x < w; x += step) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y < h; y += step) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  }
}
function renderHandwriting() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const cssW = Math.min(fontCanvas.parentElement.clientWidth || 700, 1000);
  const size = Number($('#font-size').value) * 1.6; // Feldhöhe
  const lineH = size * 0.75;
  const left = fontPaper === 'lined' ? 46 : 24, top = fontPaper === 'card' ? 46 : 20;
  const measure = fontCanvas.getContext('2d');
  const text = $('#font-text').value || (Object.keys(glyphs()).length ? 'Hallo! Das ist meine Handschrift.' : '');
  const lines = layoutText(text, size, cssW - left - 24, measure);
  let cssH = Math.max(top + lines.length * lineH + lineH * 0.6, fontPaper === 'card' ? cssW * 0.6 : 240);
  fontCanvas.width = cssW * dpr; fontCanvas.height = cssH * dpr;
  fontCanvas.style.width = `${cssW}px`; fontCanvas.style.height = `${cssH}px`;
  const ctx = fontCanvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawPaper(ctx, cssW, cssH, lineH, top, left);
  let n = 0;
  lines.forEach((line, li) => {
    const boxTop = top + li * lineH + lineH * BASE - size * BASE; // Grundlinie auf die Linie legen
    for (const word of line) {
      let x = left + word.x;
      for (const c of word.chars) {
        n++;
        const jy = (seeded(n) - 0.5) * size * 0.025;
        const rot = (seeded(n + 7) - 0.5) * 0.05;
        const slant = Number($('#font-slant').value) / 100; // Neigung nach rechts
        if (c.g) {
          const ox = x - c.b.min * size;
          const cx = x + (c.b.w * size) / 2, cy = boxTop + BASE * size;
          drawStrokes(ctx, c.g.strokes, ([px, py]) => {
            let X = ox + px * size + (BASE - py) * size * slant, Y = boxTop + py * size + jy;
            const dx = X - cx, dy = Y - cy;
            return [cx + dx * Math.cos(rot) - dy * Math.sin(rot), cy + dx * Math.sin(rot) + dy * Math.cos(rot)];
          }, Math.max(1.4, size * 0.022), fontColor);
        } else {
          ctx.fillStyle = fontColor;
          ctx.font = `${size * 0.5}px "Segoe Print", "Bradley Hand", "Noteworthy", cursive`;
          ctx.fillText(c.ch, x, boxTop + BASE * size + jy);
        }
        x += c.w;
      }
    }
  });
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
  renderHandwriting();
}
$$('#font-mode button').forEach((b) => b.addEventListener('click', () => { fontMode = b.dataset.mode; renderFont(); }));
$$('#font-paper button').forEach((b) => b.addEventListener('click', () => {
  fontPaper = b.dataset.paper;
  $$('#font-paper button').forEach((x) => x.classList.toggle('active', x === b));
  renderHandwriting();
}));
$$('#font-colors button').forEach((b) => b.addEventListener('click', () => {
  fontColor = b.dataset.color;
  $$('#font-colors button').forEach((x) => x.classList.toggle('active', x === b));
  renderHandwriting();
}));
$('#font-size').addEventListener('input', renderHandwriting);
$('#font-gap').addEventListener('input', renderHandwriting);
$('#font-slant').addEventListener('input', renderHandwriting);
$('#font-text').addEventListener('input', renderHandwriting);
window.addEventListener('resize', () => { if (currentView === 'font' && fontMode === 'write') renderHandwriting(); });

$('#font-save').addEventListener('click', () => {
  fontCanvas.toBlob(async (blob) => {
    const file = new File([blob], 'meine-schrift.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: 'Meine Schrift' }); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    const a = el('a', { href: URL.createObjectURL(blob), download: 'meine-schrift.png' });
    document.body.append(a); a.click(); a.remove();
  }, 'image/png');
});
$('#font-print').addEventListener('click', () => {
  const img = $('#print-img') || el('img', { id: 'print-img', alt: '' });
  img.src = fontCanvas.toDataURL('image/png');
  document.body.append(img);
  document.body.classList.add('printing');
  setTimeout(() => { window.print(); document.body.classList.remove('printing'); }, 100);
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
    { k: 'focus', icon: '⏱', text: 'Eine Fokus-Runde schaffen', coins: '5+', go: () => showView('rewards') },
  ];
  const done = items.filter((i) => q[i.k]).length;
  return el('div', { class: `card quests ${compact ? 'compact' : ''}` },
    el('div', { class: 'q-head' },
      el('h2', {}, 'Tagesziele'),
      el('span', { class: 'spacer' }),
      el('span', { class: `q-count ${done === 3 ? 'all' : ''}` }, done === 3 ? 'Alles geschafft! 🎉' : `${done}/3 · Bonus +15 🪙`)),
    el('div', { class: 'q-bar' }, el('span', { style: `width:${(done / 3) * 100}%` })),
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
  if (!confirm(`Den Hintergrund „${p.name}“ für ${p.price} Münzen freischalten? Du hast ${state.rewards.coins} 🪙.`)) return;
  if (!spend(p.price, `Hintergrund ${p.name}`)) return;
  ownedPatterns().push(k);
  state.settings.pattern = k;
  save(); applyPattern(); render();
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
  navigator.serviceWorker.register('sw.js').then((r) => { swReg = r; }).catch(() => {});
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
$('#notify-test').addEventListener('click', () => notify('Schulplaner', 'So sehen deine Erinnerungen aus. 📚', 'test'));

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
  if (!hw.length && !tests.length) return;
  const parts = [];
  if (hw.length) parts.push(hw.length === 1 ? `1 Hausaufgabe (${hw[0].subject})` : `${hw.length} Hausaufgaben`);
  if (tests.length) parts.push(`${tests.length === 1 ? 'ein Test' : tests.length + ' Tests'}: ${tests.map((e) => e.subject || EVENT_TYPES[e.type]).join(', ')}`);
  if (await notify(`Für ${relativeDay(next)}`, `Noch offen: ${parts.join(' und ')}. Du schaffst das! 💪`, 'daily')) {
    localStorage.setItem(NOTIFY_KEY, todayIso());
  }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) { updateBadge(); dailyReminder(); } });
setTimeout(() => { updateBadge(); dailyReminder(); }, 1500);

/* ---------- Start ---------- */

applyTheme();
if (!getAuth()) showLogin();
loadHolidays();
const startView = location.hash.slice(1);
showView(['today', 'timetable', 'homework', 'events', 'font', 'grades', 'rewards', 'settings'].includes(startView) ? startView : 'today');

// Jede Minute aktualisieren (z. B. "Jetzt"-Markierung)
setInterval(() => { if (currentView === 'today' && !document.querySelector('dialog[open]')) renderToday(); }, 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && !document.querySelector('dialog[open]')) render(); });
