/* Fächer 4: Informatik und Politik & Wirtschaft (Quiz nach Klassenstufe und Labore) */

const IF_Q = {
  computer: [
    ['Was ist Hardware?', 'Die Geräte und Bauteile, die man anfassen kann', ['Die Programme auf dem Computer', 'Das Internet', 'Die Daten'], 'Software sind die Programme.'],
    ['Was ist das „Gehirn“ des Computers?', 'Der Prozessor (CPU)', ['Die Festplatte', 'Der Bildschirm', 'Die Maus'], 'Er führt die Befehle aus.'],
    ['Was passiert mit dem Inhalt des Arbeitsspeichers (RAM), wenn man den Computer ausschaltet?', 'Er geht verloren', ['Er wird gedruckt', 'Er bleibt immer erhalten', 'Er wird ins Internet geladen'], 'Dauerhaft speichern Festplatte oder SSD.'],
    ['Welches Gerät ist ein Eingabegerät?', 'Tastatur', ['Drucker', 'Bildschirm', 'Lautsprecher'], 'Ausgabegeräte zeigen oder geben etwas aus.'],
    ['Was ist ein Betriebssystem?', 'Die Grundsoftware, die den Computer steuert', ['Ein Spiel', 'Ein Kabel', 'Ein Virus'], 'Beispiele: Windows, macOS, Android, Linux.'],
    ['Was bedeutet EVA-Prinzip?', 'Eingabe, Verarbeitung, Ausgabe', ['Erst, Vorher, Anschließend', 'Energie, Volt, Ampere', 'Einschalten, Verbinden, Ausschalten'], 'So arbeitet jeder Computer.'],
    ['Was ist eine App?', 'Ein Anwendungsprogramm', ['Ein Bauteil', 'Ein Kabel', 'Ein Speicherchip'], 'App kommt von „Application“.'],
    ['Welche Speichergröße ist am größten?', '1 Terabyte', ['1 Gigabyte', '1 Megabyte', '1 Kilobyte'], 'KB < MB < GB < TB.'],
  ],
  internet: [
    ['Was ist ein sicheres Passwort?', 'Lang, mit Zahlen, Sonderzeichen, groß und klein', ['Dein Name', '123456', 'Dein Geburtstag'], 'Für jeden Dienst ein eigenes Passwort!'],
    ['Was ist Phishing?', 'Gefälschte Nachrichten, die an deine Daten wollen', ['Angeln im Internet', 'Ein Spiel', 'Ein Virenschutz'], 'Nie auf verdächtige Links klicken.'],
    ['Was solltest du im Internet nicht veröffentlichen?', 'Adresse, Telefonnummer und Passwörter', ['Deine Lieblingsfarbe', 'Ein Bild deiner Zeichnung', 'Dein Lieblingsbuch'], 'Persönliche Daten gehören geschützt.'],
    ['Was ist Cybermobbing?', 'Andere über das Internet beleidigen oder bloßstellen', ['Schnelles Internet', 'Ein Computerspiel', 'Ein Antivirenprogramm'], 'Hilfe holen und Beweise sichern (Screenshots).'],
    ['Wofür steht das „s“ in https?', 'secure (sicher, verschlüsselt)', ['schnell', 'super', 'schule'], 'Die Verbindung wird verschlüsselt.'],
    ['Was ist ein Browser?', 'Ein Programm zum Anzeigen von Webseiten', ['Eine Suchmaschine', 'Ein Virus', 'Ein Router'], 'Z. B. Firefox, Chrome, Safari.'],
    ['Was ist eine Zwei-Faktor-Authentifizierung?', 'Anmelden mit Passwort und einem zweiten Nachweis', ['Zwei Passwörter für zwei Konten', 'Ein doppelt so langes Passwort', 'Zwei Computer'], 'Z. B. ein Code per App.'],
    ['Darf man jedes Bild aus dem Internet einfach weiterverwenden?', 'Nein, Bilder sind meist urheberrechtlich geschützt', ['Ja, immer', 'Ja, wenn es schön ist', 'Nur nachts'], 'Achte auf freie Lizenzen.'],
  ],
  algo1: [
    ['Was ist ein Algorithmus?', 'Eine eindeutige Schritt-für-Schritt-Anleitung zur Lösung eines Problems', ['Ein Computerspiel', 'Eine Programmiersprache', 'Ein Bauteil'], 'Auch ein Kochrezept ist ein Algorithmus.'],
    ['Was ist eine Schleife?', 'Anweisungen, die wiederholt werden', ['Ein Fehler im Programm', 'Ein Kabel', 'Eine Variable'], 'Z. B. „wiederhole 10-mal“.'],
    ['Was ist eine Verzweigung?', 'Je nach Bedingung wird etwas anderes ausgeführt', ['Ein Baum im Programm', 'Eine Wiederholung', 'Ein Absturz'], '„Wenn … dann … sonst“.'],
    ['Was zeigt ein Struktogramm oder Ablaufdiagramm?', 'Den Ablauf eines Algorithmus', ['Die Hardware', 'Das Internet', 'Die Bildschirmgröße'], 'Man plant Programme damit.'],
    ['Wie viele Vergleiche braucht die binäre Suche höchstens bei 1000 sortierten Zahlen?', 'etwa 10', ['etwa 500', '1000', '2'], 'Man halbiert jedes Mal: 2¹⁰ = 1024.'],
    ['Was muss für die binäre Suche gelten?', 'Die Daten müssen sortiert sein', ['Es dürfen nur Zahlen sein', 'Die Liste muss kurz sein', 'Nichts'], 'Sonst weiß man nicht, welche Hälfte.'],
    ['Was macht Bubblesort?', 'Vertauscht benachbarte Elemente, bis alles sortiert ist', ['Sucht ein Element', 'Löscht doppelte Werte', 'Mischt eine Liste'], 'Große Werte „blubbern“ nach oben.'],
    ['Was ist ein Bug?', 'Ein Fehler im Programm', ['Ein Insekt im Computer', 'Ein neues Feature', 'Ein Speicher'], 'Fehlersuche heißt Debugging.'],
  ],
  daten: [
    ['Wie viele verschiedene Werte kann ein Bit haben?', '2 (0 oder 1)', ['10', '8', '256'], 'Bit kommt von „binary digit“.'],
    ['Wie viele Bit hat ein Byte?', '8', ['2', '10', '16'], 'Ein Byte kann 256 Werte darstellen.'],
    ['Was ist die Binärzahl 1010 im Dezimalsystem?', '10', ['1010', '5', '12'], '8 + 2 = 10.'],
    ['Wie schreibt man 7 als Binärzahl?', '111', ['7', '1000', '101'], '4 + 2 + 1.'],
    ['Wie viele Werte kann man mit 8 Bit darstellen?', '256', ['8', '255', '128'], '2⁸ = 256 (0 bis 255).'],
    ['Wie werden Farben auf dem Bildschirm oft gespeichert?', 'Als Rot-, Grün- und Blauwert (RGB)', ['Als Wörter', 'Als Töne', 'Gar nicht'], 'Je 0 bis 255.'],
    ['Was ist der ASCII-Code?', 'Eine Tabelle, die Zeichen Zahlen zuordnet', ['Ein Passwort', 'Ein Virus', 'Ein Grafikformat'], 'A = 65.'],
    ['Was ist das Hexadezimalsystem?', 'Ein Zahlensystem mit 16 Ziffern (0–9 und A–F)', ['Ein System mit 6 Ziffern', 'Ein Zaubertrick', 'Ein Betriebssystem'], 'FF = 255.'],
  ],
  prog: [
    ['Was ist eine Variable?', 'Ein benannter Speicherplatz für einen Wert', ['Ein fester Wert', 'Ein Fehler', 'Ein Kommentar'], 'Z. B. punkte = 10.'],
    ['Was gibt „print(3 + 4)“ in Python aus?', '7', ['3 + 4', '34', 'Fehler'], 'Python rechnet zuerst.'],
    ['Was gibt „print(\"3\" + \"4\")“ in Python aus?', '34', ['7', 'Fehler', '3 + 4'], 'Texte werden aneinandergehängt.'],
    ['Welcher Datentyp speichert wahr oder falsch?', 'Boolean', ['Integer', 'String', 'Float'], 'True oder False.'],
    ['Was macht „for i in range(3):“ in Python?', 'Wiederholt den Block dreimal (i = 0, 1, 2)', ['Zählt bis 4', 'Fragt nach einer Zahl', 'Beendet das Programm'], 'range(3) liefert 0, 1, 2.'],
    ['Was ist eine Funktion?', 'Ein benannter, wiederverwendbarer Programmteil', ['Eine Variable', 'Ein Kommentar', 'Ein Bildschirm'], 'Z. B. def hallo():'],
    ['Was bedeutet „==“ in vielen Programmiersprachen?', 'Vergleich auf Gleichheit', ['Zuweisung', 'Addition', 'Kommentar'], '„=“ weist zu, „==“ vergleicht.'],
    ['Was ist eine Liste (Array)?', 'Eine Sammlung mehrerer Werte unter einem Namen', ['Eine einzelne Zahl', 'Ein Fehler', 'Ein Programm'], 'Zugriff über den Index, meist ab 0.'],
  ],
  netz: [
    ['Was ist eine IP-Adresse?', 'Die Adresse eines Geräts im Netzwerk', ['Ein Passwort', 'Eine E-Mail-Adresse', 'Ein Browser'], 'Z. B. 192.168.0.12.'],
    ['Was macht ein Router?', 'Er verbindet Netzwerke und leitet Datenpakete weiter', ['Er druckt', 'Er speichert Fotos', 'Er kühlt den PC'], 'Zu Hause verbindet er dich mit dem Internet.'],
    ['Was macht DNS?', 'Es übersetzt Domainnamen in IP-Adressen', ['Es verschlüsselt E-Mails', 'Es lädt Spiele', 'Es zählt Besucher'], 'Wie ein Telefonbuch des Internets.'],
    ['Wie werden Daten im Internet verschickt?', 'In kleinen Paketen', ['Als ein großer Block', 'Per Post', 'Nur nachts'], 'Sie können verschiedene Wege nehmen.'],
    ['Was ist der Unterschied zwischen Internet und WWW?', 'Das WWW ist ein Dienst im Internet', ['Es gibt keinen', 'Das Internet ist ein Teil des WWW', 'Das WWW ist älter'], 'E-Mail ist ein anderer Dienst.'],
    ['Was ist ein Server?', 'Ein Computer, der Dienste für andere bereitstellt', ['Ein Kellner', 'Ein Kabel', 'Ein Spiel'], 'Client fragt, Server antwortet.'],
    ['Was ist WLAN?', 'Ein drahtloses lokales Netzwerk', ['Ein Kabel', 'Ein Virus', 'Ein Betriebssystem'], 'Wireless Local Area Network.'],
    ['Was ist eine Cloud?', 'Speicher und Dienste auf entfernten Servern im Internet', ['Eine Wolke über dem PC', 'Ein USB-Stick', 'Ein Bildschirmschoner'], 'Die Daten liegen in Rechenzentren.'],
  ],
  logik: [
    ['Wann ist A UND B wahr?', 'Nur wenn A und B beide wahr sind', ['Wenn eins von beiden wahr ist', 'Immer', 'Nie'], 'Konjunktion.'],
    ['Wann ist A ODER B wahr?', 'Wenn mindestens eins wahr ist', ['Nur wenn beide wahr sind', 'Nur wenn beide falsch sind', 'Nie'], 'Disjunktion.'],
    ['Was macht NICHT (NOT)?', 'Kehrt den Wert um', ['Lässt alles gleich', 'Macht alles wahr', 'Löscht den Wert'], 'Aus 1 wird 0.'],
    ['Wann ist A XOR B wahr?', 'Wenn genau eins von beiden wahr ist', ['Wenn beide wahr sind', 'Wenn beide falsch sind', 'Immer'], 'Exklusives Oder.'],
    ['Was ist NICHT (A UND B) nach De Morgan?', 'NICHT A ODER NICHT B', ['NICHT A UND NICHT B', 'A ODER B', 'A UND B'], 'De-Morgan-Regel.'],
    ['Wie viele Zeilen hat eine Wahrheitstabelle mit 3 Eingängen?', '8', ['3', '6', '9'], '2³ = 8.'],
    ['Woraus bestehen Prozessoren im Inneren?', 'Aus Milliarden Transistoren, die Logikgatter bilden', ['Aus Zahnrädern', 'Aus Magneten', 'Aus Glühbirnen'], 'Sie schalten zwischen 0 und 1.'],
    ['Was berechnet ein Halbaddierer?', 'Die Summe zweier Bits mit Übertrag', ['Den Durchschnitt', 'Eine Multiplikation', 'Eine Wurzel'], 'Summe = XOR, Übertrag = UND.'],
  ],
  krypto: [
    ['Wie funktioniert die Caesar-Verschlüsselung?', 'Jeder Buchstabe wird um eine feste Zahl verschoben', ['Die Wörter werden rückwärts geschrieben', 'Buchstaben werden zu Zahlen', 'Jedes zweite Wort fehlt'], 'Bei Verschiebung 3 wird A zu D.'],
    ['Wie knackt man die Caesar-Verschlüsselung leicht?', 'Alle 25 Verschiebungen ausprobieren oder Häufigkeiten zählen', ['Gar nicht', 'Nur mit Supercomputer', 'Mit einem Passwort'], 'E ist im Deutschen der häufigste Buchstabe.'],
    ['Was ist symmetrische Verschlüsselung?', 'Gleicher Schlüssel zum Ver- und Entschlüsseln', ['Zwei verschiedene Schlüssel', 'Gar kein Schlüssel', 'Verschlüsselung nur für Bilder'], 'Z. B. AES.'],
    ['Was ist das Besondere an asymmetrischer Verschlüsselung?', 'Öffentlicher Schlüssel zum Verschlüsseln, privater zum Entschlüsseln', ['Sie ist unsicher', 'Sie braucht keinen Schlüssel', 'Beide Schlüssel sind gleich'], 'Z. B. RSA.'],
    ['Was ist eine Hashfunktion?', 'Sie erzeugt aus Daten einen kurzen „Fingerabdruck“', ['Sie verschlüsselt mit Passwort', 'Sie komprimiert Bilder', 'Sie löscht Daten'], 'Passwörter werden gehasht gespeichert.'],
    ['Was ist die Enigma?', 'Eine Verschlüsselungsmaschine aus dem Zweiten Weltkrieg', ['Ein Computerspiel', 'Ein Betriebssystem', 'Ein Virus'], 'Alan Turing half, sie zu knacken.'],
    ['Wozu dient Ende-zu-Ende-Verschlüsselung?', 'Nur Absender und Empfänger können die Nachricht lesen', ['Die Nachricht kommt schneller an', 'Die Nachricht wird kürzer', 'Jeder kann mitlesen'], 'Auch der Anbieter kann nicht mitlesen.'],
    ['Was ist eine digitale Signatur?', 'Ein Nachweis, dass eine Nachricht echt und unverändert ist', ['Eine eingescannte Unterschrift', 'Ein Passwort', 'Ein Emoji'], 'Sie nutzt asymmetrische Verfahren.'],
  ],
  theorie: [
    ['Was beschreibt die O-Notation?', 'Wie die Laufzeit mit der Eingabegröße wächst', ['Die Größe des Bildschirms', 'Die Anzahl der Programmierer', 'Den Stromverbrauch'], 'Z. B. O(n²) für Bubblesort.'],
    ['Welche Laufzeit hat die binäre Suche?', 'O(log n)', ['O(n)', 'O(n²)', 'O(1)'], 'Halbieren in jedem Schritt.'],
    ['Was ist ein endlicher Automat?', 'Ein Modell mit Zuständen und Übergängen', ['Ein Getränkeautomat ohne Strom', 'Ein unendliches Programm', 'Eine Programmiersprache'], 'Er erkennt z. B. reguläre Sprachen.'],
    ['Was ist Rekursion?', 'Eine Funktion ruft sich selbst auf', ['Eine Endlosschleife', 'Ein Hardwarefehler', 'Eine Liste'], 'Braucht eine Abbruchbedingung.'],
    ['Was besagt das Halteproblem?', 'Es gibt kein Programm, das für jedes Programm entscheidet, ob es anhält', ['Jedes Programm hält irgendwann', 'Computer können alles berechnen', 'Programme halten nachts'], 'Von Alan Turing bewiesen.'],
    ['Welches Sortierverfahren ist im Durchschnitt schnell (O(n log n))?', 'Quicksort', ['Bubblesort', 'Selectionsort', 'Insertionsort'], 'Teile und herrsche.'],
    ['Was ist ein Stack (Stapel)?', 'Eine Datenstruktur nach dem Prinzip „zuletzt rein, zuerst raus“', ['Eine Warteschlange', 'Ein Baum', 'Eine Tabelle'], 'LIFO. Die Queue ist FIFO.'],
    ['Was ist eine Turingmaschine?', 'Ein mathematisches Modell eines Computers', ['Ein Supercomputer', 'Eine Spielkonsole', 'Ein Roboter'], 'Mit unendlichem Band und Lese-Schreib-Kopf.'],
  ],
  ki: [
    ['Was ist maschinelles Lernen?', 'Computer lernen Muster aus Beispieldaten', ['Computer lernen in der Schule', 'Roboter lesen Bücher', 'Programme ohne Daten'], 'Je besser die Daten, desto besser das Modell.'],
    ['Was ist ein neuronales Netz?', 'Ein Rechenmodell aus vielen verbundenen künstlichen Neuronen', ['Ein Gehirn aus Draht', 'Ein Netzwerkkabel', 'Ein soziales Netzwerk'], 'Vom Gehirn inspiriert.'],
    ['Was ist ein Problem, wenn Trainingsdaten einseitig sind?', 'Die KI kann voreingenommene Entscheidungen treffen', ['Die KI wird schneller', 'Es gibt kein Problem', 'Die KI braucht weniger Strom'], 'Das nennt man Bias.'],
    ['Was ist der Turing-Test?', 'Ein Test, ob man eine Maschine im Gespräch von einem Menschen unterscheiden kann', ['Ein Mathetest', 'Ein Hardwaretest', 'Ein Virenscan'], 'Von Alan Turing 1950 vorgeschlagen.'],
    ['Warum sollte man KI-Antworten prüfen?', 'Sie können falsch sein, auch wenn sie überzeugend klingen', ['Sie sind immer richtig', 'Weil sie zu kurz sind', 'Man sollte es nicht'], 'Quellen prüfen!'],
    ['Was ist Bilderkennung?', 'Eine KI erkennt Objekte auf Bildern', ['Ein Fotoalbum', 'Ein Bildschirmschoner', 'Eine Kamera ohne Linse'], 'Z. B. beim Entsperren mit Gesicht.'],
    ['Was bedeutet überwachtes Lernen?', 'Die KI lernt aus Beispielen mit richtigen Antworten', ['Ein Lehrer überwacht den PC', 'Lernen ohne Daten', 'Lernen durch Zufall'], 'Z. B. Bilder mit Beschriftung.'],
    ['Was ist ein Deepfake?', 'Ein mit KI gefälschtes Bild, Video oder eine Stimme', ['Ein tiefer Fehler', 'Ein Unterwasservideo', 'Ein Passwort'], 'Kritisch hinschauen!'],
  ],
};
const PO_Q = {
  kinder: [
    ['Welches Recht steht in der UN-Kinderrechtskonvention?', 'Recht auf Bildung', ['Recht auf ein Handy', 'Recht auf Taschengeld', 'Recht auf keine Hausaufgaben'], 'Auch Schutz vor Gewalt und Recht auf Spiel.'],
    ['Wer leitet eine Gemeinde oder Stadt?', 'Der Bürgermeister oder die Bürgermeisterin', ['Der Bundeskanzler', 'Die Polizei', 'Der Schulleiter'], 'Gewählt von den Bürgern.'],
    ['Was ist eine Klassensprecherwahl?', 'Eine demokratische Wahl in der Klasse', ['Ein Test', 'Eine Strafe', 'Ein Sportfest'], 'Geheim und gleich.'],
    ['Was sind Regeln in einer Gemeinschaft gut für?', 'Sie ermöglichen ein faires Zusammenleben', ['Sie sind sinnlos', 'Nur für Erwachsene', 'Um zu bestrafen'], 'Regeln kann man gemeinsam beschließen.'],
    ['Was macht der Gemeinderat?', 'Er entscheidet über Dinge in der Gemeinde, z. B. Spielplätze', ['Er macht Bundesgesetze', 'Er unterrichtet', 'Er baut Autos'], 'Kommunalpolitik.'],
    ['Was ist ein Kompromiss?', 'Eine Lösung, bei der beide Seiten etwas nachgeben', ['Ein Sieg für eine Seite', 'Ein Streit', 'Eine Strafe'], 'Wichtig in der Demokratie.'],
    ['Ab welchem Alter darf man in Deutschland bei der Bundestagswahl wählen?', 'Ab 18 Jahren', ['Ab 14 Jahren', 'Ab 21 Jahren', 'Ab 12 Jahren'], 'Bei manchen Kommunal- und Landtagswahlen sowie bei der Europawahl schon ab 16.'],
    ['Wofür zahlt man Steuern?', 'Für gemeinsame Aufgaben wie Schulen, Straßen, Polizei', ['Für den eigenen Urlaub', 'Für nichts', 'Nur für Politiker'], 'Der Staat finanziert so öffentliche Güter.'],
  ],
  demokratie: [
    ['Was bedeutet Demokratie?', 'Herrschaft des Volkes', ['Herrschaft eines Königs', 'Herrschaft der Reichen', 'Herrschaft des Militärs'], 'Griechisch: demos = Volk, kratos = Macht.'],
    ['Welche Wahlgrundsätze gelten in Deutschland?', 'allgemein, unmittelbar, frei, gleich, geheim', ['schnell, laut, öffentlich', 'freiwillig, offen, teuer', 'nur für Männer'], 'Artikel 38 Grundgesetz.'],
    ['Was steht in Artikel 1 des Grundgesetzes?', 'Die Würde des Menschen ist unantastbar', ['Alle müssen arbeiten', 'Deutschland ist ein Königreich', 'Steuern sind freiwillig'], 'Der wichtigste Satz des Grundgesetzes.'],
    ['Was ist Meinungsfreiheit?', 'Jeder darf seine Meinung sagen, solange er keine Gesetze bricht', ['Jeder darf alles, auch beleidigen', 'Nur Politiker dürfen reden', 'Man darf keine Kritik üben'], 'Artikel 5 Grundgesetz.'],
    ['Seit wann gilt das Grundgesetz?', 'Seit 1949', ['Seit 1871', 'Seit 1990', 'Seit 1918'], 'Am 23. Mai 1949 verkündet.'],
    ['Was ist eine Partei?', 'Eine Gruppe mit gemeinsamen politischen Zielen, die an Wahlen teilnimmt', ['Eine Feier', 'Eine Firma', 'Eine Behörde'], 'Parteien wirken bei der politischen Willensbildung mit.'],
    ['Was bedeutet Opposition?', 'Die Parteien im Parlament, die nicht regieren', ['Die Regierung', 'Das Gericht', 'Die Polizei'], 'Sie kontrolliert und kritisiert die Regierung.'],
    ['Was ist eine Petition?', 'Eine Bitte oder Beschwerde an Parlament oder Behörden', ['Ein Gesetz', 'Eine Wahl', 'Ein Urteil'], 'Jeder darf Petitionen einreichen.'],
  ],
  medien: [
    ['Was sind Fake News?', 'Absichtlich falsche Nachrichten', ['Neue Nachrichten', 'Witzige Nachrichten', 'Nachrichten aus dem Ausland'], 'Quellen prüfen hilft!'],
    ['Woran erkennst du eine seriöse Quelle?', 'Impressum, nachprüfbare Fakten und andere Quellen bestätigen sie', ['Viele Ausrufezeichen', 'Sie ist sehr kurz', 'Sie macht wütend'], 'Mehrere Quellen vergleichen.'],
    ['Warum heißen Medien „vierte Gewalt“?', 'Sie kontrollieren und kritisieren die Mächtigen', ['Sie machen Gesetze', 'Sie sprechen Urteile', 'Sie regieren'], 'Pressefreiheit ist wichtig für die Demokratie.'],
    ['Was ist eine Filterblase?', 'Man sieht online vor allem Inhalte, die zur eigenen Meinung passen', ['Ein Seifenblasenspiel', 'Ein Werbeblocker', 'Ein Virenschutz'], 'Algorithmen zeigen uns Ähnliches.'],
    ['Was ist der Unterschied zwischen Nachricht und Kommentar?', 'Eine Nachricht informiert sachlich, ein Kommentar zeigt eine Meinung', ['Es gibt keinen', 'Ein Kommentar ist immer falsch', 'Nachrichten sind länger'], 'Gute Zeitungen trennen beides.'],
    ['Was ist Influencer-Marketing?', 'Werbung durch bekannte Personen in sozialen Medien', ['Eine Nachrichtensendung', 'Ein Schulfach', 'Ein Gesetz'], 'Werbung muss gekennzeichnet sein.'],
    ['Was ist Pressefreiheit?', 'Medien dürfen frei berichten, ohne Zensur', ['Zeitungen sind kostenlos', 'Jeder muss Zeitung lesen', 'Die Regierung schreibt die Nachrichten'], 'Artikel 5 Grundgesetz.'],
    ['Was solltest du tun, bevor du eine überraschende Nachricht teilst?', 'Prüfen, ob sie stimmt', ['Sofort an alle schicken', 'Ein Emoji dazusetzen', 'Nichts'], 'Faktenchecks nutzen.'],
  ],
  staat: [
    ['Was ist Gewaltenteilung?', 'Die Aufteilung der Staatsmacht in Legislative, Exekutive und Judikative', ['Die Aufteilung von Geld', 'Ein Sportwettkampf', 'Die Teilung Deutschlands'], 'Schutz vor Machtmissbrauch.'],
    ['Wer wählt den Bundeskanzler oder die Bundeskanzlerin?', 'Der Bundestag', ['Das Volk direkt', 'Der Bundespräsident allein', 'Der Bundesrat'], 'Auf Vorschlag des Bundespräsidenten.'],
    ['Was macht der Bundesrat?', 'Über ihn wirken die Bundesländer an Gesetzen mit', ['Er wählt den Kanzler', 'Er spricht Urteile', 'Er führt die Bundeswehr'], 'Vertreter der Landesregierungen.'],
    ['Wer ist das Staatsoberhaupt Deutschlands?', 'Der Bundespräsident oder die Bundespräsidentin', ['Der Bundeskanzler', 'Der Bundestagspräsident', 'Der Präsident des Verfassungsgerichts'], 'Gewählt von der Bundesversammlung.'],
    ['Was macht das Bundesverfassungsgericht?', 'Es prüft, ob Gesetze mit dem Grundgesetz vereinbar sind', ['Es macht Gesetze', 'Es regiert', 'Es wählt den Bundestag'], 'Sitz in Karlsruhe.'],
    ['Wie viele Bundesländer hat Deutschland?', '16', ['12', '15', '20'], 'Darunter drei Stadtstaaten.'],
    ['Was ist der Föderalismus?', 'Die Aufteilung der Macht zwischen Bund und Ländern', ['Eine Partei', 'Eine Wirtschaftsform', 'Eine Religion'], 'Bildung ist z. B. Ländersache.'],
    ['Was ist die Fünf-Prozent-Hürde?', 'Parteien brauchen mindestens 5 % der Zweitstimmen für den Bundestag', ['5 % der Abgeordneten müssen Frauen sein', 'Nur 5 % dürfen wählen', 'Steuern dürfen 5 % nicht übersteigen'], 'Sie soll Zersplitterung verhindern.'],
  ],
  wirtschaft: [
    ['Was passiert mit dem Preis, wenn die Nachfrage steigt und das Angebot gleich bleibt?', 'Der Preis steigt', ['Der Preis sinkt', 'Der Preis bleibt gleich', 'Das Produkt verschwindet'], 'Knappheit treibt den Preis.'],
    ['Was ist Inflation?', 'Allgemeiner Anstieg der Preise, das Geld verliert an Wert', ['Sinkende Preise', 'Mehr Arbeitsplätze', 'Eine Steuer'], 'Die EZB strebt etwa 2 % an.'],
    ['Was ist die soziale Marktwirtschaft?', 'Freier Markt mit sozialem Ausgleich durch den Staat', ['Der Staat plant alles', 'Keine Regeln für Unternehmen', 'Tauschhandel ohne Geld'], 'Das Wirtschaftsmodell Deutschlands.'],
    ['Was ist ein Monopol?', 'Es gibt nur einen Anbieter auf einem Markt', ['Es gibt sehr viele Anbieter', 'Ein Brettspiel ohne Regeln', 'Ein Kredit'], 'Das Kartellamt soll Wettbewerb sichern.'],
    ['Was ist das Bruttoinlandsprodukt (BIP)?', 'Der Wert aller in einem Jahr im Land hergestellten Waren und Dienstleistungen', ['Das Vermögen des Staates', 'Die Zahl der Einwohner', 'Die Steuern eines Jahres'], 'Ein Maß für die Wirtschaftsleistung.'],
    ['Was sind Zinsen?', 'Der Preis für geliehenes Geld', ['Ein Geschenk der Bank', 'Eine Strafe der Polizei', 'Steuern'], 'Sparer bekommen Zinsen, Kreditnehmer zahlen sie.'],
    ['Was ist Arbeitsteilung?', 'Jeder übernimmt nur einen Teil der Arbeit', ['Alle machen alles', 'Arbeit wird halbiert', 'Teilzeitarbeit'], 'Sie steigert die Produktivität.'],
    ['Was ist ein Haushaltsplan?', 'Eine Übersicht über Einnahmen und Ausgaben', ['Ein Putzplan', 'Ein Bauplan', 'Ein Stundenplan'], 'Hilft, nicht mehr auszugeben, als man hat.'],
  ],
  eu: [
    ['Wie viele Mitgliedstaaten hat die EU (Stand 2025)?', '27', ['28', '25', '30'], 'Großbritannien trat 2020 aus.'],
    ['Wer wird direkt von den Bürgern der EU gewählt?', 'Das Europäische Parlament', ['Die EU-Kommission', 'Der Europäische Rat', 'Der Europäische Gerichtshof'], 'Alle fünf Jahre.'],
    ['Was ist der Schengen-Raum?', 'Ein Gebiet ohne regelmäßige Grenzkontrollen', ['Eine Währungsunion', 'Ein Militärbündnis', 'Ein Gericht'], 'Benannt nach einem Ort in Luxemburg.'],
    ['Was macht die Europäische Zentralbank?', 'Sie sorgt für stabile Preise im Euroraum', ['Sie macht Gesetze', 'Sie wählt Politiker', 'Sie führt Kriege'], 'Sitz in Frankfurt am Main.'],
    ['Womit begann die europäische Einigung 1951?', 'Mit der Montanunion (Kohle und Stahl)', ['Mit dem Euro', 'Mit der NATO', 'Mit der UNO'], 'Frieden durch wirtschaftliche Zusammenarbeit.'],
    ['Was ist der EU-Binnenmarkt?', 'Freier Verkehr von Waren, Personen, Dienstleistungen und Kapital', ['Ein Supermarkt in Brüssel', 'Eine Börse', 'Ein Zollamt'], 'Die vier Grundfreiheiten.'],
    ['Was macht die EU-Kommission?', 'Sie schlägt Gesetze vor und überwacht ihre Umsetzung', ['Sie spricht Urteile', 'Sie wird vom Volk gewählt', 'Sie druckt Geld'], 'Die „Hüterin der Verträge“.'],
    ['Wo sitzt das Europäische Parlament (Plenarsitzungen)?', 'In Straßburg (auch Brüssel)', ['In Berlin', 'In Rom', 'In Wien'], 'Ausschüsse tagen in Brüssel.'],
  ],
  global: [
    ['Was ist Globalisierung?', 'Die weltweite Vernetzung von Wirtschaft, Politik und Kultur', ['Das Wachsen der Erde', 'Ein Krieg', 'Eine Religion'], 'Handel, Internet und Reisen treiben sie an.'],
    ['Was ist der Sozialstaat?', 'Der Staat sichert Menschen in Notlagen ab', ['Der Staat besitzt alle Firmen', 'Es gibt keine Steuern', 'Nur Reiche bekommen Hilfe'], 'Rente, Kranken-, Arbeitslosen- und Pflegeversicherung.'],
    ['Was ist Nachhaltigkeit?', 'So leben und wirtschaften, dass auch künftige Generationen gut leben können', ['Möglichst viel verbrauchen', 'Nur an heute denken', 'Ein Sport'], 'Ökologie, Ökonomie und Soziales.'],
    ['Was sind die Vereinten Nationen (UNO)?', 'Eine Organisation fast aller Staaten für Frieden und Zusammenarbeit', ['Ein Militärbündnis Europas', 'Eine Firma', 'Eine Partei'], 'Gegründet 1945.'],
    ['Was ist der Generationenvertrag?', 'Die Arbeitenden zahlen die Renten der heutigen Rentner', ['Ein Vertrag zwischen Eltern und Kindern über Taschengeld', 'Ein Erbe', 'Ein Mietvertrag'], 'Umlageverfahren der Rentenversicherung.'],
    ['Was ist Fairer Handel?', 'Handel mit gerechten Preisen und Arbeitsbedingungen für Produzenten', ['Handel ohne Geld', 'Ein Flohmarkt', 'Handel nur in Europa'], 'Erkennbar an Siegeln.'],
    ['Was ist Lobbyismus?', 'Interessengruppen versuchen, politische Entscheidungen zu beeinflussen', ['Ein Hotelservice', 'Eine Wahl', 'Ein Gericht'], 'Transparenz ist dabei wichtig.'],
    ['Was ist Populismus?', 'Politik, die einfache Antworten gibt und „das Volk“ gegen „die Elite“ stellt', ['Beliebte Musik', 'Eine Wirtschaftsform', 'Eine Wahlpflicht'], 'Komplexe Probleme brauchen oft komplexe Lösungen.'],
  ],
};
(function neueFaecher() {
  if (typeof FQ_SUBJECTS === 'undefined') return;
  const G = [5, 6, 7, 8, 9, 10, 11, 12];
  const mk = (list, bank) => list.map(([g, id, icon, name, sub]) => ({ g, id, icon, name, sub, make: ((f) => Object.assign(() => { const q = f(); if (q.opts.some((o) => o.length > 34)) q.long = true; return q; }, { pool: f.pool }))(lsGap(bank[id])) }));
  FQ_SUBJECTS.informatik = {
    title: 'Informatik', icon: '💻', color: '#4f46e5', grades: G,
    intro: 'Vom Computer bis zur KI, nach Klassenstufe. Dazu Labore: Binärzahlen, Logikgatter, Sortieren und Geheimschrift.',
    modes: mk([[5, 'computer', '🖥️', 'Der Computer', 'Hardware, Software, EVA'], [5, 'internet', '🛡️', 'Sicher im Netz', 'Passwörter, Phishing, Daten'], [6, 'algo1', '🧭', 'Algorithmen', 'Schleifen, Suchen, Sortieren'], [7, 'daten', '🔢', 'Bits und Bytes', 'Binärzahlen, Codes'],
      [8, 'prog', '🐍', 'Programmieren', 'Variablen, Schleifen, Python'], [8, 'netz', '🌐', 'Netzwerke', 'IP, Router, DNS'], [9, 'logik', '🔌', 'Logik', 'UND, ODER, NICHT'], [10, 'krypto', '🔐', 'Verschlüsselung', 'Caesar, RSA, Hash'],
      [11, 'theorie', '♾️', 'Theoretische Informatik', 'Laufzeit, Automaten'], [12, 'ki', '🤖', 'Künstliche Intelligenz', 'Lernen, Bias, Ethik']], IF_Q),
  };
  FQ_SUBJECTS.politik = {
    title: 'Politik & Wirtschaft', icon: '🏛️', color: '#0d9488', grades: G,
    intro: 'Demokratie, Staat, Wirtschaft und Europa, nach Klassenstufe. Dazu ein Wahlrechner und ein Markt-Labor.',
    modes: mk([[5, 'kinder', '🧒', 'Zusammenleben', 'Kinderrechte, Gemeinde'], [7, 'demokratie', '🗳️', 'Demokratie', 'Grundgesetz, Wahlen'], [7, 'medien', '📰', 'Medien', 'Fake News, Filterblase'],
      [9, 'staat', '🏛', 'Der Staat', 'Gewaltenteilung, Bundestag'], [9, 'wirtschaft', '💶', 'Wirtschaft', 'Markt, Preis, Inflation'], [11, 'eu', '🇪🇺', 'Europäische Union', 'Organe, Binnenmarkt'], [12, 'global', '🌍', 'Globale Fragen', 'Sozialstaat, Nachhaltigkeit']], PO_Q),
  };
})();

