/* NextClassmate – Fächer: Deutsch und Englisch mit kleinen Quiz-Spielen (Runden, Punkte, Bestenlisten) */
'use strict';

/* ---------- Deutsch ---------- */
const DE_DASS = [
  ['Ich glaube, ___ es morgen regnet.', 'dass'], ['___ Buch auf dem Tisch gehört mir.', 'Das'], ['Das ist das Auto, ___ mein Vater gekauft hat.', 'das'],
  ['Er sagt, ___ er krank ist.', 'dass'], ['Ich hoffe, ___ du kommst.', 'dass'], ['___ Kind spielt im Garten.', 'Das'],
  ['Das Haus, ___ an der Ecke steht, ist alt.', 'das'], ['Es ist wichtig, ___ wir pünktlich sind.', 'dass'], ['___ ist eine gute Idee!', 'Das'],
  ['Ich habe gehört, ___ der Test verschoben wird.', 'dass'], ['Kennst du das Lied, ___ gerade läuft?', 'das'], ['Sie freut sich, ___ Ferien sind.', 'dass'],
  ['Das Fahrrad, ___ ich mir wünsche, ist rot.', 'das'], ['Mir ist klar, ___ ich mehr üben muss.', 'dass'], ['___ habe ich nicht gewusst.', 'Das'],
  ['Er rannte so schnell, ___ niemand ihn einholen konnte.', 'dass'], ['Wir wissen, ___ du es schaffst.', 'dass'], ['Wo ist das Heft, ___ ich dir geliehen habe?', 'das'],
];
const DE_KOMMA = [
  ['Ich komme, wenn ich Zeit habe.', 'Ich komme wenn ich Zeit habe.', 'Vor „wenn“ steht ein Komma (Nebensatz).'],
  ['Er lachte, weil der Witz lustig war.', 'Er lachte weil der Witz lustig war.', 'Vor „weil“ steht ein Komma (Nebensatz).'],
  ['Ich kaufe Äpfel, Birnen und Bananen.', 'Ich kaufe Äpfel, Birnen, und Bananen.', 'In einer Aufzählung steht vor „und“ kein Komma.'],
  ['Der Hund, der bellt, gehört Tom.', 'Der Hund der bellt, gehört Tom.', 'Ein Relativsatz wird vorne und hinten mit Komma abgetrennt.'],
  ['Ich weiß, dass du recht hast.', 'Ich weiß dass du recht hast.', 'Vor „dass“ steht immer ein Komma.'],
  ['Sie wollte schwimmen, aber das Wasser war zu kalt.', 'Sie wollte schwimmen aber das Wasser war zu kalt.', 'Vor „aber“ steht ein Komma.'],
  ['Lisa, kommst du mit?', 'Lisa kommst du mit?', 'Eine Anrede wird mit Komma abgetrennt.'],
  ['Obwohl es regnete, gingen wir spazieren.', 'Obwohl es regnete gingen wir spazieren.', 'Nach einem Nebensatz am Anfang kommt ein Komma.'],
  ['Als ich nach Hause kam, war niemand da.', 'Als ich nach Hause kam war niemand da.', 'Nach einem Nebensatz am Anfang kommt ein Komma.'],
  ['Wir spielen Fußball und Basketball.', 'Wir spielen Fußball, und Basketball.', 'Zwischen zwei Wörtern mit „und“ steht kein Komma.'],
  ['Das Buch, das du mir geliehen hast, ist spannend.', 'Das Buch das du mir geliehen hast, ist spannend.', 'Ein Relativsatz wird vorne und hinten mit Komma abgetrennt.'],
  ['Ich weiß nicht, ob er kommt.', 'Ich weiß nicht ob er kommt.', 'Vor „ob“ steht ein Komma (Nebensatz).'],
  ["Ja, ich komme mit.", "Ja ich komme mit.", "Nach „Ja“ oder „Nein“ am Satzanfang steht ein Komma."],
  ["Mein Bruder, ein großer Fan, war im Stadion.", "Mein Bruder ein großer Fan, war im Stadion.", "Ein Einschub (Apposition) wird mit Kommas abgetrennt."],
  ["Sie lachte, denn der Film war lustig.", "Sie lachte denn der Film war lustig.", "Vor „denn“ steht ein Komma."],
  ["Ich gehe nach Hause, sobald es dunkel wird.", "Ich gehe nach Hause sobald es dunkel wird.", "Vor „sobald“ steht ein Komma (Nebensatz)."],
  ["Wir fahren nicht ans Meer, sondern in die Berge.", "Wir fahren nicht ans Meer sondern in die Berge.", "Vor „sondern“ steht ein Komma."],
  ["Weil ich müde war, ging ich früh schlafen.", "Weil ich müde war ging ich früh schlafen.", "Nach einem Nebensatz am Anfang kommt ein Komma."],
  ["Oh, das ist aber schön!", "Oh das ist aber schön!", "Ein Ausruf am Satzanfang wird mit Komma abgetrennt."],
  ["Am Montag, dem 3. Mai, haben wir frei.", "Am Montag, dem 3. Mai haben wir frei.", "Ein nachgestelltes Datum wird vorne und hinten abgetrennt."],
];
const DE_WORTARTEN = ['Nomen', 'Verb', 'Adjektiv', 'Artikel', 'Pronomen', 'Präposition', 'Konjunktion', 'Adverb'];
const DE_WA = [
  ['Der *Hund* bellt.', 'Nomen'], ['Der Hund *bellt*.', 'Verb'], ['Das *rote* Auto parkt hier.', 'Adjektiv'], ['*Der* Hund schläft.', 'Artikel'],
  ['*Sie* liest ein Buch.', 'Pronomen'], ['Das Buch liegt *auf* dem Tisch.', 'Präposition'], ['Ich bleibe zu Hause, *weil* es regnet.', 'Konjunktion'],
  ['Wir treffen uns *morgen*.', 'Adverb'], ['Tom *spielt* Fußball.', 'Verb'], ['Die *Schule* beginnt um acht.', 'Nomen'], ['Ein *kleiner* Junge winkt.', 'Adjektiv'],
  ['Er kommt *heute*.', 'Adverb'], ['Ich gehe *mit* meinem Freund.', 'Präposition'], ['Lena *und* Max lachen.', 'Konjunktion'], ['*Wir* fahren ans Meer.', 'Pronomen'],
  ['*Ein* Vogel singt.', 'Artikel'], ['Der Kuchen ist *lecker*.', 'Adjektiv'], ['Meine *Freundin* heißt Mia.', 'Nomen'], ['Die Kinder *lachen* laut.', 'Verb'],
  ['Die Katze sitzt *unter* dem Stuhl.', 'Präposition'], ['*Ich* mag Pizza.', 'Pronomen'], ['Wir waren *gestern* im Zoo.', 'Adverb'],
];
const DE_FAELLE = [
  ['*Der Lehrer* erklärt die Aufgabe.', 'Nominativ'], ['Der Lehrer erklärt *die Aufgabe*.', 'Akkusativ'], ['Ich gebe *dem Kind* einen Ball.', 'Dativ'],
  ['Ich gebe dem Kind *einen Ball*.', 'Akkusativ'], ['Das ist das Auto *meines Vaters*.', 'Genitiv'], ['*Die Katze* schläft.', 'Nominativ'],
  ['Wir helfen *unserer Oma*.', 'Dativ'], ['Ich sehe *den Mond*.', 'Akkusativ'], ['Wegen *des Regens* bleiben wir drinnen.', 'Genitiv'],
  ['Sie dankt *ihrem Freund*.', 'Dativ'], ['Ich besuche *meine Tante*.', 'Akkusativ'], ['Der Ball *des Jungen* ist rot.', 'Genitiv'],
  ['*Mein Bruder* spielt Gitarre.', 'Nominativ'], ['Wir fahren mit *dem Bus*.', 'Dativ'], ['Ich kaufe *einen Apfel*.', 'Akkusativ'],
];
const DE_FALL_FRAGE = { Nominativ: 'Wer oder was?', Genitiv: 'Wessen?', Dativ: 'Wem?', Akkusativ: 'Wen oder was?' };
const DE_RS = [
  ['Rhythmus', ['Rythmus', 'Rhytmus']], ['Standard', ['Standart', 'Standarth']], ['Maschine', ['Maschiene', 'Machine']], ['Interesse', ['Intresse', 'Interresse']],
  ['Paket', ['Packet', 'Pakett']], ['nämlich', ['nähmlich', 'nemlich']], ['Reparatur', ['Reperatur', 'Reparatuhr']], ['Karussell', ['Karussel', 'Karrussell']],
  ['endgültig', ['entgültig', 'endgültich']], ['Entschuldigung', ['Endschuldigung', 'Entschuldiegung']], ['spazieren', ['spatzieren', 'spaziren']],
  ['Fahrrad', ['Farrad', 'Fahrad']], ['Atmosphäre', ['Athmosphäre', 'Atmosfäre']], ['ziemlich', ['ziehmlich', 'zimlich']], ['Gymnasium', ['Gymnasiun', 'Gymnasim']],
  ['Lieblingsfach', ['Liblingsfach', 'Lieblinksfach']], ['Mathematik', ['Matematik', 'Mathemathik']], ['vielleicht', ['vieleicht', 'fielleicht']],
];
const DE_RS2 = [
  ['___ ihr bereit?', 'Seid', ['Seit']], ['Ich warte ___ einer Stunde.', 'seit', ['seid']], ['Der Baum ist ___.', 'tot', ['tod']],
  ['Ich komme morgen ___.', 'wieder', ['wider']], ['Das ist der ___ meiner Schwester.', 'Freund', ['Freunt']],
];

