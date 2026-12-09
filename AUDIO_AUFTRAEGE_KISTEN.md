# Audio-Aufträge: Kisten (Zusatz 04)

Kisten-Ansagen und Kisten-Sounds sind **fest**: Sie gehören weder zum Voice-Slot noch zu den Soundeffekt-Packs und ändern sich nie (gleich großes Erlebnis für alle). Fehlt eine Datei, spielt der Synth-Ersatz bzw. bei Ansagen nur der Soundeffekt – keine andere Stimme.

## Kisten-Ansager

**Steckbrief (Voice Design, ElevenLabs):** Tiefe, kraftvolle, trailerartige Männerstimme, ca. 45 Jahre, sehr tiefe Tonlage, langsames bis mittleres Tempo, episch und feierlich, mit Raumhall wie auf einer großen Bühne, klar verständlich, nie komisch übertrieben; Deutsch.

Voice-Design-Beschreibung (englisch für den Generator): *Deep, powerful, cinematic movie-trailer announcer, male, around 45, very low pitch, slow to medium pace, epic and solemn, large hall reverb like a grand stage, crystal-clear German diction, never comedic.*

Nach dem Design: `voiceId` in `CRATE_ANNOUNCER.voiceId` (`index.html`) und in `VOICELINES_NEU.md` eintragen. Erzeugte IDs in `CRATE_VOICE_AVAIL` eintragen (sonst lädt das Spiel sie nicht).

Dateien: `audio/crate/announcer/<id>.mp3`, je Ansage **genau eine** Variante.

| ID | Anlass | Text |
|---|---|---|
| `crate_ready` | Stündliche Kiste ist da | „Eine Kiste wartet auf dich!“ |
| `daily_crates_earned` | Challenge-Belohnung (Kisten) im Belohnungs-Popup | „Die Beute des Tages gehört dir!“ |
| `crate_stack_full` | Vorrat der stündlichen Kisten voll | „Dein Vorrat ist voll!“ |
| `crate_open_start` | Kiste landet zum Öffnen | „Öffne die Kiste!“ |
| `crate_upgrade_rare` | Aufwertung auf Selten | „Aufgewertet: Selten!“ |
| `crate_upgrade_epic` | Aufwertung auf Episch | „Aufgewertet: Episch!“ |
| `crate_upgrade_legendary` | Aufwertung auf Legendär | „Aufgewertet: Legendär!“ |
| `crate_upgrade_mythic` | Aufwertung auf Mythisch | „Aufgewertet: Mythisch!“ |
| `crate_reveal_common` | Aufbruch, Endstufe Gewöhnlich | „Die Kiste bricht auf!“ |
| `crate_reveal_rare` | Aufbruch, Endstufe Selten | „Selten! Die Kiste ist offen!“ |
| `crate_reveal_epic` | Aufbruch, Endstufe Episch | „Episch! Spürst du diese Kraft?“ |
| `crate_reveal_legendary` | Aufbruch, Endstufe Legendär | „Legendär! Ein Fund für die Ewigkeit!“ |
| `crate_reveal_mythic` | Aufbruch, Endstufe Mythisch | „Mythisch! Die Legende wird wahr!“ |
| `crate_coins_found` | Belohnung Münzen | „Münzen! Ein glänzender Schatz!“ |
| `crate_gems_found` | Belohnung Juwelen | „Juwelen! Funkelnd und selten!“ |
| `crate_cosmetic_found` | Belohnung Cosmetic | „Ein neues Design gehört dir!“ |
| `crate_special_found` | Belohnung Special | „Ein Special! Nur die Glücklichsten finden es!“ |

## Kisten-Sounds

Dateien: `audio/crate/sfx/<id>.mp3` (MP3, auf den Pegel der Standard-Effekte normalisiert). Erzeugte IDs in `CRATE_SFX_AVAIL` eintragen. Prompt = Beschreibung + Dauer, Stil passend zum Spiel (bunt, freundlich, cartoonig).

