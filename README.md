# Fruchtfusion

Ein Frucht-Merge-Puzzle für den Browser, optimiert für das iPhone. Lass Früchte ins Glas fallen, verschmelze gleiche Früchte zur nächstgrößeren Stufe und bringe zwei Wassermelonen zum Platzen.

**Spielen:** https://nicoz536.github.io/Fruchtfusion/

## Spielprinzip

- Finger auf dem Spielfeld ziehen zum Zielen, loslassen zum Fallenlassen.
- Zwei gleiche Früchte verschmelzen: Kirsche → Erdbeere → Traube → Orange → Apfel → Birne → Pfirsich → Ananas → Melone → Wassermelone.
- Zwei Wassermelonen platzen und verschwinden.
- Ragt eine Frucht über die Linie, bleibt noch ein letzter Zug, danach läuft ein Countdown. Fällt eine Frucht aus dem Glas, ist sofort Schluss.
- Münzen gibt es für große Fusionen und Combos. Im Shop gibt es Power-ups (Tauschen, Schütteln, Hammer, Aufwerten); bei Game Over lässt sich zweimal ein Extra-Leben kaufen (250 bzw. 500 Münzen).

## Technik

Eine einzige Datei (`index.html`) ohne Build-Schritt: Canvas-Grafik, eigene Physik, Web-Audio-Sounds. Rekord, Münzen und Power-ups werden im `localStorage` des Browsers gespeichert.

## Audio

Ansager und Soundeffekte liegen als MP3 im Ordner `audio/` (erstellt mit ElevenLabs) und werden über Web Audio abgespielt. Fehlt eine Datei, spielt das Spiel automatisch den eingebauten Synth-Klang.

- Ansagen: je Ansage-Gruppe 10 Varianten als `<gruppe>_1.mp3` … `<gruppe>_10.mp3`. Gruppen: `start`, `ende`, `rekord`, `combo2` … `combo7`, `frucht_<frucht>`, `geplatzt`, `letzter_zug`, `rausgefallen`, `extraleben` (nach dem Kauf) und `extraleben_popup` (wenn das Extra-Leben-Fenster erscheint), `highscore` (eigener Rekord während der Runde übertroffen) und `platz1` … `platz5` (die Runde bringt dich in der Bestenliste unter die Top 5). Das Spiel wählt zufällig, nie zweimal direkt hintereinander dieselbe; pro Gruppe sind nur 2 Varianten dekodiert im Speicher.
- `sfx_*`: Soundeffekte
- Musik (Suno): `audio/musik_menue.mp3` („Bouncy Menu Bounce“) und `audio/musik_spiel.mp3` („Puzzle Party“), abschaltbar über `HAS_MUSIC` in `index.html`

## Bestenliste (Firebase)

Beim ersten Besuch fragt das Spiel nach einem Namen (max. 7 Zeichen). Die Bestenliste wird live in einer
Firebase Realtime Database gespeichert: Jeder Spieler meldet sich im Hintergrund anonym an und darf nur
seinen eigenen Eintrag `scores/<uid> = { n: Name, s: Rekord, t: Datum }` schreiben. Ohne Konfiguration
bleibt die Bestenliste ausgeblendet, das Spiel läuft normal.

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
fremde Einträge ändern oder Punktestände senken geht nicht.

## GitHub Pages einrichten

Settings → Pages → *Build and deployment* → Source: **Deploy from a branch**, Branch: **main**, Ordner **/ (root)** → Save. Nach ein bis zwei Minuten ist das Spiel unter der Adresse oben erreichbar.

## Neue Version veröffentlichen

Das Spiel prüft im Hauptmenü regelmäßig `version.json`. Weicht die Version dort von der laufenden Seite ab, erscheint ein Popup mit „Aktualisieren“ – nie während einer Runde.

Bei jeder Änderung beide Stellen auf denselben neuen Wert setzen:

- `index.html`: `<meta name="app-version" content="…">`
- `version.json`: `{"version":"…"}`