/* ---------- Englisch ---------- */
const EN_IRR = [
  ['be', 'was/were', 'been', 'sein'], ['begin', 'began', 'begun', 'anfangen'], ['break', 'broke', 'broken', 'brechen'], ['bring', 'brought', 'brought', 'bringen'],
  ['buy', 'bought', 'bought', 'kaufen'], ['catch', 'caught', 'caught', 'fangen'], ['choose', 'chose', 'chosen', 'wählen'], ['come', 'came', 'come', 'kommen'],
  ['do', 'did', 'done', 'tun, machen'], ['drink', 'drank', 'drunk', 'trinken'], ['drive', 'drove', 'driven', 'fahren'], ['eat', 'ate', 'eaten', 'essen'],
  ['fall', 'fell', 'fallen', 'fallen'], ['feel', 'felt', 'felt', 'fühlen'], ['find', 'found', 'found', 'finden'], ['fly', 'flew', 'flown', 'fliegen'],
  ['forget', 'forgot', 'forgotten', 'vergessen'], ['give', 'gave', 'given', 'geben'], ['go', 'went', 'gone', 'gehen'], ['have', 'had', 'had', 'haben'],
  ['hear', 'heard', 'heard', 'hören'], ['keep', 'kept', 'kept', 'behalten'], ['know', 'knew', 'known', 'wissen, kennen'], ['leave', 'left', 'left', 'verlassen'],
  ['lose', 'lost', 'lost', 'verlieren'], ['make', 'made', 'made', 'machen'], ['meet', 'met', 'met', 'treffen'], ['pay', 'paid', 'paid', 'bezahlen'],
  ['put', 'put', 'put', 'legen, stellen'], ['read', 'read', 'read', 'lesen'], ['ride', 'rode', 'ridden', 'reiten, fahren'], ['run', 'ran', 'run', 'rennen'],
  ['say', 'said', 'said', 'sagen'], ['see', 'saw', 'seen', 'sehen'], ['sell', 'sold', 'sold', 'verkaufen'], ['send', 'sent', 'sent', 'schicken'],
  ['sing', 'sang', 'sung', 'singen'], ['sit', 'sat', 'sat', 'sitzen'], ['sleep', 'slept', 'slept', 'schlafen'], ['speak', 'spoke', 'spoken', 'sprechen'],
  ['stand', 'stood', 'stood', 'stehen'], ['swim', 'swam', 'swum', 'schwimmen'], ['take', 'took', 'taken', 'nehmen'], ['teach', 'taught', 'taught', 'unterrichten'],
  ['tell', 'told', 'told', 'erzählen'], ['think', 'thought', 'thought', 'denken'], ['throw', 'threw', 'thrown', 'werfen'], ['understand', 'understood', 'understood', 'verstehen'],
  ['wear', 'wore', 'worn', 'tragen (Kleidung)'], ['win', 'won', 'won', 'gewinnen'], ['write', 'wrote', 'written', 'schreiben'],
];
const EN_TENSE = [
  ['Yesterday I ___ football. (play)', 'played', ['play', 'have played', 'am playing'], 'Simple Past: „yesterday“'],
  ['She ___ to school every day. (go)', 'goes', ['go', 'is going', 'went'], 'Simple Present: „every day“, he/she/it mit -s'],
  ['Look! The children ___ in the garden. (play)', 'are playing', ['play', 'played', 'have played'], 'Present Progressive: „Look!“'],
  ['I ___ my homework. (already / finish)', 'have already finished', ['already finished', 'am already finishing', 'already finish'], 'Present Perfect: „already“'],
  ['Last summer we ___ London. (visit)', 'visited', ['have visited', 'visit', 'are visiting'], 'Simple Past: „last summer“'],
  ['He ___ to America. (never / be)', 'has never been', ['never was', 'is never', 'never be'], 'Present Perfect: „never“'],
  ['Listen! Somebody ___. (sing)', 'is singing', ['sings', 'sang', 'has sung'], 'Present Progressive: „Listen!“'],
  ['My brother usually ___ at 7. (get up)', 'gets up', ['get up', 'is getting up', 'got up'], 'Simple Present: „usually“'],
  ['We ___ TV when the phone rang. (watch)', 'were watching', ['watched', 'are watching', 'have watched'], 'Past Progressive: Handlung lief, als etwas passierte'],
  ['Look at the clouds! It ___. (rain)', 'is going to rain', ['rains', 'rained', 'has rained'], 'going-to-Future: man sieht es kommen'],
  ['I ___ here since 2020. (live)', 'have lived', ['live', 'lived', 'am living'], 'Present Perfect: „since“'],
  ['Two days ago she ___ a new bike. (buy)', 'bought', ['has bought', 'buys', 'buyed'], 'Simple Past: „ago“'],
  ['Tom ___ fish. (not like)', "doesn't like", ["don't like", 'not likes', "isn't liking"], 'Simple Present verneint: he/she/it + doesn’t'],
  ['While I ___, my sister was cooking. (read)', 'was reading', ['read', 'am reading', 'have read'], 'Past Progressive: „while“'],
  ['My parents ___. (just / arrive)', 'have just arrived', ['just arrived', 'are just arriving', 'just arrive'], 'Present Perfect: „just“'],
  ['In 2015 we ___ to Berlin. (move)', 'moved', ['have moved', 'move', 'are moving'], 'Simple Past: Zeitpunkt in der Vergangenheit'],
  ['I think it ___ cold tomorrow. (be)', 'will be', ['is', 'was', 'has been'], 'will-Future: Vermutung „I think“'],
  ['___ a whale? (you / ever / see)', 'Have you ever seen', ['Did you ever saw', 'Do you ever see', 'Are you ever seeing'], 'Present Perfect: „ever“'],
];
const EN_SIGNAL = [
  ['yesterday', 'Simple Past'], ['every day', 'Simple Present'], ['at the moment', 'Present Progressive'], ['already', 'Present Perfect'],
  ['last week', 'Simple Past'], ['while', 'Past Progressive'], ['since', 'Present Perfect'], ['usually', 'Simple Present'], ['Look!', 'Present Progressive'],
  ['two years ago', 'Simple Past'], ['never', 'Present Perfect'], ['now', 'Present Progressive'], ['often', 'Simple Present'], ['just', 'Present Perfect'],
  ['in 2010', 'Simple Past'], ['always', 'Simple Present'], ['for three years', 'Present Perfect'], ['Listen!', 'Present Progressive'],
];
const EN_TENSES = ['Simple Present', 'Present Progressive', 'Simple Past', 'Past Progressive', 'Present Perfect'];

