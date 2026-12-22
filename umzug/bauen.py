#!/usr/bin/env python3
"""Baut die Ordner "neu" (App unter der neuen Adresse) und "alt" (Weiterleitung). Siehe README.md."""
import pathlib
import shutil
import subprocess
import sys

ALT = 'https://leopoldbeuer-code.github.io/Schul-/'
NEU = 'https://nextclassmate.github.io/'
HIER = pathlib.Path(__file__).resolve().parent
REPO = HIER.parent
TEXT = {'.html', '.js', '.css', '.xml', '.webmanifest', '.md'}
# Bleibt nur im alten Repo: Backup (mit seinen Secrets) und die Umzugs-Werkzeuge
NICHT_NEU = ('.github/', 'umzug/')
# Bleibt an der alten Adresse
BLEIBT_ALT = ('.github/', 'icons/', '.nojekyll', 'og2.jpg', 'manifest.webmanifest', 'google8e0a67cff422e6c9.html')


def ersetze(datei, alt, neu):
    text = datei.read_text(encoding='utf-8')
    if text.count(alt) != 1:
        sys.exit(f'{datei.name}: Stelle nicht genau einmal gefunden: {alt[:60]}')
    datei.write_text(text.replace(alt, neu), encoding='utf-8')


def kopiere(namen, ziel):
    for name in namen:
        (ziel / name).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(REPO / name, ziel / name)


def main():
    if len(sys.argv) != 2:
        sys.exit('Aufruf: bauen.py ZIELORDNER')
    ziel = pathlib.Path(sys.argv[1]).resolve()
    neu, alt = ziel / 'neu', ziel / 'alt'
    if neu.exists() or alt.exists():
        sys.exit(f'{ziel} enthält schon einen Bau. Bitte einen leeren Ordner nehmen.')
    dateien = subprocess.check_output(['git', '-C', str(REPO), 'ls-files', '-z'], text=True).split('\0')[:-1]

    kopiere([d for d in dateien if not d.startswith(NICHT_NEU)], neu)
    shutil.copy2(HIER / 'neu' / 'umzug.html', neu)
    for datei in neu.rglob('*'):
        if datei.suffix in TEXT and 'vendor' not in datei.parts and datei.name != 'umzug.html':
            text = datei.read_text(encoding='utf-8')
            anders = text.replace(ALT, NEU).replace('leopoldbeuer-code.github.io', 'nextclassmate.github.io')
            if anders != text:
                datei.write_text(anders, encoding='utf-8')
    ersetze(neu / 'index.html', '      <p class="age-legal">',
            '      <p class="age-legal"><a href="umzug.html">Schon dabei? Daten von der alten Adresse holen</a></p>\n      <p class="age-legal">')
    ersetze(neu / 'index.html', '          <button class="login-back" type="button" id="login-local">Ohne Konto weiter</button>',
            '          <button class="login-back" type="button" id="login-local">Ohne Konto weiter</button>\n          <a class="login-back" href="umzug.html">Alte Daten holen</a>')
    ersetze(neu / 'sw.js', "  './rechtliches.html',", "  './rechtliches.html',\n  './umzug.html',")

    kopiere([d for d in dateien if d.startswith(BLEIBT_ALT)], alt)
    shutil.copytree(HIER / 'alt', alt, dirs_exist_ok=True)
    print(f'Fertig: {neu}\n        {alt}')


main()