| ID | Anlass | Prompt (englisch für den Generator) | Dauer |
|---|---|---|---|
| `kiste_landen` | Kiste landet (Auftakt) | heavy magical crystal capsule lands on a stone floor, deep soft thump with a short dust whoosh and a faint crystal ring, cartoon mobile game | 0,6 s |
| `kiste_tipp` | Tipp auf die Kiste (eine Datei, Tonhöhe steigt per Web Audio je Tipp) | single crisp tap on a glowing crystal, short bright knock with a tiny sparkle, mobile game UI | 0,25 s |
| `kiste_riss` | Rissbildung beim Tippen | small crystal crack, glassy fracture with a light energy crackle | 0,3 s |
| `kiste_aufwertung_rare` | Aufwertung auf Selten | magical upgrade chime, rising two-note sparkle, cool blue energy | 0,8 s |
| `kiste_aufwertung_epic` | Aufwertung auf Episch | rising magical upgrade swell with a three-note arpeggio and purple shimmer | 1,0 s |
| `kiste_aufwertung_legendary` | Aufwertung auf Legendär | big golden upgrade swell, rising brass hit and choir sparkle | 1,2 s |
| `kiste_aufwertung_mythic` | Aufwertung auf Mythisch | epic rainbow upgrade, cosmic rising choir, harp glissando and huge shimmer | 1,5 s |
| `kiste_aufladen` | Aufladen vor dem Aufbruch | energy charging up, rising whine with crackling crystal tension | 0,6 s |
| `kiste_aufbruch_common` | Aufbruch Gewöhnlich | crystal capsule bursts open, short bright pop and whoosh | 0,8 s |
| `kiste_aufbruch_rare` | Aufbruch Selten | crystal capsule bursts open with a small bright fanfare and sparkles | 1,0 s |
| `kiste_aufbruch_epic` | Aufbruch Episch | magical crystal burst with a bold fanfare and swirling sparkles | 1,3 s |
| `kiste_aufbruch_legendary` | Aufbruch Legendär | huge golden burst, triumphant brass fanfare and choir | 1,8 s |
| `kiste_aufbruch_mythic` | Aufbruch Mythisch | epic prismatic explosion, orchestral fanfare, choir, harp and fireworks | 2,4 s |
| `kiste_muenzregen` | Münzregen | many gold coins raining down and clinking | 1,2 s |
| `kiste_zaehlen` | Zählen (Münzen/Juwelen zählen hoch) | single tiny coin counter tick, very short | 0,05 s |
| `kiste_juwel` | Juwel-Funkeln | bright crystalline gem sparkle with glockenspiel | 0,8 s |
| `kiste_cosmetic_karte` | Cosmetic-Karte dreht sich um | card flip swish followed by a warm magical chord | 0,8 s |
| `kiste_special_fanfare` | Special-Fanfare | grand victory fanfare with timpani, choir and a glitter explosion | 2,5 s |
| `kiste_vorrat_voll` | Vorrat voll | gentle three-note reminder chime, slightly insistent | 0,6 s |
| `kiste_bereit` | Stündliche Kiste bereit | friendly three-note ding with shimmer | 0,6 s |

## Generierungen

- Kisten-Ansager: 1 Voice Design + **17** Sprach-Generierungen (je eine Datei, zusammen ca. 458 Zeichen)
- Kisten-Sounds: **20** Soundeffekt-Generierungen
- Summe: 37 Generierungen + 1 Voice Design

## Stand

- **Kisten-Sounds: erzeugt** (08.12.2026, ElevenLabs Sound Effects v2, je 4 Varianten). Je ID die Variante mit der passendsten Länge und genug Pegel gewählt, Stille abgeschnitten, ausgeblendet, Spitze −1,5 dBFS, Mono 44,1 kHz, 80 kbit/s. Alle 20 in `CRATE_SFX_AVAIL`.

