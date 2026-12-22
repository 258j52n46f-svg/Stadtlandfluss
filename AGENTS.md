# AGENTS.md – Spieleabend

Multiplayer-Browserspiele für Freunde. Jeder spielt auf seinem eigenen Handy: einer erstellt ein Spiel und bekommt einen 4-stelligen Code, die anderen treten mit dem Code bei. Kein Login, kein Server.

- **Live:** https://258j52n46f-svg.github.io/Stadtlandfluss/ (GitHub Pages, Branch `main`, Ordner `/`)
- **Achtung:** Der Repo-Name hat ein großes S – in URLs immer `/Stadtlandfluss/`.
- **Deploy:** Push auf `main` → GitHub Pages baut automatisch (ca. 1 Minute). Kein Build-Schritt.
- **Sprache der Oberfläche:** Deutsch. Zielgerät: Handy (Hochformat, ab 360 px Breite).

## Struktur

```
index.html            Menü / Startseite mit allen Spielen (Kacheln)
lib/party.js          Gemeinsame Multiplayer-Basis (Start, Lobby, Host-Logik, PeerJS, Sounds)
lib/party.css         Gemeinsames Grund-Styling (Variablen setzt jede Spielseite selbst)
lib/prompts.js        Inhalte: Wahrheit/Pflicht (inkl. Strip-Stufen), Wer würde eher, Imposter, Ich hab noch nie, Activity-Begriffe, Schätzfragen
lib/prompts-mehr.js   Großer Nachschub zu prompts.js (wird danach geladen), ein Eintrag pro Zeile – neue Inhalte hier ergänzen
tools/count_prompts.js  Zählt alle Inhalte, Ziel: mindestens 500 pro Spiel
farbwechsel/          Kartenspiel nach UNO-Regeln          (nutzt lib/party.js)
hellseher/            Stich-Ansage-Spiel nach Wizard-Regeln (nutzt lib/party.js)
hellseher/cards.js    Illustrierte Kartenbilder als SVG (eigene Zeichnungen)
wop/                  Wahrheit oder Pflicht                (nutzt lib/party.js)
flasche/              Flaschendrehen                       (nutzt lib/party.js)
wer-wuerde-eher/      Wer würde eher?                      (nutzt lib/party.js)
imposter/             Imposter / Wortspion                 (nutzt lib/party.js)
ich-hab-noch-nie/     Ich hab noch nie                     (nutzt lib/party.js)
activity/             Activity: Erklären/Pantomime/Zeichnen (nutzt lib/party.js)
schaetzen/            Schätzfragen                         (nutzt lib/party.js)
stadtlandfluss/       Stadt Land Fluss   (ALT: eigene Netzwerk-Logik, „presence“-Stil, lädt party.js nur für sfx)
schiffe/              Schiffe versenken  (ALT: eigene Netzwerk-Logik, lädt party.js nur für sfx)
tools/fakepeer.js     PeerJS-Ersatz für Tests (BroadcastChannel zwischen Tabs)
tools/smoke_test.py   Automatischer Mehrspieler-Test mit Playwright
tools/bot_test.py     Automatischer Solo-Test gegen Bots
```

Jede Spielseite ist **eine** `index.html` mit Inline-CSS und Inline-JS. Keine Frameworks, kein npm, kein Bundler. Externe Skripte nur: PeerJS von unpkg (`peerjs@1.5.4`) und Google Fonts.

## Netzwerk-Architektur

- **PeerJS (WebRTC)** über den kostenlosen öffentlichen PeerJS-Server. Der Host registriert die Peer-ID `lxparty-<spiel-id>-<code>` (bei den alten Spielen eigene Präfixe), Gäste verbinden sich direkt zum Host.
- **Host ist die einzige Autorität.** Der Host hält den vollständigen Spielzustand `G`. Gäste schicken nur Aktionen; der Host prüft sie, ändert `G` und schickt jedem Spieler **seine eigene Sicht** (`view(G, id)`). Verdeckte Infos (Handkarten anderer, Imposter-Rolle, Schiffspositionen) dürfen nie in der Sicht eines anderen Spielers landen.
- Verlässt der Host die Seite, endet das Spiel für alle. Es gibt keine Wiederherstellung.
- Ohne TURN-Server kann die Verbindung über mobile Netze manchmal scheitern; im selben WLAN ist es stabil.

### lib/party.js – so baut man ein neues Spiel