/* =====================  🔢 BINÄRZAHLEN  ===================== */
const ifb = { bits: [0, 0, 0, 0, 0, 0, 0, 0], goal: null, n: 0, right: 0, done: false, mode: 'free', checked: null };
function ifBinCard() {
  const card = el('div', { class: 'card en-card f3-card' });
  const reset = () => Object.assign(ifb, { n: 0, right: 0, done: false, goal: null, checked: null, bits: [0, 0, 0, 0, 0, 0, 0, 0] });
  const draw = () => {
    const val = ifb.bits.reduce((a, b) => a * 2 + b, 0);
    const head = el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '🔢 Binärzahlen'), f3Seg([['free', '🔬 Ausprobieren'], ['quiz', '🎯 Zahl bauen']], ifb.mode, (k) => { ifb.mode = k; reset(); draw(); }));
    if (ifb.mode === 'quiz' && ifb.done) return f3Result(card, head, ifb.right, 'binaer', 'Binärzahlen', () => { reset(); draw(); });
    if (ifb.mode === 'quiz' && ifb.goal == null) { ifb.goal = 1 + Math.floor(Math.random() * (ifb.n < 4 ? 31 : 255)); ifb.bits = [0, 0, 0, 0, 0, 0, 0, 0]; ifb.checked = null; }
    const row = el('div', { class: 'if-bits' }, ifb.bits.map((b, i) => el('button', { class: `if-bit ${b ? 'on' : ''}`, 'aria-label': `Bit ${7 - i}`, onclick: () => { if (ifb.checked) return; ifb.bits[i] = b ? 0 : 1; buzz?.(3); draw(); } },
      el('span', { class: 'if-bulb' }, b ? '💡' : '⚫'), el('b', {}, String(b)), el('small', {}, String(2 ** (7 - i))))));
    const sum = ifb.bits.map((b, i) => (b ? 2 ** (7 - i) : 0)).filter(Boolean);
    const fb = el('div', { class: 'nq-fb' });
    if (ifb.checked) { fb.textContent = ifb.checked.ok ? `Richtig! ⭐ ${ifb.goal} = ${ifb.goal.toString(2)}` : `Nicht ganz. ${ifb.goal} = ${ifb.goal.toString(2).padStart(8, '0')} (${ifb.goal.toString(2).split('').reverse().map((c, i) => (c === '1' ? 2 ** i : 0)).filter(Boolean).reverse().join(' + ')})`; fb.className = `nq-fb ${ifb.checked.ok ? 'ok' : 'bad'}`; }
    f3Put(card, head,
      el('p', { class: 'muted small' }, ifb.mode === 'quiz' ? 'Schalte die Lampen so, dass die gesuchte Zahl entsteht.' : 'Computer rechnen nur mit 0 und 1. Jede Stelle ist doppelt so viel wert wie die rechts daneben. Tippe die Lampen an!'),
      ifb.mode === 'quiz' ? el('p', { class: 'mq-q center' }, `Baue die Zahl ${ifb.goal}`) : null,
      row,
      el('div', { class: 'b3-facts' },
        el('div', {}, el('span', { class: 'muted small' }, 'Dezimal'), el('b', {}, String(val)), el('span', { class: 'muted small' }, sum.length ? sum.join(' + ') : '0')),
        el('div', {}, el('span', { class: 'muted small' }, 'Binär'), el('b', {}, ifb.bits.join(''))),
        el('div', {}, el('span', { class: 'muted small' }, 'Hexadezimal'), el('b', {}, val.toString(16).toUpperCase().padStart(2, '0'))),
        el('div', {}, el('span', { class: 'muted small' }, 'Zeichen (ASCII)'), el('b', {}, val >= 32 && val < 127 ? `„${String.fromCharCode(val)}“` : '–'))),
      ifb.mode === 'quiz' ? el('div', { class: 'row gap wrap en-ctrl' }, el('button', { class: 'btn primary', disabled: ifb.checked ? '' : null, onclick: () => {
        const ok = val === ifb.goal; ifb.checked = { ok }; ifb.n++; if (ok) { ifb.right++; buzz?.(8); } else buzz?.([20, 40, 20]); draw();
        setTimeout(() => { if (!card.isConnected) return; if (ifb.n >= 10) ifb.done = true; else ifb.goal = null; draw(); }, ok ? 1500 : 3500);
      } }, '✓ Prüfen')) : el('div', { class: 'row gap wrap en-ctrl' }, el('button', { class: 'btn', onclick: () => { ifb.bits = [0, 0, 0, 0, 0, 0, 0, 0]; draw(); } }, '↺ Alle aus'), el('button', { class: 'btn', onclick: () => { ifb.bits = [1, 1, 1, 1, 1, 1, 1, 1]; draw(); } }, 'Alle an (255)')),
      fb, ifb.mode === 'quiz' ? f3Stats(ifb.n - (ifb.checked ? 1 : 0), ifb.right, f3Best('binaer'), 'Zahl') : el('p', { class: 'small ch-fact' }, '💡 Mit 8 Bit (1 Byte) kann man 256 verschiedene Werte darstellen: 0 bis 255. Der Buchstabe A hat den Code 65 = 01000001.'));
  };
  draw();
  return card;
}

