// Spielt den Umzug lokal mit beiden echten Adressen durch. Aufruf: node umzug/test.js /tmp/umzug
// Der Browser wird auf einen lokalen Server umgeleitet, ins Internet geht nichts.
const https = require('https'), http = require('http'), net = require('net'), fs = require('fs'), os = require('os'), path = require('path');
const { execFileSync } = require('child_process');
const assert = require('assert');
const { chromium } = require('playwright');

const BAU = path.resolve(process.argv[2]), REPO = path.resolve(__dirname, '..');
const ALT = 'https://leopoldbeuer-code.github.io/Schul-/', NEU = 'https://nextclassmate.github.io/';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.xml': 'application/xml' };
let altOrdner = REPO; // erst die heutige App, später die Weiterleitung
const anfragen = [];

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nc-'));
execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '2', '-subj', '/CN=test', '-keyout', `${tmp}/k`, '-out', `${tmp}/c`], { stdio: 'ignore' });
const server = https.createServer({ key: fs.readFileSync(`${tmp}/k`), cert: fs.readFileSync(`${tmp}/c`) }, (req, res) => {
  const url = new URL(req.url, `https://${req.headers.host}`);
  anfragen.push(url.href);
  const alt = url.hostname.startsWith('leopoldbeuer');
  if (!alt && !url.hostname.startsWith('nextclassmate')) { res.writeHead(503).end(); return; }
  const ordner = alt ? altOrdner : path.join(BAU, 'neu');
  let datei = path.join(ordner, decodeURIComponent(alt ? url.pathname.replace(/^\/Schul-/, '') : url.pathname)), status = 200;
  if (datei.endsWith('/')) datei += 'index.html';
  else if (fs.existsSync(datei) && fs.statSync(datei).isDirectory()) { res.writeHead(301, { location: `${url.pathname}/${url.search}` }).end(); return; } // wie GitHub Pages
  if (!fs.existsSync(datei)) { datei = path.join(ordner, '404.html'); status = 404; }
  if (!fs.existsSync(datei)) { res.writeHead(404).end(); return; }
  res.writeHead(status, { 'content-type': MIME[path.extname(datei)] || 'application/octet-stream' });
  res.end(fs.readFileSync(datei));
});

const NOTE = 'geheime-note-1,7-äöü🦊';
const plan = (n) => JSON.stringify({ version: 1, profile: { name: 'Test', school: 'gym', grade: 9, land: 'BB' }, subjects: { Mathe: { color: '#123456' } }, grades: [{ id: 'g1', subject: 'Mathe', value: 2, note: n }] });
const saat = (auth) => ({ 'schulplaner.v1': plan(NOTE), 'schulplaner.age': 'ok', 'schulplaner.beta': '1', 'schulplaner.tutorial': '1', 'schulplaner.auth': JSON.stringify(auth), 'schulplaner.sprint': '{"best":{"ein":12}}' });
const LOKAL = { mode: 'local' }, KONTO = { mode: 'account', username: 'test', refresh: 'geheimes-token', expires: 0 };
const alles = (p) => p.evaluate(() => ({ ...localStorage }));
const setze = (p, d) => p.evaluate((x) => Object.entries(x).forEach(([k, v]) => localStorage.setItem(k, v)), d);

