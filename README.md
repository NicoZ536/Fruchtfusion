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

- `start_*`, `ende_*`, `rekord_*`, `combo_2` … `combo_7`, `frucht_*`, `geplatzt`, `letzter_zug`, `rausgefallen`, `extraleben`: Ansagen
- `sfx_*`: Soundeffekte
- Musik (Suno): `audio/musik_menue.mp3` („Bouncy Menu Bounce“) und `audio/musik_spiel.mp3` („Puzzle Party“), abschaltbar über `HAS_MUSIC` in `index.html`

## GitHub Pages einrichten

Settings → Pages → *Build and deployment* → Source: **Deploy from a branch**, Branch: **main**, Ordner **/ (root)** → Save. Nach ein bis zwei Minuten ist das Spiel unter der Adresse oben erreichbar.

## Neue Version veröffentlichen

Das Spiel prüft im Hauptmenü regelmäßig `version.json`. Weicht die Version dort von der laufenden Seite ab, erscheint ein Popup mit „Aktualisieren“ – nie während einer Runde.

Bei jeder Änderung beide Stellen auf denselben neuen Wert setzen:

- `index.html`: `<meta name="app-version" content="…">`
- `version.json`: `{"version":"…"}`