| ID | gewählte Variante | Länge |
|---|---|---|
| `kiste_landen` | kiste_landen_4.mp3 | 0,6 s |
| `kiste_tipp` | kiste_tipp_4.mp3 | 0,39 s |
| `kiste_riss` | kiste_riss_1.mp3 | 0,55 s |
| `kiste_aufwertung_rare` | kiste_aufwertung_rare_2.mp3 | 0,82 s |
| `kiste_aufwertung_epic` | kiste_aufwertung_epic_4.mp3 | 1,32 s |
| `kiste_aufwertung_legendary` | kiste_aufwertung_legendary_4.mp3 | 1,12 s |
| `kiste_aufwertung_mythic` | kiste_aufwertung_mythic_4.mp3 | 1,25 s |
| `kiste_aufladen` | kiste_aufladen_1.mp3 | 0,75 s |
| `kiste_aufbruch_common` | kiste_aufbruch_common_4.mp3 | 0,71 s |
| `kiste_aufbruch_rare` | kiste_aufbruch_rare_4.mp3 | 1,22 s |
| `kiste_aufbruch_epic` | kiste_aufbruch_epic_2.mp3 | 0,79 s |
| `kiste_aufbruch_legendary` | kiste_aufbruch_legendary_1.mp3 | 1,24 s |
| `kiste_aufbruch_mythic` | kiste_aufbruch_mythic_1.mp3 | 1,35 s |
| `kiste_muenzregen` | kiste_muenzregen_2.mp3 | 0,89 s |
| `kiste_zaehlen` | kiste_zaehlen_3.mp3 | 0,3 s |
| `kiste_juwel` | kiste_juwel_2.mp3 | 0,62 s |
| `kiste_cosmetic_karte` | kiste_cosmetic_karte_1.mp3 | 0,45 s |
| `kiste_special_fanfare` | kiste_special_fanfare_1.mp3 | 1,84 s |
| `kiste_vorrat_voll` | kiste_vorrat_voll_4.mp3 | 0,37 s |
| `kiste_bereit` | kiste_bereit_1.mp3 | 0,62 s |
- **Kisten-Ansager: erzeugt** (08.12.2026). Stimme `RVGhIdYDt5rz6ZLqcVQq` (Voice Design, Runde 1, Vorschlag 3; Runde 2 „Arena-Ansager“ war zu übertrieben). 17 Ansagen mit `eleven_v4` und Regieanweisungen (siehe `tools/crate_announcer.json`), je Ansage die erste von 2 Aufnahmen, Stille abgeschnitten, −16,5 LUFS, Mono, 64 kbit/s. Alle 17 in `CRATE_VOICE_AVAIL`.
- **Kisten-Ansager: Qualität verbessert** (09.12.2026). Neu aus den 128-kbit/s-Originalen von ElevenLabs aufbereitet (keine neue Generierung): Stille abgeschnitten, Hochpass 70 Hz, +2 dB Präsenz bei 3,2 kHz, +1,5 dB Glanz ab 9 kHz, −16 LUFS, Spitze −1,5 dBTP, Mono 44,1 kHz, **192 kbit/s** (vorher 64 kbit/s, doppelt verlustbehaftet kodiert). Laden mit `?v=<app-version>`, damit Geräte die neuen Dateien holen.

## Neu ab 09.12.2026: nur Seltenheit und Fund

- Entscheidung: Der Kisten-Ansager sagt nur noch die Endstufe beim Aufgehen und was drin war. Die 17 bisherigen Ansagen (Stimme `RVGhIdYDt5rz6ZLqcVQq`) sind entfernt.
- Neue Stimme „Manfred“ (`ROTehqG6xSCK20XmBR4P`, ElevenLabs-Bibliothek; ausgewählt nach zwei Hörprobenrunden: KonradKlar, Mark, Meier, Frederick, Manfred, Felix – Manfred in normaler Stimmlage).
- 9 Ansagen mit `eleven_v4`, je 2 Varianten, die bessere übernommen (Texte, Regie und Ziel-Lautheit in `tools/crate_announcer.json`): Gewöhnlich. · Selten! · Episch! · Legendär! · Mythisch!!! · Münzen! · Juwelen! · Ein neues Design! · Ein Special!
- Aufbereitung: Stille abgeschnitten, Hochpass 55 Hz, ab Episch Kompressor, Hall ab Legendär und beim Special, Lautheit −18 (Gewöhnlich) bis −13,5 LUFS (Mythisch), Spitze −1 dBTP, Mono 44,1 kHz, 192 kbit/s.