/* =====================  🔌 LOGIKGATTER  ===================== */
const IF_GATES = { AND: ['UND', (a, b) => a & b, '&'], OR: ['ODER', (a, b) => a | b, '≥1'], XOR: ['XOR', (a, b) => a ^ b, '=1'], NAND: ['NAND', (a, b) => 1 - (a & b), '&'], NOR: ['NOR', (a, b) => 1 - (a | b), '≥1'], NOT: ['NICHT', (a) => 1 - a, '1'] };
const ifg = { gate: 'AND', a: 0, b: 0, mode: 'free', q: null, picked: null, n: 0, right: 0, done: false };
function ifGateCard() {
  const card = el('div', { class: 'card en-card f3-card' });
  const reset = () => Object.assign(ifg, { q: null, n: 0, right: 0, done: false });
  const draw = () => {
    const head = el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '🔌 Logikgatter'), f3Seg([['free', '🔬 Ausprobieren'], ['quiz', '🎯 Welches Gatter?']], ifg.mode, (k) => { ifg.mode = k; reset(); draw(); }));
    const gsvg = (g, a, b, hide) => {
      const [, f, sym] = IF_GATES[g], one = g === 'NOT', out = one ? f(a) : f(a, b), neg = ['NAND', 'NOR', 'NOT'].includes(g);
      const w = (v) => (v ? '#f59e0b' : 'var(--muted)');
      let s = `<svg viewBox="0 0 320 160" class="ph-svg if-gate" role="img" aria-label="Logikgatter">`;
      if (one) s += `<line x1="30" y1="80" x2="120" y2="80" stroke="${w(a)}" stroke-width="5"/>`;
      else s += `<line x1="30" y1="55" x2="120" y2="55" stroke="${w(a)}" stroke-width="5"/><line x1="30" y1="105" x2="120" y2="105" stroke="${w(b)}" stroke-width="5"/>`;
      s += `<rect x="120" y="30" width="80" height="100" rx="8" class="if-box"/><text x="160" y="90" text-anchor="middle" class="if-sym">${hide ? '?' : sym}</text>`;
      if (neg) s += `<circle cx="207" cy="80" r="7" class="if-box"/>`;
      s += `<line x1="${neg ? 214 : 200}" y1="80" x2="270" y2="80" stroke="${w(out)}" stroke-width="5"/><circle cx="285" cy="80" r="16" fill="${out ? '#fde047' : 'var(--card)'}" stroke="var(--text)" stroke-width="2"/>`;
      s += `<text x="18" y="${one ? 85 : 60}" text-anchor="middle" class="ph-lab">${a}</text>${one ? '' : `<text x="18" y="110" text-anchor="middle" class="ph-lab">${b}</text>`}`;
      return s + '</svg>';
    };
    if (ifg.mode === 'free') {
      const [name, f] = IF_GATES[ifg.gate], one = ifg.gate === 'NOT';
      const fig = el('div'); fig.innerHTML = gsvg(ifg.gate, ifg.a, ifg.b);
      const sw = (k, lab) => el('button', { class: `if-sw ${ifg[k] ? 'on' : ''}`, onclick: () => { ifg[k] = 1 - ifg[k]; buzz?.(3); draw(); } }, `${lab}: ${ifg[k]}`);
      const rows = one ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]];
      return f3Put(card, head,
        el('div', { class: 'm4-shapes' }, Object.entries(IF_GATES).map(([k, [n]]) => el('button', { class: `d3-chip ${ifg.gate === k ? 'active' : ''}`, onclick: () => { ifg.gate = k; draw(); } }, n))),
        fig, el('div', { class: 'row gap wrap en-ctrl' }, sw('a', 'Eingang A'), one ? null : sw('b', 'Eingang B')),
        el('div', { class: 'd3-table-wrap' }, el('table', { class: 'd3-table if-tt' }, el('tr', {}, el('th', {}, 'A'), one ? null : el('th', {}, 'B'), el('th', {}, `${name}`)),
          rows.map((r) => el('tr', { class: r[0] === ifg.a && (one || r[1] === ifg.b) ? 'cur' : '' }, el('td', {}, r[0]), one ? null : el('td', {}, r[1]), el('td', { class: 'k1' }, one ? f(r[0]) : f(r[0], r[1])))))),
        el('p', { class: 'small ch-fact' }, '💡 Aus solchen Gattern bestehen alle Prozessoren. Ein Halbaddierer zum Beispiel ist nur ein XOR (Summe) und ein UND (Übertrag).'));
    }
    if (ifg.done) return f3Result(card, head, ifg.right, 'gatter', 'Logikgatter', () => { reset(); draw(); });
    if (!ifg.q) { const gs = ['AND', 'OR', 'XOR', 'NAND', 'NOR']; ifg.q = gs[Math.floor(Math.random() * gs.length)]; ifg.picked = null; }
    const g = ifg.q, f = IF_GATES[g][1];
    const done = ifg.picked;
    f3Put(card, head, el('p', { class: 'mq-q center' }, 'Welches Gatter gehört zu dieser Wahrheitstabelle?'),
      el('div', { class: 'd3-table-wrap' }, el('table', { class: 'd3-table if-tt' }, el('tr', {}, el('th', {}, 'A'), el('th', {}, 'B'), el('th', {}, 'Ausgang')), [[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => el('tr', {}, el('td', {}, a), el('td', {}, b), el('td', { class: 'k1' }, f(a, b)))))),
      el('div', { class: 'geo-opts d3-opts' }, ['AND', 'OR', 'XOR', 'NAND', 'NOR'].map((k) => el('button', { class: `geo-opt ${done ? (k === g ? 'ok' : done === k ? 'bad' : '') : ''}`, onclick: () => {
        if (done) return; ifg.picked = k; ifg.n++; const ok = k === g; if (ok) { ifg.right++; buzz?.(8); } else buzz?.([20, 40, 20]); draw();
        setTimeout(() => { if (!card.isConnected || ifg.mode !== 'quiz') return; if (ifg.n >= 10) ifg.done = true; else ifg.q = null; draw(); }, ok ? 1400 : 3000);
      } }, IF_GATES[k][0]))), done ? el('div', { class: `nq-fb ${done === g ? 'ok' : 'bad'}` }, done === g ? 'Richtig! ⭐' : `Das war ${IF_GATES[g][0]}.`) : null,
      f3Stats(ifg.n - (done ? 1 : 0), ifg.right, f3Best('gatter'), 'Tabelle'));
  };
  draw();
  return card;
}

