/* NextClassmate – Dranbleiben: Onboarding vor der Anmeldung, Bewertung nach dem ersten Erfolg,
   verständliche Fehler, Absturzberichte, anonyme Absprung-Statistik, Feedback, „Willkommen zurück“ */
'use strict';

/* ---------- Anonyme Statistik (nur wenn supabase/statistik.sql ausgeführt wurde) ---------- */
const NC_VER = (document.querySelector('script[src*="app.js"]')?.getAttribute('src').match(/v=([\d.]+)/) || [])[1] || '?';
const ncDevice = () => {
  let d = localStorage.getItem('schulplaner.device');
  if (!d) { d = (crypto.randomUUID ? crypto.randomUUID() : `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`).slice(0, 36); localStorage.setItem('schulplaner.device', d); }
  return d;
};
// Nutzungsstatistik nur mit Einwilligung (§ 25 TDDDG: die Geräte-Nummer wird auf dem Gerät gespeichert).
// Unter 16 wird nie etwas gesendet (accountsOn() ist dann aus).
const ncStatsOn = () => localStorage.getItem('schulplaner.noStats') === '0' && !(typeof isUnder16 === 'function' && isUnder16());
// Ohne Einwilligung: nur Absturzberichte und selbst abgeschicktes Feedback, mit einer Sitzungs-Nummer,
// die nur im Arbeitsspeicher liegt und beim Schließen der App verschwindet.
const ncSession = (crypto.randomUUID ? crypto.randomUUID() : `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`).slice(0, 36);
// Alte Geräte-Nummern ohne Einwilligung (aus Versionen vor 2.99) entfernen
if (!ncStatsOn()) localStorage.removeItem('schulplaner.device');
const ncQ = []; let ncOff = false;
function ncTrack(k, n, force) {
  if (!ncStatsOn() && !force) return;
  ncQ.push({ k, n: n == null ? null : String(n).slice(0, 300), v: NC_VER, w: typeof currentView === 'string' ? currentView : '' });
  clearTimeout(ncTrack.t); ncTrack.t = setTimeout(ncFlush, 5000);
}
async function ncFlush() {
  if (!ncQ.length || ncOff || typeof sb !== 'function' || typeof accountsOn !== 'function' || !accountsOn() || !navigator.onLine) return;
  const batch = ncQ.splice(0, 40);
  try { await sb('/rest/v1/rpc/log_events', { method: 'POST', body: { pdevice: ncStatsOn() ? ncDevice() : `s-${ncSession}`, pevents: batch }, keepalive: true }); }
  catch (e) { if (e.status === 404 || e.code === 'PGRST202') ncOff = true; else if (ncQ.length < 100) ncQ.unshift(...batch.slice(0, 20)); }
}
addEventListener('pagehide', ncFlush);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') ncFlush(); });
const ncOnce = (key, fn) => { const k = `schulplaner.once.${key}`; if (localStorage.getItem(k)) return false; localStorage.setItem(k, '1'); fn(); return true; };

/* ---------- Fehler: verständlich melden, Bericht speichern ---------- */
function ncCrash(msg, src) {
  let list = []; try { list = JSON.parse(localStorage.getItem('schulplaner.crashes')) || []; } catch (e) { list = []; }
  list.unshift({ at: new Date().toISOString(), msg: String(msg).slice(0, 200), src: String(src || '').slice(0, 120), v: NC_VER, view: typeof currentView === 'string' ? currentView : '' });
  localStorage.setItem('schulplaner.crashes', JSON.stringify(list.slice(0, 20)));
  ncTrack('crash', `${String(msg).slice(0, 200)} @ ${src || ''}`, true);
  if (!ncCrash.shown && typeof toast === 'function') { ncCrash.shown = true; toast('Hoppla, da hat etwas nicht geklappt 🦊 Deine Daten sind sicher. Wenn etwas hängt, lade die Seite neu.'); }
}
addEventListener('error', (e) => { if (!e.message || /ResizeObserver loop/.test(e.message)) return; ncCrash(e.message, `${(e.filename || '').split('/').pop().split('?')[0]}:${e.lineno}`); });
addEventListener('unhandledrejection', (e) => { const r = e.reason; if (r && typeof r === 'object' && 'status' in r) return; if (r?.name === 'AbortError' || r?.name === 'NotAllowedError') return; ncCrash(r?.message || String(r), 'promise'); });
addEventListener('offline', () => toast?.('📡 Du bist offline. Alles auf deinem Gerät funktioniert weiter, Klasse und Bestenliste kommen zurück, sobald du wieder Netz hast.'));
addEventListener('online', () => { toast?.('✅ Wieder online'); ncFlush(); });

