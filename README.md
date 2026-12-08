# Fruchtfusion

Ein Frucht-Merge-Puzzle für den Browser, optimiert für das iPhone. Lass Früchte ins Glas fallen, verschmelze gleiche Früchte zur nächstgrößeren Stufe und bringe zwei Wassermelonen zum Platzen.

**Spielen:** https://nicoz536.github.io/Fruchtfusion/

## Spielprinzip

- Finger auf dem Spielfeld ziehen zum Zielen, loslassen zum Fallenlassen.
- Zwei gleiche Früchte verschmelzen: Kirsche → Erdbeere → Traube → Orange → Apfel → Birne → Pfirsich → Ananas → Melone → Wassermelone.
- Zwei Wassermelonen platzen und verschwinden.
- Ragt eine Frucht über die Linie, bleibt noch ein letzter Zug, danach läuft ein Countdown. Fällt eine Frucht aus dem Glas, ist sofort Schluss.
- Münzen gibt es für große Fusionen und Combos. Im Shop gibt es Power-ups (Tauschen, Schütteln, Hammer); bei Game Over lässt sich zweimal ein Extra-Leben kaufen (250 bzw. 500 Münzen). Das frühere Power-up „Aufwerten“ wurde entfernt; noch vorhandene werden beim Start mit je 90 Münzen erstattet.
- **Juwelen** (grün) sind die seltene zweite Währung: 1 Juwel pro Fusion zur Melone, 5 pro Fusion zur Wassermelone, 10, wenn zwei Wassermelonen platzen (nicht in der Tages-Challenge), dazu manchmal aus Kisten. Im Shop-Tab „Juwelen“ lassen sie sich gegen Münzen tauschen: 1 für 1.000, 5 + 2 gratis für 5.000, 10 + 8 gratis für 10.000, 20 + 20 gratis für 20.000 (Kauf mit Bestätigungstipp; der Bonus steht als orangefarbenes Preisschild an der Karte, am PC schräg an der Ecke).
- Shop-Tab „Cosmetics“: Frucht-Skins, Glas, Hintergründe, Effekte, UI-Designs, Profil-Deko und mehr (siehe unten).

## Tages-Challenge

Solange die heutige Challenge noch nicht gespielt ist, leuchtet die Kachel im Hauptmenü (goldener Puls, Glanz, großes „NEU“ mit Signalring), und einmal pro Tag erscheint der Hinweis „Neu: Jeden Tag eine Challenge – tippe auf „Challenge“!“ – auf Smartphone und PC.

Im Hauptmenü unter **Täglich · Challenge** gibt es jeden Tag ein anderes Minispiel (110 Modi, z. B. Mondschwerkraft, Wind, Pendel, Spiegelverkehrt, nur 25 Früchte, „Erschaffe so schnell wie möglich eine Ananas“).

- Der Tag wechselt um Mitternacht deutscher Zeit. Die Reihenfolge ist zufällig, aber jeder Modus kommt genau einmal dran, bevor sich einer wiederholt; danach wird neu gemischt (nie zweimal derselbe Modus hintereinander).
- Alle spielen denselben Modus mit derselben Fruchtfolge, höchstens 3 Versuche pro Tag (jeder begonnene Versuch zählt, auch ein Neustart) – der beste zählt. Die Power-ups aus dem Shop sind in der Challenge ausgeblendet und gesperrt (Modus-Effekte wie das Beben bleiben), Extra-Leben gibt es nicht, Münzen und Kisten nur als Tagesbelohnung. Der Versuchszähler liegt im `localStorage` des Geräts.
- Eigene Tages-Rangliste. Nach Tagesende (ab 00:20 Uhr endgültig) bekommen Platz 1/2/3 **500/250/125 Münzen und 4/2/1 Kisten** (bis zum 7.12.2026 waren es Juwelen; Belohnungen für diese Tage werden weiter in Juwelen ausgezahlt); bei nur zwei Teilnehmern 250/125 Münzen und 2/1 Kisten, bei nur einem 125 Münzen und 1 Kiste.
- Tabs: **Heute**, **Gestern** (Top 3 des Vortags; beim ersten Öffnen eines neuen Tages automatisch) und **Siege** (wie oft wer schon Tagessieger war).
- Daten: `daily/<tag>/<uid> = { n: Name, s: Wert, t: Serverzeit }` (Tag = Tage seit 1970 in deutscher Zeit; bei Zeit-Modi ist `s` = 10.000.000 − Millisekunden, höher ist also immer besser).
- **Wichtig:** Die Regeln in [`database.rules.json`](database.rules.json) enthalten dafür den neuen Bereich `daily`. Einmal in der Firebase-Konsole unter **Realtime Database → Regeln** einfügen und veröffentlichen, sonst werden Tagesergebnisse abgelehnt.

