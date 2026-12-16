/* Englisch 2: Bereiche (Quiz, Sprechen, Hören, Dialoge, Wortspiel) – im Stil des Musik-Bereichs */

// Wortschatz nach Themen: [Englisch, Deutsch]
const EN_VOCAB = {
  '🏫 School': [['pencil', 'Bleistift'], ['ruler', 'Lineal'], ['teacher', 'Lehrer'], ['classroom', 'Klassenzimmer'], ['homework', 'Hausaufgaben'], ['timetable', 'Stundenplan'], ['break', 'Pause'], ['exercise book', 'Heft'], ['rubber', 'Radiergummi'], ['subject', 'Schulfach'], ['library', 'Bücherei'], ['pupil', 'Schüler'], ['blackboard', 'Tafel'], ['dictionary', 'Wörterbuch'], ['test', 'Klassenarbeit']],
  '🏠 Home': [['kitchen', 'Küche'], ['bedroom', 'Schlafzimmer'], ['bathroom', 'Badezimmer'], ['garden', 'Garten'], ['stairs', 'Treppe'], ['window', 'Fenster'], ['cupboard', 'Schrank'], ['fridge', 'Kühlschrank'], ['living room', 'Wohnzimmer'], ['roof', 'Dach'], ['floor', 'Fußboden'], ['shelf', 'Regal'], ['door', 'Tür'], ['chair', 'Stuhl'], ['wall', 'Wand']],
  '🍎 Food': [['bread', 'Brot'], ['cheese', 'Käse'], ['strawberry', 'Erdbeere'], ['vegetables', 'Gemüse'], ['breakfast', 'Frühstück'], ['chicken', 'Hähnchen'], ['potato', 'Kartoffel'], ['juice', 'Saft'], ['sandwich', 'Sandwich'], ['egg', 'Ei'], ['butter', 'Butter'], ['carrot', 'Karotte'], ['dinner', 'Abendessen'], ['honey', 'Honig'], ['knife', 'Messer']],
  '🐶 Animals': [['horse', 'Pferd'], ['rabbit', 'Kaninchen'], ['mouse', 'Maus'], ['sheep', 'Schaf'], ['bird', 'Vogel'], ['snake', 'Schlange'], ['butterfly', 'Schmetterling'], ['elephant', 'Elefant'], ['guinea pig', 'Meerschweinchen'], ['frog', 'Frosch'], ['owl', 'Eule'], ['bee', 'Biene'], ['tortoise', 'Schildkröte'], ['squirrel', 'Eichhörnchen'], ['whale', 'Wal']],
  '👕 Clothes': [['shirt', 'Hemd'], ['trousers', 'Hose'], ['jacket', 'Jacke'], ['shoes', 'Schuhe'], ['skirt', 'Rock'], ['dress', 'Kleid'], ['socks', 'Socken'], ['hat', 'Hut'], ['scarf', 'Schal'], ['jumper', 'Pullover'], ['gloves', 'Handschuhe'], ['boots', 'Stiefel'], ['coat', 'Mantel'], ['belt', 'Gürtel'], ['pyjamas', 'Schlafanzug']],
  '⚽ Free time': [['football', 'Fußball'], ['swimming', 'Schwimmen'], ['to read', 'lesen'], ['cinema', 'Kino'], ['hobby', 'Hobby'], ['to dance', 'tanzen'], ['guitar', 'Gitarre'], ['bike', 'Fahrrad'], ['to draw', 'zeichnen'], ['playground', 'Spielplatz'], ['game', 'Spiel'], ['beach', 'Strand'], ['holiday', 'Ferien'], ['to sing', 'singen'], ['skateboard', 'Skateboard']],
  '🏙️ Town': [['station', 'Bahnhof'], ['church', 'Kirche'], ['hospital', 'Krankenhaus'], ['bridge', 'Brücke'], ['street', 'Straße'], ['market', 'Markt'], ['post office', 'Post'], ['bakery', 'Bäckerei'], ['museum', 'Museum'], ['park', 'Park'], ['traffic lights', 'Ampel'], ['corner', 'Ecke'], ['shop', 'Laden'], ['police station', 'Polizeiwache'], ['bus stop', 'Bushaltestelle']],
  '😊 Feelings': [['happy', 'glücklich'], ['sad', 'traurig'], ['angry', 'wütend'], ['tired', 'müde'], ['scared', 'ängstlich'], ['bored', 'gelangweilt'], ['excited', 'aufgeregt'], ['proud', 'stolz'], ['nervous', 'nervös'], ['surprised', 'überrascht'], ['hungry', 'hungrig'], ['lonely', 'einsam'], ['friendly', 'freundlich'], ['funny', 'lustig'], ['brave', 'mutig']],
  '🌦️ Weather': [['sunny', 'sonnig'], ['rainy', 'regnerisch'], ['cloudy', 'bewölkt'], ['windy', 'windig'], ['snow', 'Schnee'], ['storm', 'Sturm'], ['foggy', 'neblig'], ['cold', 'kalt'], ['warm', 'warm'], ['rainbow', 'Regenbogen'], ['thunder', 'Donner'], ['spring', 'Frühling'], ['summer', 'Sommer'], ['autumn', 'Herbst'], ['winter', 'Winter']],
  '🧍 Body': [['head', 'Kopf'], ['shoulder', 'Schulter'], ['knee', 'Knie'], ['finger', 'Finger'], ['mouth', 'Mund'], ['ear', 'Ohr'], ['nose', 'Nase'], ['tooth', 'Zahn'], ['hair', 'Haare'], ['leg', 'Bein'], ['foot', 'Fuß'], ['back', 'Rücken'], ['stomach', 'Bauch'], ['eye', 'Auge'], ['neck', 'Hals']],
};
const EN_ALL = Object.values(EN_VOCAB).flat();
// Sätze zum Nachsprechen
const EN_SENTENCES = [
  ['Nice to meet you.', 'Freut mich, dich kennenzulernen.'], ['How are you today?', 'Wie geht es dir heute?'], ['Can I have a glass of water, please?', 'Kann ich bitte ein Glas Wasser haben?'],
  ['I would like to buy a ticket.', 'Ich möchte eine Fahrkarte kaufen.'], ['What time is it?', 'Wie spät ist es?'], ['Where is the nearest bus stop?', 'Wo ist die nächste Bushaltestelle?'],
  ['My favourite subject is English.', 'Mein Lieblingsfach ist Englisch.'], ['Could you say that again, please?', 'Kannst du das bitte nochmal sagen?'], ['I have got a brother and a sister.', 'Ich habe einen Bruder und eine Schwester.'],
  ['The weather is lovely today.', 'Das Wetter ist heute schön.'], ['I am sorry, I am late.', 'Entschuldigung, ich bin spät dran.'], ['Thank you very much for your help.', 'Vielen Dank für deine Hilfe.'],
  ['We are going to the cinema tonight.', 'Wir gehen heute Abend ins Kino.'], ['How much does this cost?', 'Wie viel kostet das?'], ['I think that is a great idea.', 'Ich finde, das ist eine tolle Idee.'],
  ['Have you ever been to London?', 'Warst du schon mal in London?'], ['I usually get up at seven o\'clock.', 'Normalerweise stehe ich um sieben Uhr auf.'], ['Excuse me, can you help me?', 'Entschuldigung, kannst du mir helfen?'],
  ['What do you do in your free time?', 'Was machst du in deiner Freizeit?'], ['See you tomorrow!', 'Bis morgen!'],
];
// Schwierige Laute: [Wort, Tipp]
const EN_SOUNDS = [
  ['think', '„th“: Zungenspitze leicht zwischen die Zähne'], ['three', '„th“ wie in think, nicht „s“'], ['this', 'weiches „th“, die Zunge summt'], ['mother', 'weiches „th“ in der Mitte'],
  ['water', 'Das „w“ mit runden Lippen, nicht wie deutsches „w“'], ['window', 'Lippen rund für „w“'], ['very', 'Das „v“ wie im deutschen „Wasser“'], ['world', '„w“ und dann ein weiches „r“'],
  ['bird', 'Langes „ö“-artiges „ir“'], ['girl', '„ir“ wie in bird'], ['cat', 'Das „a“ ist sehr offen, fast „ä“'], ['bed', 'Kurzes „e“'],
  ['ship', 'Kurzes „i“'], ['sheep', 'Langes „ii“'], ['live', 'Kurzes „i“'], ['leave', 'Langes „ii“'],
  ['right', 'Das englische „r“: Zunge berührt nichts'], ['red', 'Weiches „r“ am Anfang'], ['because', 'Betonung auf der zweiten Silbe: be-CAUSE'], ['vegetable', 'Nur drei Silben: VEG-ta-ble'],
  ['comfortable', 'Meist: COMF-ta-ble'], ['Wednesday', 'Das „d“ ist stumm: WENZ-day'], ['island', 'Das „s“ ist stumm'], ['knife', 'Das „k“ ist stumm'],
];
// Dialoge zum Mitsprechen: [Sprecher, Englisch, Deutsch]
const EN_DIALOGS = [
  { id: 'cafe', name: '☕ Im Café', lines: [['A', 'Hello! What can I get you?', 'Hallo! Was darf es sein?'], ['B', 'Hi! Can I have a hot chocolate, please?', 'Hi! Kann ich bitte eine heiße Schokolade haben?'], ['A', 'Sure. Small or large?', 'Klar. Klein oder groß?'], ['B', 'Large, please. How much is that?', 'Groß, bitte. Wie viel kostet das?'], ['A', 'That is three pounds fifty.', 'Das macht drei Pfund fünfzig.'], ['B', 'Here you are. Thank you!', 'Bitte schön. Danke!']] },
  { id: 'school', name: '🏫 Neu in der Klasse', lines: [['A', 'Hi, are you new here?', 'Hi, bist du neu hier?'], ['B', 'Yes, I am. My name is Alex.', 'Ja. Ich heiße Alex.'], ['A', 'Nice to meet you, Alex. I am Sam. Where are you from?', 'Freut mich, Alex. Ich bin Sam. Woher kommst du?'], ['B', 'I am from Germany. We moved here last month.', 'Ich komme aus Deutschland. Wir sind letzten Monat hergezogen.'], ['A', 'Cool! Do you want to sit with us at lunch?', 'Cool! Willst du beim Mittagessen bei uns sitzen?'], ['B', 'Yes, I would love to. Thanks!', 'Ja, sehr gern. Danke!']] },
  { id: 'way', name: '🗺️ Nach dem Weg fragen', lines: [['A', 'Excuse me, how do I get to the station?', 'Entschuldigung, wie komme ich zum Bahnhof?'], ['B', 'Go straight on and turn left at the traffic lights.', 'Geh geradeaus und an der Ampel links.'], ['A', 'Is it far from here?', 'Ist es weit von hier?'], ['B', 'No, it is about five minutes on foot.', 'Nein, etwa fünf Minuten zu Fuß.'], ['A', 'Great. Thank you very much!', 'Super. Vielen Dank!'], ['B', 'You are welcome. Have a nice day!', 'Gern geschehen. Schönen Tag noch!']] },
  { id: 'shop', name: '👕 Im Kleidergeschäft', lines: [['A', 'Can I help you?', 'Kann ich dir helfen?'], ['B', 'Yes, please. I am looking for a jumper.', 'Ja, bitte. Ich suche einen Pullover.'], ['A', 'What size are you?', 'Welche Größe hast du?'], ['B', 'Medium, I think. Can I try this blue one on?', 'Medium, glaube ich. Kann ich diesen blauen anprobieren?'], ['A', 'Of course. The changing rooms are over there.', 'Natürlich. Die Umkleiden sind dort drüben.'], ['B', 'It fits perfectly. I will take it!', 'Er passt perfekt. Ich nehme ihn!']] },
  { id: 'phone', name: '📱 Verabredung am Telefon', lines: [['A', 'Hi, it is Mia. Are you free on Saturday?', 'Hi, hier ist Mia. Hast du am Samstag Zeit?'], ['B', 'Hi Mia! Yes, I am. What do you want to do?', 'Hi Mia! Ja. Was möchtest du machen?'], ['A', 'Let us go to the cinema. There is a new film.', 'Lass uns ins Kino gehen. Es gibt einen neuen Film.'], ['B', 'Good idea! What time does it start?', 'Gute Idee! Wann fängt er an?'], ['A', 'At four o\'clock. Shall we meet at half past three?', 'Um vier Uhr. Treffen wir uns um halb vier?'], ['B', 'Perfect. See you on Saturday!', 'Perfekt. Bis Samstag!']] },
  { id: 'doctor', name: '🩺 Beim Arzt', lines: [['A', 'Good morning. What is the matter?', 'Guten Morgen. Was fehlt dir?'], ['B', 'I have got a headache and a sore throat.', 'Ich habe Kopfschmerzen und Halsschmerzen.'], ['A', 'Since when have you felt ill?', 'Seit wann fühlst du dich krank?'], ['B', 'Since yesterday evening.', 'Seit gestern Abend.'], ['A', 'You should stay in bed and drink lots of tea.', 'Du solltest im Bett bleiben und viel Tee trinken.'], ['B', 'Okay, thank you, doctor.', 'Okay, danke, Herr Doktor.']] },
];