/* ---------- Leere Seiten: mit Beispiel und klarem nächsten Schritt ---------- */
function ncEmpty(icon, title, text, examples, btn) {
  return el('div', { class: 'empty-state nc-empty' },
    el('div', { class: 'nc-empty-ic' }, icon), el('b', {}, title), el('p', { class: 'muted small' }, text),
    examples?.length ? el('div', { class: 'nc-example', 'aria-label': 'Beispiel' }, el('span', { class: 'nc-ex-tag' }, 'Beispiel'), ...examples.map((x) => el('div', { class: 'nc-ex-row' }, x))) : null,
    btn ? el('button', { class: 'btn primary', onclick: () => document.getElementById('add-btn')?.click() }, btn) : null);
}

/* ---------- Onboarding vor der Anmeldung: erst den Nutzen zeigen ---------- */
const NC_SLIDES = [
  ['01-heute', 'Dein Schultag auf einen Blick'],
  ['02-stundenplan', 'Stundenplan'],
  ['03-hausaufgaben', 'Hausaufgaben'],
  ['04-klasse', 'Zusammen mit deiner Klasse'],
  ['05-lernen', 'Lernen mit Quiz und Laboren'],
  ['06-noten', 'Noten im Blick'],
  ['07-belohnungen', 'Trophäen und Belohnungen'],
];
const ncShot = (n, size) => `img/vorschau/${n}-${size}.webp`;
const ncCalm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function ncOnboarding() {
  const sheet = document.querySelector('#login .login-sheet'), form = document.getElementById('login-account');
  if (!sheet || !form || document.getElementById('nc-onb')) return;
  const dots = el('div', { class: 'nc-dots', role: 'tablist', 'aria-label': 'Vorschaubilder' });
  const track = el('div', { class: 'nc-track nc-shots', 'aria-label': 'So sieht NextClassmate aus' }, NC_SLIDES.map(([n, t], i) => el('button', { type: 'button', class: 'nc-shot', 'aria-label': `${t} (Bild ${i + 1} von ${NC_SLIDES.length}, groß ansehen)`, onclick: () => { stop(); ncViewer(i); } },
    el('img', { src: ncShot(n, 'klein'), alt: t, width: 480, height: 1043, loading: i < 3 ? 'eager' : 'lazy', decoding: 'async', draggable: 'false' }))));
  const step = () => (track.children[1]?.offsetLeft ?? 0) - (track.children[0]?.offsetLeft ?? 0) || track.clientWidth;
  const at = () => Math.min(NC_SLIDES.length - 1, Math.round(track.scrollLeft / Math.max(1, step())));
  const go = (i) => track.scrollTo({ left: i * step(), behavior: ncCalm() ? 'auto' : 'smooth' });
  NC_SLIDES.forEach((s, i) => dots.append(el('button', { type: 'button', class: i ? '' : 'on', 'aria-label': `Bild ${i + 1}`, onclick: () => { stop(); go(i); } })));
  const seen = new Set();
  track.addEventListener('scroll', () => {
    // ganz rechts angekommen: letzter Punkt leuchtet, auch wenn das letzte Bild nicht ganz vorne steht
    const end = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    const i = end ? NC_SLIDES.length - 1 : at();
    [...dots.children].forEach((d, k) => d.classList.toggle('on', k === i));
    if (!seen.has(i)) { seen.add(i); ncTrack('onboard', `slide_${i + 1}`); }
  }, { passive: true });
  // langsam von selbst weiterblättern, bis jemand selbst wischt
  let auto = setInterval(() => {
    if (!track.isConnected || document.getElementById('login').hidden || document.hidden) return;
    const end = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    go(end ? 0 : at() + 1);
  }, 3500);
  const stop = () => { clearInterval(auto); auto = null; };
  track.addEventListener('pointerdown', stop, { once: true }); track.addEventListener('touchstart', stop, { once: true, passive: true });
  if (ncCalm()) stop();
  const tryBtn = el('button', { class: 'login-btn primary nc-try', type: 'button', onclick: () => { ncTrack('login', 'try_first'); document.getElementById('login-local')?.click(); } }, '🚀 Ohne Anmeldung ausprobieren');
  sheet.insertBefore(el('div', { id: 'nc-onb', class: 'nc-onb' }, track, dots, tryBtn, el('p', { class: 'nc-or' }, 'oder mit Konto, damit alles auf jedem Gerät da ist:')), form);
  ncTrack('onboard', 'slide_1');
}
// Vorschaubild groß ansehen, mit Wischen zum nächsten
function ncViewer(start) {
  const track = el('div', { class: 'nc-view-track' }, NC_SLIDES.map(([n, t]) => el('div', { class: 'nc-view-slide' },
    el('img', { src: ncShot(n, 'gross'), alt: t, width: 900, height: 1956, loading: 'lazy', decoding: 'async', draggable: 'false' }))));
  const dlg = el('dialog', { class: 'nc-view', 'aria-label': 'Vorschau' },
    el('button', { type: 'button', class: 'nc-view-x', 'aria-label': 'Schließen', onclick: () => dlg.close() }, '✕'), track);
  dlg.addEventListener('close', () => dlg.remove());
  dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.classList.contains('nc-view-slide')) dlg.close(); });
  document.body.append(dlg); dlg.showModal();
  track.scrollLeft = start * track.clientWidth;
  ncTrack('onboard', `view_${start + 1}`);
}

