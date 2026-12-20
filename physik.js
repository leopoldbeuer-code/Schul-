/* Physik: Quiz nach Klassenstufe und Labore (Stromkreis, Wurf, Linsen) */

const PH = {
  stoffe: [
    ['Welche drei Aggregatzustände kennst du aus dem Alltag?', 'fest, flüssig, gasförmig', ['hart, weich, nass', 'warm, kalt, heiß', 'leicht, schwer, groß'], 'Wasser kommt als Eis, Wasser und Dampf vor.'],
    ['Wie heißt der Übergang von fest zu flüssig?', 'Schmelzen', ['Verdampfen', 'Kondensieren', 'Erstarren'], 'Eis schmilzt bei 0 °C.'],
    ['Wie heißt der Übergang von gasförmig zu flüssig?', 'Kondensieren', ['Sublimieren', 'Schmelzen', 'Verdunsten'], 'Am kalten Spiegel kondensiert Wasserdampf.'],
    ['Bei welcher Temperatur siedet Wasser (auf Meereshöhe)?', '100 °C', ['50 °C', '0 °C', '212 °C'], 'Im Gebirge siedet Wasser schon etwas früher.'],
    ['Was passiert mit den meisten Stoffen beim Erwärmen?', 'Sie dehnen sich aus', ['Sie ziehen sich zusammen', 'Sie werden schwerer', 'Nichts'], 'Deshalb haben Brücken Dehnungsfugen.'],
    ['Woraus bestehen alle Stoffe nach dem Teilchenmodell?', 'Aus winzigen Teilchen', ['Aus Luft', 'Aus Licht', 'Aus Wasser'], 'Die Teilchen bewegen sich ständig.'],
    ['In welchem Zustand bewegen sich die Teilchen am freiesten?', 'gasförmig', ['fest', 'flüssig', 'In allen gleich'], 'Gase füllen jeden Raum aus.'],
    ['Was ist die Einheit der Masse?', 'Kilogramm (kg)', ['Meter (m)', 'Liter (l)', 'Newton (N)'], '1 kg = 1000 g.'],
    ['Wasser hat eine besondere Eigenschaft: Eis …', 'schwimmt auf Wasser', ['sinkt immer', 'ist schwerer als Wasser', 'kann nicht schmelzen'], 'Wasser ist bei 4 °C am dichtesten.'],
    ['Was misst man mit einem Thermometer?', 'Temperatur', ['Masse', 'Länge', 'Zeit'], 'Einheit: Grad Celsius (°C).'],
  ],
  magnet: [
    ['Welche Metalle zieht ein Magnet an?', 'Eisen, Nickel, Kobalt', ['Kupfer, Gold, Silber', 'Alle Metalle', 'Aluminium und Zink'], 'Sie heißen ferromagnetisch.'],
    ['Wie heißen die beiden Pole eines Magneten?', 'Nordpol und Südpol', ['Plus und Minus', 'Oben und Unten', 'Ost und West'], 'Gleiche Pole stoßen sich ab.'],
    ['Was passiert, wenn zwei Nordpole sich nähern?', 'Sie stoßen sich ab', ['Sie ziehen sich an', 'Nichts', 'Sie werden heiß'], 'Ungleiche Pole ziehen sich an.'],
    ['Warum zeigt eine Kompassnadel nach Norden?', 'Die Erde ist selbst ein großer Magnet', ['Wegen der Sonne', 'Wegen des Windes', 'Weil sie schwerer ist'], 'Der magnetische Südpol der Erde liegt in der Nähe des geografischen Nordpols.'],
    ['Was passiert, wenn man einen Stabmagneten in der Mitte durchbricht?', 'Es entstehen zwei neue Magnete mit je zwei Polen', ['Ein Nord- und ein Südpol-Stück', 'Der Magnetismus verschwindet', 'Nur ein Teil bleibt magnetisch'], 'Einzelne Pole gibt es nicht.'],
    ['Wie kann man Magnetfeldlinien sichtbar machen?', 'Mit Eisenfeilspänen', ['Mit Wasser', 'Mit Mehl', 'Mit einer Taschenlampe'], 'Die Späne richten sich entlang der Feldlinien aus.'],
    ['Wo ist ein Stabmagnet am stärksten?', 'An den Polen', ['In der Mitte', 'Überall gleich', 'Nur innen'], 'In der Mitte zieht er kaum an.'],
    ['Was zerstört den Magnetismus eines Magneten?', 'Starkes Erhitzen oder Schläge', ['Kälte', 'Wasser', 'Licht'], 'Die Elementarmagnete geraten durcheinander.'],
  ],
  strom1: [
    ['Was braucht ein einfacher Stromkreis?', 'Quelle, Leitungen und einen Verbraucher in einem geschlossenen Kreis', ['Nur eine Batterie', 'Nur eine Lampe', 'Einen offenen Kreis'], 'Ist der Kreis offen, fließt kein Strom.'],
    ['Welcher Stoff ist ein guter Leiter?', 'Kupfer', ['Gummi', 'Holz', 'Glas'], 'Kabel bestehen innen aus Kupfer.'],
    ['Welcher Stoff ist ein Isolator?', 'Kunststoff', ['Eisen', 'Aluminium', 'Silber'], 'Kabel sind außen mit Kunststoff isoliert.'],
    ['Was macht ein Schalter?', 'Er öffnet oder schließt den Stromkreis', ['Er erzeugt Strom', 'Er speichert Strom', 'Er macht Strom stärker'], 'Offener Schalter: Lampe aus.'],
    ['Was ist eine Reihenschaltung?', 'Alle Bauteile liegen hintereinander in einem Kreis', ['Alle liegen nebeneinander auf eigenen Wegen', 'Es gibt keinen Schalter', 'Nur eine Lampe'], 'Fällt eine Lampe aus, gehen alle aus.'],
    ['Was ist der Vorteil der Parallelschaltung im Haus?', 'Jedes Gerät kann einzeln an- und ausgeschaltet werden', ['Sie ist billiger', 'Sie braucht keine Kabel', 'Strom fließt schneller'], 'Jedes Gerät hat seinen eigenen Zweig.'],
    ['Warum ist Strom aus der Steckdose gefährlich?', 'Die Spannung von 230 V kann tödlich sein', ['Weil er heiß ist', 'Weil er schnell ist', 'Ist er nicht'], 'Nie an Steckdosen herumbasteln!'],
    ['Was ist ein Kurzschluss?', 'Strom fließt ohne Verbraucher direkt zurück zur Quelle', ['Ein sehr kurzes Kabel', 'Eine kaputte Lampe', 'Ein ausgeschalteter Schalter'], 'Dabei wird es gefährlich heiß. Sicherungen schützen davor.'],
    ['In welcher Einheit misst man die Spannung?', 'Volt (V)', ['Ampere (A)', 'Ohm (Ω)', 'Watt (W)'], 'Eine Flachbatterie hat 4,5 V.'],
  ],
  optik1: [
    ['Wie breitet sich Licht aus?', 'Geradlinig in alle Richtungen', ['In Kurven', 'Nur nach oben', 'Nur im Dunkeln'], 'Deshalb entstehen scharfe Schatten.'],
    ['Wie entsteht ein Schatten?', 'Ein Körper hält das Licht auf', ['Licht wird schwarz', 'Die Lampe ist kaputt', 'Durch Spiegelung'], 'Hinter dem Körper kommt kein Licht an.'],
    ['Was ist eine Sonnenfinsternis?', 'Der Mond schiebt sich zwischen Sonne und Erde', ['Die Erde steht zwischen Sonne und Mond', 'Die Sonne geht aus', 'Wolken verdecken die Sonne'], 'Der Mondschatten fällt auf die Erde.'],
    ['Was ist eine Mondfinsternis?', 'Der Mond tritt in den Schatten der Erde', ['Der Mond verdeckt die Sonne', 'Der Mond leuchtet nicht mehr selbst', 'Neumond'], 'Der Mond wirkt dann oft rötlich.'],
    ['Wie wird Licht an einem Spiegel reflektiert?', 'Einfallswinkel = Ausfallswinkel', ['Immer senkrecht', 'Gar nicht', 'Doppelt so steil'], 'Das ist das Reflexionsgesetz.'],
    ['Welcher Körper ist eine Lichtquelle?', 'Die Sonne', ['Der Mond', 'Ein Spiegel', 'Ein weißes Blatt'], 'Der Mond wird nur angestrahlt.'],
    ['Wie schnell ist Licht ungefähr?', '300.000 km pro Sekunde', ['300 km pro Stunde', '1.000 km pro Sekunde', 'Unendlich schnell'], 'Vom Mond braucht Licht gut eine Sekunde.'],
    ['Was passiert mit weißem Licht in einem Prisma?', 'Es wird in die Regenbogenfarben zerlegt', ['Es wird schwarz', 'Es wird heller', 'Nichts'], 'Weißes Licht ist eine Mischung aller Farben.'],
  ],
  akustik: [
    ['Wie entsteht Schall?', 'Durch Schwingungen eines Körpers', ['Durch Licht', 'Durch Wärme', 'Durch Magnetismus'], 'Eine Gitarrensaite schwingt hin und her.'],
    ['Wo kann sich Schall nicht ausbreiten?', 'Im Vakuum (luftleerer Raum)', ['In Wasser', 'In Holz', 'In Luft'], 'Im Weltall ist es still.'],
    ['Wie schnell ist Schall in Luft ungefähr?', '340 m pro Sekunde', ['340 km pro Sekunde', '3 m pro Sekunde', 'So schnell wie Licht'], 'Deshalb hört man den Donner nach dem Blitz.'],
    ['Was bestimmt die Tonhöhe?', 'Die Frequenz (Schwingungen pro Sekunde)', ['Die Lautstärke', 'Die Farbe', 'Die Temperatur'], 'Hohe Frequenz = hoher Ton.'],
    ['In welcher Einheit misst man die Frequenz?', 'Hertz (Hz)', ['Dezibel (dB)', 'Meter (m)', 'Volt (V)'], 'Menschen hören etwa 20 bis 20.000 Hz.'],
    ['In welcher Einheit misst man die Lautstärke?', 'Dezibel (dB)', ['Hertz (Hz)', 'Newton (N)', 'Watt (W)'], 'Ab etwa 85 dB kann Lärm dauerhaft schaden.'],
    ['Was ist ein Echo?', 'Zurückgeworfener Schall', ['Sehr leiser Schall', 'Ein hoher Ton', 'Schall im Wasser'], 'Fledermäuse orientieren sich mit Echos.'],
    ['Was ist Ultraschall?', 'Schall über 20.000 Hz, den Menschen nicht hören', ['Sehr lauter Schall', 'Schall unter 20 Hz', 'Licht'], 'Ärzte nutzen ihn für Untersuchungen.'],
  ],
  mech1: [
    ['In welcher Einheit misst man Kräfte?', 'Newton (N)', ['Kilogramm (kg)', 'Joule (J)', 'Watt (W)'], 'Benannt nach Isaac Newton.'],
    ['Woran erkennt man, dass eine Kraft wirkt?', 'Ein Körper wird verformt oder ändert seine Bewegung', ['Er wird wärmer', 'Er wird heller', 'Er wird schwerer'], 'Kräfte selbst sieht man nicht.'],
    ['Was ist der Unterschied zwischen Masse und Gewichtskraft?', 'Die Masse ist überall gleich, die Gewichtskraft hängt vom Ort ab', ['Es gibt keinen', 'Die Masse ändert sich auf dem Mond', 'Die Gewichtskraft ist überall gleich'], 'Auf dem Mond wiegt man nur etwa ein Sechstel.'],
    ['Welche Gewichtskraft hat 1 kg auf der Erde ungefähr?', '10 N (genauer 9,81 N)', ['1 N', '100 N', '1 kg'], 'Ortsfaktor g ≈ 9,81 N/kg.'],
    ['Womit misst man Kräfte?', 'Mit einem Kraftmesser (Federkraftmesser)', ['Mit einem Thermometer', 'Mit einem Lineal allein', 'Mit einer Uhr'], 'Die Feder dehnt sich je nach Kraft.'],
    ['Was besagt das Hookesche Gesetz?', 'Die Dehnung einer Feder ist proportional zur Kraft', ['Kraft ist Masse mal Zeit', 'Federn werden immer kürzer', 'Kraft ist unabhängig von der Dehnung'], 'Doppelte Kraft, doppelte Dehnung (im elastischen Bereich).'],
    ['Was bewirkt Reibung?', 'Sie bremst Bewegungen', ['Sie beschleunigt immer', 'Sie macht Körper leichter', 'Nichts'], 'Ohne Reibung könnten wir nicht laufen.'],
    ['Was ist ein Hebel?', 'Eine starre Stange, die um einen Drehpunkt drehbar ist', ['Ein Seil', 'Eine Feder', 'Ein Magnet'], 'Kraft mal Kraftarm = Last mal Lastarm.'],
    ['Die Goldene Regel der Mechanik sagt:', 'Was man an Kraft spart, muss man an Weg zusetzen', ['Kraft und Weg sinken zusammen', 'Maschinen erzeugen Energie', 'Reibung ist immer null'], 'Ein Flaschenzug spart Kraft, aber man zieht mehr Seil.'],
  ],
  waerme: [
    ['Was ist der Unterschied zwischen Temperatur und Wärme?', 'Temperatur beschreibt, wie warm etwas ist, Wärme ist übertragene Energie', ['Es gibt keinen', 'Wärme misst man in °C', 'Temperatur ist eine Energie'], 'Wärme fließt immer vom wärmeren zum kälteren Körper.'],
    ['Wie gelangt die Wärme der Sonne zur Erde?', 'Durch Wärmestrahlung', ['Durch Wärmeleitung', 'Durch Strömung', 'Gar nicht'], 'Im Weltall gibt es keine Luft zum Leiten.'],
    ['Wie wird Wärme in einem Metalllöffel im Tee transportiert?', 'Durch Wärmeleitung', ['Durch Wärmestrahlung', 'Durch Wärmeströmung', 'Durch Schall'], 'Metalle leiten Wärme gut.'],
    ['Wie verteilt eine Heizung die Wärme im Raum hauptsächlich?', 'Durch Wärmeströmung (warme Luft steigt auf)', ['Durch Wärmeleitung', 'Nur durch Licht', 'Durch Schall'], 'Warme Luft hat eine geringere Dichte.'],
    ['Was ist der absolute Nullpunkt?', '−273,15 °C (0 Kelvin)', ['0 °C', '−100 °C', '−1000 °C'], 'Kälter geht es nicht.'],
    ['Warum hält eine Daunenjacke warm?', 'Die eingeschlossene Luft ist ein schlechter Wärmeleiter', ['Daunen erzeugen Wärme', 'Sie spiegelt Licht', 'Sie ist schwer'], 'Doppelfenster nutzen dasselbe Prinzip.'],
    ['Welche Farbe heizt sich in der Sonne am stärksten auf?', 'Schwarz', ['Weiß', 'Silber', 'Hellgelb'], 'Dunkle Flächen absorbieren mehr Strahlung.'],
    ['In welcher Einheit misst man Energie?', 'Joule (J)', ['Newton (N)', 'Grad (°)', 'Pascal (Pa)'], 'Auch Kilowattstunden (kWh) sind üblich.'],
  ],
  bewegung: [
    ['Wie berechnet man die Geschwindigkeit?', 'v = Weg : Zeit', ['v = Weg · Zeit', 'v = Zeit : Weg', 'v = Masse · Weg'], 'v = s / t.'],
    ['Ein Radfahrer fährt 30 km in 2 Stunden. Wie schnell ist er im Schnitt?', '15 km/h', ['60 km/h', '32 km/h', '28 km/h'], '30 km : 2 h = 15 km/h.'],
    ['Wie viele km/h sind 10 m/s?', '36 km/h', ['10 km/h', '100 km/h', '3,6 km/h'], 'm/s mal 3,6 ergibt km/h.'],
    ['Was ist eine gleichförmige Bewegung?', 'Die Geschwindigkeit bleibt konstant', ['Die Geschwindigkeit nimmt zu', 'Der Körper steht still', 'Die Richtung ändert sich ständig'], 'Im s-t-Diagramm eine Gerade.'],
    ['Was beschreibt die Beschleunigung?', 'Wie schnell sich die Geschwindigkeit ändert', ['Wie weit man fährt', 'Wie schwer man ist', 'Die Zeit bis zum Ziel'], 'Einheit: m/s².'],
    ['Wie lang ist der Anhalteweg ungefähr bei doppelter Geschwindigkeit?', 'Der Bremsweg wird etwa viermal so lang', ['Genauso lang', 'Doppelt so lang', 'Halb so lang'], 'Der Bremsweg wächst mit dem Quadrat der Geschwindigkeit.'],
    ['Mit welcher Beschleunigung fallen Körper ohne Luftwiderstand auf der Erde?', 'etwa 9,81 m/s²', ['1 m/s²', '100 m/s²', 'Schwere schneller als leichte'], 'Im Vakuum fallen Feder und Hammer gleich schnell.'],
    ['Was zeigt ein Tachometer an?', 'Die Momentangeschwindigkeit', ['Die Durchschnittsgeschwindigkeit der Fahrt', 'Die Strecke', 'Die Beschleunigung'], 'Der Kilometerzähler zeigt die Strecke.'],
  ],
  energie: [
    ['Was besagt der Energieerhaltungssatz?', 'Energie geht nicht verloren, sie wird nur umgewandelt', ['Energie wird verbraucht', 'Energie entsteht aus dem Nichts', 'Energie ist immer Wärme'], '„Verbrauchte“ Energie wird meist zu Wärme.'],
    ['Welche Energieform hat ein hochgehobener Stein?', 'Lageenergie (potenzielle Energie)', ['Bewegungsenergie', 'Chemische Energie', 'Kernenergie'], 'E = m · g · h.'],
    ['Welche Energieform hat ein fahrendes Auto?', 'Bewegungsenergie (kinetische Energie)', ['Lageenergie', 'Spannenergie', 'Strahlungsenergie'], 'E = ½ · m · v².'],
    ['Welche Umwandlung findet in einer Solarzelle statt?', 'Licht in elektrische Energie', ['Wärme in Licht', 'Elektrische in chemische Energie', 'Bewegung in Licht'], 'Photovoltaik.'],
    ['Was ist Leistung?', 'Energie pro Zeit', ['Kraft mal Weg', 'Masse mal Beschleunigung', 'Spannung mal Widerstand'], 'Einheit Watt: 1 W = 1 J/s.'],
    ['Was bedeutet ein Wirkungsgrad von 25 %?', 'Nur ein Viertel der Energie wird genutzt', ['Das Gerät ist zu 25 % kaputt', 'Es gibt 25 % mehr Energie', 'Es läuft 25 Minuten'], 'Der Rest wird meist zu Wärme.'],
    ['Welche Energiequelle ist erneuerbar?', 'Windkraft', ['Kohle', 'Erdgas', 'Erdöl'], 'Auch Sonne, Wasser, Biomasse, Erdwärme.'],
    ['Wie viel Energie ist 1 kWh?', '3.600.000 J', ['1.000 J', '60 J', '3.600 J'], '1 kW · 3600 s.'],
  ],
  ohm: [
    ['Wie lautet das ohmsche Gesetz?', 'U = R · I', ['U = R : I', 'I = U · R', 'R = U · I'], 'Spannung = Widerstand mal Stromstärke.'],
    ['In welcher Einheit misst man die Stromstärke?', 'Ampere (A)', ['Volt (V)', 'Ohm (Ω)', 'Watt (W)'], 'Benannt nach André-Marie Ampère.'],
    ['An 12 V liegt ein Widerstand von 4 Ω. Wie groß ist die Stromstärke?', '3 A', ['48 A', '0,33 A', '16 A'], 'I = U : R = 12 V : 4 Ω.'],
    ['Wie schaltet man ein Strommessgerät?', 'In Reihe zum Bauteil', ['Parallel zum Bauteil', 'Gar nicht', 'Nur an die Steckdose'], 'Der Strom muss durch das Messgerät fließen.'],
    ['Wie schaltet man ein Spannungsmessgerät?', 'Parallel zum Bauteil', ['In Reihe zum Bauteil', 'Statt der Batterie', 'Gar nicht'], 'Es misst den Unterschied zwischen zwei Punkten.'],
    ['Zwei Widerstände von 10 Ω in Reihe ergeben …', '20 Ω', ['5 Ω', '10 Ω', '100 Ω'], 'In Reihe addieren sich Widerstände.'],
    ['Zwei Widerstände von 10 Ω parallel ergeben …', '5 Ω', ['20 Ω', '10 Ω', '0 Ω'], 'Parallel wird der Gesamtwiderstand kleiner.'],
    ['Wie berechnet man die elektrische Leistung?', 'P = U · I', ['P = U : I', 'P = R · t', 'P = I : U'], 'Ein Wasserkocher: 230 V · 8,7 A ≈ 2000 W.'],
    ['Wovon hängt der Widerstand eines Drahtes ab?', 'Von Länge, Querschnitt und Material', ['Nur von der Farbe', 'Von der Spannung allein', 'Von nichts'], 'Längere, dünnere Drähte haben mehr Widerstand.'],
  ],
  atom: [
    ['Woraus besteht ein Atomkern?', 'Aus Protonen und Neutronen', ['Aus Elektronen', 'Nur aus Protonen', 'Aus Photonen'], 'Die Elektronen bilden die Hülle.'],
    ['Was sind Isotope?', 'Atome eines Elements mit unterschiedlich vielen Neutronen', ['Atome mit verschieden vielen Protonen', 'Moleküle', 'Ionen'], 'Z. B. C-12 und C-14.'],
    ['Welche Strahlung ist am durchdringendsten?', 'Gammastrahlung', ['Alphastrahlung', 'Betastrahlung', 'Alle gleich'], 'Alphastrahlung wird schon von Papier gestoppt.'],
    ['Was ist Alphastrahlung?', 'Heliumkerne (2 Protonen, 2 Neutronen)', ['Elektronen', 'Licht', 'Schall'], 'Sie hat eine kurze Reichweite.'],
    ['Was bedeutet Halbwertszeit?', 'Die Zeit, nach der die Hälfte der Kerne zerfallen ist', ['Die halbe Lebensdauer eines Menschen', 'Die Zeit bis zum vollständigen Zerfall', 'Die halbe Strahlung pro Sekunde'], 'Bei C-14 sind es etwa 5730 Jahre.'],
    ['Womit misst man radioaktive Strahlung?', 'Mit einem Geiger-Müller-Zählrohr', ['Mit einem Thermometer', 'Mit einem Kompass', 'Mit einem Prisma'], 'Es knackt bei jedem Teilchen.'],
    ['Was passiert bei der Kernspaltung?', 'Ein schwerer Kern zerfällt in leichtere Kerne, dabei wird Energie frei', ['Zwei leichte Kerne verschmelzen', 'Elektronen verschwinden', 'Atome werden größer'], 'So funktionieren Kernkraftwerke.'],
    ['Was passiert in der Sonne?', 'Kernfusion von Wasserstoff zu Helium', ['Kernspaltung von Uran', 'Verbrennung von Kohle', 'Chemische Reaktionen mit Sauerstoff'], 'Dabei wird riesig viel Energie frei.'],
  ],
  newton: [
    ['Was besagt das erste newtonsche Gesetz (Trägheit)?', 'Ein Körper bleibt in Ruhe oder gleichförmiger Bewegung, solange keine Kraft wirkt', ['Jeder Körper bleibt irgendwann stehen', 'Kraft ist Masse mal Beschleunigung', 'Zu jeder Kraft gibt es eine Gegenkraft'], 'Deshalb braucht man im Auto einen Gurt.'],
    ['Wie lautet das zweite newtonsche Gesetz?', 'F = m · a', ['F = m · v', 'F = m : a', 'F = a : m'], 'Kraft = Masse mal Beschleunigung.'],
    ['Was besagt das dritte newtonsche Gesetz?', 'Actio = Reactio: Jede Kraft hat eine gleich große Gegenkraft', ['Kraft ist Masse mal Beschleunigung', 'Alles fällt gleich schnell', 'Energie bleibt erhalten'], 'Eine Rakete stößt Gas nach hinten und wird nach vorn gedrückt.'],
    ['Ein Auto (1000 kg) beschleunigt mit 2 m/s². Welche Kraft ist nötig?', '2000 N', ['500 N', '1002 N', '200 N'], 'F = 1000 kg · 2 m/s².'],
    ['Was ist der Impuls?', 'Masse mal Geschwindigkeit', ['Kraft mal Weg', 'Masse mal Beschleunigung', 'Energie pro Zeit'], 'p = m · v. Er bleibt bei Stößen erhalten.'],
    ['Warum spürt man in einer Kurve eine Kraft nach außen?', 'Wegen der Trägheit will der Körper geradeaus weiter', ['Wegen der Erdanziehung', 'Wegen des Fahrtwinds', 'Wegen der Reibung der Reifen'], 'Die Zentripetalkraft hält uns auf der Kurvenbahn.'],
    ['Wer entdeckte das Gravitationsgesetz?', 'Isaac Newton', ['Albert Einstein', 'Galileo Galilei', 'Marie Curie'], 'Laut Legende inspirierte ihn ein fallender Apfel.'],
    ['Was hält den Mond auf seiner Bahn?', 'Die Gravitationskraft der Erde', ['Der Sonnenwind', 'Magnetismus', 'Nichts, er fliegt geradeaus'], 'Ohne sie würde er davonfliegen.'],
  ],
  induktion: [
    ['Was entsteht um einen stromdurchflossenen Leiter?', 'Ein Magnetfeld', ['Ein Schallfeld', 'Licht', 'Nichts'], 'Das entdeckte Ørsted 1820.'],
    ['Wie kann man ein Magnetfeld einer Spule verstärken?', 'Mit einem Eisenkern und mehr Windungen', ['Mit einem Holzkern', 'Mit weniger Strom', 'Mit Kunststoff'], 'So baut man Elektromagnete.'],
    ['Was ist elektromagnetische Induktion?', 'Ein sich änderndes Magnetfeld erzeugt eine Spannung', ['Ein Magnet zieht Eisen an', 'Strom erzeugt Wärme', 'Licht erzeugt Schatten'], 'Entdeckt von Michael Faraday.'],
    ['Wo nutzt man Induktion?', 'Im Generator und im Transformator', ['Im Thermometer', 'In der Lupe', 'Im Spiegel'], 'Kraftwerke erzeugen so Strom.'],
    ['Ein Transformator hat 100 Windungen innen und 1000 außen. 23 V am Eingang ergeben …', '230 V', ['2,3 V', '23 V', '2300 V'], 'U₂/U₁ = N₂/N₁.'],
    ['Warum nutzt man Hochspannungsleitungen?', 'Bei hoher Spannung fließt weniger Strom, es geht weniger Energie verloren', ['Weil es billiger aussieht', 'Damit Vögel nicht landen', 'Weil Strom dann schneller ist'], 'Verluste wachsen mit dem Quadrat der Stromstärke.'],
    ['Was ist ein Elektromotor?', 'Er wandelt elektrische Energie in Bewegungsenergie um', ['Er erzeugt Licht', 'Er speichert Strom', 'Er wandelt Wärme in Strom um'], 'Der Generator macht es umgekehrt.'],
    ['Was beschreibt die Lorentzkraft?', 'Die Kraft auf bewegte Ladungen im Magnetfeld', ['Die Anziehung zweier Massen', 'Die Reibung', 'Den Auftrieb'], 'Sie treibt Elektromotoren an.'],
  ],
  schwing: [
    ['Was ist die Periodendauer?', 'Die Zeit für eine vollständige Schwingung', ['Die größte Auslenkung', 'Die Anzahl der Schwingungen', 'Die Länge der Welle'], 'T = 1 / f.'],
    ['Wovon hängt die Periodendauer eines Fadenpendels ab?', 'Von der Pendellänge (und g)', ['Von der Masse', 'Von der Farbe', 'Von der Auslenkung (bei großen Winkeln stark)'], 'T = 2π · √(l/g).'],
    ['Was ist die Amplitude?', 'Die größte Auslenkung', ['Die Frequenz', 'Die Wellenlänge', 'Die Geschwindigkeit'], 'Bei Schall: Lautstärke.'],
    ['Wie lautet die Wellengleichung?', 'c = λ · f', ['c = λ : f', 'c = f : λ', 'c = λ + f'], 'Ausbreitungsgeschwindigkeit = Wellenlänge mal Frequenz.'],
    ['Was ist der Unterschied zwischen Längs- und Querwellen?', 'Bei Querwellen schwingen die Teilchen senkrecht zur Ausbreitung', ['Es gibt keinen', 'Querwellen sind immer langsamer', 'Längswellen gibt es nur im Vakuum'], 'Schall in Luft ist eine Längswelle.'],
    ['Was ist Interferenz?', 'Die Überlagerung von Wellen', ['Das Zurückwerfen einer Welle', 'Das Abbremsen einer Welle', 'Die Erzeugung von Wellen'], 'Wellen können sich verstärken oder auslöschen.'],
    ['Was ist Resonanz?', 'Starkes Mitschwingen bei der Eigenfrequenz', ['Ein Echo', 'Das Ende einer Schwingung', 'Eine Dämpfung'], 'Deshalb dürfen Soldaten nicht im Gleichschritt über Brücken marschieren.'],
    ['Was beschreibt der Doppler-Effekt?', 'Die Tonhöhe ändert sich, wenn sich die Quelle bewegt', ['Schall wird lauter im Wasser', 'Licht wird gebrochen', 'Wellen verschwinden'], 'Ein Martinshorn klingt beim Näherkommen höher.'],
  ],
  quanten: [
    ['Was zeigt der Fotoeffekt?', 'Licht besteht aus Energiepaketen (Photonen)', ['Licht ist nur eine Welle', 'Elektronen sind Wellen ohne Masse', 'Licht hat keine Energie'], 'Einstein bekam dafür den Nobelpreis.'],
    ['Wie berechnet man die Energie eines Photons?', 'E = h · f', ['E = m · g · h', 'E = ½ m v²', 'E = U · I'], 'h ist das plancksche Wirkungsquantum.'],
    ['Was bedeutet Welle-Teilchen-Dualismus?', 'Licht und Materie zeigen je nach Versuch Wellen- oder Teilcheneigenschaften', ['Alles ist entweder Welle oder Teilchen', 'Wellen werden zu Teilchen, wenn sie kalt sind', 'Nur Schall ist eine Welle'], 'Das zeigt z. B. der Doppelspaltversuch.'],
    ['Was besagt die heisenbergsche Unschärferelation?', 'Ort und Impuls lassen sich nicht gleichzeitig beliebig genau bestimmen', ['Messgeräte sind immer ungenau', 'Alles ist unscharf', 'Licht ist unscharf'], 'Das ist eine Grundeigenschaft der Natur.'],
    ['Was besagt E = m · c²?', 'Masse und Energie sind gleichwertig', ['Energie ist Masse mal Geschwindigkeit', 'Licht hat Masse', 'Masse verschwindet nie'], 'Schon kleine Massen entsprechen riesiger Energie.'],
    ['Was passiert nach der speziellen Relativitätstheorie mit Uhren bei hoher Geschwindigkeit?', 'Sie gehen langsamer (Zeitdilatation)', ['Sie gehen schneller', 'Nichts', 'Sie bleiben stehen'], 'GPS-Satelliten müssen das berücksichtigen.'],
    ['Was ist ein Laser?', 'Gebündeltes Licht einer Wellenlänge durch stimulierte Emission', ['Eine sehr helle Glühbirne', 'Ein Strahl aus Elektronen', 'Ein Röntgengerät'], 'LASER ist eine Abkürzung.'],
    ['Warum sendet ein Atom Licht bestimmter Farben aus?', 'Elektronen springen zwischen festen Energieniveaus', ['Atome sind farbig', 'Das Licht wird gebrochen', 'Weil es heiß ist und alles leuchtet gleich'], 'Daraus entstehen Spektrallinien.'],
  ],
  astro: [
    ['Wie viele Planeten hat unser Sonnensystem?', 'Acht', ['Neun', 'Sieben', 'Zwölf'], 'Pluto gilt seit 2006 als Zwergplanet.'],
    ['Welcher Planet ist der Sonne am nächsten?', 'Merkur', ['Venus', 'Mars', 'Erde'], 'Merkur, Venus, Erde, Mars, Jupiter, Saturn, Uranus, Neptun.'],
    ['Was ist ein Lichtjahr?', 'Die Strecke, die Licht in einem Jahr zurücklegt', ['Eine Zeitspanne', 'Ein helles Jahr', 'Die Lebensdauer eines Sterns'], 'Etwa 9,46 Billionen km.'],
    ['Wie heißt unsere Galaxie?', 'Milchstraße', ['Andromeda', 'Orion', 'Sonnennebel'], 'Sie enthält über 100 Milliarden Sterne.'],
    ['Was ist ein Schwarzes Loch?', 'Ein Bereich, aus dem nicht einmal Licht entkommt', ['Ein dunkler Planet', 'Ein Loch in der Erde', 'Ein erloschener Mond'], 'Es entsteht z. B. aus sehr massereichen Sternen.'],
    ['Warum gibt es Jahreszeiten?', 'Die Erdachse ist geneigt', ['Die Erde ist im Sommer näher an der Sonne', 'Die Sonne wird heißer', 'Wegen des Mondes'], 'Die Achse ist etwa 23,4° geneigt.'],
    ['Was ist der Urknall?', 'Der Beginn des Universums vor etwa 13,8 Milliarden Jahren', ['Eine Explosion auf der Sonne', 'Ein Meteoriteneinschlag', 'Die Entstehung der Erde'], 'Seitdem dehnt sich das Universum aus.'],
    ['Wie lange braucht das Sonnenlicht zur Erde?', 'etwa 8 Minuten', ['1 Sekunde', '1 Tag', '1 Jahr'], 'Die Sonne ist rund 150 Millionen km entfernt.'],
  ],
};