## Logo

Tab-Logo und App-Symbol (`favicon.ico`, `favicon-32.png`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` für den iPhone-Homescreen): der Pfirsich aus dem Spiel auf einer lila Kachel mit Tintenrand und Strahlen wie im Hauptmenü. Gerendert aus den echten Spielgrafiken; für 16 und 32 Pixel mit größerer Frucht und schmalerem Rand.

## Technik

Eine einzige Datei (`index.html`) ohne Build-Schritt: Canvas-Grafik, eigene Physik, Web-Audio-Sounds. Rekord und Einstellungen liegen im `localStorage` des Browsers; Münzen, Juwelen und Power-ups in der Datenbank (siehe unten), lokal nur zwischengespeichert.

## Einstellungen und Geräte verbinden

Das Zahnrad (Hauptmenü oben rechts, im Spiel neben Pause, im Pausenmenü „Einstellungen“) öffnet die Einstellungen: Musik, Effekte, Vibration, Sprecher-Stimme und darunter **Konto → Geräte verbinden**. Neue Spieler finden den Weg auch im Namensdialog („Schon ein Konto auf einem anderen Gerät? Verbinden“).

- **Ein Konto auf mehreren Geräten (Crossprogression):** Nach dem Verbinden nutzen alle Geräte dasselbe Konto gleichzeitig. Münzen, Juwelen und Power-ups (`wallets`), Rekord und Name (`scores`, `names`), Challenge-Ergebnisse (`daily`) und die Challenge-Versuche des Tages (`tries`) liegen auf dem Server; Änderungen von einem Gerät erscheinen auf den anderen (Bestenliste live, Geldbörse beim Zurückkehren in die App).
- **Übertragen:** Auf dem Gerät mit dem Konto „Konto auf anderes Gerät holen“ → wahlweise **QR-Code** (mit der Kamera des anderen Geräts scannen, öffnet das Spiel mit `#link=CODE`) oder **Zeichencode** (8 Zeichen, z. B. `K7M2-XQ9P`, ohne verwechselbare Zeichen). Auf dem anderen Gerät „Vorhandenes Konto nutzen“ → **QR-Code direkt im Spiel scannen** (die Kamera öffnet sich in der App, der Code wird automatisch erkannt; auf Handys vorausgewählt) oder Code eingeben → bestätigen. Der bisherige Spielstand dieses Geräts wird dabei ersetzt (Warnung mit Rekord und Münzen).
- **Sicherheit:** Der Code ist 10 Minuten gültig und nur einmal verwendbar. Unter `/links/<sha256(code)>` liegt nur der mit dem Code verschlüsselte Anmelde-Schlüssel (PBKDF2 → AES-GCM); das empfangende Gerät prüft ihn, übernimmt das Konto und löscht den Eintrag. Der QR-Code wird ohne fremde Bibliothek im Spiel erzeugt.
- Der Scanner nutzt die eingebaute QR-Erkennung des Browsers, sonst jsQR (`lib/jsQR.min.js`, Apache 2.0, wird nur beim Scannen geladen). Ohne Kamerazugriff gibt es einen Hinweis und den Zeichencode. Wer den QR-Code stattdessen mit der Kamera-App scannt, landet im Browser – aus einer Home-Bildschirm-App heraus daher lieber im Spiel scannen.
- **Wichtig:** Die Regeln in `database.rules.json` enthalten dafür die neuen Bereiche `links` und `tries`. Einmal in der Firebase-Konsole unter **Realtime Database → Regeln** einfügen und veröffentlichen, sonst meldet das Spiel „Der Server ist dafür noch nicht eingerichtet“.

## Cosmetics

Shop-Tab **Cosmetics**: 12 Kategorien (Spielwelt: Frucht-Skins, Glas, Hintergrund, Fusions-Effekte, Drop-Trail, UI; Sound: Musik, Soundeffekte, Stimmen; Profil: Namensstil, Rahmen, Titel), **Packs** und **Meine Sachen**. Jede Kategorie hat genau einen Platz; „Standard“ ist das heutige Aussehen und immer im Besitz.

- **Nur Juwelen:** Preis = Basispreis der Rarität (Gewöhnlich 40, Selten 100, Episch 250, Legendär 600) × Kategoriefaktor. Mythisch ist nie kaufbar (nur über extreme Erfolge oder sehr seltene Kisten). Packs kosten 80 % der noch fehlenden Teile; gekaufte Pack-Teile sind einzeln an- und ablegbar, „Ganzes Pack ausrüsten“ setzt alle auf einmal.
- **Vorschau für alles** vor dem Kauf: Mini-Glas mit Drop, Trail und Fusion (Spielwelt), Beispiel-Oberfläche (UI), Anhören (Sound), Bestenlisten-Zeile (Profil), „Pack testen“. Die Vorschau ändert nie den echten Stand.
- **Für andere sichtbar:** Namensstil, Rahmen und Titel stehen im eigenen Bestenlisten-Eintrag (`scores/<uid>/ns|fr|ti`).
- **Welle 1:** 136 Items in 12 Themen (Zucker, Retro, Eis, Dschungel, Tiefsee, Sakura, Geister, Neon, Vulkan, Weltall, Gold, Mythos) und 7 Packs (Zucker, Retro, Tiefsee, Sakura, Neon, Vulkan, Weltall). Mythos-Teile sind Specials: Titel, Fusions-Effekt, Stimme, Rahmen, Frucht-Skin und Namensstil über Extrem-Erfolge, Glas, Hintergrund, Trail, Musik und Soundeffekte als seltene Kisten-Funde.
- **Module:** Die Darstellung jeder Kategorie liegt in `cosmetics/<kategorie>.js` und wird erst geladen, wenn ein Item ausgerüstet, im Shop angesehen oder in der Vorschau gezeigt wird. Fehlt ein Modul, bleibt das Standard-Aussehen. Bauplan und Regeln: `COSMETICS_WELLE1.md`.
- **Audio-Items** (Musik, Soundeffekte, Stimmen) sind versteckt, bis ihre Dateien vollständig vorliegen (`AUDIO_READY`). Aufträge und Stand: `AUDIO_AUFTRAEGE_*.md`, `AUDIO_INVENTAR.md`. Fehlende Dateien fallen immer auf den Standard zurück, nie auf Stille.

**Einrichtung in Firebase:** `node tools/build-firebase.js` erzeugt `catalog.json` und die Regeln. In der Konsole unter **Realtime Database → Daten** den Knoten `/catalog` per **JSON importieren** mit `catalog.json` füllen (Admin-Zugriff; die Regeln machen `/catalog` für Spieler schreibgeschützt) und die neue `database.rules.json` veröffentlichen. Ohne `/catalog` lehnt der Server Käufe ab, das Spiel nimmt sie dann zurück.

**Grenzen der Sicherheit (ehrlich):** Die Regeln prüfen jeden Kauf gegen den Katalogpreis (Juwelen-Ausgabe mindestens 80 % des Preises, damit Pack-Rabatte gehen), verhindern Juwelen aus dem Nichts (Zeitbudget), Ausrüsten fremder Items und fremde Profil-Items in der Bestenliste. Weil ein Pack-Kauf mehrere Items in einem Schreibvorgang setzt und Firebase-Regeln nicht summieren können, könnte jemand mit umgeschriebenem Spielcode mehrere Items zum Preis des teuersten kaufen; und eigene Items kann man sich selbst wieder wegnehmen (nur eigener Schaden). Ein eigener Server, der jeden Kauf prüft, wäre die wasserdichte Lösung.

## Erfolge

67 Erfolge in sechs Stufen (Trivial, Leicht, Mittel, Schwer, Sehr schwer, Extrem), erreichbar über die Kachel „Erfolge“ im Hauptmenü (rote Zahl = abholbare Belohnungen). Filter nach Stufe und Status (offen, freigeschaltet, abgeholt), Fortschrittsbalken je Erfolg. Neue Erfolge erscheinen nach der Runde als kurzes Popup, nie mitten im Spiel.

- **Belohnungen je Stufe:** Trivial 50 Münzen, Leicht 150, Mittel 400 Münzen + gewöhnliche Kiste, Schwer seltene Kiste, Sehr schwer 2 epische Kisten, Extrem legendäre Kiste + ein mythisches Spezial-Cosmetic, das es nur über diesen Erfolg gibt.
- **Zähler** (Runden, Fusionen, Früchte, Punkte, Power-ups, Challenges, Bestenlistenplatz …) liegen in der Geldbörse, steigen nur und werden pro Schreibvorgang gedeckelt. Freischaltung und Abholung prüft der Server im selben Schreibvorgang gegen das Ziel aus `/catalog/ach`.
- Kisten aus Erfolgen werden vorgemerkt und gehen nicht verloren.
- Nach Änderungen an Erfolgen `node tools/build-firebase.js` ausführen, `catalog.json` in der Firebase-Konsole unter `/catalog` importieren und `database.rules.json` veröffentlichen.

## Lootkisten

Kisten funktionieren nach dem Prinzip „Aufwerten durch Tippen“: Jede Kiste startet auf **Gewöhnlich** – egal ob stündlich, aus der Tages-Challenge oder von einem Erfolg. Beim Öffnen tippt man viermal; jeder Tipp kann die Kiste aufwerten, auch um mehrere Stufen auf einmal (Gewöhnlich → Selten → Episch → Legendär → Mythisch). Danach bricht sie auf und gibt **genau eine** Belohnung aus der Tabelle der erreichten Stufe. Knopf mit Kiste oben im Hauptmenü (Zahl = verfügbare Kisten, darunter der Countdown).

- **Inszenierung:** Die Kristallkiste fällt herab, pulsiert und wartet aufs Tippen („Tippe!“, oben die Stufenleiter und vier Tipp-Punkte, nach 8 Sekunden zeigt eine Hand, wo man tippt). Jeder Tipp knackt die Kiste weiter auf; eine Aufwertung zeigt Blitz, Farbwechsel und die hochlaufende Leiter. Dann Aufladen, Aufbruch in der Farbe der Endstufe und die Belohnung (Münzen und Juwelen zählen hoch, Cosmetics drehen sich als Karte um, Specials bekommen eine eigene Regenbogen-Inszenierung). „Weiter“ lässt die nächste Kiste fallen. „Schnell öffnen“ und „Alle öffnen“ (mit Übersicht) laufen automatisch – mit identischen Chancen.
- **Chancen (Startwerte):** Aufwertung je Tipp Gewöhnlich 30 %, Selten 24 %, Episch 18 %, Legendär 12 % (85 % +1, 12 % +2, 3 % +3 Stufen). Daraus enden Kisten zu 24 % Gewöhnlich, 40 % Selten, 24 % Episch, 9 % Legendär, 2,7 % Mythisch. Im Schnitt je Kiste 119 Münzen und 0,17 Juwelen, Cosmetic 4,6 %, Special 0,2 %. Der Dialog „Was ist drin?“ zeigt alles direkt aus der Konfiguration.
- **Quellen:** jede Stunde eine Kiste (Serverzeit, höchstens 3 warten, bei vollem Vorrat steht die Uhr), Tages-Challenge (Platz 1–3: 4/2/1 Kisten; Tage vor der Umstellung bleiben Juwelen), Erfolge (Mittel 1, Schwer 2, Sehr schwer 7, Extrem 8 Kisten – als Ausgleich für die früheren höheren Kistenstufen).
- **Speichern:** Beim Start des Öffnens wird alles ausgewürfelt (jeder Tipp, Endstufe, Belohnung) und in einem einzigen Schreibvorgang gespeichert (Kiste weg, Belohnung gutgeschrieben, Verlauf), bevor etwas gezeigt wird. Bricht die App ab, erscheint beim nächsten Start „Ergebnis anzeigen“ – nichts geht verloren, nichts wird doppelt vergeben. Ohne Verbindung lassen sich Kisten nicht öffnen.
- **Ansager und Sounds:** Alle Kisten-Ansagen spricht eine feste, epische Kisten-Stimme (unabhängig von Voice-Packs); auch die Kisten-Sounds sind fest. Fehlen Dateien, spielt der eingebaute Synth-Klang (Ansage entfällt). Aufträge: `AUDIO_AUFTRAEGE_KISTEN.md`.
- **Ehrliche Grenzen:** Gewürfelt wird im Browser. Die Regeln begrenzen nur den Schaden: je geöffneter Kiste höchstens die Münz-/Juwelen-Obergrenze ihrer Endstufe, genau eine Belohnung, Endstufe passend zum gespeicherten Aufwertungsweg, Cosmetic nur Nicht-Besessenes, Specials nur ab Endstufe Episch, stündliche Kisten nur nach Ablauf der Serverzeit und höchstens 3, weitere Kisten nur im Zeitbudget (10 auf einmal, dann 1 je 10 Minuten). Wer die App manipuliert, kann sich die Endstufe Mythisch „auswürfeln“ (höchstens 1.500 Münzen oder 12 Juwelen je Kiste), aber nicht mehr Kisten bekommen.
- **Würfel-Prüfung:** `node tools/sim-crates.js` öffnet 1.000.000 Kisten ab Gewöhnlich und zeigt Verteilung, Belohnungen und den Vergleich mit der früheren Wirtschaft.

## Smartphone und PC

Das Spiel hat zwei Oberflächen im selben Stil:

- **Smartphone** (Touch oder kleines Fenster): HUD oben, Power-up-Leiste unten, Dialoge im Hochformat.
- **PC** (Maus und Fenster ab 1000 × 600 Pixel, Klasse `html.pc`): Glas mittig über die volle Höhe, links Punkte, nächste Frucht und Fusionskette, rechts Ton, Pause, Münzen, Juwelen und beschriftete Power-ups. Hauptmenü, Shop, Challenge, Spielende und Pause haben eigene Breitbild-Layouts, Knöpfe reagieren auf Hover, auf großen Bildschirmen wächst die Oberfläche mit (Faktor 1 bis 1,45). Zielen folgt der Maus ohne Klicken.
- **Gleiche Chancen:** Glas und Früchte haben am PC dieselben Größenverhältnisse wie am Smartphone. Die Glashöhe ist am PC fest auf 520 Einheiten (`PC_H`, Wert eines iPhone 13–15); nur die Darstellung wird größer oder kleiner.
- Jede Änderung an der Oberfläche wird für beide Varianten umgesetzt und geprüft.
- **Eigener Cursor (nur PC):** Der System-Cursor wird durch einen Pfeil im Spielstil ersetzt (dicke Kontur, Lila-Weiß). Über Knöpfen wird er golden und größer, beim Klicken gedrückt, über Textfeldern ein Text-Strich; verlässt die Maus das Fenster, verschwindet er.
- **Vibration (nur Smartphone, im Ton-Menü abschaltbar):** Fallenlassen, Knöpfe, Aufprall, Fusionen (je größer die Frucht, desto kräftiger), Combos, Wassermelone, Rekord, Spielende usw.
  - Android: `navigator.vibrate` mit kurzen, knackigen Mustern.
  - iPhone: Safari hat kein `navigator.vibrate`. Die Taptic Engine wird über einen unsichtbaren System-Schalter (`<input type="checkbox" switch>`) angesprochen: Jeder echte Tipp auf einen Knopf oder ins Glas tickt (ab iOS 17.4/18). Ereignisse ohne Tipp (Fusion, Combo, Aufprall) können nur iOS 18 bis 26.4 per Skript ticken; ab iOS 26.5 erlaubt Apple das nicht mehr.


## Audio

Ansager und Soundeffekte liegen als MP3 im Ordner `audio/` (erstellt mit ElevenLabs) und werden über Web Audio abgespielt. Fehlt eine Datei, spielt das Spiel automatisch den eingebauten Synth-Klang.

- Ansagen: je Ansage-Gruppe 10 Varianten als `<gruppe>_1.mp3` … `<gruppe>_10.mp3`. Gruppen: `start`, `ende`, `rekord`, `combo2` … `combo7`, `frucht_<frucht>`, `geplatzt`, `letzter_zug`, `rausgefallen`, `extraleben` (nach dem Kauf) und `extraleben_popup` (wenn das Extra-Leben-Fenster erscheint), `highscore` (eigener Rekord während der Runde übertroffen) und `platz1` … `platz5` (die Runde bringt dich in der Bestenliste unter die Top 5); für die Tages-Challenge `daily_start`, `daily_letzter_versuch` (3. Versuch), `daily_zehn` (noch 10 Sekunden), `daily_zeit`, `daily_fertig` (alle Früchte verbraucht), `daily_geschafft`, `daily_nicht_geschafft`, `daily_tagesbest`, `daily_beben` (vor einem Beben), `daily_belohnung` und `daily_neu` (erster Besuch des Tages). Das Spiel wählt zufällig, nie zweimal direkt hintereinander dieselbe; pro Gruppe sind nur 2 Varianten dekodiert im Speicher.
- `sfx_*`: Soundeffekte
- Musik (Suno, instrumental): je Bereich eine Playlist in `MUSIC_TRACKS` (`index.html`). Nach jedem Titel folgt ein anderer zufälliger, jede neue Runde startet mit einem anderen Titel; fehlende Dateien werden übersprungen. Abschaltbar über `HAS_MUSIC`.
  - Menü: `musik_menue.mp3` („Bouncy Menu Bounce“), `musik_menue_2.mp3` und `musik_menue_3.mp3` („Fruity Welcome“)
  - Spiel: `musik_spiel.mp3` („Puzzle Party“), `musik_spiel_2.mp3` und `musik_spiel_4.mp3` („Fruit Fizz Groove“), `musik_spiel_3.mp3` und `musik_spiel_5.mp3` („Juicy Jar Jam“)
  - Alle auf etwa −16 LUFS angeglichen, 96 kbit/s, mit kurzem Ein- und Ausblenden

## Bestenliste (Firebase)

Beim ersten Besuch fragt das Spiel nach einem Namen (max. 7 Zeichen). Die Bestenliste wird live in einer
Firebase Realtime Database gespeichert: Jeder Spieler meldet sich im Hintergrund anonym an und darf nur
seinen eigenen Eintrag `scores/<uid> = { n: Name, s: Rekord, t: Datum }` schreiben. Ohne Konfiguration
bleibt die Bestenliste ausgeblendet, das Spiel läuft normal.

Jeder Name kann nur einmal vergeben werden (Groß-/Kleinschreibung zählt nicht: „Nico“ = „nico“). Das Spiel
reserviert ihn unter `names/<name in kleinbuchstaben>` = uid (ein `.` wird dort als `,` gespeichert); die Regeln
erlauben Einträge in `scores` und `daily` nur mit einem Namen, der für die eigene uid reserviert ist. Beim
Umbenennen wird der alte Name wieder frei. Wer schon vor dieser Umstellung gespielt hat, bekommt seinen Namen
automatisch reserviert – war jemand anderes schneller, fragt das Spiel nach einem neuen Namen.
**Wichtig:** Dafür die aktuellen Regeln aus [`database.rules.json`](database.rules.json) in der Firebase-Konsole
veröffentlichen (Bereich `names`). Bis dahin prüft das Spiel nur gegen die geladenen Listen.

**Geldbörse (Münzen, Juwelen, Power-ups):** Der Stand liegt unter `wallets/<uid>` in der Datenbank; nur der eigene
Spieler darf ihn lesen und schreiben, löschen ist nicht erlaubt. Der lokale Speicher ist nur ein Zwischenspeicher:
Wird er verändert, überschreibt der nächste Abgleich ihn mit dem Serverstand. Die Regeln prüfen jede Änderung:
- Zuwächse nur im Rahmen eines Zeitbudgets: Münzen höchstens 2.500 auf einmal, Nachschub 1 pro Sekunde;
  Juwelen höchstens 40 auf einmal, Nachschub 1 pro Minute. Was darüber hinaus verdient wird, bleibt vorgemerkt
  und wird später übertragen.
- Power-ups nur gegen ihren Münzpreis (Zähler `b` = je Sorte insgesamt gekauft), Juwelen-Pakete höchstens zum
  besten Paketkurs (40 Juwelen je 20.000 Münzen, Summen `sp`/`pg`).
- Ausgegeben werden kann nur vom Server bestätigtes Guthaben; ausgezahlte Tagesbelohnungen stehen in `dp`.
- Neue Geldbörse: 50 Münzen. Bis 31.01.2027 werden bestehende Spielstände übernommen (höchstens 25.000 Münzen,
  100 Juwelen, 20 je Power-up).

Ohne veröffentlichte Regeln (oder offline) gilt wie bisher der lokale Stand. Vollständig betrugssicher ist das
nicht: Das Spiel läuft im Browser, wer den Code selbst verändert, kann sich weiterhin im Rahmen des Budgets
Münzen erspielen lassen. Einfaches Ändern des Speichers oder direktes Aufbuchen funktioniert aber nicht mehr.
**Wichtig:** Dafür die aktuellen Regeln aus [`database.rules.json`](database.rules.json) veröffentlichen (Bereich `wallets`).

Einrichtung (einmalig, kostenlos):

1. <https://console.firebase.google.com> → **Projekt erstellen** (Google Analytics kann aus bleiben).
2. **Build → Realtime Database → Datenbank erstellen** → Standort **Belgien (europe-west1)** → **Im gesperrten Modus starten**.
3. Tab **Regeln** → Inhalt durch [`database.rules.json`](database.rules.json) ersetzen → **Veröffentlichen**.
4. **Build → Authentication → Jetzt starten → Anmeldemethode → Anonym** aktivieren → Speichern.
5. Zahnrad → **Projekteinstellungen → Allgemein**: **Web-API-Schlüssel** kopieren
   (falls dort keiner steht: unten unter „Meine Apps“ eine Web-App `</>` hinzufügen und `apiKey` aus dem Code kopieren).
6. Die Datenbank-URL steht oben auf der Realtime-Database-Seite (`https://….firebasedatabase.app`).
7. Beides in `index.html` bei `FB_DB_URL` und `FB_API_KEY` eintragen.

URL und API-Schlüssel sind für Web-Apps öffentlich und kein Geheimnis; geschützt wird die Datenbank durch die Regeln.
Grenze: Wer sich auskennt, kann mit den Browser-Werkzeugen für sich selbst einen falschen Punktestand eintragen –
fremde Einträge ändern oder Punktestände senken geht nicht. Tagesergebnisse tragen die Zeit des Servers, nachträgliches
Eintragen in vergangene Tage wird deshalb ignoriert. Belohnungs-Münzen und -Juwelen werden wie alle Münzen lokal gutgeschrieben.

## GitHub Pages einrichten

Settings → Pages → *Build and deployment* → Source: **Deploy from a branch**, Branch: **main**, Ordner **/ (root)** → Save. Nach ein bis zwei Minuten ist das Spiel unter der Adresse oben erreichbar.

## Neue Version veröffentlichen

Das Spiel prüft im Hauptmenü regelmäßig `version.json`. Weicht die Version dort von der laufenden Seite ab, erscheint ein Popup mit „Aktualisieren“ – nie während einer Runde.

Bei jeder Änderung beide Stellen auf denselben neuen Wert setzen:

- `index.html`: `<meta name="app-version" content="…">`
- `version.json`: `{"version":"…"}`