const fq = { pick: (a) => a[Math.floor(Math.random() * a.length)], mix: (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; } };
// *Wort* im Satz hervorheben
const fqMark = (t) => { const out = []; t.split(/(\*[^*]+\*)/).forEach((p) => out.push(p.startsWith('*') ? el('mark', { class: 'fq-mark' }, p.slice(1, -1)) : p)); return out; };

const FQ_SUBJECTS = {
  deutsch: {
    title: 'Deutsch', icon: '📖', color: '#ef4444', intro: 'Grammatik und Rechtschreibung mit kleinen Spielen. Pro Runde 10 Fragen, mit Punkten und Bestenliste.',
    modes: [
      { id: 'dass', icon: '✏️', name: 'das oder dass?', sub: 'Die Klassiker-Falle', tip: 'Kannst du „dieses“, „jenes“ oder „welches“ einsetzen? Dann „das“. Sonst „dass“.',
        make: () => { const [t, a] = fq.pick(DE_DASS); return { text: t, ans: a, opts: a[0] === 'D' ? ['Das', 'Dass'] : ['das', 'dass'], info: `Richtig ist „${a}“.` }; } },
      { id: 'komma', icon: '❟', name: 'Kommas', sub: 'Welcher Satz ist richtig?',
        make: () => { const [ok, bad, why] = fq.pick(DE_KOMMA); return { text: 'Welcher Satz ist richtig geschrieben?', ans: ok, opts: fq.mix([ok, bad]), info: why, long: true }; } },
      { id: 'wortart', icon: '🔤', name: 'Wortarten', sub: 'Nomen, Verb, Adjektiv …',
        make: () => { const [t, a] = fq.pick(DE_WA); return { text: t, mark: true, pre: 'Welche Wortart ist das markierte Wort?', ans: a, opts: fq.mix([a, ...fq.mix(DE_WORTARTEN.filter((x) => x !== a)).slice(0, 3)]), info: `Das ist ein(e) ${a}.` }; } },
      { id: 'faelle', icon: '❓', name: 'Die vier Fälle', sub: 'Wer? Wessen? Wem? Wen?', tip: 'Frag nach dem markierten Teil: Wer/Was? = Nominativ · Wessen? = Genitiv · Wem? = Dativ · Wen/Was? = Akkusativ',
        make: () => { const [t, a] = fq.pick(DE_FAELLE); return { text: t, mark: true, pre: 'In welchem Fall steht der markierte Teil?', ans: a, opts: ['Nominativ', 'Genitiv', 'Dativ', 'Akkusativ'], info: `${a}: Frage „${DE_FALL_FRAGE[a]}“` }; } },
      { id: 'rs', icon: '🔍', name: 'Rechtschreibung', sub: 'Wie schreibt man das?',
        make: () => {
          if (Math.random() < 0.3) { const [t, a, w] = fq.pick(DE_RS2); return { text: t, ans: a, opts: fq.mix([a, ...w]), info: `Richtig ist „${a}“.` }; }
          const [a, w] = fq.pick(DE_RS); return { text: 'Welches Wort ist richtig geschrieben?', ans: a, opts: fq.mix([a, ...w]), info: `Richtig ist „${a}“.` };
        } },
    ],
  },
  englisch: {
    title: 'Englisch', icon: '🇬🇧', color: '#10b981', intro: 'Zeitformen und unregelmäßige Verben üben. Deine Vokabeln findest du unter Tools → Vokabeltraining.',
    modes: [
      { id: 'irr', icon: '🔁', name: 'Irregular Verbs', sub: 'go – went – gone',
        make: () => {
          const v = fq.pick(EN_IRR), past = Math.random() < 0.5;
          const ans = past ? v[1] : v[2];
          const reg = v[0].endsWith('e') ? `${v[0]}d` : `${v[0]}ed`;
          const pool = [...new Set([past ? v[2] : v[1], reg, v[0], fq.pick(EN_IRR)[past ? 1 : 2]])].filter((x) => x !== ans);
          return { text: `${past ? 'Simple Past' : 'Past Participle (3. Form)'} von „${v[0]}“ (${v[3]})?`, ans, opts: fq.mix([ans, ...fq.mix(pool).slice(0, 3)]), info: `${v[0]} – ${v[1]} – ${v[2]}` };
        } },
      { id: 'tense', icon: '⏳', name: 'Zeitformen', sub: 'Setz die richtige Form ein',
        make: () => { const [t, a, w, why] = fq.pick(EN_TENSE); return { text: t, ans: a, opts: fq.mix([a, ...w]), info: why, en: true }; } },
      { id: 'signal', icon: '🚦', name: 'Signalwörter', sub: 'Welche Zeitform passt?',
        make: () => { const [w, a] = fq.pick(EN_SIGNAL); return { text: `Signalwort „${w}“: Welche Zeitform?`, ans: a, opts: fq.mix([a, ...fq.mix(EN_TENSES.filter((x) => x !== a)).slice(0, 3)]), info: `„${w}“ → ${a}` }; } },
    ],
    extra: () => el('button', { class: 'card fq-vocab', onclick: () => openEnglishTrainer() }, el('span', { class: 'fq-mi' }, '🗂️'), el('span', { class: 'grow' }, el('b', {}, 'Vokabeln üben'), el('span', { class: 'muted small' }, 'Deine Englisch-Karteikarten, auch per Foto einscannen')), el('span', { class: 'chat-go' }, '›')),
  },
};