(function physikFach() {
  if (typeof FQ_SUBJECTS === 'undefined') return;
  const G = [5, 6, 7, 8, 9, 10, 11, 12];
  const list = [
    [5, 'stoffe', '🧊', 'Stoffe und Teilchen', 'Aggregatzustände, Teilchenmodell'], [5, 'magnet', '🧲', 'Magnetismus', 'Pole, Kompass, Feldlinien'],
    [6, 'strom1', '💡', 'Elektrischer Stromkreis', 'Leiter, Schalter, Schaltungen'], [6, 'optik1', '🔦', 'Licht und Schatten', 'Finsternis, Spiegel, Farben'], [6, 'akustik', '🔊', 'Schall', 'Tonhöhe, Lautstärke, Echo'],
    [7, 'mech1', '🏋️', 'Kraft und Masse', 'Newton, Gewichtskraft, Hebel'], [7, 'waerme', '🌡️', 'Wärme', 'Leitung, Strömung, Strahlung'],
    [8, 'bewegung', '🚲', 'Bewegungen', 'Geschwindigkeit, Bremsweg'], [8, 'energie', '⚡', 'Energie', 'Formen, Erhaltung, Leistung'],
    [9, 'ohm', '🔌', 'Ohmsches Gesetz', 'Spannung, Strom, Widerstand'], [9, 'atom', '☢️', 'Atome und Radioaktivität', 'Strahlung, Halbwertszeit'],
    [10, 'newton', '🍎', 'Newtonsche Gesetze', 'Trägheit, F = m · a, Impuls'], [10, 'induktion', '🌀', 'Elektromagnetismus', 'Induktion, Trafo, Motor'],
    [11, 'schwing', '〰️', 'Schwingungen und Wellen', 'Pendel, Interferenz, Doppler'],
    [12, 'quanten', '⚛️', 'Quanten und Relativität', 'Photonen, E = mc²'], [12, 'astro', '🪐', 'Astrophysik', 'Planeten, Sterne, Urknall'],
  ];
  FQ_SUBJECTS.physik = {
    title: 'Physik', icon: '⚛️', color: '#0891b2', grades: G,
    intro: 'Von Magneten bis Quanten, nach Klassenstufe. Dazu Labore: Stromkreis, Wurf-Simulator und Linsen.',
    modes: list.map(([g, id, icon, name, sub]) => ({ g, id, icon, name, sub, make: ((f) => Object.assign(() => { const q = f(); if (q.opts.some((o) => o.length > 34)) q.long = true; return q; }, { pool: f.pool }))(lsGap(PH[id])) })),
  };
})();

