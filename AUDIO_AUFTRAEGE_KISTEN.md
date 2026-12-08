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