/* --- Sprachausgabe und Spracherkennung (vom Browser) --- */
let enVoice = null;
function enPickVoice() {
  if (!('speechSynthesis' in window)) return null;
  const vs = speechSynthesis.getVoices();
  enVoice = vs.find((v) => /en-GB/i.test(v.lang) && /female|Serena|Kate|Martha|Google UK/i.test(v.name)) || vs.find((v) => /en-GB/i.test(v.lang)) || vs.find((v) => /^en/i.test(v.lang)) || null;
  return enVoice;
}
if ('speechSynthesis' in window) { enPickVoice(); speechSynthesis.addEventListener?.('voiceschanged', enPickVoice); }
const enCanSpeak = () => 'speechSynthesis' in window;
function enSay(text, { rate = 0.9, onend } = {}) {
  if (!enCanSpeak()) { onend?.(); return; }
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-GB'; u.rate = rate; if (enVoice || enPickVoice()) u.voice = enVoice;
    if (onend) { u.onend = onend; u.onerror = onend; }
    speechSynthesis.speak(u);
  } catch (e) { onend?.(); }
}
const EN_SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const enCanListen = () => !!EN_SR;
// Hört einmal zu und gibt den erkannten Text zurück (oder null)
// Hört zu und gibt die erkannten Texte zurück (oder null + Fehlercode).
// Zwischenergebnisse werden mitgenommen: Safari liefert oft kein „fertiges“ Ergebnis, bevor man stoppt.
// Einwilligung vor dem ersten Zuhören: Der Browser schickt die Aufnahme zur Spracherkennung
// an seinen Hersteller (Safari: Apple, Chrome: Google, Edge: Microsoft). Unter 16 nur mit Okay der Eltern (Art. 8 DSGVO).
const EN_MIC_KEY = 'schulplaner.mic.consent';
const enMicOk = () => localStorage.getItem(EN_MIC_KEY) === '1';
function enMicRevoke() { localStorage.removeItem(EN_MIC_KEY); if (typeof toast === 'function') toast('Einwilligung zurückgenommen. Das Mikrofon wird nicht mehr benutzt.'); }
function enAskMic(onYes, onNo) {
  const young = typeof isUnder16 === 'function' && isUnder16();
  const dlg = el('dialog', { class: 'en-mic-dlg' });
  const parents = young ? el('input', { type: 'checkbox', name: 'parents', id: 'en-mic-parents', style: 'width:22px;height:22px;flex:none;margin:2px 0 0;padding:0' }) : null;
  const yes = el('button', { value: 'yes', class: 'btn primary', disabled: young ? '' : null }, 'Einverstanden');
  if (parents) parents.addEventListener('change', () => { yes.disabled = !parents.checked; });
  const form = el('form', { method: 'dialog', class: 'dlg' },
    el('h2', {}, '🎤 Mikrofon für die Aussprache'),
    el('p', { class: 'small' }, 'Damit NextClassmate prüfen kann, wie du ein Wort aussprichst, nimmt dein Browser kurz deine Stimme auf und schickt die Aufnahme zur Spracherkennung an seinen Hersteller: bei Safari an Apple, bei Chrome an Google, bei Edge an Microsoft. Diese Firmen sitzen teils in den USA. Zurück kommt nur der erkannte Text.'),
    el('p', { class: 'small' }, 'NextClassmate selbst speichert keine Aufnahme und schickt nichts an uns. Du musst nicht zustimmen: Ohne Mikrofon bewertest du dich einfach selbst. Du kannst deine Einwilligung jederzeit unter „Sprechen“ zurücknehmen.'),
    young && el('div', { class: 'small', style: 'display:flex;gap:10px;align-items:flex-start;font-weight:600' }, parents, el('label', { for: 'en-mic-parents', style: 'margin:0' }, 'Ich bin unter 16 und meine Eltern haben mir erlaubt, das Mikrofon zu benutzen.')),
    el('p', { class: 'muted small' }, 'Mehr dazu in der ', el('a', { href: 'rechtliches.html#datenschutz', target: '_blank', rel: 'noopener' }, 'Datenschutzerklärung'), ' (Punkt 7a).'),
    el('div', { class: 'dlg-actions' }, el('span', { class: 'spacer' }), el('button', { value: 'no', class: 'btn' }, 'Lieber nicht'), yes));
  dlg.append(form); document.body.append(dlg);
  let answer = 'no';
  form.addEventListener('submit', (e) => { answer = e.submitter ? e.submitter.value : 'no'; });
  dlg.addEventListener('close', () => {
    dlg.remove();
    if (answer === 'yes' && (!parents || parents.checked)) { localStorage.setItem(EN_MIC_KEY, '1'); onYes(); } else onNo();
  });
  dlg.showModal();
}
function enListen(onResult, onState, onLive) {
  if (!EN_SR) { onResult(null, 'unsupported'); return null; }
  if (!enMicOk()) { enAskMic(() => enListen(onResult, onState, onLive), () => onResult(null, 'declined')); return null; }
  let r;
  try {
    try { speechSynthesis?.cancel?.(); } catch (e) { /* egal */ }
    r = new EN_SR(); r.lang = 'en-GB'; r.interimResults = true; r.continuous = false; r.maxAlternatives = 3;
    let done = false, best = [], err = null, quiet = null;
    const finish = () => { if (done) return; done = true; clearTimeout(quiet); clearTimeout(maxT); onState?.(false); onResult(best.length ? best : null, best.length ? null : (err || 'no-speech')); };
    const maxT = setTimeout(() => { try { r.stop(); } catch (e) { /* egal */ } setTimeout(finish, 600); }, 8000);
    r.onresult = (e) => {
      const res = e.results[e.results.length - 1];
      best = [...res].map((a) => a.transcript).filter(Boolean);
      // alle Teile zusammensetzen (bei Sätzen kommen mehrere Stücke)
      const full = [...e.results].map((x) => x[0].transcript).join(' ').trim();
      if (full && !best.includes(full)) best.unshift(full);
      onLive?.(full);
      clearTimeout(quiet);
      if (res.isFinal) { try { r.stop(); } catch (er) { /* egal */ } finish(); }
      else quiet = setTimeout(() => { try { r.stop(); } catch (er) { /* egal */ } setTimeout(finish, 500); }, 1400);
    };
    r.onerror = (e) => { err = e.error || 'error'; if (err !== 'no-speech' || !best.length) setTimeout(finish, 50); };
    r.onend = () => setTimeout(finish, 50);
    r.start(); onState?.(true);
    return r;
  } catch (e) { onResult(null, 'start'); return null; }
}
function enErrText(code) {
  if (code === 'declined') return 'Okay, ohne Mikrofon. Sprich laut nach und bewerte dich selbst.';
  if (code === 'not-allowed') return 'Das Mikrofon ist gesperrt. Erlaube es oben in der Adressleiste (Schloss-Symbol) und lade die Seite neu.';
  if (code === 'service-not-allowed') return 'Die Spracherkennung ist ausgeschaltet. Am Mac: Systemeinstellungen → Tastatur → Diktat einschalten. Oder nimm Chrome.';
  if (code === 'network') return 'Die Spracherkennung braucht Internet. Prüfe deine Verbindung.';
  if (code === 'audio-capture') return 'Kein Mikrofon gefunden.';
  if (code === 'unsupported' || code === 'start') return 'Dein Browser kann leider nicht zuhören. Nimm Chrome oder Safari, oder bewerte dich unten selbst.';
  return 'Ich habe nichts gehört. Sprich direkt nach dem Tippen, laut und deutlich, oder bewerte dich unten selbst.';
}
const enNorm = (s) => String(s).toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
function enLev(a, b) {
  const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) { const cur = [i]; for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = cur; }
  return prev[n];
}
// Ähnlichkeit 0..1 zwischen Ziel und bester erkannter Variante
function enScore(target, alts) {
  const t = enNorm(target);
  return Math.max(0, ...(alts || []).map((a) => { const x = enNorm(a); return 1 - enLev(t, x) / Math.max(t.length, x.length, 1); }));
}
const enStars = (s) => (s >= 0.92 ? 3 : s >= 0.75 ? 2 : s >= 0.5 ? 1 : 0);
const enPut = (node, ...kids) => node.replaceChildren(...kids.filter((k) => k != null && k !== false));
const enPick = (a) => a[Math.floor(Math.random() * a.length)];
const enMix = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
function enPickNew(id, gen, keyOf, seen) {
  let got = null; try { got = typeof qhPick === 'function' ? qhPick(id, gen, keyOf, seen) : null; } catch (e) { got = null; }
  if (!got) { const q = gen(); got = { q, key: keyOf(q) }; }
  seen.push(got.key); return got.q;
}
function enReward(right, label) {
  const t = right >= 9 ? 3 : right >= 7 ? 2 : right >= 5 ? 1 : 0;
  if (t && typeof earnTrophy === 'function') earnTrophy(t, label);
  if (typeof earn === 'function') earn(right >= 9 ? 6 : right >= 7 ? 4 : 2, `${label}: ${right}/10`, null);
  if (right >= 9) confetti?.(70);
  return t;
}
function enResult(card, head, right, best, t, again) {
  enPut(card, head, el('div', { class: 'ear-res' }, el('div', { class: 'geo-res-score' }, `${right}/10`),
    el('p', {}, right >= 9 ? 'Excellent! 🦊' : right >= 6 ? 'Well done!' : 'Keep practising, das wird!'),
    el('p', { class: 'muted small' }, `Rekord: ${best}/10`),
    t ? el('p', { class: 'fq-troph' }, `+${t} 🏆 für die Spiele-Ecke`) : el('p', { class: 'muted small' }, 'Ab 5 richtigen gibt es 🏆.'),
    el('button', { class: 'btn primary', onclick: again }, '↻ Nochmal')));
}
const enBest = (k) => Number(localStorage.getItem(`schulplaner.en.${k}`) || 0);
const enSetBest = (k, v) => { if (v > enBest(k)) localStorage.setItem(`schulplaner.en.${k}`, String(v)); };
const enTopicSel = (cur, onChange) => el('select', { class: 'song-sel', onchange: (e) => onChange(e.target.value) },
  [el('option', { value: 'all', selected: cur === 'all' ? '' : null }, '🌍 Alle Themen'), ...Object.keys(EN_VOCAB).map((k) => el('option', { value: k, selected: cur === k ? '' : null }, k))]);
