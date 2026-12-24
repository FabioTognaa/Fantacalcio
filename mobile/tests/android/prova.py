"""Prova dell'app installata su Android: usa solo adb e legge lo schermo come uno screen reader."""

import json
import os
import re
import subprocess
import sys
import time
import xml.etree.ElementTree as ET

APP = 'com.fabiotognarelli.calcettomanager'
ADB = os.path.join(os.environ['ANDROID_HOME'], 'platform-tools', 'adb')
OUT = 'schermate'
failures = []


def adb(*args, binary=False):
    out = subprocess.run([ADB, *args], capture_output=True, timeout=60).stdout
    return out if binary else out.decode(errors='replace')


def nodes():
    for _ in range(5):
        raw = adb('exec-out', 'uiautomator', 'dump', '/dev/tty')
        start, end = raw.find('<?xml'), raw.rfind('</hierarchy>')
        if start >= 0 and end > 0:
            return list(ET.fromstring(raw[start : end + 12]).iter('node'))
        time.sleep(1)
    raise RuntimeError('schermo non leggibile')


def label(n):
    return n.get('content-desc') or n.get('text') or ''


def find(pattern, wait=20, last=True, scroll=True):
    end = time.time() + wait
    scrolled = 0
    while True:
        hits = [n for n in nodes() if re.search(pattern, label(n))]
        if hits:
            return hits[-1 if last else 0]
        if scroll and time.time() > end - wait + 2 and scrolled < 6:
            # Fuori schermo: si scorre come farebbe una persona.
            swipe(0.72, 0.4)
            scrolled += 1
            continue
        if time.time() > end:
            raise RuntimeError(f'manca "{pattern}"; a schermo: {[label(n) for n in nodes() if label(n)][:25]}')
        time.sleep(0.5)


def box(n):
    return [int(v) for v in re.findall(r'\d+', n.get('bounds'))]