/* =====================  📊 SORTIEREN  ===================== */
const ifs = { algo: 'bubble', arr: [], steps: [], k: 0, timer: null };
function ifSortSteps(a0, algo) {
  const a = a0.slice(), st = [{ a: a.slice(), hi: [], done: [] }], done = [];
  if (algo === 'bubble') {
    for (let i = 0; i < a.length; i++) { for (let j = 0; j < a.length - 1 - i; j++) { st.push({ a: a.slice(), hi: [j, j + 1], done: done.slice(), cmp: true }); if (a[j] > a[j + 1]) { [a[j], a[j + 1]] = [a[j + 1], a[j]]; st.push({ a: a.slice(), hi: [j, j + 1], done: done.slice(), swap: true }); } } done.push(a.length - 1 - i); }
  } else if (algo === 'select') {
    for (let i = 0; i < a.length; i++) { let m = i; for (let j = i + 1; j < a.length; j++) { st.push({ a: a.slice(), hi: [m, j], done: done.slice(), cmp: true }); if (a[j] < a[m]) m = j; } if (m !== i) { [a[i], a[m]] = [a[m], a[i]]; st.push({ a: a.slice(), hi: [i, m], done: done.slice(), swap: true }); } done.push(i); }
  } else {
    for (let i = 1; i < a.length; i++) { let j = i; while (j > 0) { st.push({ a: a.slice(), hi: [j - 1, j], done: [], cmp: true }); if (a[j - 1] > a[j]) { [a[j - 1], a[j]] = [a[j], a[j - 1]]; st.push({ a: a.slice(), hi: [j - 1, j], done: [], swap: true }); j--; } else break; } }
    for (let i = 0; i < a.length; i++) done.push(i);
  }
  st.push({ a: a.slice(), hi: [], done: a.map((_, i) => i) });
  return st;
}
function ifSortCard() {
  const card = el('div', { class: 'card en-card f3-card' });
  const shuffle = () => { ifs.arr = f3Mix(Array.from({ length: 12 }, (_, i) => i + 1)); ifs.steps = ifSortSteps(ifs.arr, ifs.algo); ifs.k = 0; };
  if (!ifs.arr.length) shuffle();
  const stop = () => { clearInterval(ifs.timer); ifs.timer = null; };
  const draw = () => {
    const s = ifs.steps[ifs.k], cmp = ifs.steps.slice(0, ifs.k + 1).filter((x) => x.cmp).length, sw = ifs.steps.slice(0, ifs.k + 1).filter((x) => x.swap).length;
    const bars = el('div', { class: 'if-bars' }, s.a.map((v, i) => el('div', { class: `if-bar ${s.hi.includes(i) ? (s.swap ? 'swap' : 'cmp') : ''} ${s.done.includes(i) ? 'done' : ''}`, style: `height:${12 + v * 15}px` }, el('span', {}, v))));
    const info = { bubble: 'Bubblesort vergleicht immer zwei Nachbarn und tauscht sie, wenn sie falsch herum stehen. Die größte Zahl „blubbert“ nach rechts.', select: 'Selectionsort sucht die kleinste Zahl im Rest und setzt sie nach vorn.', insert: 'Insertionsort nimmt eine Zahl nach der anderen und schiebt sie an die richtige Stelle, wie beim Sortieren von Spielkarten.' }[ifs.algo];
    f3Put(card, el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '📊 Sortieren'), f3Seg([['bubble', 'Bubblesort'], ['select', 'Selectionsort'], ['insert', 'Insertionsort']], ifs.algo, (k) => { stop(); ifs.algo = k; ifs.steps = ifSortSteps(ifs.arr, k); ifs.k = 0; draw(); })),
      el('p', { class: 'muted small' }, info), bars,
      el('div', { class: 'row gap wrap en-ctrl' },
        el('button', { class: 'btn', onclick: () => { stop(); ifs.k = Math.max(0, ifs.k - 1); draw(); } }, '‹'),
        el('button', { class: 'btn primary', onclick: () => { if (ifs.timer) { stop(); draw(); return; } if (ifs.k >= ifs.steps.length - 1) ifs.k = 0; ifs.timer = setInterval(() => { if (!card.isConnected || ifs.k >= ifs.steps.length - 1) { stop(); if (card.isConnected) draw(); return; } ifs.k++; draw(); }, 260); draw(); } }, ifs.timer ? '⏸ Pause' : '▶ Abspielen'),
        el('button', { class: 'btn', onclick: () => { stop(); ifs.k = Math.min(ifs.steps.length - 1, ifs.k + 1); draw(); } }, '›'),
        el('button', { class: 'btn', onclick: () => { stop(); shuffle(); draw(); } }, '🔀 Neu mischen')),
      el('div', { class: 'b3-facts' }, el('div', {}, el('span', { class: 'muted small' }, 'Vergleiche'), el('b', {}, String(cmp))), el('div', {}, el('span', { class: 'muted small' }, 'Vertauschungen'), el('b', {}, String(sw))), el('div', {}, el('span', { class: 'muted small' }, 'Schritt'), el('b', {}, `${ifs.k}/${ifs.steps.length - 1}`))),
      el('p', { class: 'small ch-fact' }, '💡 Vergleiche die Verfahren mit derselben Liste: Welches braucht die wenigsten Vertauschungen? Alle drei brauchen bei n Zahlen ungefähr n² Schritte. Profis nutzen Quicksort oder Mergesort.'));
  };
  draw();
  return card;
}