/* =====================  ⚡ STROMKREIS-LABOR  ===================== */
const phs = { mode: 'reihe', U: 6, R1: 10, R2: 20, sw: true };
function phStromCard() {
  const card = el('div', { class: 'card en-card f3-card' });
  const draw = () => {
    const { mode, U, R1, R2, sw } = phs, par = mode === 'par';
    const Rg = par ? (R1 * R2) / (R1 + R2) : R1 + R2, I = sw ? U / Rg : 0;
    const I1 = sw ? (par ? U / R1 : I) : 0, I2 = sw ? (par ? U / R2 : I) : 0, U1 = I1 * R1, U2 = I2 * R2;
    const n = (v, d = 2) => (Math.round(v * 10 ** d) / 10 ** d).toString().replace('.', ',');
    const glow = (p) => Math.min(1, Math.sqrt(p / 4)); // Leistung in W -> Helligkeit
    const bulb = (x, y, P, lab) => `<g transform="translate(${x} ${y})"><circle r="${16 + 10 * glow(P)}" fill="rgba(253,224,71,${0.5 * glow(P)})"/><circle r="15" class="ph-bulb" style="fill:rgba(253,224,71,${0.15 + 0.85 * glow(P)})"/><path d="M -7 -7 L 7 7 M 7 -7 L -7 7" class="ph-wire"/><text y="34" text-anchor="middle" class="ph-lab">${lab}</text></g>`;
    const dot = (d, dur, on) => (on ? [0, 1, 2].map((k) => `<circle r="4" class="ph-e"><animateMotion dur="${dur}s" begin="${-k * dur / 3}s" repeatCount="indefinite" path="${d}"/></circle>`).join('') : '');
    const sp = (i) => (i > 0 ? Math.max(0.6, 6 / (i * 4)) : 0);
    let s = `<svg viewBox="0 0 420 260" class="ph-svg" role="img" aria-label="Stromkreis">`;
    // Batterie links, Schalter oben
    s += `<g transform="translate(40 130)"><line x1="-14" y1="-8" x2="14" y2="-8" class="ph-wire" style="stroke-width:4"/><line x1="-8" y1="6" x2="8" y2="6" class="ph-wire" style="stroke-width:7"/><text x="22" y="4" text-anchor="start" class="ph-lab">${U} V</text></g>`;
    s += `<path d="M 40 122 L 40 40 L 140 40" class="ph-wire"/><path d="M 180 40 L 380 40 L 380 ${par ? 220 : 220}" class="ph-wire"/><path d="M 40 136 L 40 220 L 380 220" class="ph-wire"/>`;
    s += `<g class="ph-sw" data-sw="1"><circle cx="140" cy="40" r="4" class="ph-node"/><circle cx="180" cy="40" r="4" class="ph-node"/><line x1="140" y1="40" x2="${sw ? 180 : 172}" y2="${sw ? 40 : 14}" class="ph-wire" style="stroke-width:4"/><rect x="128" y="0" width="64" height="56" fill="transparent"/><text x="160" y="66" text-anchor="middle" class="ph-lab">Schalter</text></g>`;
    if (par) {
      s += `<path d="M 260 40 L 260 220 M 330 40 L 330 220" class="ph-wire"/>`;
      s += bulb(260, 130, I1 * U1, `R₁ ${R1} Ω`) + bulb(330, 130, I2 * U2, `R₂ ${R2} Ω`);
      s += dot('M 40 220 L 40 40 L 260 40 L 260 220 Z', sp(I1) * 2, sw) + dot('M 40 220 L 40 40 L 330 40 L 330 220 Z', sp(I2) * 2, sw);
    } else {
      s += bulb(380, 100, I * U1, `R₁ ${R1} Ω`) + bulb(380, 170, I * U2, `R₂ ${R2} Ω`);
      for (let k = 0; k < 3; k++) s += sw ? `<circle r="4" class="ph-e"><animateMotion dur="${sp(I) * 3}s" begin="${-k * sp(I)}s" repeatCount="indefinite" path="M 40 220 L 40 40 L 380 40 L 380 220 Z"/></circle>` : '';
    }
    s += '</svg>';
    const fig = el('div', { class: 'ph-fig' }); fig.innerHTML = s;
    fig.querySelector('[data-sw]').addEventListener('click', () => { phs.sw = !phs.sw; buzz?.(5); draw(); });
    const sl = (label, key, min, max, step, unit) => {
      const out = el('b', {}, `${phs[key]} ${unit}`);
      return el('label', { class: 'b3-slider' }, el('span', { class: 'small muted' }, label, ': ', out), el('input', { type: 'range', min, max, step, value: phs[key], class: 'b3-range', 'aria-label': label, onchange: () => draw(), oninput: (e) => { phs[key] = +e.target.value; out.textContent = `${phs[key]} ${unit}`; } }));
    };
    f3Put(card, el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '⚡ Stromkreis-Labor'), f3Seg([['reihe', 'Reihenschaltung'], ['par', 'Parallelschaltung']], mode, (k) => { phs.mode = k; draw(); })),
      el('p', { class: 'muted small' }, 'Stelle Spannung und Widerstände ein. Die Lampen leuchten so hell, wie viel Leistung sie bekommen. Tippe auf den Schalter, um den Kreis zu öffnen.'),
      fig,
      el('div', { class: 'b3-sliders' }, sl('Spannung U', 'U', 1, 24, 1, 'V'), sl('Widerstand R₁', 'R1', 1, 50, 1, 'Ω'), sl('Widerstand R₂', 'R2', 1, 50, 1, 'Ω')),
      el('div', { class: 'b3-facts' },
        el('div', {}, el('span', { class: 'muted small' }, 'Gesamtwiderstand'), el('b', {}, `${n(Rg)} Ω`), el('span', { class: 'muted small' }, par ? '1/R = 1/R₁ + 1/R₂' : 'R = R₁ + R₂')),
        el('div', {}, el('span', { class: 'muted small' }, 'Stromstärke gesamt'), el('b', {}, `${n(I1 + (par ? I2 : 0))} A`), el('span', { class: 'muted small' }, 'I = U : R')),
        el('div', {}, el('span', { class: 'muted small' }, 'Lampe 1'), el('b', {}, `${n(U1)} V · ${n(I1)} A`), el('span', { class: 'muted small' }, `P = ${n(U1 * I1)} W`)),
        el('div', {}, el('span', { class: 'muted small' }, 'Lampe 2'), el('b', {}, `${n(U2)} V · ${n(I2)} A`), el('span', { class: 'muted small' }, `P = ${n(U2 * I2)} W`))),
      el('p', { class: 'small ch-fact' }, par ? '💡 Parallel: Jede Lampe bekommt die volle Spannung. Die Ströme addieren sich. Schraubst du eine Lampe heraus, leuchtet die andere weiter.' : '💡 Reihe: Überall fließt derselbe Strom, die Spannung teilt sich auf. Der größere Widerstand bekommt mehr Spannung.'));
  };
  draw();
  return card;
}

