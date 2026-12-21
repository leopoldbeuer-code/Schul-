/* Fächer 6: mehr Themen für Politik & Wirtschaft, Informatik, Chemie, Französisch, Spanisch, Latein, Kunst und Sport */
'use strict';

const F6_Q = {
  politik: {
    grundrechte: [
      ['In welchem Artikel des Grundgesetzes steht „Die Würde des Menschen ist unantastbar“?', 'Artikel 1', ['Artikel 5', 'Artikel 20', 'Artikel 146'], 'Er ist der wichtigste Satz des Grundgesetzes.'],
      ['Welches Grundrecht schützt Artikel 5?', 'Meinungs- und Pressefreiheit', ['Religionsfreiheit', 'Berufsfreiheit', 'Briefgeheimnis'], 'Auch Kunst und Wissenschaft sind dort frei.'],
      ['Was garantiert Artikel 3?', 'Gleichheit vor dem Gesetz', ['Recht auf Arbeit', 'Wahlpflicht', 'Freie Schulwahl'], 'Niemand darf wegen Geschlecht, Herkunft oder Glauben benachteiligt werden.'],
      ['Seit wann gilt das Grundgesetz?', '1949', ['1919', '1990', '1871'], 'Am 23. Mai 1949 trat es in Kraft.'],
      ['Kann man die Grundrechte einfach abschaffen?', 'Nein, der Kern ist durch die Ewigkeitsklausel geschützt', ['Ja, mit einfacher Mehrheit', 'Ja, durch den Bundespräsidenten', 'Ja, per Volksabstimmung im Internet'], 'Artikel 79 Absatz 3 schützt Würde, Demokratie und Rechtsstaat.'],
      ['Welches Recht schützt Artikel 8?', 'Versammlungsfreiheit', ['Asylrecht', 'Eigentum', 'Freizügigkeit'], 'Friedlich und ohne Waffen darf man demonstrieren.'],
      ['Wer kann sich beim Bundesverfassungsgericht beschweren, wenn seine Grundrechte verletzt sind?', 'Jeder Mensch', ['Nur Politiker', 'Nur Anwälte', 'Nur Volljährige'], 'Das nennt man Verfassungsbeschwerde.'],
      ['Was bedeutet „Rechtsstaat“?', 'Auch der Staat muss sich an Gesetze halten', ['Der Staat macht, was er will', 'Nur Richter dürfen wählen', 'Es gibt keine Polizei'], 'Gerichte können den Staat kontrollieren.'],
    ],
    wahlen: [
      ['Ab welchem Alter darf man bei der Bundestagswahl wählen?', '18', ['16', '14', '21'], 'Bei manchen Landtags- und Kommunalwahlen schon ab 16.'],
      ['Wie viele Stimmen hat man bei der Bundestagswahl?', 'Zwei', ['Eine', 'Drei', 'Fünf'], 'Erststimme für eine Person, Zweitstimme für eine Partei.'],
      ['Welche Stimme ist für die Sitzverteilung am wichtigsten?', 'Die Zweitstimme', ['Die Erststimme', 'Beide gleich', 'Keine'], 'Sie bestimmt, wie viele Sitze eine Partei bekommt.'],
      ['Was ist die Fünf-Prozent-Hürde?', 'Parteien brauchen mindestens 5 % der Zweitstimmen für den Bundestag', ['Man muss 5 € zahlen, um zu wählen', '5 % dürfen nicht wählen', 'Nur 5 Parteien dürfen antreten'], 'Ausnahmen gibt es mit genügend Direktmandaten.'],
      ['Was bedeutet „geheime Wahl“?', 'Niemand darf sehen, wen du wählst', ['Die Wahl findet nachts statt', 'Die Ergebnisse bleiben geheim', 'Nur Geheimagenten wählen'], 'Darum gibt es Wahlkabinen.'],
      ['Alle wie viele Jahre wird der Bundestag gewählt (normalerweise)?', '4', ['2', '5', '6'], 'Das nennt man Legislaturperiode.'],
      ['Wer wählt den Bundeskanzler?', 'Der Bundestag', ['Das Volk direkt', 'Der Bundesrat', 'Der Bundespräsident allein'], 'Der Bundespräsident schlägt vor, der Bundestag wählt.'],
      ['Was ist eine Koalition?', 'Ein Bündnis von Parteien, die zusammen regieren', ['Eine Wahlurne', 'Ein Gericht', 'Eine Steuer'], 'Meist braucht eine Regierung die Mehrheit der Sitze.'],
    ],
    geld: [
      ['Was ist ein Budget?', 'Ein Plan, wie viel Geld man wofür ausgibt', ['Ein Sparschwein', 'Eine Kreditkarte', 'Ein Kontoauszug'], 'Einnahmen und Ausgaben aufschreiben hilft.'],
      ['Was bedeutet „Taschengeldparagraf“?', 'Kinder dürfen mit ihrem Taschengeld kleine Käufe allein machen', ['Eltern müssen 100 € zahlen', 'Kinder dürfen alles kaufen', 'Taschengeld ist verboten'], 'Paragraf 110 im BGB.'],
      ['Was sind Zinsen?', 'Geld, das man fürs Leihen bezahlt oder fürs Sparen bekommt', ['Eine Münzsorte', 'Gebühren für Bargeld', 'Steuern auf Essen'], 'Bei Schulden zahlt man Zinsen.'],
      ['Warum zeigt Werbung oft glückliche Menschen?', 'Damit man das Produkt mit guten Gefühlen verbindet', ['Weil es Pflicht ist', 'Damit es billiger wird', 'Zufall'], 'Werbung will Wünsche wecken.'],
      ['Was ist ein Abo-Falle?', 'Ein Vertrag, der sich unbemerkt immer wieder verlängert und kostet', ['Ein kostenloses Geschenk', 'Eine Zeitschrift', 'Ein Sparkonto'], 'In Apps und Spielen genau hinschauen!'],
      ['Was ist der Unterschied zwischen Bedürfnis und Wunsch?', 'Bedürfnisse braucht man zum Leben, Wünsche wären schön', ['Es gibt keinen', 'Wünsche sind teurer', 'Bedürfnisse kosten nichts'], 'Essen ist ein Bedürfnis, eine neue Konsole ein Wunsch.'],
      ['Was passiert bei Inflation?', 'Die Preise steigen, das Geld ist weniger wert', ['Die Preise fallen', 'Es gibt mehr Feiertage', 'Die Löhne verdoppeln sich'], 'Die EZB versucht, sie bei etwa 2 % zu halten.'],
      ['Was ist eine Girokarte (EC-Karte) vor allem?', 'Eine Karte, mit der man vom eigenen Konto bezahlt', ['Ein Kredit von der Bank', 'Ein Gutschein', 'Ein Ausweis'], 'Das Geld wird direkt abgebucht.'],
    ],
    beruf: [
      ['Was ist eine duale Ausbildung?', 'Lernen im Betrieb und in der Berufsschule', ['Zwei Studiengänge gleichzeitig', 'Arbeiten ohne Lohn', 'Nur Schule'], 'Typisch für Deutschland.'],
      ['Was ist der Mindestlohn?', 'Der niedrigste erlaubte Stundenlohn', ['Das Taschengeld', 'Der Lohn von Ministern', 'Eine Steuer'], 'Er wird regelmäßig angepasst.'],
      ['Was macht eine Gewerkschaft?', 'Sie vertritt die Interessen von Arbeitnehmern', ['Sie baut Straßen', 'Sie druckt Geld', 'Sie stellt Lehrer ein'], 'Sie verhandelt z. B. über Löhne.'],
      ['Was steht im Arbeitsvertrag?', 'Lohn, Arbeitszeit, Urlaub und Aufgaben', ['Nur der Name', 'Die Schulnoten', 'Das Lieblingsessen'], 'Er regelt Rechte und Pflichten.'],
      ['Ab wann dürfen Jugendliche in Deutschland meist regelmäßig jobben (leichte Arbeit)?', 'ab 13 mit Erlaubnis der Eltern', ['ab 8', 'ab 18', 'gar nicht'], 'Das Jugendarbeitsschutzgesetz begrenzt die Stunden.'],
      ['Was ist ein Praktikum?', 'Für eine Zeit in einem Beruf mitarbeiten und ihn kennenlernen', ['Eine Prüfung', 'Ein Urlaub', 'Eine Strafe'], 'Hilft bei der Berufswahl.'],
      ['Was zahlt man von seinem Lohn ab?', 'Steuern und Sozialversicherung', ['Nichts', 'Nur Miete', 'Nur Handykosten'], 'Brutto minus Abzüge ergibt netto.'],
      ['Was bedeutet „Fachkräftemangel“?', 'Es fehlen gut ausgebildete Leute', ['Es gibt zu viele Arbeitsplätze für Roboter', 'Alle sind arbeitslos', 'Schulen schließen'], 'Besonders in Pflege und Handwerk.'],
    ],
    umwelt: [
      ['Was bedeutet Nachhaltigkeit?', 'So leben, dass auch spätere Generationen gut leben können', ['Möglichst viel kaufen', 'Nur Bio essen', 'Nie reisen'], 'Ökologie, Wirtschaft und Soziales zusammen denken.'],
      ['Welches Gas trägt am meisten zum menschengemachten Treibhauseffekt bei?', 'Kohlendioxid (CO₂)', ['Sauerstoff', 'Stickstoff', 'Helium'], 'Entsteht beim Verbrennen von Kohle, Öl und Gas.'],
      ['Was wurde 2015 in Paris beschlossen?', 'Die Erderwärmung deutlich unter 2 °C zu halten', ['Kein Auto mehr fahren', 'Alle Flüge verbieten', 'Die Atomkraft weltweit ausbauen'], 'Das Pariser Klimaabkommen.'],
      ['Was ist ein CO₂-Fußabdruck?', 'Wie viel Treibhausgas durch das eigene Leben entsteht', ['Ein Abdruck im Sand', 'Eine Schuhgröße', 'Eine Steuer auf Schuhe'], 'Ernährung, Verkehr und Heizung zählen viel.'],
      ['Welche Energie ist erneuerbar?', 'Windenergie', ['Kohle', 'Erdgas', 'Erdöl'], 'Auch Sonne, Wasser und Biomasse.'],
      ['Was bedeutet „Fair Trade“?', 'Produzenten bekommen faire Preise und Arbeitsbedingungen', ['Alles ist gratis', 'Nur Tauschhandel', 'Kein Plastik'], 'Zum Beispiel bei Kakao, Kaffee und Bananen.'],
      ['Was ist Mikroplastik?', 'Winzige Plastikteilchen in Umwelt und Meer', ['Ein kleines Spielzeug', 'Eine Plastiktüte', 'Ein Recyclinghof'], 'Es entsteht auch durch Reifenabrieb und Kleidung.'],
      ['Welcher Müll kommt in die gelbe Tonne?', 'Verpackungen aus Plastik und Metall', ['Essensreste', 'Papier', 'Glasflaschen'], 'Glas kommt in den Glascontainer.'],
    ],
    menschen: [
      ['Wann wurde die Allgemeine Erklärung der Menschenrechte verkündet?', '1948', ['1789', '1990', '2001'], 'Von den Vereinten Nationen in Paris.'],
      ['Wie viele Mitgliedsstaaten haben die Vereinten Nationen (ungefähr)?', '193', ['50', '27', '300'], 'Fast alle Länder der Welt.'],
      ['Was macht UNICEF?', 'Sich für die Rechte von Kindern einsetzen', ['Fußball organisieren', 'Kriege führen', 'Geld drucken'], 'Das Kinderhilfswerk der UN.'],
      ['Was ist ein Flüchtling laut Genfer Konvention?', 'Ein Mensch, der wegen Verfolgung sein Land verlassen musste', ['Ein Tourist', 'Ein Austauschschüler', 'Jemand, der umzieht, weil er will'], 'Er hat Anspruch auf Schutz.'],
      ['Wo sitzt der UN-Sicherheitsrat?', 'In New York', ['In Genf', 'In Berlin', 'In Brüssel'], 'Er hat 5 ständige Mitglieder.'],
      ['Was bedeutet „Diskriminierung“?', 'Menschen ungerecht schlechter behandeln', ['Menschen loben', 'Menschen zählen', 'Menschen helfen'], 'Zum Beispiel wegen Herkunft oder Geschlecht.'],
      ['Welche Organisation setzt sich weltweit für Gefangene aus Gewissensgründen ein?', 'Amnesty International', ['FIFA', 'NATO', 'OPEC'], 'Gegründet 1961.'],
      ['Was steht in der UN-Kinderrechtskonvention?', 'Kinder haben Rechte auf Schutz, Bildung und Mitbestimmung', ['Kinder dürfen Auto fahren', 'Kinder müssen arbeiten', 'Kinder dürfen nicht spielen'], 'Fast alle Staaten haben sie unterschrieben.'],
    ],
  },
  informatik: {
    ki2: [
      ['Woran „lernt“ eine KI?', 'An vielen Beispieldaten', ['An Träumen', 'An Strom allein', 'Gar nicht'], 'Je besser die Daten, desto besser das Ergebnis.'],
      ['Was ist ein Chatbot?', 'Ein Programm, das sich wie im Gespräch unterhält', ['Ein Roboter mit Rädern', 'Ein Virus', 'Eine Tastatur'], 'Er kann sich irren, also Fakten prüfen!'],
      ['Warum sollte man KI-Antworten prüfen?', 'Weil KI auch überzeugend klingende Fehler machen kann', ['Weil KI immer lügt', 'Weil es Pflicht ist', 'Muss man nicht'], 'Man nennt solche Fehler manchmal „Halluzinationen“.'],
      ['Was ist ein Deepfake?', 'Ein künstlich erzeugtes, täuschend echtes Bild oder Video', ['Ein tiefer See', 'Ein Passwort', 'Ein Computerspiel'], 'Immer fragen: Woher kommt das?'],
      ['Was bedeutet „Bias“ bei KI?', 'Verzerrung durch einseitige Trainingsdaten', ['Ein schneller Prozessor', 'Ein Bildformat', 'Eine Programmiersprache'], 'Dann behandelt die KI manche Gruppen unfair.'],
      ['Was erkennt eine Bilderkennungs-KI?', 'Muster in Bildern, z. B. Katzen oder Gesichter', ['Gedanken', 'Gerüche', 'Die Zukunft'], 'Sie lernt aus vielen markierten Bildern.'],
    ],
    web: [
      ['Wofür steht HTML?', 'HyperText Markup Language', ['High Tech Modern Language', 'Home Tool Making Language', 'Hyper Transfer Mail Link'], 'Damit beschreibt man den Aufbau von Webseiten.'],
      ['Was macht CSS?', 'Es gestaltet das Aussehen einer Webseite', ['Es speichert Passwörter', 'Es druckt Seiten', 'Es ist ein Virus'], 'Farben, Schriften, Abstände.'],
      ['Was bedeutet das Schloss im Browser bei https?', 'Die Verbindung ist verschlüsselt', ['Die Seite ist immer seriös', 'Die Seite ist kostenpflichtig', 'Die Seite ist gesperrt'], 'Auch Betrüger können https nutzen!'],
      ['Was ist ein Cookie im Internet?', 'Eine kleine Datei, die sich Einstellungen merkt', ['Ein Keks für den PC', 'Ein Virus', 'Ein Bildschirmschoner'], 'Manche Cookies verfolgen dich über Seiten hinweg.'],
      ['Was ist eine URL?', 'Die Adresse einer Webseite', ['Ein Passwort', 'Ein Kabel', 'Ein Programm'], 'z. B. https://beispiel.de/seite'],
      ['Wofür benutzt man JavaScript auf Webseiten?', 'Für Interaktion, z. B. Spiele und Menüs', ['Für Kaffee', 'Nur für Bilder', 'Zum Drucken'], 'Diese App ist auch mit JavaScript gebaut!'],
    ],
  },
  chemie: {
    alltag2: [
      ['Warum rostet Eisen?', 'Es reagiert mit Sauerstoff und Wasser', ['Es wird alt', 'Durch Licht', 'Durch Kälte'], 'Rost ist Eisenoxid.'],
      ['Was passiert beim Verbrennen?', 'Ein Stoff reagiert mit Sauerstoff, es entsteht Wärme', ['Stoffe verschwinden spurlos', 'Es wird kälter', 'Wasser wird zu Eis'], 'Es braucht Brennstoff, Sauerstoff und Zündtemperatur.'],
      ['Warum löst sich Zucker in warmem Tee schneller?', 'Die Teilchen bewegen sich schneller', ['Warmer Tee ist süßer', 'Zucker schmilzt bei 40 °C', 'Weil Tee grün ist'], 'Wärme beschleunigt das Lösen.'],
      ['Was ist Backpulver chemisch vor allem?', 'Natron (Natriumhydrogencarbonat) mit einer Säure', ['Salz', 'Mehl', 'Zucker'], 'Beim Backen entsteht CO₂, der Teig geht auf.'],
      ['Was löscht man NIE mit Wasser?', 'Brennendes Fett', ['Brennendes Papier', 'Ein Lagerfeuer', 'Glühende Kohle'], 'Fettbrand: Deckel drauf, das Wasser würde explodieren.'],
      ['Woraus besteht Kochsalz?', 'Natriumchlorid (NaCl)', ['Kohlenstoff', 'Calciumcarbonat', 'Zucker'], 'Ein Ionengitter aus Na⁺ und Cl⁻.'],
      ['Was zeigt Rotkohlsaft an?', 'Ob etwas sauer oder basisch ist', ['Die Temperatur', 'Wie viel Zucker drin ist', 'Ob etwas giftig ist'], 'Er färbt sich rot bei Säuren, grün bei Basen.'],
      ['Warum zischt Brausepulver im Wasser?', 'Es entsteht Kohlendioxid-Gas', ['Es kocht', 'Es friert', 'Es wird radioaktiv'], 'Säure und Natron reagieren miteinander.'],
    ],
  },
  franzoesisch: {
    familie: [
      ['Was heißt „la mère“?', 'die Mutter', ['das Meer', 'die Tante', 'die Schwester'], 'la mer = das Meer.'],
      ['Wie heißt „der Bruder“?', 'le frère', ['le père', 'le fils', 'l’oncle'], 'le père = der Vater.'],
      ['Was heißt „les grands-parents“?', 'die Großeltern', ['die Eltern', 'die Erwachsenen', 'die Cousins'], 'grand-mère, grand-père.'],
      ['Wie sagt man „Ich habe eine Schwester“?', 'J’ai une sœur', ['Je suis une sœur', 'J’ai un sœur', 'Je sœur'], 'sœur ist weiblich: une.'],
      ['Was heißt „mon ami“?', 'mein Freund', ['mein Feind', 'meine Mutter', 'mein Haus'], 'mon amie = meine Freundin.'],
      ['Wie sagt man „Er ist groß“?', 'Il est grand', ['Il a grand', 'Elle est grande', 'Il fait grand'], 'Weiblich: elle est grande.'],
      ['Was heißt „les cheveux“?', 'die Haare', ['die Pferde', 'die Augen', 'die Hände'], 'les chevaux = die Pferde!'],
      ['Wie heißt „das Kind“?', 'l’enfant', ['l’homme', 'la femme', 'le bébé'], 'Plural: les enfants.'],
    ],
  },
  spanisch: {
    alltag: [
      ['Was heißt „¿Dónde está el baño?“', 'Wo ist die Toilette?', ['Wann fährt der Bus?', 'Was kostet das?', 'Wie spät ist es?'], 'Sehr nützlich auf Reisen!'],
      ['Wie bestellt man höflich?', 'Quisiera un agua, por favor', ['Dame agua', 'Agua ya', 'Tengo agua'], 'quisiera = ich hätte gern.'],
      ['Was heißt „la cuenta“?', 'die Rechnung', ['das Konto', 'die Zahl', 'die Geschichte'], '¡La cuenta, por favor!'],
      ['Welcher Tag ist „jueves“?', 'Donnerstag', ['Dienstag', 'Mittwoch', 'Freitag'], 'lunes, martes, miércoles, jueves, viernes, sábado, domingo.'],
      ['Was heißt „hace calor“?', 'Es ist heiß', ['Es regnet', 'Es ist kalt', 'Es ist windig'], 'hace frío = es ist kalt.'],
      ['Wie sagt man „rechts“?', 'a la derecha', ['a la izquierda', 'todo recto', 'detrás'], 'izquierda = links.'],
      ['Was heißt „el desayuno“?', 'das Frühstück', ['das Mittagessen', 'das Abendessen', 'der Nachtisch'], 'comida = Mittagessen, cena = Abendessen.'],
      ['Wie fragt man nach dem Preis?', '¿Cuánto cuesta?', ['¿Qué hora es?', '¿Cómo estás?', '¿Dónde vives?'], 'cuesta von costar = kosten.'],
    ],
  },
  latein: {
    lehnwoerter: [
      ['Von welchem lateinischen Wort kommt „Fenster“?', 'fenestra', ['ferrum', 'finis', 'fenum'], 'Die Römer brachten Glasfenster nach Germanien.'],
      ['Woher kommt das Wort „Mauer“?', 'murus', ['mare', 'mora', 'mus'], 'Steinbau lernten die Germanen von den Römern.'],
      ['Was steckt in „Computer“?', 'computare = berechnen', ['cum = mit', 'pater = Vater', 'puer = Junge'], 'Über das Englische zu uns gekommen.'],
      ['Woher kommt „Mobil“?', 'mobilis = beweglich', ['mons = Berg', 'mors = Tod', 'mos = Sitte'], 'Mobiltelefon = bewegliches Telefon.'],
      ['Was bedeutet „Video“ auf Latein?', 'ich sehe', ['ich höre', 'ich spiele', 'ich lerne'], 'Von videre.'],
      ['Woher kommt „Wein“?', 'vinum', ['ventus', 'via', 'vita'], 'Die Römer pflanzten Wein an Rhein und Mosel.'],
      ['Was bedeutet „Audio“?', 'ich höre', ['ich sehe', 'ich gehe', 'ich sage'], 'Von audire.'],
      ['Woher kommt „Schule“?', 'schola', ['scala', 'sol', 'scribere'], 'Ursprünglich griechisch: scholē = Muße.'],
    ],
  },
  kunst: {
    architektur: [
      ['Woran erkennt man gotische Kirchen?', 'Spitzbögen, hohe Fenster, Strebewerk', ['Rundbögen und dicke Mauern', 'Glasfassaden aus Stahl', 'Flache Dächer'], 'Zum Beispiel der Kölner Dom.'],
      ['Welcher Stil hat Rundbögen und dicke Mauern?', 'Romanik', ['Gotik', 'Barock', 'Bauhaus'], 'Etwa 1000 bis 1250.'],
      ['Wofür steht das Bauhaus?', 'Schlichte, funktionale Formen', ['Viel Gold und Schnörkel', 'Burgen', 'Pyramiden'], 'Gegründet 1919 in Weimar.'],
      ['Wer entwarf die Sagrada Família?', 'Antoni Gaudí', ['Le Corbusier', 'Zaha Hadid', 'Gustave Eiffel'], 'Sie ist seit 1882 im Bau.'],
      ['Was ist typisch für Barock-Bauten?', 'Prunk, Kuppeln, geschwungene Formen', ['Kahle Betonwände', 'Holzhütten', 'Nur Glas'], 'z. B. Schloss Versailles.'],
      ['Was ist eine Säule mit Schnecken am Kapitell?', 'ionische Säule', ['dorische Säule', 'korinthische Säule', 'Betonpfeiler'], 'Korinthisch hat Akanthusblätter.'],
    ],
  },
  sport: {
    olympia: [
      ['Wo fanden die Olympischen Spiele der Antike statt?', 'Olympia in Griechenland', ['Rom', 'Athen in der Neuzeit', 'Sparta'], 'Zu Ehren des Zeus.'],
      ['In welchem Jahr gab es die ersten modernen Olympischen Spiele?', '1896', ['1900', '1936', '1776'], 'In Athen.'],
      ['Wofür stehen die Farben der Olympischen Ringe?', 'Alle Flaggen der Welt enthalten mindestens eine davon', ['Die Jahreszeiten', 'Die Medaillen', 'Die Sportarten'], 'Mit Weiß als Hintergrund.'],
      ['Was sind die Paralympics?', 'Olympische Spiele für Sportler mit Behinderung', ['Spiele für Senioren', 'Spiele im Winter', 'Spiele für Schulen'], 'Sie finden kurz nach Olympia statt.'],
      ['Welche Disziplin gehört zum Zehnkampf?', 'Stabhochsprung', ['Schwimmen', 'Radfahren', 'Turnen am Reck'], 'Zehn Disziplinen an zwei Tagen.'],
      ['Wer entzündet das olympische Feuer?', 'Es wird in Olympia mit einem Hohlspiegel entzündet', ['Der Bundeskanzler', 'Ein Blitz', 'Ein Feuerzeug des Siegers'], 'Dann reist es per Fackellauf.'],
    ],
  },
};
const F6_MODES = {
  politik: [[8, 'grundrechte', '📜', 'Grundrechte', 'Würde, Freiheit, Gleichheit'], [8, 'wahlen', '🗳️', 'Wahlen in Deutschland', 'Erst- und Zweitstimme'], [6, 'geld', '💰', 'Geld und Konsum', 'Taschengeld, Werbung, Abos'], [9, 'beruf', '🧰', 'Arbeit und Beruf', 'Ausbildung, Lohn, Rechte'], [7, 'umwelt', '🌱', 'Umwelt und Klima', 'Nachhaltigkeit, CO₂, Müll'], [10, 'menschen', '🤝', 'Menschenrechte und UN', 'Kinderrechte, Flucht, UN']],
  informatik: [[9, 'ki2', '🧠', 'KI im Alltag', 'Chatbots, Deepfakes, Bias'], [7, 'web', '🌐', 'Webseiten', 'HTML, CSS, https']],
  chemie: [[7, 'alltag2', '🧂', 'Chemie im Alltag', 'Rost, Feuer, Backpulver']],
  franzoesisch: [[6, 'familie', '👨‍👩‍👧', 'Familie und Freunde', 'mère, frère, ami']],
  spanisch: [[7, 'alltag', '🛍️', 'Im Alltag', 'Bestellen, Weg, Wetter']],
  latein: [[7, 'lehnwoerter', '🔗', 'Latein im Deutschen', 'Fenster, Mauer, Video']],
  kunst: [[8, 'architektur', '🏰', 'Architektur', 'Romanik, Gotik, Bauhaus']],
  sport: [[6, 'olympia', '🏅', 'Olympia', 'Antike, Ringe, Paralympics']],
};
(function f6Add() {
  if (typeof FQ_SUBJECTS === 'undefined' || typeof lsGap !== 'function') return;
  for (const [subj, list] of Object.entries(F6_MODES)) {
    const S = FQ_SUBJECTS[subj]; if (!S) continue;
    for (const [g, id, icon, name, sub] of list) {
      if (S.modes.some((m) => m.id === id)) continue;
      const f = lsGap(F6_Q[subj][id]);
      S.modes.push({ g, id, icon, name, sub, make: Object.assign(() => { const q = f(); if (q.opts.some((o) => o.length > 34)) q.long = true; return q; }, { pool: f.pool }) });
      if (S.grades && S.grades.length && !S.grades.includes(g)) { S.grades.push(g); S.grades.sort((a, b) => (a === 'basics' ? -1 : b === 'basics' ? 1 : a - b)); }
    }
  }
})();