/* ---------- Erster Erfolg: dann (und erst dann) nach Bewertung und Erinnerungen fragen ---------- */
function ncWin(reason) {
  if (!localStorage.getItem('schulplaner.firstwin')) { localStorage.setItem('schulplaner.firstwin', new Date().toISOString()); ncTrack('first_win', reason || ''); }
  const wins = Number(localStorage.getItem('schulplaner.wins') || 0) + 1; localStorage.setItem('schulplaner.wins', String(wins));
  const r = localStorage.getItem('schulplaner.rated');
  if (!r || (r === 'later' && wins >= 6 && !localStorage.getItem('schulplaner.rated2'))) setTimeout(ncAskRating, 3200);
  else if (wins >= 3 && localStorage.getItem('schulplaner.noStats') == null) setTimeout(ncAskStats, 3200);
}
// Einmal freundlich fragen, ob man die Nutzungsstatistik teilen möchte (Einwilligung, Standard: aus)
function ncAskStats() {
  if (localStorage.getItem('schulplaner.noStats') != null || !ncCanSend()) return;
  if (ncBusy()) { clearTimeout(ncAskStats.t); ncAskStats.t = setTimeout(ncAskStats, 15000); return; }
  const dlg = el('dialog', { class: 'nc-sheet' });
  const answer = (yes) => { localStorage.setItem('schulplaner.noStats', yes ? '0' : '1'); if (yes) toast?.('Danke, das hilft uns sehr 💜'); dlg.close(); };
  dlg.append(el('div', { class: 'nc-sheet-in' },
    el('div', { class: 'nc-grab', 'aria-hidden': 'true' }), el('div', { class: 'nc-big' }, '📊'), el('h2', {}, 'Hilfst du uns, die App besser zu machen?'),
    el('p', { class: 'muted small' }, 'Dann schickt NextClassmate, welche Bereiche und Schritte du nutzt, zusammen mit einer zufälligen Geräte-Nummer an unseren Server in der EU. Ohne Namen, ohne Hausaufgaben, Noten oder andere Inhalte. Das ist freiwillig und lässt sich in den Einstellungen unter „App verbessern“ jederzeit abschalten. ',
      el('a', { href: 'rechtliches.html#datenschutz', target: '_blank', rel: 'noopener' }, 'Mehr dazu')),
    el('div', { class: 'row gap' }, el('button', { class: 'btn grow', onclick: () => answer(false) }, 'Nein, danke'), el('button', { class: 'btn grow', onclick: () => answer(true) }, 'Ja, gerne'))));
  dlg.addEventListener('cancel', (e) => e.preventDefault());
  dlg.addEventListener('close', () => setTimeout(() => dlg.remove(), 300));
  document.body.append(dlg); dlg.showModal();
}
if (typeof earnTrophy === 'function') { const orig = earnTrophy; earnTrophy = function (n, reason) { const got = orig(n, reason); if (got > 0) ncWin(reason); return got; }; }

