# Neue Ansagen und Soundeffekte (Bedarf)

Schema wie bei den bestehenden Dateien in `audio/`:

- **Ansagen:** `audio/<id>_<n>.mp3` mit n = 1 … 10 (10 Varianten je Ansage, das Spiel wählt zufällig, nie zweimal direkt hintereinander dieselbe; Ausnahme Kisten-Ansagen: nur `<id>_1.mp3`). Gleiche Stimme und Lautheit wie die bisherigen Ansagen (ElevenLabs). „Orange“ wird „Orangsche“ geschrieben.
- **Soundeffekte:** `audio/<name>.mp3`, eine Datei je Effekt (ElevenLabs), Lautheit wie die bestehenden `sfx_*`.
- **Einbinden:** Sobald die Dateien in `audio/` liegen, den Namen in `index.html` eintragen: Ansagen in `VOICE_GROUPS_NEW`, Effekte in `AUDIO_FILES_NEW`. Vorher spielt bei Effekten der eingebaute Synth-Klang, Ansagen entfallen still. Alle Aufrufe sind schon eingebaut.

## Stimmen (Voice-Packs)

Jedes Voice-Pack hat eine eigene, klar unterscheidbare Stimme mit Steckbrief (Regeln in `CLAUDE.md`). Dateien: `audio/voice/<itemId>/<id>_<n>.mp3`, fehlende Zeilen kommen von der Standardstimme.

| Pack | voiceId | Steckbrief | Status |
|---|---|---|---|
| `default` (Standard) | `rOi4r8sg9KTzLguyHKEs` („FruchtFusion Ansager“, ElevenLabs Voice Design) | Energiegeladener, freundlicher deutscher Gameshow-Ansager; erwachsen, mittlere Tonlage, zügiges Tempo, fröhlich-aufgedreht; Deutsch | Bestehend, alle bisherigen Ansagen |
| `dev_voice_*` (Platzhalter, nur `?dev=1`) | – | Keine eigene Stimme: Standardstimme schneller/langsamer abgespielt, nur zum Testen des Slots | Platzhalter, wird nicht ausgeliefert |

Echte Voice-Packs folgen mit den Inhalten; dann je Pack: Steckbrief, Stimme (Voice Design), `voiceId` hier und im Katalog eintragen, alle Ansage-IDs erzeugen.

## Prompt 01: Cosmetics-Grundsystem

### Ansagen (je 10 Varianten)

| ID | Anlass | Text-Vorschläge (Deutsch) | Varianten | Zieldateien |
|---|---|---|---|---|
| `cosmetic_bought` | Ein Cosmetic gekauft | „Schick! Gehört jetzt dir.“ · „Neuer Look freigeschaltet!“ · „Gute Wahl!“ · „Das steht dir!“ · „Frisch gekauft!“ · „Stilvoll!“ · „Neu in deiner Sammlung!“ · „Sieht klasse aus!“ · „Gekauft – probier’s gleich aus!“ · „Glänzt schön!“ | 10 | `audio/cosmetic_bought_1.mp3` … `_10.mp3` |
| `pack_bought` | Ein Pack gekauft | „Das ganze Paket!“ · „Pack gesichert!“ · „Volle Ladung Stil!“ · „Alles auf einmal – stark!“ · „Komplettes Set!“ · „Pack ausgepackt!“ · „Jetzt wird’s bunt!“ · „Ganzes Pack, ganzer Spaß!“ · „Sammlung wächst!“ · „Großeinkauf!“ | 10 | `audio/pack_bought_1.mp3` … `_10.mp3` |
| `not_enough_gems` | Kauf scheitert an zu wenig Juwelen | „Da fehlen noch Juwelen.“ · „Noch nicht genug Juwelen.“ · „Ein paar Juwelen mehr, dann klappt’s.“ · „Sammel noch ein bisschen!“ · „Juwelen reichen noch nicht.“ · „Fast – aber noch nicht ganz.“ · „Erst noch Juwelen verdienen!“ · „Das wird noch!“ · „Spar noch ein wenig.“ · „Melonen bringen Juwelen!“ | 10 | `audio/not_enough_gems_1.mp3` … `_10.mp3` |
| `cosmetic_equipped` | Item ausgerüstet (nur gelegentlich, etwa jedes vierte Mal) | „Angelegt!“ · „Neuer Style aktiv!“ · „So gefällt’s mir.“ · „Läuft!“ · „Schick gemacht!“ · „Umgestylt!“ · „Bereit!“ · „Sieht gut aus!“ · „Neuer Look!“ · „Passt!“ | 10 | `audio/cosmetic_equipped_1.mp3` … `_10.mp3` |

### Soundeffekte (je 1 Datei, Synth-Ersatz eingebaut)

| Name | Anlass | Beschreibung für ElevenLabs | Zieldatei |
|---|---|---|---|
| `sfx_cos_kauf` | Kauf-Erfolg | Kurzes, helles Glitzer-Klingeln mit Münz-Schimmer, 0,6 s, fröhlich | `audio/sfx_cos_kauf.mp3` |
| `sfx_pack_kauf` | Pack-Kauf | Größere Fanfare aus Glöckchen und Funkeln, aufsteigend, 1,2 s | `audio/sfx_pack_kauf.mp3` |
| `sfx_ausruesten` | Item ausrüsten | Weiches „Klick-Wusch“, wie ein Kleidungsstück, das einrastet, 0,3 s | `audio/sfx_ausruesten.mp3` |
| `sfx_gesperrt` | Fehler/gesperrt (zu wenig Juwelen) | Dumpfes, freundliches Doppel-„Bonk“, 0,4 s, nicht schrill | `audio/sfx_gesperrt.mp3` |