## Inhalt mit 10 Varianten (09.12.2026)

- Entscheidung: Die Inhalts-Ansagen (Münzen, Juwelen, Design, Special) haben je **mindestens 10 Varianten**; die Seltenheits-Ansagen bleiben bei genau einer.
- 36 neue Aufnahmen mit „Manfred“ (`eleven_v4`, je 1 Generierung, Regie wie Variante 1: Inhalt `[dramatically]`, Special `[shouting]`). Texte je Dateinummer in `tools/crate_announcer.json` (`variants`).
  - Münzen: Münzen! · Ein Haufen Münzen! · Goldmünzen! · Klingende Münzen! · Ein Sack voller Gold! · Münzregen! · Bares Gold! · Glänzende Münzen! · Ein Schatz aus Münzen! · Münzen, Münzen, Münzen!
  - Juwelen: Juwelen! · Funkelnde Juwelen! · Edelsteine! · Strahlende Juwelen! · Ein Juwelenschatz! · Kostbare Juwelen! · Glitzernde Edelsteine! · Juwelen für dich! · Pure Edelsteine! · Ein Funkeln: Juwelen!
  - Design: Ein neues Design! · Ein neues Cosmetic! · Frischer Look! · Ein neuer Style! · Neues Design freigeschaltet! · Ein neuer Look für dich! · Etwas Neues zum Ausrüsten! · Ein neues Aussehen! · Ein Design für deine Sammlung! · Ein frisches Design!
  - Special: Ein Special! · Ein Special! Unglaublich! · Das ist ein Special! · Ein mythisches Special! · Special! Wahnsinn! · Ein echtes Special! · Ein Special! Was für ein Fund! · Unfassbar! Ein Special! · Ein Special für dich! · Ein extrem seltenes Special!
- Aufbereitung wie Variante 1 (Inhalt −16 LUFS ohne Hall; Special −14 LUFS mit Kompressor und Hall).
- Dateinamen jetzt einheitlich `<id>_<n>.mp3` (die bisherigen Einzeldateien wurden zu `<id>_1.mp3`).

## Sounddesign der neuen Inszenierung (09.12.2026)

- **Eine Sammeldatei statt Einzeldateien:** Alle Kisten-Sounds liegen jetzt in `audio/crate/kisten.mp3` (Mono, 44,1 kHz, 112 kbit/s) mit Zeitmarken `CRATE_SPRITE` in `index.html`. Grund: Das Artefakt darf höchstens 512 Dateien enthalten. Die Einzeldateien (die 20 bisherigen als MP3, die neuen verlustfrei als FLAC) liegen in `audio_src/crate/` und werden nicht veröffentlicht; `node tools/build-crate-audio.js` baut daraus die Sammeldatei und trägt die Marken ein.
- **ElevenLabs Sound Effects v2** (Flow `wgnSPMSykfmOkIOxpYlI`): 13 Prompts mit je 2 Varianten = 26 Generierungen (je 17 Credits). Daraus 14 Klänge (der Riser liefert zwei). Aufbereitung: zugeschnitten, ein-/ausgeblendet, Hochpass 30 Hz, Spitze −1,5 dBFS, Mono.