function ncBusy() { return document.querySelector('dialog[open]') || !document.getElementById('tutorial')?.hidden || document.body.classList.contains('logged-out') || (typeof sp !== 'undefined' && sp.game && !sp.game.over); }
function ncAskRating() {
  if (localStorage.getItem('schulplaner.rated') && localStorage.getItem('schulplaner.rated') !== 'later') return;
  if (ncBusy()) { clearTimeout(ncAskRating.t); ncAskRating.t = setTimeout(ncAskRating, 15000); return; }
  if (localStorage.getItem('schulplaner.rated') === 'later') localStorage.setItem('schulplaner.rated2', '1');
  const dlg = el('dialog', { class: 'nc-sheet' });
  const done = (val) => { localStorage.setItem('schulplaner.rated', val); ncTrack('rating', val); };
  const close = () => { dlg.close(); setTimeout(() => { dlg.remove(); if (typeof maybeAskNotify === 'function') maybeAskNotify(); }, 300); };
  const step1 = () => dlg.replaceChildren(el('div', { class: 'nc-sheet-in' },
    el('div', { class: 'nc-grab', 'aria-hidden': 'true' }), el('div', { class: 'nc-big' }, '🎉'), el('h2', {}, 'Deine ersten Trophäen!'), el('p', { class: 'muted' }, 'Kurze Frage: Wie gefällt dir NextClassmate bisher?'),
    el('div', { class: 'nc-moods' }, [['😍', 'Super', 'love'], ['🙂', 'Ganz gut', 'ok'], ['😕', 'Nicht so', 'meh']].map(([e, t, v]) => el('button', { class: 'nc-mood', onclick: () => { done(v); if (v === 'love') step2(); else ncFeedbackForm(dlg, v, close); } }, el('span', {}, e), el('small', {}, t)))),
    el('button', { class: 'btn nc-later', onclick: () => { done('later'); close(); } }, 'Später')));
  const step2 = () => dlg.replaceChildren(el('div', { class: 'nc-sheet-in' },
    el('div', { class: 'nc-big' }, '💜'), el('h2', {}, 'Danke, das freut uns riesig!'), el('p', { class: 'muted' }, 'Am meisten hilft es, wenn du NextClassmate deinen Freunden aus der Klasse zeigst.'),
    el('button', { class: 'btn primary wide-btn', onclick: async () => { ncTrack('rating', 'share'); try { if (navigator.share) await navigator.share({ title: 'NextClassmate', text: 'Stundenplan, Hausaufgaben und Lernspiele in einer App 🦊', url: location.origin + location.pathname }); else { await navigator.clipboard.writeText(location.origin + location.pathname); toast?.('Link kopiert ✓'); } } catch (e) { /* abgebrochen */ } close(); } }, '📤 Mit Freunden teilen'),
    el('button', { class: 'btn nc-later', onclick: close }, 'Fertig')));
  step1(); document.body.append(dlg); dlg.showModal(); if (typeof sfx === 'function') sfx('win');
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); if (!localStorage.getItem('schulplaner.rated')) done('later'); close(); });
}