const enWords = (topic) => (topic === 'all' || !EN_VOCAB[topic] ? EN_ALL : EN_VOCAB[topic]);

/* --- 🗣️ Sprechen: Aussprache üben --- */
const ens = { kind: localStorage.getItem('schulplaner.en.speakKind') || 'words', topic: 'all', n: 0, right: 0, q: null, seen: [], done: false, listening: false };
function enSpeakNew() {
  const gen = ens.kind === 'sounds' ? () => { const [w, tip] = enPick(EN_SOUNDS); return { en: w, de: tip, tip: true }; }
    : ens.kind === 'sent' ? () => { const [e, d] = enPick(EN_SENTENCES); return { en: e, de: d }; }
      : () => { const [e, d] = enPick(enWords(ens.topic)); return { en: e, de: d }; };
  ens.q = enPickNew(`en:speak:${ens.kind}:${ens.topic}`, gen, (x) => x.en, ens.seen);
}
// Mitlese-Markierung: zeigt beim Sprechen, bei welchem Wort man gerade ist
function enTrack(text, cls = 'en-big') {
  const words = String(text).split(/\s+/).filter(Boolean);
  const norm = words.map((w) => enNorm(w));
  const spans = words.map((w) => el('span', { class: 'en-tw' }, w));
  const box = el('div', { class: `${cls} en-track` });
  spans.forEach((sp, i) => { if (i) box.append(' '); box.append(sp); });
  const same = (a, b) => a === b || (a.length > 3 && b.length > 3 && enLev(a, b) <= 1) || (a.length > 5 && enLev(a, b) <= 2);
  // gesprochene Wörter der Reihe nach den Zielwörtern zuordnen (kleine Lücken erlaubt)
  const align = (said) => {
    const sw = enNorm(said).split(' ').filter(Boolean), hit = new Set();
    let pos = 0, last = -1;
    for (const w of sw) {
      for (let j = pos; j < Math.min(norm.length, pos + 3); j++) {
        if (norm[j] && same(norm[j], w)) { hit.add(j); last = j; pos = j + 1; break; }
      }
    }
    return { hit, last };
  };
  const paint = (hit, last, final) => spans.forEach((sp, i) => {
    sp.classList.toggle('ok', hit.has(i));
    sp.classList.toggle('now', !final && i === last);
    sp.classList.toggle('miss', !!final && !hit.has(i) && !!norm[i]);
    sp.classList.toggle('next', !final && i === last + 1 && !hit.has(i));
  });
  return {
    el: box,
    start: () => { box.classList.add('live'); paint(new Set(), -1, false); },
    live: (said) => { const { hit, last } = align(said); paint(hit, last, false); },
    final: (said) => { box.classList.remove('live'); if (said == null) { paint(new Set(), -2, false); return; } const { hit } = align(said); paint(hit, -2, true); },
    reset: () => { box.classList.remove('live'); paint(new Set(), -2, false); },
  };
}
function enSpeakCard() {
  const card = el('div', { class: 'card nq-card en-card' });
  const restart = () => { ens.n = 0; ens.right = 0; ens.seen = []; ens.done = false; ens.q = null; draw(); };
  const draw = () => {
    const kinds = el('div', { class: 'segmented small-seg' }, [['words', 'Wörter'], ['sent', 'Sätze'], ['sounds', 'Knifflige Laute']].map(([k, n]) => el('button', { class: ens.kind === k ? 'active' : '', onclick: () => { ens.kind = k; localStorage.setItem('schulplaner.en.speakKind', k); restart(); } }, n)));
    const head = el('div', {}, el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '🗣️ Aussprache üben'), kinds),
      ens.kind === 'words' ? el('div', { class: 'row gap wrap en-sub' }, enTopicSel(ens.topic, (v) => { ens.topic = v; restart(); })) : null);
    if (ens.done) { enSetBest('speak', ens.right); return enResult(card, head, ens.right, enBest('speak'), enReward(ens.right, 'Aussprache'), restart); }
    if (!ens.q) enSpeakNew();
    const q = ens.q, fb = el('div', { class: 'nq-fb' }), trk = enTrack(q.en);
    const next = (ok) => {
      ens.n++; if (ok) ens.right++;
      setTimeout(() => { if (!card.isConnected) return; if (ens.n >= 10) ens.done = true; else enSpeakNew(); draw(); }, ok ? 1300 : 2200);
    };
    const mic = el('button', { class: 'btn primary en-mic', onclick: () => {
      if (ens.listening) return;
      enListen((alts, code) => {
        ens.listening = false;
        if (!card.isConnected) return;
        if (!alts) { trk.final(null); fb.textContent = enErrText(code); fb.className = 'nq-fb bad'; mic.classList.remove('rec'); selfBtns.hidden = false; return; }
        trk.final(alts.slice().sort((a, b) => enScore(q.en, [b]) - enScore(q.en, [a]))[0]);
        const s = enScore(q.en, alts), st = enStars(s);
        fb.replaceChildren(el('b', {}, st ? '⭐'.repeat(st) + ' ' : '🙈 '), `Ich habe verstanden: „${alts[0]}“. `, st >= 2 ? 'Super ausgesprochen!' : st === 1 ? 'Fast! Hör es dir nochmal an.' : 'Hör genau hin und versuch es nochmal.');
        fb.className = `nq-fb ${st >= 2 ? 'ok' : 'bad'}`;
        if (st >= 2) { buzz?.(8); next(true); } else { buzz?.([20, 40, 20]); tries++; if (tries >= 3) next(false); }
      }, (on) => { ens.listening = on; mic.classList.toggle('rec', on); mic.textContent = on ? '🔴 Ich höre zu …' : '🎤 Jetzt sprechen'; if (on) { trk.start(); fb.textContent = 'Sprich jetzt …'; fb.className = 'nq-fb'; } },
      (live) => { trk.live(live); fb.textContent = `🎙️ „${live}“`; fb.className = 'nq-fb'; });
    } }, '🎤 Jetzt sprechen');
    let tries = 0;
    const selfBtns = el('div', { class: 'row gap wrap en-self' },
      el('button', { class: 'btn', onclick: () => { fb.textContent = 'Super! 👍'; fb.className = 'nq-fb ok'; next(true); } }, '✓ Hab’s gut gesagt'),
      el('button', { class: 'btn', onclick: () => { fb.textContent = 'Kein Problem, weiter geht’s.'; fb.className = 'nq-fb'; next(false); } }, '↷ Weiter'));
    if (enCanListen()) selfBtns.hidden = true;
    enPut(card, head,
      el('p', { class: 'muted small' }, enCanListen() ? 'Hör dir das Wort an, dann tippe auf das Mikrofon und sprich nach. Ab 2 Sternen geht es weiter. Zur Auswertung schickt dein Browser die Aufnahme an seinen Hersteller (z. B. Apple oder Google).' : 'Hör dir das Wort an und sprich laut nach. Dein Browser kann leider nicht zuhören, darum bewertest du dich selbst.'),
      el('div', { class: 'en-word' }, trk.el, el('div', { class: 'muted' }, q.tip ? `💡 ${q.de}` : q.de)),
      el('div', { class: 'row gap wrap en-ctrl' }, el('button', { class: 'btn', onclick: () => enSay(q.en) }, '🔊 Anhören'), el('button', { class: 'btn', onclick: () => enSay(q.en, { rate: 0.6 }) }, '🐢 Langsam'), enCanListen() ? mic : null),
      selfBtns,
      fb, el('div', { class: 'nq-stats' }, el('span', {}, `Wort ${Math.min(ens.n + 1, 10)}/10`), el('span', {}, `✓ ${ens.right}`), el('span', {}, `🏆 Rekord ${enBest('speak')}/10`)),
      enCanListen() && enMicOk() && el('p', { class: 'muted small en-mic-revoke' }, el('button', { type: 'button', style: 'background:none;border:0;padding:0;color:var(--accent);text-decoration:underline;cursor:pointer;font:inherit', onclick: () => { enMicRevoke(); draw(); } }, 'Mikrofon-Einwilligung zurücknehmen')));
    setTimeout(() => { if (card.isConnected && !ens.done) enSay(q.en); }, 250);
  };
  draw();
  return card;
}