/* =====================  🔐 GEHEIMSCHRIFT (CAESAR)  ===================== */
const IF_SECRETS = ['INFORMATIK MACHT SPASS', 'DER SCHATZ LIEGT UNTER DER EICHE', 'TREFFEN UM DREI AM BRUNNEN', 'ALAN TURING KNACKTE DIE ENIGMA', 'HEUTE KEINE HAUSAUFGABEN', 'DER FUCHS HEISST FLIX'];
const ifc = { text: 'HALLO KLASSE', k: 3, mode: 'enc', q: null, guess: 0, n: 0, right: 0, done: false };
const ifCaesar = (t, k) => t.toUpperCase().replace(/[A-Z]/g, (c) => String.fromCharCode(((c.charCodeAt(0) - 65 + k + 260) % 26) + 65));
function ifCaesarCard() {
  const card = el('div', { class: 'card en-card f3-card' });
  const reset = () => Object.assign(ifc, { q: null, n: 0, right: 0, done: false });
  const draw = () => {
    const head = el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '🔐 Geheimschrift'), f3Seg([['enc', '✍️ Verschlüsseln'], ['crack', '🕵️ Knacken']], ifc.mode, (k) => { ifc.mode = k; reset(); draw(); }));
    const wheel = (k) => el('div', { class: 'if-wheel' }, el('div', {}, [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((c) => el('span', {}, c))), el('div', { class: 'enc' }, [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((c) => el('span', {}, ifCaesar(c, k)))));
    if (ifc.mode === 'enc') {
      const out = el('div', { class: 'if-code' }, ifCaesar(ifc.text, ifc.k));
      const wb = el('div', {}, wheel(ifc.k));
      return f3Put(card, head,
        el('p', { class: 'muted small' }, 'Schon Julius Caesar verschlüsselte Nachrichten so: Jeder Buchstabe wird im Alphabet um eine feste Zahl verschoben.'),
        el('input', { class: 'if-in', value: ifc.text, maxlength: 60, 'aria-label': 'Klartext', oninput: (e) => { ifc.text = e.target.value; out.textContent = ifCaesar(ifc.text, ifc.k); } }),
        el('label', { class: 'b3-slider' }, el('span', { class: 'small muted' }, 'Verschiebung: ', el('b', {}, String(ifc.k))), el('input', { type: 'range', min: 1, max: 25, value: ifc.k, class: 'b3-range', 'aria-label': 'Verschiebung', oninput: (e) => { ifc.k = +e.target.value; out.textContent = ifCaesar(ifc.text, ifc.k); e.target.previousSibling.lastChild.textContent = String(ifc.k); wb.replaceChildren(wheel(ifc.k)); } })),
        wb, el('p', { class: 'muted small' }, 'Geheimtext:'), out,
        el('p', { class: 'small ch-fact' }, '💡 Zum Entschlüsseln verschiebt man einfach zurück. Weil es nur 25 Möglichkeiten gibt, ist diese Verschlüsselung leicht zu knacken. Heute nutzt man Verfahren wie AES und RSA.'));
    }
    if (ifc.done) return f3Result(card, head, ifc.right, 'caesar', 'Geheimschrift', () => { reset(); draw(); });
    if (!ifc.q) { const t = IF_SECRETS[Math.floor(Math.random() * IF_SECRETS.length)], k = 1 + Math.floor(Math.random() * 25); ifc.q = { t, k, c: ifCaesar(t, k), solved: false, tries: 0 }; ifc.guess = 0; }
    const q = ifc.q, dec = ifCaesar(q.c, -ifc.guess);
    const freq = {}; for (const ch of q.c.replace(/ /g, '')) freq[ch] = (freq[ch] || 0) + 1; const top = Object.entries(freq).sort((a, b) => b[1] - a[1])[0];
    f3Put(card, head,
      el('p', { class: 'muted small' }, 'Eine Agentennachricht! Drehe am Schlüssel, bis ein sinnvoller Text erscheint.'),
      el('div', { class: 'if-code' }, q.c),
      el('label', { class: 'b3-slider' }, el('span', { class: 'small muted' }, 'Schlüssel: ', el('b', {}, String(ifc.guess))), el('input', { type: 'range', min: 0, max: 25, value: ifc.guess, class: 'b3-range', 'aria-label': 'Schlüssel', disabled: q.solved ? '' : null, oninput: (e) => { ifc.guess = +e.target.value; e.target.previousSibling.lastChild.textContent = String(ifc.guess); card.querySelector('.if-dec').textContent = ifCaesar(q.c, -ifc.guess); } })),
      el('div', { class: `if-code if-dec ${q.solved ? 'ok' : ''}` }, dec),
      el('details', { class: 'd3-help' }, el('summary', {}, '🕵️ Tipp vom Profi'), el('p', { class: 'small' }, `Der häufigste Buchstabe im Geheimtext ist „${top[0]}“. Im Deutschen ist E am häufigsten. Wie weit ist ${top[0]} von E entfernt?`)),
      el('div', { class: 'row gap wrap en-ctrl' }, q.solved ? null : el('button', { class: 'btn primary', onclick: () => {
        const ok = ifCaesar(q.c, -ifc.guess) === q.t; q.tries++;
        if (ok || q.tries >= 2) { q.solved = true; ifc.n++; if (ok) { ifc.right++; buzz?.(8); } else buzz?.([20, 40, 20]); q.msg = ok ? `Geknackt! ⭐ Schlüssel ${q.k}.` : `Leider nicht. Schlüssel war ${q.k}: „${q.t}“`; draw(); setTimeout(() => { if (!card.isConnected || ifc.mode !== 'crack') return; if (ifc.n >= 10) ifc.done = true; else ifc.q = null; draw(); }, ok ? 1800 : 3600); }
        else { q.msg = 'Das ergibt noch keinen Sinn. Noch ein Versuch!'; buzz?.(4); draw(); }
      } }, '✓ Das ist die Nachricht!')),
      q.msg ? el('div', { class: `nq-fb ${q.solved && q.msg.startsWith('Geknackt') ? 'ok' : 'bad'}` }, q.msg) : null,
      f3Stats(ifc.n - (q.solved ? 1 : 0), ifc.right, f3Best('caesar'), 'Nachricht'));
  };
  draw();
  return card;
}

