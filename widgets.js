/* ---------- Widgets für den Home- und Sperrbildschirm (v2.98) ----------
   Eine Web-App kann unter iOS/iPadOS keine eigenen Widgets anbieten. Deshalb:
   - Die App lädt eine kleine Zusammenfassung hoch (Stunden der nächsten 14 Tage mit
     Ausfall/Vertretung, Notenschnitt, nächste Tests, bald fällige Hausaufgaben).
     Gespeichert wird sie unter einem geheimen Widget-Schlüssel (supabase/widget.sql).
   - Die kostenlose App "Scriptable" zeigt sie als echtes Widget an. Das Skript dafür
     erzeugt die App fertig mit Schlüssel, man muss es nur einfügen.
   - Welche Stunde gerade läuft oder als nächstes kommt, rechnet das Widget selbst aus
     (wgCore), deshalb stimmt es auch, wenn die App länger nicht offen war. */

const WIDGET_SENT_KEY = 'schulplaner.widgetSent';
const WIDGET_DAYS = 14;
const SCRIPTABLE_URL = 'https://apps.apple.com/app/scriptable/id1405459188';

function widgetKey() { return (state.settings && state.settings.widgetKey) || ''; }
function widgetSent() { try { return JSON.parse(localStorage.getItem(WIDGET_SENT_KEY)) || {}; } catch (e) { return {}; } }
function widgetColor(name) {
  const c = name && state.subjects[name] && state.subjects[name].color;
  return /^#[0-9a-f]{6}$/i.test(c || '') ? c : '#8a8f98';
}

// Die Zusammenfassung, die das Widget bekommt. Bewusst klein: keine Lehrkräfte, keine Notizen.
function widgetPayload(now = new Date()) {
  const scale = gradeScale();
  const avgs = gradeSubjects().map((n) => ({ n, a: subjectAverage(n).avg })).filter((x) => x.a != null);
  const total = mean(avgs.map((x) => x.a));
  const best = avgs.slice().sort((a, b) => goodness(b.a, scale) - goodness(a.a, scale))[0];
  const hol = holidayCache();
  const holItems = hol && hol.code === LAND_CODES[state.profile?.land] ? hol.items : [];
  const days = [];
  for (let k = 0; k < WIDGET_DAYS; k++) {
    const date = addDays(now, k);
    const d = iso(date);
    if (weekdayIndex(date) >= state.settings.days) continue;
    const h = holItems.find((x) => x.start <= d && d <= x.end);
    if (h) { days.push({ d, f: h.name, l: [] }); continue; }
    const l = lessonsOfDay(weekdayIndex(date), weekOf(date)).map((x) => {
      const t = lessonTimes(x);
      const ch = changeOf(d, x);
      const sub = ch?.type === 'vertretung' && ch.subject ? ch.subject : x.cell.subject;
      const out = { s: t.start, e: t.end, n: sub, r: (ch?.type === 'vertretung' && ch.room) || x.cell.room || '', c: widgetColor(sub), h: lessonLabel(x) };
      if (ch?.type === 'ausfall' || ch?.type === 'vertretung') out.x = ch.type;
      if (sub !== x.cell.subject) out.o = x.cell.subject;
      return out;
    });
    days.push({ d, l });
  }
  const today = iso(now), in30 = iso(addDays(now, 30)), in7 = iso(addDays(now, 7));
  const tests = state.events.filter((e) => e.date >= today && e.date <= in30)
    .sort((a, b) => a.date.localeCompare(b.date)).slice(0, 4)
    .map((e) => ({ d: e.date, t: e.title || e.subject || 'Termin', s: e.subject || '', c: widgetColor(e.subject) }));
  const hw = state.homework.filter((h) => !h.done && h.due && h.due <= in7)
    .sort((a, b) => a.due.localeCompare(b.due)).slice(0, 5)
    .map((h) => ({ d: h.due, s: h.subject || '', t: (h.text || '').slice(0, 80), c: widgetColor(h.subject) }));
  return {
    v: 1,
    at: now.toISOString(),
    app: location.origin + location.pathname,
    scale,
    avg: total == null ? null : Math.round(total * 100) / 100,
    avgText: fmtAvg(total, scale),
    avgLevel: avgClass(total, scale) || '',
    best: best ? best.n : '',
    grades: state.grades.filter((g) => (g.scale || 'noten') === scale).length,
    subj: avgs.sort((a, b) => goodness(b.a, scale) - goodness(a.a, scale)).slice(0, 8)
      .map((x) => ({ n: x.n, a: fmtAvg(x.a, scale), l: avgClass(x.a, scale), c: widgetColor(x.n) })),
    days, tests, hw,
    ferien: holidayInfo(now) || '',
  };
}