| ID | Einsatz | Prompt (gekürzt) | gewählte Variante, Ausschnitt |
|---|---|---|---|
| `kiste_fall` | Kiste fällt herein | heavy object falling fast, descending whoosh with magical shimmer | 1, 0–0,62 s |
| `kiste_vorlauf` | Sog vor einer Aufwertung | reverse cymbal swell with magical energy sucked inward, cuts off at the peak | 1, 0,30–1,04 s |
| `kiste_einschlag` | Aufwertung: Bass-Einschlag | deep cinematic bass impact boom, trailer hit | 1, 0–0,92 s |
| `kiste_energie` | Pulse beim Aufladen (Tonhöhe steigt) | single deep magical energy pulse | 2, 0–0,5 s |
| `kiste_blitz` | Blitze ab Episch | short magical electric zap | 1, 0–0,6 s |
| `kiste_herzschlag` | Herzschlag beim Warten ab Legendär | single deep cinematic heartbeat, lub-dub | 1, 0–0,9 s |
| `kiste_riser` | Aufladen, langer Anstieg | long cinematic tension riser, cuts off at the peak | 1, 0–1,12 s (im Spiel gestreckt) |
| `kiste_riser_kurz` | Aufladen, letzte Momente | (derselbe Prompt) | 2, 0–0,62 s |
| `kiste_beben` | Beben ab Legendär | low earthquake rumble, growing intensity | 2, 0–0,88 s (im Spiel gestreckt) |
| `kiste_explosion` | Aufbruch | massive magical crystal explosion, sub bass boom, glassy burst | 1, 0–0,48 s |
| `kiste_scherben` | Aufbruch: Scherben | crystal shards scattering across a stone floor | 2, 0–0,7 s |
| `kiste_lichtstrahl` | Aufbruch ab Episch: Licht | heavenly light beam bursting out, shimmering shine | 2, 0–0,7 s |
| `kiste_feuerwerk` | Mythisch: Feuerwerk | celebration fireworks, crackling bursts and whistles | 1, 0,62–3,62 s |
| `kiste_banner` | Banner der Endstufe schlägt ein | heavy stamp slam with a short metallic ring | 2, 0–0,62 s |

- **Suno Sounds** (3 Aufrufe, je 2 Klänge, je 1 Credit): Spannungs-Schleife (`kiste_spannung`, 120 BPM, d-Moll, Clips `d5566353-c97f-4ca5-b03b-3a98af460001` / `e2f776a8-be79-4352-958f-8d95dd7c997a`), Trommelwirbel-Schleife (`kiste_trommelwirbel`, Clips `6041941f-cf26-4c0c-9d96-f69d7d522d3a` / `58100c3b-601f-4f55-b875-a8a83c3dc908`), Chor-Akkord in D-Dur für Legendär/Mythisch (`kiste_chor`, Clips `a6806e1f-bb1a-4be4-89f0-51c081ad6903` / `a8871aee-9fa6-4ce8-9970-272faaf08b07`). **Stand: eingebaut (09.12.2026)** nach Freigabe von 6 Suno-Download-Guthaben (beide Varianten als WAV geladen und vermessen). Gewählt: Spannung Variante 2 (genau 16 s = 8 Takte, klare Schläge alle 4 s), Trommelwirbel Variante 1 (4 s ab 2,0 s, Ende in den Abschnitt davor überblendet → nahtlos), Chor Variante 2 (0,45–3,9 s, kurzer Einsatz, 1,3 s Ausklang). Quellen als FLAC in `audio_src/crate/`, Sammeldatei jetzt 37 Klänge, 65,6 s, rund 900 KB.
- **Regie im Spiel:** `CrateMix` (siehe CLAUDE.md): Menü-Musik tritt zurück, Spannungs-Schleife wird mit Stufe und Aufladen heller/lauter/höher, beim Aufladen Trommelwirbel + Riser (+ Beben ab Legendär), in der Atempause schlagartig Stille, dann Aufbruch-Sound der Stufe + Explosion + Scherben (+ Licht ab Episch, Chor ab Legendär, Feuerwerk bei Mythisch).

## Qualität angehoben (09.12.2026, ohne neue Generierung)