(async () => {
  await new Promise((r) => server.listen(0, r));
  // Kleiner Proxy: jede Adresse landet beim lokalen Server
  const proxy = http.createServer((req, res) => res.writeHead(503).end());
  proxy.on('connect', (req, sock) => {
    const ziel = net.connect(server.address().port, '127.0.0.1', () => { sock.write('HTTP/1.1 200 OK\r\n\r\n'); sock.pipe(ziel).pipe(sock); });
    sock.on('error', () => ziel.destroy()); ziel.on('error', () => sock.destroy());
  });
  await new Promise((r) => proxy.listen(0, r));
  const browser = await chromium.launch({ proxy: { server: `http://127.0.0.1:${proxy.address().port}` }, args: ['--ignore-certificate-errors'] });
  const neuerKontext = (o = {}) => browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 390, height: 844 }, ...o });
  const ok = (t) => console.log('✓', t);
  // Speicher der alten Adresse füllen, ohne die App zu starten
  const vorbereiten = async (ctx, d) => { const p = await ctx.newPage(); await p.goto(`${ALT}icons/icon-192.png`); await setze(p, d); return p; };

  { // 1. Heutige App mit Service Worker, dann Weiterleitung live, Umzug per Tab
    altOrdner = REPO;
    const ctx = await neuerKontext(), p = await vorbereiten(ctx, saat(LOKAL));
    await p.goto(ALT);
    await p.evaluate(() => navigator.serviceWorker.ready);
    await p.waitForFunction(() => navigator.serviceWorker.controller);
    altOrdner = path.join(BAU, 'alt');
    await p.goto(ALT);
    await p.getByRole('button', { name: 'Mit meinen Daten umziehen' }).waitFor();
    ok('installierte App mit altem Service Worker zeigt die Umzugsseite');
    if (process.env.BILDER) await p.screenshot({ path: `${process.env.BILDER}/alt.png` });
    await p.waitForFunction(async () => !(await navigator.serviceWorker.getRegistration()) && !(await caches.keys()).length);
    ok('alter Service Worker und Offline-Speicher sind weg');
    const vorher = await alles(p);
    const [neu] = await Promise.all([ctx.waitForEvent('page'), p.click('#los')]);
    await neu.locator('#weiter').waitFor();
    const nachher = await alles(neu);
    for (const [k, v] of Object.entries(vorher)) if (k.startsWith('schulplaner.')) assert.strictEqual(nachher[k], v, k);
    assert(nachher['schulplaner.v1'].includes(NOTE));
    ok('alle Daten sind unverändert an der neuen Adresse');
    if (process.env.BILDER) await neu.screenshot({ path: `${process.env.BILDER}/neu.png` });
    await p.locator('#fertig').waitFor();
    const rest = await alles(p);
    assert(rest['schulplaner.v1'].includes(NOTE) && !rest['schulplaner.auth']);
    ok('alte Kopie bleibt liegen, Anmeldung dort entfernt');
    const fehler = []; neu.on('pageerror', (e) => fehler.push(e.message));
    await neu.click('#weiter');
    await neu.waitForFunction(() => typeof state === 'object' && state.grades.length === 1 && !document.body.classList.contains('logged-out'));
    assert.deepStrictEqual(fehler, []);
    ok('App startet an der neuen Adresse mit den Noten, ohne Fehler');
    await p.goto(`${ALT}?join=ABC123`); await p.waitForURL(`${NEU}**`);
    ok('nach dem Umzug leitet die alte Adresse direkt weiter');
    await ctx.close();
  }
  { // 2. Konto zieht angemeldet mit, Einladungslink bleibt erhalten
    const ctx = await neuerKontext(), p = await vorbereiten(ctx, saat(KONTO));
    await p.goto(`${ALT}?join=ABC123`);
    const [neu] = await Promise.all([ctx.waitForEvent('page'), p.click('#los')]);
    await neu.locator('#weiter').waitFor();
    assert.strictEqual(JSON.parse((await alles(neu))['schulplaner.auth']).refresh, 'geheimes-token');
    assert.strictEqual(await neu.locator('#weiter').getAttribute('href'), './?join=ABC123');
    ok('Konto bleibt angemeldet, Einladungslink bleibt erhalten');
    await ctx.close();
  }
  { // 3. Weiterleitungen ohne Daten
    const ctx = await neuerKontext(), p = await ctx.newPage();
    for (const [von, nach] of [['', ''], ['?ref=flix', '?ref=flix'], ['info/', 'info/'], ['info/#fragen', 'info/#fragen'], ['rechtliches.html#datenschutz', 'rechtliches.html#datenschutz'], ['info', 'info/'], ['gibts-nicht.html', 'gibts-nicht.html']]) {
      await p.goto(ALT + von).catch(() => {});
      // Die App selbst räumt ?ref aus der Adresse, deshalb zählt hier die Anfrage am Server
      await p.waitForURL((u) => u.href.startsWith(NEU));
      assert(anfragen.includes((NEU + nach).split('#')[0]), nach);
      if (nach.includes('#')) assert.strictEqual(p.url(), NEU + nach);
    }
    ok('Startseite, Infoseite, Rechtliches und Links mit Zusatz leiten weiter');
    assert(fs.existsSync(path.join(BAU, 'alt/google8e0a67cff422e6c9.html')));
    ok('Google-Datei liegt an der alten Adresse');
    await ctx.close();
  }
  for (const [name, auth] of [['ohne Konto', LOKAL], ['mit Konto', KONTO]]) { // 4. Homescreen-App auf dem iPhone: Code
    const ctx = await neuerKontext({ permissions: ['clipboard-read', 'clipboard-write'] });
    await ctx.addInitScript(() => Object.defineProperty(navigator, 'standalone', { value: true }));
    const p = await vorbereiten(ctx, saat(auth));
    await p.goto(ALT);
    await p.locator('#ios').waitFor();
    if (process.env.BILDER) await p.screenshot({ path: `${process.env.BILDER}/ios-${auth.mode}.png`, fullPage: true });
    if (auth === KONTO) await p.click('#hand summary');
    await p.click('#kopieren');
    await p.waitForFunction(() => document.getElementById('kopiert').textContent.startsWith('Kopiert'));
    const code = await p.evaluate(() => navigator.clipboard.readText());
    const neu = await ctx.newPage();
    await neu.goto(`${NEU}umzug.html`);
    await neu.fill('#code', code.slice(0, 60)); await neu.click('#einfuegen');
    await neu.locator('#status.err').waitFor();
    assert.deepStrictEqual(await alles(neu), {});
    await neu.fill('#code', code); await neu.click('#einfuegen');
    await neu.locator('#weiter').waitFor();
    const d = await alles(neu);
    assert(d['schulplaner.v1'].includes(NOTE));
    assert.strictEqual(!!d['schulplaner.auth'], auth === LOKAL);
    assert(!JSON.stringify(d).includes('geheimes-token'));
    ok(`Code aus der Homescreen-App klappt ${name}, abgeschnittener Code ändert nichts`);
    await ctx.close();
  }
  { // 5. Vorhandene Daten werden nie ungefragt ersetzt
    const ctx = await neuerKontext(), p = await vorbereiten(ctx, saat(LOKAL)), q = await ctx.newPage();
    await q.goto(`${NEU}umzug.html`); await setze(q, { 'schulplaner.v1': plan('neu') });
    await p.goto(ALT);
    const [neu] = await Promise.all([ctx.waitForEvent('page'), p.click('#los')]);
    await neu.click('#nein');
    assert.strictEqual((await alles(neu))['schulplaner.v1'], plan('neu'));
    assert(!(await alles(p))['umzug.fertig']);
    ok('vorhandene Daten bleiben bei „Nein“ unverändert');
    await ctx.close();
  }
  { // 6. Fremde Seite bekommt nichts und kann nichts unterschieben
    const ctx = await neuerKontext(), p = await ctx.newPage();
    await p.route('https://boese.example/', (r) => r.fulfill({ contentType: 'text/html', body: '<h1>x</h1>' }));
    await p.goto('https://boese.example/');
    const [neu] = await Promise.all([ctx.waitForEvent('page'), p.evaluate((u) => { window.w = window.open(u); }, `${NEU}umzug.html`)]);
    await neu.waitForLoadState();
    await p.evaluate(() => window.w.postMessage({ typ: 'nc-umzug-daten', daten: { 'schulplaner.v1': '{}' } }, '*'));
    await neu.waitForTimeout(500);
    assert.deepStrictEqual(await alles(neu), {});
    ok('Daten von fremden Seiten werden abgelehnt');
    await ctx.close();
  }
  assert(!anfragen.some((u) => /geheim|NC[01]\./.test(decodeURIComponent(u))));
  ok('keine Noten oder Anmeldedaten in einer Server-Anfrage');
  await browser.close(); proxy.close(); server.close();
})().catch((e) => { console.error('✗', e); process.exit(1); });