/* Kern: rechnet aus der Zusammenfassung, was gerade läuft und was als nächstes kommt.
   Läuft in der App (Vorschau) UND im Scriptable-Widget, deshalb keine App-Funktionen hier. */
function wgCore(feed, now) {
  const pad = (n) => String(n).padStart(2, '0');
  const isoOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const at = (day, hm) => { const [y, m, d] = day.split('-').map(Number); const [h, mi] = hm.split(':').map(Number); return new Date(y, m - 1, d, h, mi); };
  const WD = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
  const today = isoOf(now);
  const tomorrow = isoOf(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1));
  const rel = (d) => (d === today ? 'Heute' : d === tomorrow ? 'Morgen' : WD[at(d, '12:00').getDay()]);
  const days = ((feed && feed.days) || []).filter((x) => x.d >= today);
  let cur = null, next = null, after = null, ferien = '', schoolDay = null;
  for (const day of days) {
    if (day.f && day.d === today) ferien = day.f;
    const ls = (day.l || []).map((l) => Object.assign({}, l, { day: day.d, start: at(day.d, l.s), end: at(day.d, l.e) }));
    for (const l of ls) {
      if (l.x === 'ausfall') continue;
      if (l.start <= now && now < l.end) { if (!cur) cur = l; continue; }
      if (l.start > now) { if (!next) next = l; else if (!after && l.day === next.day) after = l; }
    }
    // Der Schultag, der gerade "dran" ist: heute, solange noch etwas kommt, sonst der nächste mit Unterricht
    if (!schoolDay && ls.some((l) => l.end > now)) schoolDay = { d: day.d, label: rel(day.d), lessons: ls };
    if (next && after) break;
    if (next && day.d !== next.day) break;
  }
  // Ausfälle/Vertretungen, die noch kommen (heute und morgen)
  const changes = days.reduce((n, day) => n + (day.d <= tomorrow ? (day.l || []).filter((l) => l.x && at(day.d, l.e) > now).length : 0), 0);
  return {
    cur, next, after, ferien, schoolDay, changes, rel, today,
    stale: !feed || !days.length,
    refresh: [cur && cur.end, next && next.start].filter(Boolean).sort((a, b) => a - b)[0] || null,
  };
}

/* ---------- Hochladen ---------- */
let widgetTimer = null;
window.widgetDirty = () => {
  if (!widgetKey() || !ACCOUNTS_READY) return;
  clearTimeout(widgetTimer);
  widgetTimer = setTimeout(() => { widgetPush().catch(() => {}); }, 3000);
};
async function widgetPush(force = false) {
  const key = widgetKey();
  if (!key || !ACCOUNTS_READY) return false;
  const p = widgetPayload();
  const sig = JSON.stringify({ ...p, at: 0, ferien: 0 });
  const last = widgetSent();
  // Nichts geändert und heute schon hochgeladen: nicht nochmal
  if (!force && last.key === key && last.sig === sig && last.day === todayIso()) return true;
  const ok = await sb('/rest/v1/rpc/widget_put', { method: 'POST', body: { wkey: key, data: p } });
  if (ok !== true) throw new ApiError(400, 'widget_rejected');
  localStorage.setItem(WIDGET_SENT_KEY, JSON.stringify({ key, sig, day: todayIso(), t: Date.now() }));
  if (currentView === 'settings') renderWidgetCard();
  return true;
}
function newWidgetKey() {
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  const r = crypto.getRandomValues(new Uint8Array(32));
  return Array.from(r, (b) => abc[b % abc.length]).join('');
}
async function widgetSetup() {
  if (!ACCOUNTS_READY) { toast('Widgets brauchen eine Internetverbindung zum Server.'); return; }
  const key = newWidgetKey();
  state.settings.widgetKey = key;
  try {
    await widgetPush(true);
    save();
    renderWidgetCard();
    toast('Widget ist bereit. Jetzt nur noch das Skript in Scriptable einfügen.');
  } catch (e) {
    delete state.settings.widgetKey;
    renderWidgetCard();
    toast(e.code === 'offline' ? 'Keine Verbindung. Versuch es gleich nochmal.'
      : e.status === 404 ? 'Widgets sind auf dem Server noch nicht eingeschaltet. Bitte später nochmal versuchen.'
        : 'Das hat nicht geklappt. Versuch es gleich nochmal.');
  }
}
async function widgetOff() {
  if (!confirm('Widget ausschalten? Das Widget auf deinem Home-Bildschirm zeigt danach nichts mehr an. Die Daten auf dem Server werden gelöscht.')) return;
  const key = widgetKey();
  try { await sb('/rest/v1/rpc/widget_delete', { method: 'POST', body: { wkey: key } }); } catch (e) { /* offline: verfällt nach 60 Tagen von selbst */ }
  delete state.settings.widgetKey;
  localStorage.removeItem(WIDGET_SENT_KEY);
  save();
  renderWidgetCard();
  toast('Widget ausgeschaltet');
}

