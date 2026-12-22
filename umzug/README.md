# Umzug auf https://nextclassmate.github.io/

Baut aus dem aktuellen Stand der App zwei fertige Ordner. Hier geht nichts von selbst live.

```bash
python3 umzug/bauen.py /tmp/umzug
```

- `/tmp/umzug/neu`: Inhalt für das neue Repo `nextclassmate/nextclassmate.github.io` (App mit neuer Adresse und `umzug.html`)
- `/tmp/umzug/alt`: Inhalt für dieses Repo nach dem Umzug (nur noch Weiterleitung, Google-Datei, Datenbank-Backup)

## Reihenfolge

1. Die Organisation `nextclassmate` muss Leopold gehören. **Vorher darf `alt` nie live gehen:** Die Umzugsseite schickt Noten an diese Adresse.
2. `neu` ins neue Repo, GitHub Pages einschalten, dort App, `umzug.html`, `info/` und `rechtliches.html` prüfen.
3. Erst dann `alt` hier live schalten.

## So kommen die Daten mit

`localStorage` gilt nur pro Adresse. Die alte Startseite öffnet auf Knopfdruck `umzug.html` in einem neuen Tab und übergibt die Daten mit `postMessage`, direkt im Browser. Beide Seiten prüfen die Adresse der Gegenseite. Nichts davon steht in einer URL, im Verlauf oder in Server-Logs. Die alte Kopie bleibt liegen, nur die Anmeldung wird dort nach dem Umzug entfernt.

Homescreen-Apps auf iPhone und iPad haben einen eigenen Speicher. Dort geht es mit einem Code zum Kopieren und Einfügen (ohne Anmeldedaten).

## Test

`node umzug/test.js /tmp/umzug` spielt den Umzug in Chromium mit beiden echten Adressen lokal durch.