- **Kisten-Sounds:** alle 37 Quelldateien neu aus den Originalen (ElevenLabs MP3 128 kbit/s Stereo, Suno WAV) verlustfrei gebaut (`tools/audio/build_crate_src.py`, Originale in `audio_src/crate_orig/`): FLAC 44,1 kHz / 24 Bit, 27 in Stereo, 10 Mono (Original praktisch Mono; `kiste_tipp` bewusst Mono). Gleiche Takes, Schnitte (auf das Sample), Blenden; die Mono-Summe ist so laut wie bisher, bei 15 Klängen ist dafür die Stereo-Breite verringert (Fassung mit voller Breite wäre 0,5–4,8 dB leiser). Vorher waren 20 Quellen nur MP3 80 kbit/s Mono (zweite verlustbehaftete Generation).
- **Sammeldatei:** `audio/crate/kisten.mp3` jetzt Stereo 256 kbit/s (2,05 MB statt 0,9 MB), Zeitmarken unverändert. Über Stereo-Lautsprecher/Kopfhörer wirken einzelne Klänge etwas lauter als bisher (`kiste_energie` +2,9 dB, `kiste_chor` und `kiste_vorlauf` +2,0 dB, `kiste_special_fanfare` +1,7 dB; übrige höchstens +0,85 dB).

## Kisten-Ansager: neue Stimme „Showmaster“ (09.12.2026, ersetzt „Manfred“)

- **Wunsch:** Stimme wie der Starr-Drop-Ansager, nur auf Deutsch; je höher die Seltenheit, desto mehr Elan; etwas epischer als die Hörprobe.
- **Stimme:** ElevenLabs Voice Design, zwei Runden mit je drei Vorschlägen (A: aufgedrehter Arcade-Ansager, rau; B: tief, dröhnend, Showmaster). Gewählt vom Nutzer: **B3**, gespeichert als „Fruchtfusion Kisten-Ansager (Showmaster)“, `voiceId` `YnPivWrCQEyut3JVhGxI`. Steckbrief: Mann um 40, große Bassstimme mit rauer Kante, ruft die Seltenheit wie eine Preisverkündung, Deutsch.
- **Aufnahme:** `eleven_v4`, **jede Ansage einzeln** (in der ersten Hörprobe waren alle Wörter als Liste in einem Zug gesprochen – daher die seltsame Betonung). Regie je Stufe: `[deep voice] [calmly] Gewöhnlich.` · `[deep voice] [happy] Selten!` · `[deep voice] [excited] [dramatically] Episch!` · `[deep voice] [shouting] [excited] LEGENDÄR!` · `[deep voice] [shouting] [ecstatic] [slowly] MYTHISCH!!!`; Inhalt `[deep voice] [excited] …`, Special `[deep voice] [shouting] [excited] …`.
- **Generierungen:** 92 (Seltenheit 5 × 2 Takes, zusätzlich „Mythisch“ langgezogen × 2, Inhalt 40 × 2 Takes; vom Nutzer freigegeben). Gemessen (Grundton, Höhenanteil, Dauer) steigt der Elan: Gewöhnlich ~120 Hz ruhig, Selten ~140 Hz, Episch ~175 Hz, Legendär und Mythisch gerufen (~290 Hz), Mythisch am längsten. Kein Take auffällig; gewählt: Take 1, bei Episch Take 2 (zwischen Selten und Legendär), bei Mythisch die langgezogene Fassung. Alle Takes liegen in `audio_src/crate_announcer/raw/`, die Auswahl in `auswahl.json` (anderer Take: dort ändern, `python3 tools/audio/build_crate_announcer.py`).
- **Aufbereitung** (`tools/audio/crate_announcer_proc.py`): Stille weg, Hochpass 58 Hz, Brustton +2 … +3,6 dB bei 115 Hz, Präsenz +2,2 dB bei 3,2 kHz, Kompressor und Stereo-Hall wachsen mit der Stufe (Nachhall 0,55 … 2,2 s), Lautheit −18 / −17 / −15,5 / −14,5 / −13,5 LUFS (Inhalt −16, Special −14), Spitze unter −1 dBTP, **MP3 320 kbit/s Stereo**.
- **Im Spiel:** Der Hall-Ausklang blockiert die nächste Ansage nicht – „Münzen!“ startet direkt nach dem gesprochenen Wort (`Voice.speechEnd`).
- Text geändert: `crate_gems_found` Variante 10 „Es funkelt – Juwelen!“ (vorher „Ein Funkeln: Juwelen!“).