/* ---------- Das Scriptable-Skript ---------- */
function widgetScript() {
  const consts = [
    `const KEY = ${JSON.stringify(widgetKey())};`,
    `const API = ${JSON.stringify(API)};`,
    `const ANON = ${JSON.stringify(CFG.supabaseAnonKey || '')};`,
    `const APP = ${JSON.stringify(location.origin + location.pathname)};`,
  ].join('\n');
  return `// NextClassmate-Widget (Version 1)
// Zeigt dein nächstes Fach, deinen Notenschnitt und deinen Tag.
// Parameter beim Widget (lange drücken > Widget bearbeiten > Parameter):
//   leer = automatisch · fach = nächstes Fach · noten = Notenschnitt · tag = ganzer Tag
// Bitte nicht weitergeben: Der Schlüssel unten gehört nur zu dir.
${consts}

${wgCore.toString()}

${WIDGET_RUNTIME}`;
}

// Der Teil des Skripts, der in Scriptable läuft (Widget zeichnen). Steht als Text hier,
// weil es Scriptable-Befehle (ListWidget, Request, ...) benutzt, die es im Browser nicht gibt.
const WIDGET_RUNTIME = String.raw`const fm = FileManager.local();
const CACHE = fm.joinPath(fm.cacheDirectory(), 'nextclassmate-widget.json');
const FAMILY = config.widgetFamily || 'medium';
const PARAM = String(args.widgetParameter || '').trim().toLowerCase();
const LOCK = FAMILY.startsWith('accessory');

const C = {
  bg: Color.dynamic(new Color('#ffffff'), new Color('#1c1a24')),
  text: Color.dynamic(new Color('#1d1b26'), new Color('#f4f2fa')),
  muted: Color.dynamic(new Color('#6e6787'), new Color('#a59dbd')),
  line: Color.dynamic(new Color('#ece8f6'), new Color('#2c2838')),
  good: new Color('#16a34a'), mid: new Color('#d97706'), bad: new Color('#dc2626'),
  accent: new Color('#7c3aed'), white: Color.white(),
};
const lvl = (l) => (l === 'good' ? C.good : l === 'bad' ? C.bad : l === 'mid' ? C.mid : C.muted);
const hm = (d) => d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
const shade = (hex, f) => {
  const n = parseInt(hex.slice(1), 16);
  const ch = (s) => Math.max(0, Math.min(255, Math.round(((n >> s) & 255) * f)));
  return new Color('#' + [16, 8, 0].map((s) => ch(s).toString(16).padStart(2, '0')).join(''));
};

async function load() {
  try {
    const r = new Request(API + '/rest/v1/rpc/widget_get');
    r.method = 'POST';
    r.timeoutInterval = 12;
    r.headers = { apikey: ANON, 'Content-Type': 'application/json' };
    r.body = JSON.stringify({ wkey: KEY });
    const d = await r.loadJSON();
    if (d && d.v) { fm.writeString(CACHE, JSON.stringify(d)); return d; }
    if (d === null) return { missing: true };
  } catch (e) { /* offline: gespeicherten Stand nehmen */ }
  if (fm.fileExists(CACHE)) return JSON.parse(fm.readString(CACHE));
  return null;
}

function txt(stack, s, size, color, weight) {
  const t = stack.addText(String(s));
  t.font = weight === 'bold' ? Font.boldRoundedSystemFont(size) : weight === 'semi' ? Font.semiboldRoundedSystemFont(size) : Font.roundedSystemFont(size);
  t.textColor = color || C.text;
  t.lineLimit = 1;
  t.minimumScaleFactor = 0.6;
  return t;
}
function relDate(stack, prefix, date, size, color) {
  const row = stack.addStack();
  row.centerAlignContent();
  txt(row, prefix + ' ', size, color);
  const d = row.addDate(date);
  d.applyRelativeStyle();
  d.font = Font.semiboldRoundedSystemFont(size);
  d.textColor = color;
  d.lineLimit = 1;
  return row;
}
function lessonInfo(l) {
  return [l.r && 'Raum ' + l.r, l.x === 'vertretung' && 'Vertretung'].filter(Boolean).join(' · ');
}

// Kleines Feld: aktuelle oder nächste Stunde, Hintergrund in der Fachfarbe
function fachBlock(w, k, compact) {
  const l = k.cur || k.next;
  if (!l) {
    w.backgroundColor = C.bg;
    txt(w, k.ferien ? 'FERIEN' : 'FREI', 11, C.accent, 'bold');
    w.addSpacer(4);
    txt(w, k.ferien ? k.ferien + ' 🎉' : 'Kein Unterricht in Sicht', compact ? 18 : 20, C.text, 'bold').lineLimit = 2;
    return;
  }
  const g = new LinearGradient();
  g.colors = [shade(l.c, 1.05), shade(l.c, 0.72)];
  g.locations = [0, 1];
  g.startPoint = new Point(0, 0);
  g.endPoint = new Point(1, 1);
  w.backgroundGradient = g;
  const white = C.white, soft = new Color('#ffffff', 0.82);
  const head = k.cur ? 'JETZT · ' + l.h + ' STD.' : (l.day === k.today ? 'ALS NÄCHSTES' : k.rel(l.day).toUpperCase());
  txt(w, head, 11, soft, 'bold');
  w.addSpacer(2);
  const name = txt(w, l.n, compact ? 24 : 28, white, 'bold');
  name.minimumScaleFactor = 0.45;
  if (l.o) txt(w, 'statt ' + l.o, 11, soft);
  const info = lessonInfo(l);
  if (info) txt(w, info, 13, soft, 'semi');
  w.addSpacer();
  if (k.cur) relDate(w, 'Ende', l.end, 12, white);
  else if (l.day === k.today) relDate(w, 'Beginn', l.start, 12, white);
  else txt(w, k.rel(l.day) + ', ' + l.s + ' Uhr', 12, white, 'semi');
  const then = k.cur ? k.next : k.after;
  if (then && then.day === l.day && !compact) txt(w, 'Danach: ' + then.n, 11, soft);
}

function notenBlock(w, f, withList) {
  txt(w, f.scale === 'punkte' ? 'PUNKTESCHNITT' : 'NOTENSCHNITT', 11, C.accent, 'bold');
  w.addSpacer(2);
  const big = txt(w, f.avgText || '–', withList ? 34 : 40, lvl(f.avgLevel), 'bold');
  big.minimumScaleFactor = 0.5;
  if (f.best) txt(w, '💪 ' + f.best, 12, C.muted, 'semi');
  if (withList && f.subj && f.subj.length) {
    w.addSpacer(6);
    for (const s of f.subj.slice(0, withList)) {
      const row = w.addStack();
      row.centerAlignContent();
      const dot = row.addStack(); dot.size = new Size(7, 7); dot.cornerRadius = 3.5; dot.backgroundColor = new Color(s.c);
      row.addSpacer(5);
      txt(row, s.n, 12, C.text);
      row.addSpacer();
      txt(row, s.a, 12, lvl(s.l), 'bold');
      w.addSpacer(2);
    }
  }
  w.addSpacer();
  txt(w, (f.grades || 0) + ' Noten', 11, C.muted);
}

function dayList(stack, k, max) {
  const day = k.schoolDay;
  if (!day) { txt(stack, k.ferien ? k.ferien + ' 🎉' : 'Kein Unterricht in Sicht', 14, C.muted); return; }
  const now = new Date();
  const left = day.lessons.filter((l) => l.end > now);
  for (const l of (left.length ? left : day.lessons).slice(0, max)) {
    const row = stack.addStack();
    row.centerAlignContent();
    const past = l.end <= now;
    const isCur = k.cur && k.cur.day === l.day && k.cur.s === l.s;
    const bar = row.addStack(); bar.size = new Size(4, 18); bar.cornerRadius = 2;
    bar.backgroundColor = new Color(l.c, past ? 0.35 : 1);
    row.addSpacer(6);
    const t = txt(row, l.s, 12, past ? C.muted : C.muted, 'semi');
    t.font = Font.semiboldMonospacedSystemFont(12);
    row.addSpacer(6);
    const n = txt(row, l.n, 13, l.x === 'ausfall' || past ? C.muted : C.text, isCur ? 'bold' : 'semi');
    if (l.x === 'ausfall') { row.addSpacer(4); txt(row, 'fällt aus', 11, C.bad, 'bold'); }
    else if (l.x === 'vertretung') { row.addSpacer(4); txt(row, 'Vertr.', 11, C.mid, 'bold'); }
    row.addSpacer();
    if (l.r) txt(row, l.r, 11, C.muted);
    stack.addSpacer(3);
  }
}

function lockWidget(w, f, k) {
  const l = k.cur || k.next;
  if (FAMILY === 'accessoryInline') {
    if (PARAM === 'noten') txt(w, 'Ø ' + f.avgText, 12);
    else txt(w, l ? (k.cur ? 'Jetzt ' : (l.day === k.today ? l.s + ' ' : k.rel(l.day) + ' ')) + l.n + (l.r ? ' · ' + l.r : '') : (k.ferien || 'Frei'), 12);
    return;
  }
  if (FAMILY === 'accessoryCircular') {
    w.addAccessoryWidgetBackground = true;
    if (PARAM === 'fach' && l) {
      txt(w, l.n.slice(0, 4), 13, C.white, 'bold').centerAlignText();
      txt(w, k.cur ? hm(l.end) : l.s, 11, C.white).centerAlignText();
    } else {
      txt(w, 'Ø', 10, C.white).centerAlignText();
      txt(w, f.avgText || '–', 16, C.white, 'bold').centerAlignText();
    }
    return;
  }
  // accessoryRectangular
  if (PARAM === 'noten') {
    txt(w, (f.scale === 'punkte' ? 'Punkteschnitt ' : 'Notenschnitt ') + f.avgText, 15, C.white, 'bold');
    if (f.best) txt(w, 'Stärkstes Fach: ' + f.best, 12, C.white);
    txt(w, (f.grades || 0) + ' Noten', 12, C.white);
    return;
  }
  if (!l) { txt(w, k.ferien || 'Kein Unterricht', 15, C.white, 'bold'); txt(w, 'Ø ' + f.avgText, 12, C.white); return; }
  txt(w, (k.cur ? 'Jetzt: ' : '') + l.n, 15, C.white, 'bold');
  const info = [l.r && 'Raum ' + l.r, k.cur ? 'bis ' + hm(l.end) : (l.day === k.today ? 'ab ' + l.s : k.rel(l.day) + ' ' + l.s)].filter(Boolean).join(' · ');
  txt(w, info, 12, C.white);
  txt(w, 'Ø ' + f.avgText + (k.changes ? ' · ' + k.changes + ' Änderung' + (k.changes > 1 ? 'en' : '') : ''), 12, C.white);
}

function message(w, title, sub) {
  w.backgroundColor = C.bg;
  txt(w, 'NEXTCLASSMATE', 11, C.accent, 'bold');
  w.addSpacer(4);
  txt(w, title, 16, C.text, 'bold').lineLimit = 3;
  w.addSpacer(4);
  if (sub) txt(w, sub, 12, C.muted).lineLimit = 4;
}

async function build() {
  const w = new ListWidget();
  w.url = APP;
  const f = await load();
  if (!f || f.missing) {
    if (LOCK) { txt(w, f ? 'Widget aus' : 'Offline', 13, C.white, 'bold'); return w; }
    message(w, f ? 'Widget ausgeschaltet' : 'Keine Verbindung', f ? 'Schalte es in NextClassmate unter Einstellungen > Widgets wieder ein und kopiere das Skript neu.' : 'Sobald du Internet hast, erscheinen hier deine Stunden.');
    w.refreshAfterDate = new Date(Date.now() + 30 * 60000);
    return w;
  }
  const now = new Date();
  const k = wgCore(f, now);
  w.refreshAfterDate = k.refresh && k.refresh > now ? new Date(Math.min(+k.refresh + 30000, Date.now() + 3600000)) : new Date(Date.now() + 3600000);
  if (LOCK) { lockWidget(w, f, k); return w; }
  if (k.stale) {
    message(w, 'Öffne NextClassmate kurz', 'Dann holt sich das Widget deinen aktuellen Stundenplan.');
    return w;
  }
  w.setPadding(14, 14, 14, 14);
  const mode = PARAM || (FAMILY === 'small' ? 'fach' : FAMILY === 'medium' ? 'beides' : 'tag');
  if (FAMILY === 'small') {
    if (mode === 'noten') { w.backgroundColor = C.bg; notenBlock(w, f, 0); } else fachBlock(w, k, true);
    return w;
  }
  w.backgroundColor = C.bg;
  if (FAMILY === 'medium') {
    const row = w.addStack();
    row.layoutHorizontally();
    if (mode === 'noten') {
      const left = row.addStack(); left.layoutVertically(); left.size = new Size(120, 0);
      notenBlock(left, f, 0);
      row.addSpacer(12);
      const right = row.addStack(); right.layoutVertically();
      for (const s of (f.subj || []).slice(0, 6)) {
        const r = right.addStack(); r.centerAlignContent();
        const dot = r.addStack(); dot.size = new Size(7, 7); dot.cornerRadius = 3.5; dot.backgroundColor = new Color(s.c);
        r.addSpacer(5); txt(r, s.n, 12); r.addSpacer(); txt(r, s.a, 12, lvl(s.l), 'bold');
        right.addSpacer(3);
      }
      return w;
    }
    const left = row.addStack();
    left.layoutVertically();
    left.size = new Size(140, 0);
    left.setPadding(10, 10, 10, 10);
    left.cornerRadius = 16;
    fachBlock(left, k, true);
    row.addSpacer(12);
    const right = row.addStack();
    right.layoutVertically();
    if (mode === 'fach' || mode === 'tag') {
      txt(right, (k.schoolDay ? k.schoolDay.label : 'Heute').toUpperCase(), 11, C.accent, 'bold');
      right.addSpacer(4);
      dayList(right, k, 5);
    } else {
      txt(right, k.schoolDay ? k.schoolDay.label.toUpperCase() : 'NÄCHSTE STUNDEN', 11, C.accent, 'bold');
      right.addSpacer(4);
      dayList(right, k, 3);
      right.addSpacer();
      const g = right.addStack(); g.centerAlignContent();
      txt(g, f.scale === 'punkte' ? 'Punkteschnitt' : 'Notenschnitt', 12, C.muted, 'semi');
      g.addSpacer();
      txt(g, f.avgText || '–', 18, lvl(f.avgLevel), 'bold');
    }
    return w;
  }
  // groß
  const top = w.addStack();
  top.layoutHorizontally();
  top.size = new Size(0, 130);
  const card = top.addStack();
  card.layoutVertically();
  card.setPadding(12, 12, 12, 12);
  card.cornerRadius = 18;
  fachBlock(card, k, false);
  top.addSpacer(12);
  const side = top.addStack();
  side.layoutVertically();
  side.size = new Size(110, 0);
  notenBlock(side, f, 0);
  w.addSpacer(12);
  txt(w, (k.schoolDay ? k.schoolDay.label : 'Stundenplan').toUpperCase(), 11, C.accent, 'bold');
  w.addSpacer(4);
  dayList(w, k, mode === 'tag' ? 8 : 6);
  w.addSpacer();
  const t = (f.tests || [])[0];
  if (t) {
    const r = w.addStack(); r.centerAlignContent();
    txt(r, '📝 ' + t.t, 12, C.text, 'semi');
    r.addSpacer();
    txt(r, k.rel(t.d) === 'Heute' || k.rel(t.d) === 'Morgen' ? k.rel(t.d) : t.d.split('-').reverse().slice(0, 2).join('.') + '.', 12, C.muted, 'semi');
  } else if (f.ferien) txt(w, '🌴 ' + f.ferien, 12, C.muted, 'semi');
  return w;
}

const widget = await build();
if (config.runsInWidget) Script.setWidget(widget);
else if (config.runsInAccessoryWidget) Script.setWidget(widget);
else await widget.presentMedium();
Script.complete();`;