/* --- 👂 Hören: Bedeutung erkennen oder Diktat --- */
const enh = { kind: localStorage.getItem('schulplaner.en.hearKind') || 'mean', topic: 'all', n: 0, right: 0, q: null, seen: [], done: false, locked: false };
function enHearNew() {
  const pool = enWords(enh.topic);
  enh.q = enPickNew(`en:hear:${enh.topic}`, () => { const [e, d] = enPick(pool); return { en: e, de: d, opts: enMix([d, ...enMix(pool.filter((x) => x[1] !== d)).slice(0, 3).map((x) => x[1])]) }; }, (x) => x.en, enh.seen);
  enh.locked = false;
}
function enHearCard() {
  const card = el('div', { class: 'card nq-card en-card' });
  const restart = () => { enh.n = 0; enh.right = 0; enh.seen = []; enh.done = false; enh.q = null; draw(); };
  const draw = () => {
    const kinds = el('div', { class: 'segmented small-seg' }, [['mean', 'Was heißt das?'], ['dict', 'Diktat']].map(([k, n]) => el('button', { class: enh.kind === k ? 'active' : '', onclick: () => { enh.kind = k; localStorage.setItem('schulplaner.en.hearKind', k); restart(); } }, n)));
    const head = el('div', {}, el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '👂 Hörverstehen'), kinds), el('div', { class: 'row gap wrap en-sub' }, enTopicSel(enh.topic, (v) => { enh.topic = v; restart(); })));
    const bk = `hear-${enh.kind}`;
    if (enh.done) { enSetBest(bk, enh.right); return enResult(card, head, enh.right, enBest(bk), enReward(enh.right, enh.kind === 'dict' ? 'Diktat' : 'Hörverstehen'), restart); }
    if (!enh.q) enHearNew();
    const q = enh.q, fb = el('div', { class: 'nq-fb' });
    const finish = (ok, msg) => {
      enh.locked = true; enh.n++; if (ok) { enh.right++; buzz?.(8); } else buzz?.([20, 40, 20]);
      fb.textContent = msg; fb.className = `nq-fb ${ok ? 'ok' : 'bad'}`;
      setTimeout(() => { if (!card.isConnected) return; if (enh.n >= 10) enh.done = true; else enHearNew(); draw(); }, ok ? 1200 : 2600);
    };
    let body;
    if (enh.kind === 'mean') {
      body = el('div', { class: 'geo-opts' }, q.opts.map((o) => el('button', { class: 'geo-opt', onclick: (e) => {
        if (enh.locked) return; const ok = o === q.de;
        e.currentTarget.classList.add(ok ? 'ok' : 'bad');
        if (!ok) $$('.geo-opt', body).find((b) => b.textContent === q.de)?.classList.add('ok');
        finish(ok, ok ? `Richtig! „${q.en}“ = ${q.de}` : `„${q.en}“ heißt ${q.de}.`);
      } }, o)));
    } else {
      const inp = el('input', { class: 'calc-field en-input', placeholder: 'Schreib, was du hörst …', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' });
      const check = () => {
        if (enh.locked || !inp.value.trim()) return;
        const ok = enNorm(inp.value) === enNorm(q.en), close = !ok && enLev(enNorm(inp.value), enNorm(q.en)) === 1;
        inp.classList.add(ok ? 'ok' : 'bad');
        finish(ok, ok ? `Richtig geschrieben! (${q.de})` : `${close ? 'Ganz knapp! ' : ''}Richtig ist „${q.en}“ (${q.de}).`);
      };
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') check(); });
      body = el('div', { class: 'row gap en-dict' }, inp, el('button', { class: 'btn primary', onclick: check }, 'Prüfen'));
      setTimeout(() => inp.focus({ preventScroll: true }), 50);
    }
    enPut(card, head,
      el('div', { class: 'ear-play' }, el('button', { class: 'btn primary', onclick: () => enSay(q.en) }, '🔊 Anhören'), el('button', { class: 'btn', onclick: () => enSay(q.en, { rate: 0.6 }) }, '🐢 Langsam'),
        el('span', { class: 'muted small' }, `Frage ${Math.min(enh.n + 1, 10)}/10 · ✓ ${enh.right} · 🏆 Rekord ${enBest(bk)}/10`)),
      enCanSpeak() ? null : el('p', { class: 'muted small' }, 'Dein Browser kann leider nicht vorlesen.'),
      body, fb);
    setTimeout(() => { if (card.isConnected && !enh.done) enSay(q.en); }, 250);
  };
  draw();
  return card;
}