```js
Party({
  id: 'meinspiel',              // eindeutig, wird Teil der Peer-ID und der localStorage-Keys
  title: 'Mein Spiel', sub: 'Kurzbeschreibung', rules: '<p>HTML-Regeln</p>',
  min: 2, max: 6,
  lateJoin: false,              // true = Beitritt auch während des Spiels (dann onJoin implementieren)
  options: [                    // Host-Einstellungen in der Lobby
    {k:'len', label:'Spiellänge', def:'kurz', choices:[['kurz','Kurz'],['lang','Lang']]},
    {k:'cats', label:'Kategorien', multi:true, def:['a'], choices:[['a','A'],['b','B']]},
  ],
  start(G, ctx) {},             // G.players, G.opts sind gesetzt; Spielzustand in G anlegen
  act(G, from, a, ctx) {},      // Aktion a von Spieler-ID `from`; String zurückgeben = Fehlermeldung an den Spieler
  view(G, id) { return {} },    // was Spieler `id` sehen darf (wird per JSON verschickt)
  render(v, el, api) {},        // Sicht v in el zeichnen; api.act({...}), api.me, api.isHost, api.P(id), api.dock(html), api.toLobby()
  onLeave(G, id, ctx) {}, onJoin(G, id, ctx) {},
  bot(G, id) { return null },   // optional: Computergegner. Gibt die nächste Aktion für Bot `id` zurück (oder null). Dann zeigt die Lobby „+ Bot hinzufügen“.
  botDelay: 900,                // optional: Bedenkzeit der Bots in ms
  botNote: 'Text',              // optional: Hinweis zu den Bots in der Lobby
});
```

- `ctx.later(fn, ms)` – verzögerte Host-Änderung (z. B. Stich 2 s anzeigen), danach wird automatisch neu verteilt.
- `G.ph` ist `'lobby' | 'play' | 'over'`. Das Spiel setzt `G.ph='over'` am Ende; der Host kehrt mit `api.toLobby()` zurück.
- Interne Aktionen beginnen mit `_` (`_start`, `_opt`, `_lobby`) und gehören dem Framework.
- `render` zeichnet bei jedem Update **komplett neu**. Animationen und Sounds nur auslösen, wenn sich etwas wirklich geändert hat (z. B. per gemerkter ID in `window._k`), sonst flackert es.
- Globale Helfer: `esc()`, `toast()`, `shuffle()`, `sfx(name)` mit `click, card, turn, good, bad, win, boom, splash, spin, pop, reveal`.
- Effekte (`window.FX`): `FX.hand(box, [{id,html,ok}], onPlay, {dim,hint,why})` zeichnet die 3D-Kartenhand als Fächer (1. Tippen hebt an, 2. Tippen spielt aus, Karte fliegt auf den Tisch); `FX.land(el, key, from, cardId)` lässt eine Tischkarte einfliegen; `FX.resetHand(true)` vor einer neuen Runde (Austeil-Animation); `FX.confetti()`, `FX.burst({n,x,y,spark,colors})`, `FX.shake(el)`. Klasse `table3d` kippt einen Tischbereich perspektivisch.
- 3D-Spieltisch: `<div class="scene"><div class="felt">…</div>${FX.seats(others)}</div>` – `others` im Uhrzeigersinn ab links `[{id,n,c,count,on,out,tag}]`, Sitze tragen `data-seat`. `FX.fly(html, fromRect, toRect, {d,delay,r0,r1,fade1})` lässt eine Karte als Overlay fliegen (z. B. vom Sitz auf den Stapel); `FX.takeFly()` liefert die Startposition der zuletzt aus der Hand gespielten Karte. Farben des Tisches über `--felt1 --felt2 --rim --rim2 --back`.

Ein Handy für alle: Startknopf `#solo` startet ohne PeerJS (`solo=true`, `myId='me'`). In der Lobby fügt „+ Spieler“ (`_addp`) Spieler mit Namen hinzu: `loc:true` = spielt an diesem Handy, `bot:true` = Bot. Wer am Handy dran ist, ermittelt party.js über `cfg.bot(G,id)` (gibt es eine Aktion, ist der Spieler dran); das Spiel wird dann mit `api.me` = dieser Spieler gezeichnet. Kein lokaler Spieler dran → zurück zum Host (für Host-Knöpfe wie „Nächste Frage“). `secret:true` im Spiel zeigt vor jedem Wechsel „Gib das Handy an …“ (Farbwechsel, Hellseher, Imposter, Activity, Schätzfragen). Lokale Spieler gehen auch gemischt mit Spielern auf eigenen Handys. Test: `python3 tools/handy_test.py wop 3 0 30` (Spiel, Spieler am Handy, Bots, Sekunden).

Paare (`pairs:true` in Wahrheit oder Pflicht und Flaschendrehen): Lobby-Karte „Paare“ speichert Namen in `G.opts.pairs` und localStorage `party-pairs`. `window.PAIR.pick()` wählt bei Spicy/Strip/Party, wer für `{P}` eingesetzt wird (Option `mit`: kreuz/partner/mix). Über Kreuz wird mit `party-cc` mitgezählt und ausgeglichen. `PAIR.couple()` mischt ca. 20 % Paar-Karten ein.