/* ---------- Karte in den Einstellungen ---------- */
// Vorschau so, wie das Widget auf dem iPad aussieht (gleiche Rechnung wie im Widget)
function widgetPreview() {
  const f = widgetPayload();
  const k = wgCore(f, new Date());
  const l = k.cur || k.next;
  const fach = l
    ? el('div', { class: 'wg wg-s wg-fach', style: `--c:${l.c}` },
      el('small', {}, k.cur ? `JETZT · ${l.h} STD.` : (l.day === k.today ? 'ALS NÄCHSTES' : k.rel(l.day).toUpperCase())),
      el('b', {}, l.n),
      el('span', {}, [l.r && `Raum ${l.r}`, l.x === 'vertretung' && 'Vertretung'].filter(Boolean).join(' · ')),
      el('em', {}, k.cur ? `bis ${l.e} Uhr` : (l.day === k.today ? `ab ${l.s} Uhr` : `${k.rel(l.day)}, ${l.s} Uhr`)))
    : el('div', { class: 'wg wg-s' }, el('small', {}, k.ferien ? 'FERIEN' : 'FREI'), el('b', { class: 'wg-dark' }, k.ferien ? `${k.ferien} 🎉` : 'Kein Unterricht in Sicht'));
  const noten = el('div', { class: 'wg wg-s' },
    el('small', {}, f.scale === 'punkte' ? 'PUNKTESCHNITT' : 'NOTENSCHNITT'),
    el('b', { class: `wg-avg ${f.avgLevel}` }, f.avgText),
    f.best && el('span', { class: 'muted' }, `💪 ${f.best}`),
    el('em', { class: 'muted' }, `${f.grades} Noten`));
  const now = new Date();
  const lessons = k.schoolDay ? k.schoolDay.lessons.filter((x) => x.end > now).slice(0, 4) : [];
  const day = el('div', { class: 'wg wg-m' },
    el('small', {}, k.schoolDay ? k.schoolDay.label.toUpperCase() : 'STUNDENPLAN'),
    el('ul', {}, lessons.length ? lessons.map((x) => el('li', { class: x.x ? `wg-${x.x}` : '' },
      el('i', { style: `background:${x.c}` }), el('code', {}, x.s), el('span', {}, x.n),
      x.x === 'ausfall' ? el('em', { class: 'bad' }, 'fällt aus') : x.x === 'vertretung' ? el('em', { class: 'mid' }, `Vertr. · ${x.r}`) : x.r && el('em', {}, x.r))) : el('li', { class: 'muted' }, 'Trag zuerst deinen Stundenplan ein.')));
  return el('div', { class: 'wg-row' }, fach, noten, day);
}