/* --- 💬 Dialoge zum Mitsprechen --- */
const end = { id: localStorage.getItem('schulplaner.en.dialog') || 'cafe', role: 'B', pos: -1, de: false, on: false, stars: [] };
function enDialogCard() {
  const card = el('div', { class: 'card en-card en-dialog' });
  const cur = () => EN_DIALOGS.find((d) => d.id === end.id) || EN_DIALOGS[0];
  const stop = () => { end.on = false; end.pos = -1; speechSynthesis?.cancel?.(); };
  const ui = {}; // Elemente der zuletzt gezeichneten Ansicht
  let step;
  const draw = () => {
    const d = cur();
    const sel = el('select', { class: 'song-sel', onchange: (e) => { end.id = e.target.value; localStorage.setItem('schulplaner.en.dialog', end.id); stop(); draw(); } }, EN_DIALOGS.map((x) => el('option', { value: x.id, selected: x.id === end.id ? '' : null }, x.name)));
    const roleSeg = el('div', { class: 'segmented small-seg' }, [['A', 'Ich bin A'], ['B', 'Ich bin B'], ['none', 'Nur anhören']].map(([k, n]) => el('button', { class: end.role === k ? 'active' : '', onclick: () => { end.role = k; stop(); draw(); } }, n)));
    ui.trk = null;
    const list = el('div', { class: 'en-lines' }, d.lines.map(([who, en, de], i) => el('div', { class: `en-line ${who === 'A' ? 'a' : 'b'} ${who === end.role ? 'me' : ''} ${i === end.pos ? 'now' : ''} ${end.on && i > end.pos ? 'later' : ''}` },
      el('span', { class: 'en-who' }, who === end.role ? 'Du' : who), el('div', { class: 'grow' }, el('div', { class: 'en-say' }, i === end.pos && who === end.role && end.on ? (ui.trk = enTrack(en, 'en-say-t')).el : en, end.stars[i] ? el('span', { class: 'en-st' }, ' ' + '⭐'.repeat(end.stars[i])) : null), end.de ? el('div', { class: 'muted small' }, de) : null),
      el('button', { class: 'en-play', 'aria-label': 'Satz anhören', onclick: () => enSay(en) }, '🔊'))));
    const ctrl = el('div', { class: 'row gap wrap en-ctrl' });
    const fb = el('div', { class: 'nq-fb' });
    Object.assign(ui, { ctrl, fb, list });
    step = () => {
      if (!end.on || !card.isConnected) return;
      end.pos++;
      if (end.pos >= d.lines.length) {
        end.on = false; draw();
        const fb = ui.fb;
        const got = end.stars.filter(Boolean);
        if (end.role !== 'none' && got.length && typeof earn === 'function') earn(3, `Dialog: ${d.name.replace(/^\S+ /, '')}`, null);
        fb.textContent = '🎉 Dialog geschafft! Probier jetzt die andere Rolle.'; fb.className = 'nq-fb ok'; return;
      }
      draw();
      const { ctrl, fb, list } = ui;
      const [who, en] = d.lines[end.pos];
      if (who !== end.role) {
        // Falls der Browser das Ende des Vorlesens nicht meldet: nach geschätzter Dauer trotzdem weiter
        const me = end.pos; let gone = false;
        const go = () => { if (gone || end.pos !== me) return; gone = true; setTimeout(step, 350); };
        enSay(en, { onend: go }); setTimeout(go, 1500 + en.split(' ').length * 450);
        return;
      }
      // Ich bin dran
      if (enCanListen()) {
        const go = el('button', { class: 'btn primary en-mic', onclick: () => {
          enListen((alts, code) => {
            if (!card.isConnected || !end.on) return;
            ui.trk?.final(alts ? alts.slice().sort((a, b) => enScore(en, [b]) - enScore(en, [a]))[0] : null);
            if (!alts) { fb.textContent = enErrText(code) + ' Du kannst auch auf „Weiter“ tippen.'; fb.className = 'nq-fb bad'; go.classList.remove('rec'); go.textContent = '🎤 Sprechen'; return; }
            const st = enStars(enScore(en, alts));
            end.stars[end.pos] = Math.max(end.stars[end.pos] || 0, st);
            if (st >= 1) { buzz?.(8); setTimeout(step, 600); } else { fb.textContent = `Ich habe „${alts[0]}“ verstanden. Versuch es nochmal.`; fb.className = 'nq-fb bad'; go.classList.remove('rec'); go.textContent = '🎤 Sprechen'; }
          }, (on) => { go.classList.toggle('rec', on); go.textContent = on ? '🔴 Ich höre zu …' : '🎤 Sprechen'; if (on) ui.trk?.start(); }, (live) => { ui.trk?.live(live); fb.textContent = `🎙️ „${live}“`; fb.className = 'nq-fb'; });
        } }, '🎤 Sprechen');
        ctrl.replaceChildren(go, el('button', { class: 'btn', onclick: () => step() }, 'Weiter ›'), el('button', { class: 'btn', onclick: () => { stop(); draw(); } }, '■ Stopp'));
      } else ctrl.replaceChildren(el('button', { class: 'btn primary', onclick: () => step() }, 'Gesagt ✓ Weiter ›'), el('button', { class: 'btn', onclick: () => { stop(); draw(); } }, '■ Stopp'));
      fb.textContent = 'Du bist dran: Lies deinen Satz laut vor.'; fb.className = 'nq-fb';
      list.children[end.pos]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };
    if (!end.on) ctrl.replaceChildren(
      el('button', { class: 'btn primary', onclick: () => { end.on = true; end.pos = -1; end.stars = []; fb.textContent = ''; step(); } }, end.role === 'none' ? '▶ Abspielen' : '▶ Dialog starten'),
      el('label', { class: 'switch-label small' }, el('input', { type: 'checkbox', checked: end.de, onchange: (e) => { end.de = e.target.checked; draw(); } }), ' Deutsch zeigen'));
    enPut(card, el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '💬 Dialoge'), sel),
      el('p', { class: 'muted small' }, 'Wähle deine Rolle. Flix liest die andere Rolle vor, und wenn du dran bist, sprichst du deinen Satz.'),
      roleSeg, list, ctrl, fb);
  };
  draw();
  return card;
}