/* ---------- Feedback in der App (anonym), E-Mail bleibt als Alternative ---------- */
const ncCanSend = () => typeof accountsOn === 'function' && accountsOn();
function ncFeedbackForm(dlg, mood, onDone) {
  const ta = el('textarea', { rows: 4, maxlength: 280, placeholder: mood === 'bug' ? 'Was ist passiert? Wo hast du getippt?' : 'Was sollen wir besser machen? Was fehlt dir?', class: 'nc-ta' });
  const withCrash = el('input', { type: 'checkbox', checked: true, id: 'nc-crash' });
  dlg.replaceChildren(el('div', { class: 'nc-sheet-in' },
    el('div', { class: 'nc-grab', 'aria-hidden': 'true' }), el('h2', {}, mood === 'bug' ? '🐞 Fehler melden' : '💬 Dein Feedback'),
    el('p', { class: 'muted small' }, ncCanSend() ? 'Ohne Namen: Wir sehen nicht, wer es geschickt hat. Bitte schreib keine persönlichen Daten hinein.' : 'Schreib uns einfach eine E-Mail. Dein E-Mail-Programm öffnet sich mit deinem Text.'),
    ta, el('label', { class: 'nc-check' }, withCrash, ' Technische Infos mitschicken (Version, letzte Fehlermeldung)'),
    el('div', { class: 'row gap' },
      ncCanSend() && el('button', { class: 'btn primary grow', onclick: () => {
        const txt = ta.value.trim(); if (!txt) { ta.focus(); toast?.('Schreib kurz, was dir auffällt 🙂'); return; }
        let crash = ''; if (withCrash.checked) { try { const c = (JSON.parse(localStorage.getItem('schulplaner.crashes')) || [])[0]; if (c) crash = ` | Fehler: ${c.msg} @ ${c.src}`; } catch (e) { /* egal */ } }
        ncTrack('feedback', `${mood}: ${txt}${crash}`.slice(0, 300), true); ncFlush();
        toast?.('Danke! Dein Feedback ist angekommen 💜'); onDone();
      } }, 'Abschicken'),
      el('button', { class: ncCanSend() ? 'btn' : 'btn primary grow', onclick: () => { const body = `${ta.value}\n\n---\nVersion: ${NC_VER}\nGerät: ${navigator.userAgent}`; location.href = `mailto:leopold.beuer@icloud.com?subject=${encodeURIComponent('NextClassmate: Feedback')}&body=${encodeURIComponent(body)}`; onDone(); } }, 'Per E-Mail')),
    el('button', { class: 'btn nc-later', onclick: onDone }, 'Abbrechen')));
  setTimeout(() => ta.focus(), 100);
}
function ncOpenFeedback(mood = 'idea') {
  const dlg = el('dialog', { class: 'nc-sheet' }); document.body.append(dlg);
  const close = () => { dlg.close(); setTimeout(() => dlg.remove(), 300); };
  ncFeedbackForm(dlg, mood, close); dlg.showModal(); dlg.addEventListener('close', () => setTimeout(() => dlg.remove(), 300));
}
(function ncFeedbackButtons() {
  const old = document.getElementById('feedback-btn');
  if (old) { const b = old.cloneNode(true); old.replaceWith(b); b.addEventListener('click', () => ncOpenFeedback('idea')); }
  // Immer erreichbar: „Feedback geben“ im Menü
  document.querySelector('.side-menu [data-go="feedback"]')?.addEventListener('click', () => ncOpenFeedback('idea'));
  // Statistik abschalten können (Einstellungen)
  const legal = document.getElementById('legal-card');
  if (legal) {
    const young = typeof isUnder16 === 'function' && isUnder16();
    const cb = el('input', { type: 'checkbox', checked: ncStatsOn(), disabled: young, onchange: (e) => { if (e.target.checked) localStorage.setItem('schulplaner.noStats', '0'); else { localStorage.setItem('schulplaner.noStats', '1'); localStorage.removeItem('schulplaner.device'); } toast?.(e.target.checked ? 'Danke, das hilft uns, die App besser zu machen 💜' : 'Okay, die Nutzungsstatistik ist aus.'); } });
    legal.after(el('div', { class: 'card' }, el('h2', {}, '📊 App verbessern'),
      el('label', { class: 'nc-check' }, cb, young ? ' Unter 16 wird keine Nutzungsstatistik gesendet.' : ' Nutzungsstatistik teilen: welche Bereiche und Schritte genutzt werden, mit einer zufälligen Geräte-Nummer. Ohne Namen, ohne Inhalte. Freiwillig, jederzeit abschaltbar.'),
      el('p', { class: 'muted small' }, 'Absturzberichte (Fehlermeldung, Datei, App-Version) werden ab 16 ohne Geräte-Nummer gesendet, damit wir Fehler beheben können. ', el('a', { href: 'rechtliches.html#datenschutz', target: '_blank', rel: 'noopener' }, 'Mehr dazu')),
      el('button', { class: 'btn', onclick: () => ncOpenFeedback('bug') }, '🐞 Fehler melden')));
  }
})();