/* =====================  🗳️ WAHLRECHNER  ===================== */
const PO_PARTIES = [['Partei Blau', '#2563eb', 29], ['Partei Rot', '#dc2626', 22], ['Partei Grün', '#16a34a', 14], ['Partei Gelb', '#ca8a04', 9], ['Partei Lila', '#7c3aed', 12], ['Partei Orange', '#ea580c', 4], ['Sonstige', '#94a3b8', 10]];
const pow = { v: PO_PARTIES.map((p) => p[2]), seats: 630, coal: new Set() };
function poSeats(votes, seats) {
  // Sainte-Laguë / Schepers (Divisorverfahren mit Standardrundung)
  const ok = votes.map((v, i) => (i < PO_PARTIES.length - 1 && v / votes.reduce((a, b) => a + b, 0) >= 0.05 ? v : 0));
  const tot = ok.reduce((a, b) => a + b, 0); if (!tot) return ok.map(() => 0);
  let lo = 0.0001, hi = tot * 2, res = ok.map(() => 0);
  for (let it = 0; it < 100; it++) { const d = (lo + hi) / 2; const s = ok.map((v) => Math.round(v / d)); const n = s.reduce((a, b) => a + b, 0); res = s; if (n === seats) break; if (n > seats) lo = d; else hi = d; }
  return res;
}
function poWahlCard() {
  const card = el('div', { class: 'card en-card f3-card' });
  const draw = () => {
    const tot = pow.v.reduce((a, b) => a + b, 0) || 1, seats = poSeats(pow.v, pow.seats), sum = seats.reduce((a, b) => a + b, 0), maj = Math.floor(sum / 2) + 1;
    // Halbkreis (Sitzverteilung)
    const rows = 10, R0 = 70, R1 = 190, pts = [];
    const radii = Array.from({ length: rows }, (_, r) => R0 + ((R1 - R0) * r) / (rows - 1)), rs = radii.reduce((a, b) => a + b, 0);
    let left = Math.max(sum, 1);
    radii.forEach((rad, r) => { const n = r === rows - 1 ? left : Math.round((Math.max(sum, 1) * rad) / rs); left -= n; for (let i = 0; i < n; i++) pts.push([rad, Math.PI - (Math.PI * (i + 0.5)) / n]); });
    pts.sort((a, b) => b[1] - a[1]);
    const cols = []; seats.forEach((n, i) => { for (let k = 0; k < n; k++) cols.push(PO_PARTIES[i][1]); });
    let s = `<svg viewBox="0 0 420 220" class="ph-svg po-hemi" role="img" aria-label="Sitzverteilung im Parlament">`;
    pts.slice(0, cols.length).forEach(([rad, a], i) => { s += `<circle cx="${210 + rad * Math.cos(a)}" cy="${205 - rad * Math.sin(a)}" r="3.6" fill="${cols[i]}"/>`; });
    s += `<text x="210" y="195" text-anchor="middle" class="po-total">${sum}</text><text x="210" y="212" text-anchor="middle" class="ph-lab">Sitze · Mehrheit ab ${maj}</text></svg>`;
    const fig = el('div'); fig.innerHTML = s;
    const coalSeats = [...pow.coal].reduce((a, i) => a + seats[i], 0);
    f3Put(card, el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '🗳️ Wahlrechner')),
      el('p', { class: 'muted small' }, 'Stell ein, wie viele Stimmen die (erfundenen) Parteien bekommen. Parteien unter 5 % kommen nicht ins Parlament. Die Sitze werden mit dem Sainte-Laguë-Verfahren verteilt, wie im Bundestag.'),
      fig,
      el('div', { class: 'po-rows' }, PO_PARTIES.map(([n, c], i) => {
        const pct = (100 * pow.v[i]) / tot, out = i < PO_PARTIES.length - 1 && pct < 5;
        return el('div', { class: `po-row ${out ? 'out' : ''}`, style: `--pc:${c}` },
          i < PO_PARTIES.length - 1 ? el('input', { type: 'checkbox', 'aria-label': `${n} in Koalition`, checked: pow.coal.has(i) ? '' : null, disabled: out || !seats[i] ? '' : null, onchange: (e) => { e.target.checked ? pow.coal.add(i) : pow.coal.delete(i); draw(); } }) : el('span', { class: 'po-cb' }),
          el('span', { class: 'po-name' }, n), el('input', { type: 'range', min: 0, max: 50, value: pow.v[i], class: 'b3-range', 'aria-label': `${n} Stimmen`, onchange: (e) => { pow.v[i] = +e.target.value; draw(); } }),
          el('b', {}, `${pct.toFixed(1).replace('.', ',')} %`), el('span', { class: 'po-seat' }, i < PO_PARTIES.length - 1 ? (out ? '❌ unter 5 %' : `${seats[i]} Sitze`) : '–'));
      })),
      el('div', { class: `nq-fb ${pow.coal.size ? (coalSeats >= maj ? 'ok' : 'bad') : ''}` }, pow.coal.size ? (coalSeats >= maj ? `✅ Diese Koalition hat ${coalSeats} von ${sum} Sitzen: eine Mehrheit! Sie kann den Kanzler oder die Kanzlerin wählen.` : `❌ Diese Koalition hat nur ${coalSeats} Sitze. Es fehlen ${maj - coalSeats} für die Mehrheit.`) : '☑️ Hake Parteien an, um eine Koalition zu bilden.'),
      el('p', { class: 'small ch-fact' }, '💡 Stimmen für Parteien unter 5 % fallen weg. Deshalb können die übrigen Parteien mehr Sitze bekommen, als ihr Stimmenanteil eigentlich wäre. Probier es aus!'));
  };
  draw();
  return card;
}