/* --- 🔤 Wortspiel: Buchstabensalat --- */
const enw = { topic: 'all', n: 0, right: 0, q: null, seen: [], done: false, picked: [], hint: false, locked: false };
function enWordNew() {
  const pool = enWords(enw.topic).filter(([e]) => e.length >= 3 && e.length <= 11);
  enw.q = enPickNew(`en:scramble:${enw.topic}`, () => { const [e, d] = enPick(pool); const letters = [...e.replace(/ /g, '')]; let mix; do { mix = enMix(letters); } while (letters.length > 2 && mix.join('') === letters.join('')); return { en: e, de: d, mix }; }, (x) => x.en, enw.seen);
  enw.picked = []; enw.hint = false; enw.locked = false;
}
function enWordCard() {
  const card = el('div', { class: 'card nq-card en-card' });
  const restart = () => { enw.n = 0; enw.right = 0; enw.seen = []; enw.done = false; enw.q = null; draw(); };
  const draw = () => {
    const head = el('div', {}, el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '🔤 Buchstabensalat'), enTopicSel(enw.topic, (v) => { enw.topic = v; restart(); })));
    if (enw.done) { enSetBest('scramble', enw.right); return enResult(card, head, enw.right, enBest('scramble'), enReward(enw.right, 'Buchstabensalat'), restart); }
    if (!enw.q) enWordNew();
    const q = enw.q, target = q.en.replace(/ /g, ''), fb = el('div', { class: 'nq-fb' });
    const slots = el('div', { class: 'en-slots' }, [...target].map((_, i) => el('span', { class: `en-slot ${enw.picked[i] != null ? 'full' : ''} ${enw.hint && i === 0 ? 'hint' : ''}`, onclick: () => { if (enw.locked || enw.picked[i] == null) return; enw.picked.splice(i); draw(); } }, enw.picked[i] != null ? q.mix[enw.picked[i]] : enw.hint && i === 0 ? target[0] : '')));
    const tiles = el('div', { class: 'en-tiles' }, q.mix.map((ch, i) => el('button', { class: 'en-tile', disabled: enw.picked.includes(i) ? '' : null, onclick: () => {
      if (enw.locked || enw.picked.includes(i)) return;
      enw.picked.push(i); buzz?.(4);
      if (enw.picked.length === target.length) {
        const word = enw.picked.map((k) => q.mix[k]).join('');
        const ok = word === target;
        enw.locked = true; enw.n++; if (ok) enw.right++;
        draw();
        const f = card.querySelector('.nq-fb'); f.textContent = ok ? `Richtig! ${q.en} = ${q.de}` : `Leider nicht. Richtig ist „${q.en}“.`; f.className = `nq-fb ${ok ? 'ok' : 'bad'}`;
        card.querySelector('.en-slots')?.classList.add(ok ? 'ok' : 'bad');
        enSay(q.en);
        if (ok) buzz?.(8); else buzz?.([20, 40, 20]);
        setTimeout(() => { if (!card.isConnected) return; if (enw.n >= 10) enw.done = true; else enWordNew(); draw(); }, ok ? 1400 : 2600);
      } else draw();
    } }, ch)));
    enPut(card, head,
      el('p', { class: 'en-clue' }, `🇩🇪 ${q.de}`, q.en.includes(' ') ? el('span', { class: 'muted small' }, ' (zwei Wörter, ohne Leerzeichen)') : null),
      slots, tiles,
      el('div', { class: 'row gap wrap en-ctrl' },
        el('button', { class: 'btn small-btn', onclick: () => { if (!enw.locked) { enw.picked = []; draw(); } } }, '↺ Leeren'),
        el('button', { class: 'btn small-btn', onclick: () => { enw.hint = true; draw(); } }, '💡 Tipp'),
        el('button', { class: 'btn small-btn', onclick: () => enSay(q.en) }, '🔊 Vorlesen')),
      fb, el('div', { class: 'nq-stats' }, el('span', {}, `Wort ${Math.min(enw.n + 1, 10)}/10`), el('span', {}, `✓ ${enw.right}`), el('span', {}, `🏆 Rekord ${enBest('scramble')}/10`)));
  };
  draw();
  return card;
}