Kuss-Leiter: `PAIR.heatOf(text)` stuft Pflicht-Aufgaben mit `{P}` ein (0–5: nichts, Wange/Hand, Hals/Körper, Mund kurz, Mund lang, Zungenkuss). Pro Namenspaar wird in localStorage `party-heat` gespeichert, wie weit das Paar ist (gilt für beide Spiele, alle Kategorien und über Spiele hinweg). Aufgaben dürfen höchstens eine Stufe darüber liegen (`PAIR.ladder`), zwei „Erledigt“ auf der nächsten Stufe heben die Stufe (`PAIR.done`). Eigene Partner sind ausgenommen. Zeitplan (`PAIR.mins()` = Spielzeit des Abends in localStorage `party-t0`, Pausen über 5 Min zählen nicht, nach 6 Std neu): Strip ab 30 Min (Kategorie „Spicy & Strip 18+“ = spicy; strip ist im Menü nicht mehr einzeln), Kuss-Stufen höchstens `PAIR.cap()` (2 ab 8, 3 ab 30, 4 ab 42, 5 ab 52 Min; eine erledigte Aufgabe hebt die Stufe). Geheim-Menü: 5× auf „Paare“ tippen (Über Kreuz/Partner/Gemischt, „Zuerst dran“-Paar in `party-first`, Zähler, Stufen). `PAIR.urgent()` lässt beim „Zuerst dran“-Paar ab 45 Min Strip-Karten weg, bis der erste Kuss auf den Mund erledigt ist. Test-Simulation: siehe Kommentar bei `PAIR`.

Bots: Spieler mit `bot:true` und ID `bot-…`. Der Host fragt nach jedem Update `cfg.bot(G,id)` und führt die Aktion verzögert über dieselbe `act()`-Validierung aus. Eine Bot-Aktion darf `_w` (eigene Wartezeit in ms) und `_k` (Schlüssel der Situation; ändert er sich, wird neu geplant) enthalten. Bots gibt es in allen Spielen außer Stadt Land Fluss (Schiffe versenken hat eigene Logik). In Imposter und Activity sind sie nur zum Testen gedacht.

## Regeln für Änderungen

1. **Sicherheit:** Alles, was von anderen Spielern kommt (Namen, Antworten, Daten), ist Text. Immer mit `esc()` einsetzen, nie roh in `innerHTML`.
2. **Host-Validierung:** Jede Aktion in `act()` prüfen: Ist der Spieler dran, ist der Zug erlaubt, existiert die Karte? Nie dem Client vertrauen.
3. **Mobil zuerst:** Buttons mindestens 44 px hoch, Eingaben 16 px+, nichts darf breiter als 360 px werden. Aktionen gehören in die untere Leiste (`api.dock`).
4. **Marken:** Keine geschützten Namen, Logos oder Originalgrafiken (UNO, Wizard, Star Wars usw.). Die Regeln dürfen gleich sein, Name und Design bleiben eigen.
5. **Spicy-Inhalte** in `lib/prompts.js` und `lib/prompts-mehr.js` bleiben flirtend; Sex darf Thema sein, aber ohne grafische Beschreibungen, und alles ist immer freiwillig („Kneifen“ ist immer möglich).
6. Menü-Kachel in `index.html` ergänzen, wenn ein neues Spiel dazukommt (Ordner + `href` + kleine Illustration + Spieleranzahl).
7. Pfade relativ halten (`../lib/party.js`), damit es unter `/Stadtlandfluss/` funktioniert.

## Testen

```bash
pip install playwright && playwright install chromium
python3 tools/smoke_test.py farbwechsel 4 1500     # Spielordner, Spieleranzahl, Iterationen
python3 tools/smoke_test.py hellseher 3 3000
python3 tools/smoke_test.py wop 4 80
python3 tools/bot_test.py flasche 3 60             # allein gegen Bots: Spielordner, Anzahl Bots, Sekunden
```

Das Skript startet einen lokalen Server, ersetzt PeerJS durch `tools/fakepeer.js`, öffnet mehrere Tabs, tritt dem Spiel bei und klickt zufällige gültige Aktionen. Ausgabe: ob das Spiel zu Ende kam und alle JavaScript-Fehler (`ERRORS: []` = gut). Screenshots landen in `/tmp/smoke_<spiel>_*.png`. Für neue Spiele die Klick-Selektoren oben im Skript (`SEL`) ergänzen.

Schnelle Syntaxprüfung einer Seite:
```bash
sed -n '/<script>/,/<\/script>/p' farbwechsel/index.html | sed '1d;$d' > /tmp/x.js && node --check /tmp/x.js
```

## Bekannte Baustellen / Ideen

- Stadt Land Fluss und Schiffe versenken auf `lib/party.js` umziehen (einheitlicher Code, Ton-Schalter, Wiederbeitritt).
- Wiederbeitritt nach Verbindungsabbruch (Spieler-ID in localStorage merken und Zustand neu zuordnen).
- Host-Wechsel, wenn der Host die Seite schließt.
- Eigener TURN-Server oder Fallback für mobile Netze.
- Weitere Spiele (z. B. Werwolf, Quiz mit Kategorien).
- Schätzfragen: nur zeitlose Fakten verwenden (keine aktuellen Rekorde/Titel, die sich ändern können).