/* =====================  🚀 WURF-SIMULATOR  ===================== */
const PH_G = { erde: ['🌍 Erde', 9.81], mond: ['🌙 Mond', 1.62], mars: ['🔴 Mars', 3.71], jupiter: ['🪐 Jupiter', 24.79] };
const phw = { v: 20, a: 45, g: 'erde', shots: [], target: null, hits: 0, tries: 0, anim: null };
function phWurfCard() {
  const card = el('div', { class: 'card en-card f3-card' });
  if (!phw.target) phw.target = 15 + Math.round(Math.random() * 40);
  const draw = () => {
    const g = PH_G[phw.g][1], rad = (phw.a * Math.PI) / 180;
    const W = 560, H = 280, P = 30;
    const range = (phw.v ** 2 * Math.sin(2 * rad)) / g, hmax = (phw.v * Math.sin(rad)) ** 2 / (2 * g), T = (2 * phw.v * Math.sin(rad)) / g;
    const maxX = Math.max(60, range * 1.1, ...phw.shots.map((s) => s.r * 1.05), phw.target + 10), maxY = Math.max(20, hmax * 1.2, ...phw.shots.map((s) => s.h * 1.1));
    const sc = Math.min((W - 2 * P) / maxX, (H - 2 * P) / maxY);
    const X = (x) => P + x * sc, Y = (y) => H - P - y * sc;
    const path = (v, a, gg) => { const r = (a * Math.PI) / 180, t1 = (2 * v * Math.sin(r)) / gg, pts = []; for (let i = 0; i <= 60; i++) { const t = (t1 * i) / 60; pts.push(`${X(v * Math.cos(r) * t).toFixed(1)},${Y(v * Math.sin(r) * t - 0.5 * gg * t * t).toFixed(1)}`); } return pts.join(' '); };
    let s = `<svg viewBox="0 0 ${W} ${H}" class="ph-svg" role="img" aria-label="Wurfbahn">`;
    s += `<rect x="0" y="${H - P}" width="${W}" height="${P}" class="ph-ground"/>`;
    for (let m = 0; m <= maxX; m += maxX > 150 ? 50 : maxX > 60 ? 20 : 10) s += `<text x="${X(m)}" y="${H - 10}" text-anchor="middle" class="b3-ax">${m} m</text><line x1="${X(m)}" x2="${X(m)}" y1="${H - P}" y2="${H - P + 4}" class="ph-wire"/>`;
    s += `<g transform="translate(${X(phw.target)} ${H - P})"><rect x="-14" y="-6" width="28" height="6" rx="2" fill="#ef4444"/><text y="-12" text-anchor="middle" font-size="18">🎯</text></g>`;
    phw.shots.slice(-4).forEach((sh, i, arr) => { s += `<polyline points="${path(sh.v, sh.a, sh.g)}" class="ph-old" style="opacity:${0.25 + 0.15 * i}"/>`; });
    s += `<polyline points="${path(phw.v, phw.a, g)}" class="ph-path"/>`;
    s += `<line x1="${X(0)}" y1="${Y(0)}" x2="${X(0) + Math.cos(rad) * 40}" y2="${Y(0) - Math.sin(rad) * 40}" class="ph-cannon"/>`;
    s += `<circle cx="${X(range / 2)}" cy="${Y(hmax)}" r="3" fill="var(--accent)"/><text x="${X(range / 2)}" y="${Y(hmax) - 8}" text-anchor="middle" class="ph-lab">${hmax.toFixed(1).replace('.', ',')} m hoch</text>`;
    s += `<circle id="ph-ball" cx="${X(0)}" cy="${Y(0)}" r="6" fill="#f47230"/>`;
    s += '</svg>';
    const fig = el('div', { class: 'ph-fig' }); fig.innerHTML = s;
    const fire = () => {
      const ball = fig.querySelector('#ph-ball'), t0 = performance.now(), dur = Math.min(2600, Math.max(900, T * 250));
      cancelAnimationFrame(phw.anim);
      const step = (now) => {
        const k = Math.min(1, (now - t0) / dur), t = k * T;
        ball.setAttribute('cx', X(phw.v * Math.cos(rad) * t)); ball.setAttribute('cy', Y(phw.v * Math.sin(rad) * t - 0.5 * g * t * t));
        if (k < 1) { phw.anim = requestAnimationFrame(step); return; }
        const hit = Math.abs(range - phw.target) <= 1.5; phw.tries++;
        phw.shots.push({ v: phw.v, a: phw.a, g, r: range, h: hmax });
        if (hit) { phw.hits++; buzz?.(10); confetti?.(40); phw.msg = `🎯 Treffer! Weite ${range.toFixed(1).replace('.', ',')} m. Neues Ziel!`; phw.target = 15 + Math.round(Math.random() * (phw.g === 'mond' ? 150 : 45)); phw.shots = []; } else { buzz?.(4); phw.msg = `Weite ${range.toFixed(1).replace('.', ',')} m. ${range < phw.target ? 'Zu kurz' : 'Zu weit'} um ${Math.abs(range - phw.target).toFixed(1).replace('.', ',')} m.`; }
        draw();
      };
      phw.anim = requestAnimationFrame(step);
    };
    const sl = (label, key, min, max, unit) => { const out = el('b', {}, `${phw[key]} ${unit}`); return el('label', { class: 'b3-slider' }, el('span', { class: 'small muted' }, label, ': ', out), el('input', { type: 'range', min, max, step: 1, value: phw[key], class: 'b3-range', 'aria-label': label, oninput: (e) => { phw[key] = +e.target.value; out.textContent = `${phw[key]} ${unit}`; }, onchange: () => draw() })); };
    f3Put(card, el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '🚀 Wurf-Simulator'), f3Seg(Object.entries(PH_G).map(([k, [n]]) => [k, n]), phw.g, (k) => { phw.g = k; phw.shots = []; if (k === 'mond' || k === 'mars') phw.target = 40 + Math.round(Math.random() * 120); else phw.target = 15 + Math.round(Math.random() * 40); draw(); })),
      el('p', { class: 'muted small' }, `Triff das Ziel bei ${phw.target} m! Stell Abwurfgeschwindigkeit und Winkel ein. Die gestrichelte Linie zeigt die Vorhersage.`),
      fig,
      el('div', { class: 'b3-sliders' }, sl('Geschwindigkeit v₀', 'v', 5, 40, 'm/s'), sl('Winkel α', 'a', 5, 85, '°')),
      el('div', { class: 'row gap wrap en-ctrl' }, el('button', { class: 'btn primary', onclick: fire }, '🚀 Werfen'), el('span', { class: 'muted small' }, `Treffer: ${phw.hits} von ${phw.tries} Würfen`)),
      phw.msg ? el('div', { class: `nq-fb ${phw.msg.startsWith('🎯') ? 'ok' : ''}` }, phw.msg) : null,
      el('div', { class: 'b3-facts' },
        el('div', {}, el('span', { class: 'muted small' }, 'Wurfweite'), el('b', {}, `${range.toFixed(1).replace('.', ',')} m`), el('span', { class: 'muted small' }, 'w = v₀² · sin(2α) / g')),
        el('div', {}, el('span', { class: 'muted small' }, 'Wurfhöhe'), el('b', {}, `${hmax.toFixed(1).replace('.', ',')} m`), el('span', { class: 'muted small' }, 'h = (v₀ · sin α)² / 2g')),
        el('div', {}, el('span', { class: 'muted small' }, 'Flugzeit'), el('b', {}, `${T.toFixed(2).replace('.', ',')} s`), el('span', { class: 'muted small' }, `g = ${String(g).replace('.', ',')} m/s²`))),
      el('p', { class: 'small ch-fact' }, '💡 Ohne Luftwiderstand fliegt ein Wurf bei 45° am weitesten. 30° und 60° landen an derselben Stelle! Auf dem Mond fliegt alles sechsmal so weit.'));
  };
  draw();
  return card;
}