async function copyWidgetScript(btn) {
  const text = widgetScript();
  try {
    await navigator.clipboard.writeText(text);
  } catch (e) {
    const ta = el('textarea', { style: 'position:fixed;opacity:0;top:0' });
    ta.value = text;
    document.body.append(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e2) { /* egal */ }
    ta.remove();
  }
  btn.textContent = '✓ Kopiert';
  setTimeout(() => { btn.textContent = '📋 Skript kopieren'; }, 2500);
  toast('Skript kopiert. Jetzt in Scriptable einfügen.');
}

function renderWidgetCard() {
  const box = $('#widget-card');
  if (!box) return;
  const key = widgetKey();
  const sent = widgetSent();
  const head = [
    el('h2', {}, '📱 Widgets für den Home-Bildschirm'),
    el('p', { class: 'muted small' }, 'Nächstes Fach, Notenschnitt und dein Tag direkt auf dem Home- oder Sperrbildschirm von iPad und iPhone. So sieht es bei dir aus:'),
    widgetPreview(),
  ];
  if (!ACCOUNTS_READY) { box.replaceChildren(...head, el('p', { class: 'muted small' }, 'Widgets brauchen die Verbindung zum Server. Die ist gerade nicht eingerichtet.')); return; }
  if (!key) {
    box.replaceChildren(...head,
      el('p', { class: 'muted small' }, 'Dafür brauchst du die kostenlose App „Scriptable“. NextClassmate schickt dem Widget nur Stunden, Räume, Noten-Schnitt, Tests und Hausaufgaben der nächsten Tage, ohne deinen Namen oder Lehrkräfte.'),
      el('button', { class: 'btn primary', onclick: widgetSetup }, '✨ Widget einrichten'));
    return;
  }
  const when = sent.t ? new Date(sent.t).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : 'noch nie';
  const copyBtn = el('button', { class: 'btn primary', onclick: (e) => copyWidgetScript(e.currentTarget) }, '📋 Skript kopieren');
  box.replaceChildren(...head,
    el('ol', { class: 'wg-steps small' },
      el('li', {}, 'Lade ', el('a', { href: SCRIPTABLE_URL, target: '_blank', rel: 'noopener' }, 'Scriptable'), ' kostenlos aus dem App Store.'),
      el('li', {}, 'Tippe hier auf ', el('b', {}, '„Skript kopieren“'), '.'),
      el('li', {}, 'Öffne Scriptable, tippe oben rechts auf ', el('b', {}, '＋'), ', füge alles ein und tippe oben auf den Namen. Nenn es ', el('b', {}, 'NextClassmate'), ' und tippe auf „Fertig“.'),
      el('li', {}, 'Drück auf dem Home-Bildschirm lange auf eine freie Stelle, tippe auf ', el('b', {}, '„Bearbeiten“ → „Widget hinzufügen“'), ', such ', el('b', {}, 'Scriptable'), ' und wähl eine Größe.'),
      el('li', {}, 'Drück lange auf das neue Widget → ', el('b', {}, '„Widget bearbeiten“'), ' → bei Script ', el('b', {}, 'NextClassmate'), ' wählen. Fertig!')),
    el('details', { class: 'wg-more small' },
      el('summary', {}, 'Was zeigt welches Widget? Und der Sperrbildschirm?'),
      el('p', {}, el('b', {}, 'Klein: '), 'nächstes Fach mit Raum und Countdown. ', el('b', {}, 'Mittel: '), 'nächstes Fach, die nächsten Stunden und dein Notenschnitt. ', el('b', {}, 'Groß: '), 'alles plus dein ganzer Tag und der nächste Test.'),
      el('p', {}, 'Bei ', el('b', {}, '„Parameter“'), ' kannst du eintragen: ', el('code', {}, 'fach'), ', ', el('code', {}, 'noten'), ' oder ', el('code', {}, 'tag'), '. Leer lassen heißt automatisch. So kannst du z. B. ein kleines Widget nur mit dem Notenschnitt machen.'),
      el('p', {}, el('b', {}, 'Sperrbildschirm: '), 'Sperrbildschirm lange drücken → „Anpassen“ → „Sperrbildschirm“ → Widgets antippen → Scriptable. Danach wie oben NextClassmate auswählen.'),
      el('p', {}, 'Das Widget aktualisiert sich von selbst. Ausfälle und Vertretungen, die du einträgst, kommen ein paar Sekunden später an. Öffne NextClassmate ab und zu, spätestens alle zwei Wochen, damit der Stundenplan dort nicht ausgeht.'),
      el('p', {}, 'Ist der App Store auf deinem Schul-iPad gesperrt? Dann geht Scriptable leider nicht. Die Seite „Heute“ in NextClassmate zeigt dir dasselbe.')),
    el('p', { class: 'muted small' }, `Zuletzt ans Widget geschickt: ${when}`),
    el('div', { class: 'row gap wrap' },
      copyBtn,
      el('button', { class: 'btn', onclick: async () => { try { await widgetPush(true); toast('Widget-Daten aktualisiert'); } catch (e) { toast('Hat nicht geklappt. Bist du online?'); } } }, '🔄 Jetzt aktualisieren'),
      el('button', { class: 'btn danger', onclick: widgetOff }, 'Ausschalten')));
}

// Beim Start und beim Zurückkehren zur App: Widget-Daten auffrischen (nur wenn sich etwas geändert hat)
setTimeout(() => { if (widgetKey()) widgetPush().catch(() => {}); }, 4000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && widgetKey()) setTimeout(() => widgetPush().catch(() => {}), 2500); });