const FQ_ROUND = 10;
const fqs = (() => { let s = {}; try { s = JSON.parse(localStorage.getItem('schulplaner.faecher')) || {}; } catch (e) { s = {}; } return { mode: s.mode || {}, scores: s.scores || {}, grade: s.grade || {}, plays: s.plays || {}, filt: {}, run: null }; })();
function fqSave() { localStorage.setItem('schulplaner.faecher', JSON.stringify({ mode: fqs.mode, scores: fqs.scores, grade: fqs.grade, plays: fqs.plays })); }

function renderFach(subj) {
  const S = FQ_SUBJECTS[subj], box = $(`#${subj}-main`);
  if (!box) return;
  const modeId = fqs.mode[subj];
  if (!modeId) {
    box.replaceChildren(
      el('div', { class: 'card geo-intro', style: `--c:${S.color}` }, el('div', { class: 'geo-globe' }, S.icon), el('div', {}, el('h2', {}, S.title), el('p', { class: 'muted small' }, S.intro))),
      ...(S.extra ? [S.extra()] : []),
      ...fqModeList(subj, S));
    return;
  }
  const m = S.modes.find((x) => x.id === modeId);
  if (!m) { fqs.mode[subj] = null; fqs.run = null; fqSave(); renderFach(subj); return; } // altes, nicht mehr vorhandenes Spiel
  if (!fqs.run || fqs.run.subj !== subj || fqs.run.mode !== modeId) fqs.run = { subj, mode: modeId, n: 0, score: 0, right: 0, streak: 0, best: 0, missed: [], q: null, locked: false, result: null, seen: [], total: Math.min(FQ_ROUND, m.make.pool || FQ_ROUND) };
  const r = fqs.run;
  const back = () => { fqs.mode[subj] = null; fqs.run = null; fqSave(); renderFach(subj); };
  const head = el('div', { class: 'geo-head' }, el('button', { class: 'btn small-btn', onclick: back }, '‹ Alle Spiele'), el('b', { class: 'grow' }, `${m.icon} ${m.name}`),
    el('span', { class: 'geo-stats' }, el('span', { class: 'geo-pts' }, `⭐ ${r.score}`), el('span', { class: 'muted' }, ` · Frage ${Math.min(r.n + 1, r.total)}/${r.total}`),
      r.streak >= 2 ? el('span', { class: `fq-combo ${r.streak >= 5 ? 'hot' : ''}` }, `🔥 ${r.streak}er-Serie${fqMult(r.streak) > 1 ? ` · ×${fqMult(r.streak)}` : ''}`) : null),
    el('div', { class: 'fq-prog' }, el('i', { style: `width:${Math.round(100 * r.n / (r.total || 1))}%` })));
  if (r.result) { box.replaceChildren(head, fqResult(subj, m)); return; }
  if (!r.q) {
    // Jede Frage nur einmal pro Runde
    if (r.queue) { // Fehler-Training: genau die Fragen von vorhin
      if (!r.queue.length) { r.total = r.n; fqFinish(subj, m); renderFach(subj); return; }
      r.q = r.queue.shift(); r.t0 = Date.now();
    }
    let got; if (!r.q) try { got = qhPick(`fq:${subj}:${modeId}`, m.make, (x) => `${x.text}|${x.ans}`, r.seen); } catch (e) { const q = m.make(); got = { q, key: `${q.text}|${q.ans}` }; } // nie am Gedächtnis scheitern
    if (!r.q && !got) { r.total = r.n; fqFinish(subj, m); renderFach(subj); return; } // keine neuen Fragen mehr
    if (!r.q) { r.seen.push(got.key); r.q = got.q; r.t0 = Date.now(); }
  }
  const q = r.q, fb = el('div', { class: 'geo-fb' });
  const opts = el('div', { class: `geo-opts ${q.long || q.opts.length === 2 ? 'one-col' : ''}` }, q.opts.map((o) => el('button', { class: 'geo-opt', onclick: (e) => {
    if (r.locked) return; r.locked = true;
    const ok = o === q.ans; let pts = 0;
    const fast = Date.now() - r.t0 < 4000, btn = e.currentTarget;
    if (ok) {
      r.right++; r.streak++; r.best = Math.max(r.best || 0, r.streak);
      pts = Math.round((10 + Math.max(0, 5 - Math.floor((Date.now() - r.t0) / 2000))) * fqMult(r.streak)); buzz?.(8);
      const milestone = r.streak === 3 || r.streak === 5 || r.streak % 10 === 0;
      if (typeof sfx === 'function') sfx(milestone ? 'combo' : 'point');
      if (milestone && typeof confetti === 'function') confetti(r.streak >= 5 ? 50 : 24);
      fqPop(btn, `+${pts}${fast ? ' ⚡' : ''}${milestone ? ` · ${r.streak}er-Serie!` : ''}`);
    } else { if (r.streak >= 3) fqPop(btn, `Serie weg (${r.streak})`, true); r.streak = 0; buzz?.([20, 40, 20]); if (typeof sfx === 'function') sfx('nope'); (r.missed = r.missed || []).push(q); }
    r.n++; r.score += pts;
    btn.classList.add(ok ? 'ok' : 'bad');
    if (!ok) $$('.geo-opt', opts).find((b) => b.textContent === q.ans)?.classList.add('ok');
    fb.textContent = ok ? `Richtig! +${pts} ⭐ ${q.info}` : `Leider nicht. ${q.info}`;
    fb.className = `geo-fb ${ok ? 'ok' : 'bad'}`;
    setTimeout(() => { if (fqs.run !== r) return; r.q = null; r.locked = false; if (r.n >= r.total) fqFinish(subj, m); if (currentView === subj) renderFach(subj); }, ok ? 1100 : 2600);
  } }, o)));
  const banner = el('div', { class: 'geo-banner fq-banner', style: `--c:${S.color}` }, el('span', { class: 'geo-bn' }, String(Math.min(r.n + 1, r.total))),
    el('div', {}, q.pre && el('p', { class: 'fq-pre' }, q.pre), el('p', { class: `geo-qt ${q.en ? 'fq-en' : ''}` }, ...(q.mark ? fqMark(q.text) : [q.text]))));
  box.replaceChildren(head, banner, el('div', { class: 'card geo-q fq-q' }, opts, fb, m.tip && el('details', { class: 'fq-tip' }, el('summary', {}, '💡 Tipp'), el('p', { class: 'small' }, m.tip))));
}
// Spiele nach Klassenstufe: oben Chips zum Filtern, darunter die Spiele in Gruppen
const fqGradeName = (g) => (g === 'basics' ? '⭐ Basics' : `Klasse ${g}`);
function fqModeList(subj, S) {
  fqs.grade = fqs.grade || {};
  const grades = S.grades || [];
  let cur = fqs.grade[subj] ?? 'alle';
  if (cur !== 'alle' && !grades.some((g) => String(g) === String(cur))) cur = 'alle';
  const bestOf = (m) => (fqs.scores[`${subj}-${m.id}`] || [])[0];
  const stars = (sc) => (sc >= 150 ? 3 : sc >= 100 ? 2 : 1);
  const card = (m) => {
    const best = bestOf(m), key = `${subj}-${m.id}`, n = fqs.plays[key] || (best ? (fqs.scores[key] || []).length : 0);
    return el('button', { class: `card geo-mode ${best ? 'fq-done' : ''}`, onclick: () => { fqs.mode[subj] = m.id; fqs.run = null; fqSave(); renderFach(subj); } },
      el('span', { class: 'geo-mi' }, m.icon), el('b', {}, m.name), el('span', { class: 'muted small' }, m.sub),
      best ? el('span', { class: 'fq-badge done' }, '✓') : el('span', { class: 'fq-badge new' }, 'Neu'),
      best ? el('span', { class: 'fq-mstat' }, el('span', { class: 'fq-stars' }, '★'.repeat(stars(best.score)) + '☆'.repeat(3 - stars(best.score))), el('b', {}, ` ${best.score} P.`), el('span', { class: 'muted' }, ` · ${n}× gespielt`))
        : el('span', { class: 'fq-mstat muted' }, 'Noch nicht gespielt'));
  };
  // Überblick: wie viele Quizze schon gemacht, mit welchen Punkten
  const done = S.modes.filter(bestOf), sum = done.reduce((a, m) => a + bestOf(m).score, 0);
  const filt = fqs.filt[subj] || 'alle', keep = (m) => filt === 'alle' || (filt === 'offen' ? !bestOf(m) : !!bestOf(m));
  const over = el('div', { class: 'card fq-over' },
    el('div', { class: 'fq-over-top' }, el('b', {}, `📊 ${done.length} von ${S.modes.length} Quizzen gemacht`), el('span', { class: 'fq-over-sum' }, `⭐ ${sum} Punkte`)),
    el('div', { class: 'fq-prog' }, el('i', { style: `width:${Math.round(100 * done.length / (S.modes.length || 1))}%` })),
    done.length ? el('p', { class: 'muted small' }, `Dein bestes Quiz: ${(() => { const b = [...done].sort((x, y) => bestOf(y).score - bestOf(x).score)[0]; return `${b.icon} ${b.name} (${bestOf(b).score} P.)`; })()}`) : el('p', { class: 'muted small' }, 'Spiel dein erstes Quiz, dann siehst du hier deinen Fortschritt.'),
    el('div', { class: 'fq-filt' }, [['alle', 'Alle'], ['offen', `Noch offen (${S.modes.length - done.length})`], ['gemacht', `Gemacht (${done.length})`]].map(([k, t]) =>
      el('button', { class: filt === k ? 'active' : '', onclick: () => { fqs.filt[subj] = k; renderFach(subj); } }, t))));
  if (!grades.length) return [over, el('div', { class: 'geo-modes' }, S.modes.filter(keep).map(card))];
  const chips = el('div', { class: 'fq-grades', role: 'tablist', 'aria-label': 'Klassenstufe' }, ['alle', ...grades].map((g) => el('button', {
    class: String(g) === String(cur) ? 'active' : '', role: 'tab', 'aria-selected': String(g) === String(cur) ? 'true' : 'false',
    onclick: () => { fqs.grade[subj] = g; fqSave(); renderFach(subj); },
  }, g === 'alle' ? 'Alle' : g === 'basics' ? '⭐ Basics' : `${g}.`)));
  const show = cur === 'alle' ? grades : [cur];
  return [over, el('p', { class: 'fq-grade-hint muted small' }, 'Deine Klassenstufe:'), chips, ...show.flatMap((g) => {
    const ms = S.modes.filter((m) => String(m.g) === String(g) && keep(m));
    return ms.length ? [el('h2', { class: 'geo-grp' }, fqGradeName(g)), el('div', { class: 'geo-modes' }, ms.map(card))] : [];
  })];
}
// Serien-Multiplikator: ab 3 richtig in Folge ×1,5, ab 5 ×2, ab 8 ×3
const fqMult = (s) => (s >= 8 ? 3 : s >= 5 ? 2 : s >= 3 ? 1.5 : 1);
function fqPop(btn, txt, bad) {
  const b = btn.getBoundingClientRect(), p = el('div', { class: `fq-pop ${bad ? 'bad' : ''}` }, txt);
  p.style.left = `${b.left + b.width / 2}px`; p.style.top = `${b.top}px`;
  document.body.append(p); setTimeout(() => p.remove(), 1200);
}
function fqFinish(subj, m) {
  const r = fqs.run, key = `${subj}-${m.id}`;
  if (!r.queue && r.right === r.total && r.total >= 5) { r.score += 30; r.perfectRound = true; } // alles richtig: Bonus
  const list = (fqs.scores[key] = fqs.scores[key] || []);
  const record = !r.queue && (!list.length || r.score > list[0].score);
  if (!r.queue) { fqs.plays[key] = (fqs.plays[key] || 0) + 1; list.push({ score: r.score, right: r.right, date: todayIso() }); list.sort((a, b) => b.score - a.score); list.splice(5); fqSave(); }
  r.result = { record, clsState: 'none', cls: null };
  if (typeof earn === 'function') setTimeout(() => earn(r.score >= 120 ? 6 : r.score >= 80 ? 4 : 2, `${FQ_SUBJECTS[subj].title}: ${r.score} Punkte`, null), 400);
  if (record) setTimeout(() => confetti?.(80), 300);
  if (typeof earnTrophy === 'function') r.result.trophies = earnTrophy(r.right >= 9 && r.score >= 120 ? 3 : r.right >= 7 ? 2 : r.right >= 5 ? 1 : 0, FQ_SUBJECTS[subj].title);
  if (!r.queue && typeof worldBoard === 'function') worldBoard(key, r.score, r.result, () => { if (currentView === subj && fqs.run?.result) renderFach(subj); });
}
function fqResult(subj, m) {
  const r = fqs.run, res = r.result, list = fqs.scores[`${subj}-${m.id}`] || [];
  const rank = (items, me) => el('ol', { class: 'rank-list' }, items.map((x, i) => el('li', { class: me(x) ? 'me' : '' }, el('span', { class: 'rank-pos' }, ['🥇', '🥈', '🥉'][i] || `${i + 1}.`), el('span', { class: 'grow' }, x.name || formatDate(x.date, false)), el('b', {}, `${x.best ?? x.score} P.`))));
  return el('div', { class: 'geo-result' },
    el('div', { class: 'card geo-res-main' }, el('div', { class: 'geo-globe' }, res.record ? '🏆' : FQ_SUBJECTS[subj].icon),
      el('p', { class: 'muted small' }, `${m.icon} ${m.name} · Runde fertig`),
      el('div', { class: 'geo-res-score' }, String(r.score), el('span', {}, ' Punkte')),
      el('p', {}, `${r.right} von ${r.total || FQ_ROUND} richtig`, res.record ? el('b', { class: 'geo-rec' }, ' · Neuer Rekord!') : ''),
      r.perfectRound ? el('p', { class: 'fq-perfect' }, '💯 Alles richtig! +30 Bonus') : null,
      (r.best || 0) >= 3 ? el('p', { class: 'muted small' }, `🔥 Längste Serie: ${r.best} richtig hintereinander`) : null,
      res.trophies ? el('p', { class: 'fq-troph' }, `+${res.trophies} 🏆 für die Spiele-Ecke`) : el('p', { class: 'muted small' }, 'Ab 5 richtigen Antworten gibt es 🏆 für die Spiele-Ecke.'),
      el('div', { class: 'row gap wrap geo-res-btns' },
        (r.missed || []).length ? el('button', { class: 'btn primary', onclick: () => {
          const miss = r.missed.map((q) => ({ ...q, opts: [...q.opts].sort(() => Math.random() - 0.5) }));
          fqs.run = { subj, mode: m.id, n: 0, score: 0, right: 0, streak: 0, best: 0, missed: [], q: null, locked: false, result: null, seen: [], queue: miss, total: miss.length }; renderFach(subj);
        } }, `🎯 Meine ${r.missed.length} Fehler üben`) : null,
        el('button', { class: `btn ${(r.missed || []).length ? '' : 'primary'}`, onclick: () => { fqs.run = null; renderFach(subj); } }, '↻ Nochmal spielen'),
        el('button', { class: 'btn', onclick: () => { fqs.mode[subj] = null; fqs.run = null; fqSave(); renderFach(subj); } }, 'Andere Spiele'))),
    (r.missed || []).length ? el('div', { class: 'card fq-review' }, el('h2', {}, '📝 Das merkst du dir'),
      ...r.missed.map((q) => el('div', { class: 'fq-rv' }, el('p', { class: 'small' }, q.pre ? `${q.pre} ` : '', el('b', {}, String(q.text).replace(/\*/g, ''))), el('p', { class: 'small' }, '✅ ', el('b', {}, q.ans), q.info ? el('span', { class: 'muted' }, ` · ${q.info}`) : null)))) : null,
    el('div', { class: 'card' }, el('h2', {}, '⭐ Deine Bestenliste'), rank(list, (x) => x.score === r.score && x.date === todayIso())),
    r.queue ? null : worldBoardCard(res));
}
// in die App einhängen
(() => {
  if (typeof render !== 'function') return;
  const orig = render;
  render = function (...a) { const res = orig.apply(this, a); if ((typeof FQ_SUBJECTS !== 'undefined' && FQ_SUBJECTS[currentView]) && !fqs.run?.locked) renderFach(currentView); return res; };
})();