def tap(pattern, **kw):
    x1, y1, x2, y2 = box(find(pattern, **kw))
    adb('shell', 'input', 'tap', str((x1 + x2) // 2), str((y1 + y2) // 2))
    time.sleep(1)


def swipe(y1, y2):
    """Da y1 a y2, in frazioni dell'altezza; lontano dal bordo, che è del sistema."""
    x, a, b = WIDTH // 2, int(HEIGHT * y1), int(HEIGHT * y2)
    adb('shell', 'input', 'swipe', str(x), str(a), str(x), str(b), '400')
    time.sleep(1)


def shot(name):
    os.makedirs(OUT, exist_ok=True)
    with open(f'{OUT}/{name}.png', 'wb') as f:
        f.write(adb('exec-out', 'screencap', '-p', binary=True))


def start():
    adb('shell', 'am', 'start', '-W', '-n', f'{APP}/.MainActivity')
    find('Stagione 20', wait=40, scroll=False)


def step(name):
    def run(fn):
        try:
            fn()
            print('ok   ', name, flush=True)
        except Exception as error:  # noqa: BLE001
            failures.append(name)
            print(f'::error::{name}: {error}', flush=True)
            shot('errore-' + re.sub(r'\W+', '-', name))
            adb('shell', 'am', 'force-stop', APP)
            start()

    return run


WIDTH, HEIGHT = map(int, re.findall(r'(\d+)x(\d+)', adb('shell', 'wm', 'size'))[-1])
print('schermo', WIDTH, HEIGHT, flush=True)
adb('install', '-r', sys.argv[1])
adb('logcat', '-c')
start()
time.sleep(2)
shot('01-campo')


@step('pagella: gol salvato e riletto dopo la chiusura')
def _():
    tap(r'^Francesco, voto')
    shot('02-pagella')
    tap('Gol, aumenta')
    tap('Salva pagella')
    find(r'^Francesco, voto 8.4, 3 gol')
    adb('shell', 'am', 'force-stop', APP)
    start()
    find(r'^Francesco, voto 8.4, 3 gol')


@step('nuova partita: tastiera, data di sistema, formazione ripresa')
def _():
    tap(r'^\+ Partita')
    tap('^Avversario$')
    adb('shell', 'input', 'text', 'Prova')
    time.sleep(1)
    shot('03-tastiera')
    adb('shell', 'input', 'keyevent', '4')
    time.sleep(1)
    tap('^Data: ')
    shot('04-data')
    tap('^(OK|Ok)$')
    tap('^Crea partita$')
    tap('^Riprendi la formazione')
    find(r'^Francesco, senza voto')
    shot('05-ripresa')


@step('bozza non salvata: il tasto indietro chiede conferma')
def _():
    tap(r'^Tarik, ')
    tap('Voto, aumenta')
    adb('shell', 'input', 'keyevent', '4')
    time.sleep(1)
    shot('06-conferma')
    tap('(?i)^scarta$')
    find(r'^Tarik, senza voto')


@step('rosa: nuovo giocatore con la tastiera aperta')
def _():
    tap('^Rosa')
    tap(r'^\+ Aggiungi')
    tap('^Nome e cognome$')
    adb('shell', 'input', 'text', 'Mario')
    time.sleep(1)
    shot('07-giocatore')
    adb('shell', 'input', 'keyevent', '4')
    time.sleep(1)
    tap('^Salva giocatore$')
    find('^14 giocatori', scroll=False)


@step('backup: si apre la condivisione')
def _():
    tap('^Rosa')
    find('^Annulla ripristino$|^Importa$')
    shot('08-rosa-fondo')
    tap('^Salva backup$')
    time.sleep(2)
    shot('09-condivisione')
    adb('shell', 'input', 'keyevent', '4')
    time.sleep(1)
    tap('(?i)^annulla$')


@step('foto scelta dalla galleria')
def _():
    adb('push', 'assets/icon.png', '/sdcard/Pictures/prova.png')
    adb('shell', 'am', 'broadcast', '-a', 'android.intent.action.MEDIA_SCANNER_SCAN_FILE', '-d', 'file:///sdcard/Pictures/prova.png')
    adb('shell', 'am', 'force-stop', APP)
    start()
    tap('^Rosa')
    tap('^Modifica Gabriel')
    tap('^Scegli foto$')
    time.sleep(3)
    shot('16-galleria')
    tap('(?i)^(photo|media item|foto)\\b.*(taken|20)', scroll=False)
    time.sleep(2)
    if any(re.search('(?i)^(done|add|fine)', label(n)) for n in nodes()):
        tap('(?i)^(done|add|fine)', scroll=False)
    find('^Rimuovi$')
    shot('17-foto')
    tap('^Salva giocatore$')


@step('importazione di un backup e annullamento')
def _():
    data = {
        'seasonLabel': 'Stagione prova',
        'players': [{'id': 'a', 'name': 'Anna Neri', 'number': 3, 'role': 'ATT'}],
        'matches': [],
    }
    with open('/tmp/pontardeto-prova.json', 'w') as f:
        json.dump(data, f)
    adb('push', '/tmp/pontardeto-prova.json', '/sdcard/Download/pontardeto-prova.json')
    adb('shell', 'am', 'force-stop', APP)
    start()
    tap('^Rosa')
    tap('^Importa$')
    time.sleep(3)
    shot('18-file')
    if not any('pontardeto-prova' in label(n) for n in nodes()):
        tap('(?i)show roots|mostra', scroll=False)
        tap('^Downloads?$', scroll=False)
    tap('pontardeto-prova', scroll=False)
    tap('(?i)^ripristina$')
    find('^1 giocatore$')
    tap('^Annulla ripristino$')
    tap('(?i)^ripristina$')
    find('^14 giocatori$')


@step('statistiche e classifiche')
def _():
    tap('^Statistiche')
    time.sleep(1)
    shot('10-statistiche')
    tap('^Stagione$')
    shot('11-stagione')
    tap('^Classifiche')
    tap('^Gol$')
    shot('12-classifiche')


@step('caratteri di sistema ingranditi')
def _():
    adb('shell', 'settings', 'put', 'system', 'font_scale', '1.3')
    time.sleep(3)
    adb('shell', 'am', 'force-stop', APP)
    start()
    time.sleep(1)
    shot('13-grande-campo')
    tap(r'^Tarik, ')
    shot('14-grande-pagella')
    adb('shell', 'input', 'keyevent', '4')
    time.sleep(1)
    tap('^Statistiche')
    tap('^Stagione$')
    shot('15-grande-stagione')
    adb('shell', 'settings', 'put', 'system', 'font_scale', '1.0')


crash = [r for r in adb('logcat', '-d', '-s', 'AndroidRuntime:E', 'ReactNativeJS:W').splitlines() if APP in r or 'ReactNativeJS' in r]
if crash:
    print('\n'.join(crash[:40]))
if any('FATAL' in r or ' E ReactNativeJS' in r for r in crash):
    failures.append('errori nel registro')
sys.exit(1 if failures else 0)