/* ---------- Tutorial- und Anmelde-Schritte zählen (wo springen Leute ab?) ---------- */
(function ncHooks() {
  if (typeof showTutorial === 'function') { const o = showTutorial; showTutorial = function (fromStart = true) { const r = o.call(this, fromStart); ncTrack('tutorial', `step_${(typeof tutStep === 'number' ? tutStep : 0) + 1}`); return r; }; }
  if (typeof endTutorial === 'function') { const o = endTutorial; endTutorial = function (...a) { ncTrack('tutorial', `end_at_${(typeof tutStep === 'number' ? tutStep : 0) + 1}`); return o.apply(this, a); }; }
  if (typeof showLogin === 'function') { const o = showLogin; showLogin = function (...a) { const r = o.apply(this, a); ncOnboarding(); ncOnce('login_shown', () => ncTrack('login', 'shown')); return r; }; }
  document.getElementById('login-local')?.addEventListener('click', () => ncTrack('login', 'local'));
  document.getElementById('login-account')?.addEventListener('submit', () => ncTrack('login', 'account_submit'));
  if (typeof showView === 'function') { const o = showView; showView = function (name, ...a) { const r = o.call(this, name, ...a); const k = `schulplaner.v.${todayIso?.() || ''}`; let s = []; try { s = JSON.parse(sessionStorage.getItem(k)) || []; } catch (e) { s = []; } if (!s.includes(name)) { s.push(name); sessionStorage.setItem(k, JSON.stringify(s)); ncTrack('view', name); } return r; }; }
})();

/* ---------- Jeden Tag: öffnen zählen, am nächsten Tag „Willkommen zurück“ ---------- */
(function ncDaily() {
  const today = typeof todayIso === 'function' ? todayIso() : new Date().toISOString().slice(0, 10);
  const first = localStorage.getItem('schulplaner.firstOpen') || (localStorage.setItem('schulplaner.firstOpen', today), today);
  const last = localStorage.getItem('schulplaner.lastOpen');
  if (last !== today) {
    localStorage.setItem('schulplaner.lastOpen', today);
    ncTrack('open', first === today ? 'day1' : 'return');
    const days = Math.round((new Date(today) - new Date(first)) / 864e5);
    if (days === 1) ncTrack('day2', '');
    if (days === 7) ncTrack('day8', '');
    if (last && !document.body.classList.contains('logged-out')) setTimeout(() => {
      if (document.body.classList.contains('logged-out')) return;
      const st = typeof streak === 'function' ? streak() : 0;
      const open = (state?.homework || []).filter((h) => !h.done).length;
      toast?.(st >= 2 ? `🔥 ${st} Tage in Folge! Schön, dass du wieder da bist.` : `🦊 Willkommen zurück! ${open ? `Du hast ${open} offene ${open === 1 ? 'Aufgabe' : 'Aufgaben'}.` : 'Heute schon ein Quiz? Jede gute Runde bringt 🏆.'}`);
    }, 2500);
  }
})();

/* ---------- Ladebildschirm ausblenden, sobald alles bereit ist ---------- */
(function ncBootDone() {
  const b = document.getElementById('nc-boot'); if (!b) return;
  // Beim ersten Öffnen pro Sitzung läuft die Animation kurz durch, danach geht es sofort los
  let first = true; try { first = !sessionStorage.getItem('nc.boot'); sessionStorage.setItem('nc.boot', '1'); } catch (e) { /* egal */ }
  const wait = Math.max(0, (first ? 1600 : 300) - (Date.now() - (window.ncBootT0 || Date.now())));
  setTimeout(() => { clearInterval(window.ncBootTips); b.classList.add('done'); setTimeout(() => b.remove(), 600); }, wait);
})();
if (!document.getElementById('login')?.hidden) ncOnboarding();