/* =====================  📈 MARKT-LABOR (Angebot und Nachfrage)  ===================== */
const pom = { d: 0, s: 0, prod: '🍦 Eis' };
function poMarktCard() {
  const card = el('div', { class: 'card en-card f3-card' });
  const draw = () => {
    // Nachfrage: P = 10 − 0,08·Q + d ; Angebot: P = 1 + 0,06·Q + s
    const eqQ = (9 + pom.d - pom.s) / 0.14, eqP = 1 + 0.06 * eqQ + pom.s;
    const W = 460, H = 280, L = 44, B = 36, T = 14, Rr = 14, maxQ = 120, maxP = 14;
    const X = (q) => L + (q / maxQ) * (W - L - Rr), Y = (p) => H - B - (p / maxP) * (H - B - T);
    let s = `<svg viewBox="0 0 ${W} ${H}" class="ph-svg" role="img" aria-label="Angebot und Nachfrage">`;
    for (let p = 0; p <= maxP; p += 2) s += `<line x1="${L}" x2="${W - Rr}" y1="${Y(p)}" y2="${Y(p)}" class="b3-grid"/><text x="${L - 6}" y="${Y(p) + 4}" text-anchor="end" class="b3-ax">${p} €</text>`;
    s += `<text x="${(L + W) / 2}" y="${H - 6}" text-anchor="middle" class="b3-ax">Menge</text>`;
    const line = (f, cls) => { const pts = []; for (let q = 0; q <= maxQ; q += 4) { const p = f(q); if (p >= 0 && p <= maxP) pts.push(`${X(q).toFixed(1)},${Y(p).toFixed(1)}`); } return `<polyline points="${pts.join(' ')}" class="${cls}"/>`; };
    s += line((q) => 10 - 0.08 * q + pom.d, 'po-dem') + line((q) => 1 + 0.06 * q + pom.s, 'po-sup');
    if (eqQ > 0 && eqQ < maxQ) s += `<line x1="${X(eqQ)}" x2="${X(eqQ)}" y1="${Y(eqP)}" y2="${H - B}" class="ph-axis"/><line x1="${L}" x2="${X(eqQ)}" y1="${Y(eqP)}" y2="${Y(eqP)}" class="ph-axis"/><circle cx="${X(eqQ)}" cy="${Y(eqP)}" r="6" fill="var(--accent)"/>`;
    s += `<text x="${X(8)}" y="${Y(10 + pom.d - 0.64) - 8}" class="po-l dem">Nachfrage</text><text x="${X(100)}" y="${Y(1 + 6 + pom.s) - 8}" class="po-l sup">Angebot</text></svg>`;
    const fig = el('div'); fig.innerHTML = s;
    const sc = [['🌞 Hitzewelle: Alle wollen Eis', 2, 0], ['🌧️ Regenwochen', -2, 0], ['🥛 Milch wird teurer', 0, 2], ['🏭 Neue, günstige Eismaschine', 0, -1.5], ['🔄 Zurücksetzen', 0, 0]];
    f3Put(card, el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '📈 Markt-Labor')),
      el('p', { class: 'muted small' }, 'Wo sich Angebot und Nachfrage treffen, entsteht der Marktpreis (Gleichgewichtspreis). Was passiert bei diesen Ereignissen auf dem Eis-Markt?'),
      el('div', { class: 'm4-shapes' }, sc.map(([n, d, sp]) => el('button', { class: 'd3-chip', onclick: () => { pom.d = d; pom.s = sp; buzz?.(4); draw(); } }, n))),
      fig,
      el('div', { class: 'b3-sliders' },
        el('label', { class: 'b3-slider' }, el('span', { class: 'small muted' }, 'Nachfrage verschieben'), el('input', { type: 'range', min: -3, max: 3, step: 0.5, value: pom.d, class: 'b3-range', 'aria-label': 'Nachfrage', oninput: (e) => { pom.d = +e.target.value; draw(); } })),
        el('label', { class: 'b3-slider' }, el('span', { class: 'small muted' }, 'Angebot verschieben (Kosten)'), el('input', { type: 'range', min: -3, max: 3, step: 0.5, value: pom.s, class: 'b3-range', 'aria-label': 'Angebot', oninput: (e) => { pom.s = +e.target.value; draw(); } }))),
      el('div', { class: 'b3-facts' }, el('div', {}, el('span', { class: 'muted small' }, 'Marktpreis'), el('b', {}, `${eqP.toFixed(2).replace('.', ',')} €`)), el('div', {}, el('span', { class: 'muted small' }, 'Verkaufte Menge'), el('b', {}, `${Math.round(eqQ)} Kugeln`))),
      el('p', { class: 'small ch-fact' }, '💡 Steigt die Nachfrage, steigen Preis und Menge. Werden die Kosten höher, sinkt das Angebot: Der Preis steigt, die Menge sinkt.'));
  };
  draw();
  return card;
}

if (typeof f3Tabs === 'function') {
  f3Tabs('informatik', [['quiz', '📚 Quiz'], ['binaer', '🔢 Binär'], ['gatter', '🔌 Logik'], ['sort', '📊 Sortieren'], ['caesar', '🔐 Geheim']], 'if-tabs', { binaer: ifBinCard, gatter: ifGateCard, sort: ifSortCard, caesar: ifCaesarCard });
  f3Tabs('politik', [['quiz', '📚 Quiz'], ['wahl', '🗳️ Wahlrechner'], ['markt', '📈 Markt']], 'po-tabs', { wahl: poWahlCard, markt: poMarktCard });
}
