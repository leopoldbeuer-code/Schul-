# Klassly

Stundenplan und digitales Hausaufgabenheft – als Web-App (PWA), die sich wie eine App auf dem iPad installieren lässt.

## Funktionen (Version 0.1)

- **Heute**: Unterricht des Tages (mit „Jetzt“-Markierung), bald fällige Hausaufgaben, nächste Termine
- **Stundenplan**: Mo–Fr oder Mo–Sa, Stundenzeiten einstellbar, Fächer mit Farben, Raum und Lehrkraft
- **Hausaufgaben**: abhaken, sortiert nach Überfällig / Heute / Morgen / Diese Woche / Später.
  Das Fälligkeitsdatum wird automatisch auf die nächste Stunde des Fachs gesetzt.
- **Termine**: Klassenarbeiten, Tests, Referate, Ausflüge mit Countdown
- **Dunkelmodus** (automatisch, hell oder dunkel)
- **Kein Konto**: Alle Daten bleiben auf dem Gerät. Mit dem **Sicherungscode** (Einstellungen) kann man sie sichern und auf ein anderes Gerät übertragen.

## Aufbau

Reines HTML, CSS und JavaScript – kein Build-Schritt nötig.

| Datei | Inhalt |
| --- | --- |
| `index.html` | Seitenaufbau und Dialoge |
| `styles.css` | Aussehen, hell und dunkel |
| `app.js` | Die ganze Logik |
| `manifest.webmanifest`, `icons/` | App-Name und Home-Symbol |

## Lokal starten

```bash
python3 -m http.server 8000
```

Dann im Browser `http://localhost:8000` öffnen.

## Später

Die App kann mit [Capacitor](https://capacitorjs.com/) in eine echte iOS-/Android-App verpackt werden, ohne den Code neu zu schreiben.

## Supabase einrichten (Reihenfolge)

Im Supabase SQL Editor nacheinander ausführen: `supabase/setup.sql`, `supabase/klasse.sql`, `supabase/sicherheit.sql`, `supabase/spiele.sql`, `supabase/haertung.sql`. Alle Skripte dürfen mehrmals laufen.

Wenn sich die Supabase-URL in `config.js` ändert, muss sie auch in der Content Security Policy in `index.html` (`connect-src`) angepasst werden.