/* --- Bereiche in der Englisch-Seite --- */
const EN_TABS = [['quiz', '📚 Quiz'], ['speak', '🗣️ Sprechen'], ['hear', '👂 Hören'], ['dialog', '💬 Dialoge'], ['word', '🔤 Wörter']];
let enTab = localStorage.getItem('schulplaner.entab') || 'quiz', enForce = false;
(() => {
  if (typeof renderFach !== 'function') return;
  const orig = renderFach;
  renderFach = function (subj, ...a) {
    // Laufende Übung nicht durch ein allgemeines Neuzeichnen der App unterbrechen
    if (subj === 'englisch' && !enForce && enTab !== 'quiz' && !fqs.mode.englisch && $('#englisch-main .en-card')) return;
    enForce = false;
    const res = orig.call(this, subj, ...a);
    if (subj !== 'englisch' || fqs.mode.englisch) return res;
    const box = $('#englisch-main'); if (!box) return res;
    const intro = box.querySelector('.geo-intro');
    const tabs = el('div', { class: 'segmented mus-tabs en-tabs', role: 'tablist' }, EN_TABS.map(([k, n]) => el('button', { role: 'tab', class: enTab === k ? 'active' : '', 'aria-selected': enTab === k ? 'true' : 'false', onclick: () => {
      if (enTab === k) return;
      enTab = k; localStorage.setItem('schulplaner.entab', k); speechSynthesis?.cancel?.(); end.on = false;
      enForce = true; renderFach('englisch');
    } }, el('span', { class: 'en-ti' }, n.split(' ')[0]), el('span', { class: 'en-tl' }, n.split(' ').slice(1).join(' ')))));
    if (intro) intro.after(tabs); else box.prepend(tabs);
    if (enTab !== 'quiz') {
      [...box.children].forEach((c) => { if (c !== intro && c !== tabs) c.hidden = true; });
      const make = { speak: enSpeakCard, hear: enHearCard, dialog: enDialogCard, word: enWordCard }[enTab];
      if (make) box.append(make());
    }
    return res;
  };
})();