/* =====================  🔍 LINSEN-LABOR  ===================== */
const phl = { g: 30, f: 12, G: 8 };
function phLinseCard() {
  const card = el('div', { class: 'card en-card f3-card' });
  const draw = () => {
    const { g, f, G } = phl, W = 600, H = 300, cx = 300, cy = 150, s = 4.2;
    const b = g === f ? Infinity : (f * g) / (g - f), B = -G * (b / g);
    const X = (x) => cx + x * s, Y = (y) => cy - y * s;
    let sv = `<svg viewBox="0 0 ${W} ${H}" class="ph-svg" role="img" aria-label="Strahlengang an einer Sammellinse">`;
    sv += `<line x1="0" y1="${cy}" x2="${W}" y2="${cy}" class="ph-axis"/>`;
    sv += `<ellipse cx="${cx}" cy="${cy}" rx="10" ry="110" class="ph-lens"/>`;
    for (const k of [-1, 1]) for (const m of [1, 2]) sv += `<circle cx="${X(k * f * m)}" cy="${cy}" r="3" class="ph-node"/><text x="${X(k * f * m)}" y="${cy + 18}" text-anchor="middle" class="ph-lab">${m === 1 ? 'F' : '2F'}</text>`;
    const tip = [X(-g), Y(G)];
    sv += `<line x1="${X(-g)}" y1="${cy}" x2="${tip[0]}" y2="${tip[1]}" class="ph-obj"/><polygon points="${tip[0] - 6},${tip[1] + 8} ${tip[0] + 6},${tip[1] + 8} ${tip[0]},${tip[1]}" class="ph-objh"/>`;
    // Parallelstrahl -> durch F rechts, Mittelpunktstrahl gerade, Brennpunktstrahl -> parallel
    const ray = (pts, cls = 'ph-ray') => `<polyline points="${pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ')}" class="${cls}"/>`;
    const farR = 140, far = (x0, y0, x1, y1) => { const t = (X(farR) - x0) / (x1 - x0 || 1e-6); return [X(farR), y0 + (y1 - y0) * t]; };
    sv += ray([tip, [cx, tip[1]], far(cx, tip[1], X(f), cy)]);
    sv += ray([tip, far(tip[0], tip[1], cx, cy)], 'ph-ray r2');
    if (g > f) { const yl = -G * f / (g - f); if (Math.abs(yl) < 34) sv += ray([tip, [cx, Y(yl)], [X(farR), Y(yl)]], 'ph-ray r3'); }
    const real = g > f;
    if (Number.isFinite(b)) {
      if (real) sv += `<line x1="${X(b)}" y1="${cy}" x2="${X(b)}" y2="${Y(B)}" class="ph-img"/><circle cx="${X(b)}" cy="${Y(B)}" r="4" class="ph-imgdot"/>`;
      else { // virtuelles Bild links: Rückverlängerung gestrichelt
        sv += `<polyline points="${cx},${tip[1]} ${X(b)},${Y(B)}" class="ph-ray dash"/><polyline points="${tip[0]},${tip[1]} ${X(b)},${Y(B)}" class="ph-ray dash"/>`;
        sv += `<line x1="${X(b)}" y1="${cy}" x2="${X(b)}" y2="${Y(B)}" class="ph-img virt"/>`;
      }
    }
    sv += '</svg>';
    const fig = el('div', { class: 'ph-fig' }); fig.innerHTML = sv;
    const V = Number.isFinite(b) ? Math.abs(B / G) : Infinity;
    const art = !Number.isFinite(b) ? 'Kein Bild: Die Strahlen laufen parallel (Gegenstand im Brennpunkt).' : real ? `Reelles Bild: umgekehrt, ${V > 1.02 ? 'vergrößert' : V < 0.98 ? 'verkleinert' : 'gleich groß'}. Man kann es auf einem Schirm auffangen (wie im Beamer oder in der Kamera).` : `Virtuelles Bild: aufrecht und vergrößert. Man sieht es nur durch die Linse (wie bei der Lupe).`;
    const sl = (label, key, min, max) => { const out = el('b', {}, `${phl[key]} cm`); return el('label', { class: 'b3-slider' }, el('span', { class: 'small muted' }, label, ': ', out), el('input', { type: 'range', min, max, step: 1, value: phl[key], class: 'b3-range', 'aria-label': label, oninput: (e) => { phl[key] = +e.target.value; draw(); } })); };
    f3Put(card, el('div', { class: 'row gap wrap' }, el('h2', { class: 'grow' }, '🔍 Linsen-Labor')),
      el('p', { class: 'muted small' }, 'Eine Sammellinse bündelt das Licht. Verschiebe den Gegenstand (Pfeil) und beobachte, wo und wie das Bild entsteht.'),
      fig,
      el('div', { class: 'b3-sliders' }, sl('Gegenstandsweite g', 'g', 4, 60), sl('Brennweite f', 'f', 6, 24)),
      el('div', { class: `nq-fb ${real ? 'ok' : ''}` }, art),
      el('div', { class: 'b3-facts' },
        el('div', {}, el('span', { class: 'muted small' }, 'Bildweite b'), el('b', {}, Number.isFinite(b) ? `${b.toFixed(1).replace('.', ',')} cm` : '∞'), el('span', { class: 'muted small' }, '1/f = 1/g + 1/b')),
        el('div', {}, el('span', { class: 'muted small' }, 'Vergrößerung'), el('b', {}, Number.isFinite(V) ? `${V.toFixed(2).replace('.', ',')}×` : '∞'), el('span', { class: 'muted small' }, 'B/G = b/g'))),
      el('ul', { class: 'small ph-legend' }, el('li', { class: 'r1' }, 'Parallelstrahl wird zum Brennpunktstrahl'), el('li', { class: 'r2' }, 'Mittelpunktstrahl geht gerade durch'), el('li', { class: 'r3' }, 'Brennpunktstrahl wird zum Parallelstrahl')));
  };
  draw();
  return card;
}

if (typeof f3Tabs === 'function') f3Tabs('physik', [['quiz', '📚 Quiz'], ['strom', '⚡ Stromkreis'], ['wurf', '🚀 Wurf'], ['linse', '🔍 Linsen']], 'ph-tabs', { strom: phStromCard, wurf: phWurfCard, linse: phLinseCard });
