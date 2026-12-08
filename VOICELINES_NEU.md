# Neue Ansagen und Soundeffekte (Bedarf)

Schema wie bei den bestehenden Dateien in `audio/`:

- **Ansagen:** `audio/<id>_<n>.mp3` mit n = 1 … 10 (10 Varianten je Ansage, das Spiel wählt zufällig, nie zweimal direkt hintereinander dieselbe). Kisten-Ansagen: eigene feste Stimme, siehe Abschnitt „Kisten-Ansager (Zusatz 04)“. Gleiche Stimme und Lautheit wie die bisherigen Ansagen (ElevenLabs). „Orange“ wird „Orangsche“ geschrieben.
- **Entscheidung 08.12.2026:** Neu zu erzeugende Sätze (neue Ansagen unten, Voice-Packs, neutrale Sätze) bekommen **5 Varianten** (`_1` … `_5`); die bereits vorhandenen Ansagen behalten ihre 10.
- **Soundeffekte:** `audio/<name>.mp3`, eine Datei je Effekt (ElevenLabs), Lautheit wie die bestehenden `sfx_*`.
- **Einbinden:** Sobald die Dateien in `audio/` liegen, den Namen in `index.html` eintragen: Ansagen in `VOICE_GROUPS_NEW`, Effekte in `AUDIO_FILES_NEW`. Vorher spielt bei Effekten der eingebaute Synth-Klang, Ansagen entfallen still. Alle Aufrufe sind schon eingebaut.

## Stimmen (Voice-Packs)

Jedes Voice-Pack hat eine eigene, klar unterscheidbare Stimme mit Steckbrief (Regeln in `CLAUDE.md`). Dateien: `audio/voice/<itemId>/<id>_<n>.mp3`, fehlende Zeilen kommen von der Standardstimme.

| Pack | voiceId | Steckbrief | Status |
|---|---|---|---|
| `default` (Standard) | `rOi4r8sg9KTzLguyHKEs` („FruchtFusion Ansager“, ElevenLabs Voice Design) | Energiegeladener, freundlicher deutscher Gameshow-Ansager; erwachsen, mittlere Tonlage, zügiges Tempo, fröhlich-aufgedreht; Deutsch | Bestehend, alle bisherigen Ansagen |
| `dev_voice_*` (Platzhalter, nur `?dev=1`) | – | Keine eigene Stimme: Standardstimme schneller/langsamer abgespielt, nur zum Testen des Slots | Platzhalter, wird nicht ausgeliefert |

Echte Voice-Packs folgen mit den Inhalten; dann je Pack: Steckbrief, Stimme (Voice Design), `voiceId` hier und im Katalog eintragen, alle Ansage-IDs erzeugen.


### Welle 1 (je Pack eigene Stimme, voiceId nach dem Voice Design im Katalog eintragen)

| Pack | Figur | Steckbrief | voiceId |
|---|---|---|---|
| `voice_zucker` | Zuckerfee Fritzi | Quirlige Zuckerfee, Teenie-Alter (ca. 14), hohe helle Stimme, schnelles Tempo, kichert gern, verspielt-fröhlich, liebt Süßes; Deutsch, kindgerecht. | (offen) |
| `voice_retro` | Arcade-Ansager | Energischer Spielhallen-Ansager, erwachsen (ca. 35), mittlere Tonlage, sehr zügig, leicht verzerrt wie aus einem Automatenlautsprecher, laut und begeistert; Deutsch. | (offen) |
| `voice_eis` | Eisprinzessin | Zarte, kühle Frauenstimme, junge Erwachsene (ca. 25), helle klare Tonlage, ruhiges Tempo, sanft und glitzernd-elegant, leicht hauchig; Deutsch. | (offen) |
| `voice_dschungel` | Dschungelforscher | Warmer, abenteuerlustiger Entdecker, Mann (ca. 45), tiefere warme Tonlage, mittleres Tempo, begeistert und mutig wie auf Expedition; Deutsch. | (offen) |
| `voice_tiefsee` | Kapitän Tiefsee | Tiefe, ruhige, leicht hallige Männerstimme eines alten Kapitäns (ca. 60), sehr tiefe Tonlage, langsames Tempo, gelassen und weise; Deutsch. | (offen) |
| `voice_sakura` | Teemeisterin | Sanfte, ruhige Frauenstimme einer Teemeisterin (ca. 40), mittlere weiche Tonlage, langsames bedächtiges Tempo, freundlich und achtsam; Deutsch. | (offen) |
| `voice_geister` | Spukgraf | Theatralisch-heisere Spukstimme, Mann (ca. 50), mitteltief, mal langsam schaurig, mal kichernd, verspielt-gruselig und kindgerecht, nie verstörend; Deutsch. | (offen) |
| `voice_neon` | Neon-Navigatorin | Coole, selbstbewusste Frauenstimme (ca. 30), mittlere Tonlage, zügig, leicht roboterhaft-synthetisch, lässig und futuristisch; Deutsch. | (offen) |
| `voice_vulkan` | Feuerriese | Raue, kraftvolle, dramatische Männerstimme (ca. 50), sehr tief und rau, mittleres Tempo, mächtig und episch wie grollendes Feuer; Deutsch. | (offen) |
| `voice_weltall` | Bordcomputer | Ruhige Bordcomputer-/Kommandantenstimme, neutral-weiblich (ca. 35), klare mittlere Tonlage, gleichmäßiges Tempo, sachlich-freundlich mit leichtem Funkklang; Deutsch. | (offen) |
| `voice_gold` | Butler Gustav | Vornehmer Butler-Erzähler, Mann (ca. 65), tiefe sonore Tonlage, langsames elegantes Tempo, höflich und kultiviert mit feinem Humor; Deutsch. | (offen) |
| `voice_mythos` | Stimme des Prismas | Erhabene, überirdische, geschlechtsneutrale Stimme, alterslos, mittlere Tonlage mit sanftem Hall und Schimmer, langsam und feierlich, warm und magisch; Deutsch. | (offen) |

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

## Prompt 02: Erfolgssystem

Freischalt-Ansagen laufen erst nach der Runde (zusammen mit dem Popup), nie mitten im Spiel. Stufe 1–4 nutzt `achievement_unlocked`, Stufe 5 (Sehr schwer) `achievement_unlocked_hard`, Stufe 6 (Extrem) `achievement_unlocked_extreme`.

### Ansagen (je 10 Varianten)

| ID | Anlass | Texte (Vorschlag) | Anzahl | Zieldateien |
|---|---|---|---|---|
| `achievement_unlocked` | Erfolg freigeschaltet (Trivial bis Schwer) | „Erfolg freigeschaltet!“ · „Geschafft – ein neuer Erfolg!“ · „Abgehakt!“ · „Da ist er, dein Erfolg!“ · „Erfolg erreicht!“ · „Weiter so – Erfolg!“ · „Neuer Erfolg in der Sammlung!“ · „Stark gemacht!“ · „Erfolg verdient!“ · „Und wieder einer!“ | 10 | `audio/achievement_unlocked_1.mp3` … `_10.mp3` |
| `achievement_unlocked_hard` | Erfolg der Stufe „Sehr schwer“ | „Wow – das war richtig schwer!“ · „Respekt, ganz großer Erfolg!“ · „Das schafft nicht jeder!“ · „Meisterleistung!“ · „Hut ab – sehr schwer und trotzdem geschafft!“ · „Unglaublich stark!“ · „Ein Erfolg für die Profis!“ · „Damit gehörst du zur Elite!“ · „Was für eine Leistung!“ · „Das war harte Arbeit – und sie hat sich gelohnt!“ | 10 | `audio/achievement_unlocked_hard_1.mp3` … `_10.mp3` |
| `achievement_unlocked_extreme` | Extrem-Erfolg (mit Spezial-Cosmetic) | „Legendär! Ein Extrem-Erfolg!“ · „Unfassbar – das ist Geschichte!“ · „Extrem geschafft! Wahnsinn!“ · „Das ist der Gipfel – absolut legendär!“ · „Fruchtfusion-Legende!“ · „So etwas sieht man fast nie!“ · „Extrem! Du bist eine Klasse für sich!“ · „Ganz, ganz oben angekommen!“ · „Unglaublich – Extrem-Erfolg freigeschaltet!“ · „Das ist reif für die Ruhmeshalle!“ | 10 | `audio/achievement_unlocked_extreme_1.mp3` … `_10.mp3` |
| `achievement_claimed` | Belohnung abgeholt | „Belohnung abgeholt!“ · „Eingesackt!“ · „Gehört dir!“ · „Ab in die Tasche!“ · „Belohnung gesichert!“ · „Schön eingesammelt!“ · „Da ist deine Belohnung!“ · „Verdient ist verdient!“ · „Gut eingesammelt!“ · „Und schon eingelöst!“ | 10 | `audio/achievement_claimed_1.mp3` … `_10.mp3` |

### Soundeffekte (je 1 Datei, Synth-Ersatz eingebaut)

| Name | Anlass | Beschreibung für ElevenLabs | Zieldatei |
|---|---|---|---|
| `sfx_erfolg` | Erfolg freigeschaltet (Stufe 1–5; Tonhöhe steigt mit der Stufe) | Helle, kurze Trophäen-Fanfare aus Glockenspiel und Funkeln, aufsteigend, 1 s, feierlich aber verspielt | `audio/sfx_erfolg.mp3` |
| `sfx_erfolg_extrem` | Extrem-Erfolg | Große, glitzernde Fanfare mit Chor-Pad und Feuerwerk-Knistern, 2 s, episch und fröhlich | `audio/sfx_erfolg_extrem.mp3` |
| `sfx_abholen` | Belohnung abgeholt | Münz-Klimpern mit kurzem „Ka-Ching“ und Glitzer-Ausklang, 0,6 s | `audio/sfx_abholen.mp3` |

Nach dem Erzeugen: Dateinamen in `AUDIO_FILES_NEW` (Soundeffekte) bzw. `VOICE_GROUPS_NEW` (Ansagen) in `index.html` eintragen.

## Kisten-Ansager (Zusatz 04)

Alle Kisten-Ansagen spricht **eine feste, epische Stimme** („Kisten-Ansager“), unabhängig von Voice-Packs, Skins und Spracheinstellungen. Sie gehört nicht zum Voice-Slot und nicht zur Pflichtabdeckung der Voice-Packs (Zusatz 02/03, `voice-check`). Fehlt eine Datei, spielt nur der Soundeffekt.

- **Steckbrief:** Tiefe, kraftvolle, trailerartige Männerstimme, ca. 45, sehr tief, langsam bis mittleres Tempo, episch und feierlich, mit Raumhall, klar verständlich, nie komisch; Deutsch.
- **voiceId:** `RVGhIdYDt5rz6ZLqcVQq` („Kisten-Ansager“, ElevenLabs Voice Design, 08.12.2026). Erzeugt mit `eleven_v4` und Regieanweisungen (aufgeregt/dramatisch, Mythisch rufend), damit die ernste Stimme Schwung bekommt. Alle 17 Dateien vorhanden.
- **Dateien:** `audio/crate/announcer/<id>.mp3`, je Ansage genau **1** Variante (auch `crate_ready`, `daily_crates_earned`, `crate_stack_full`). Vorhandene IDs in `CRATE_VOICE_AVAIL`.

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

Kisten-Sounds (fest, nicht Teil der Soundeffekt-Packs): siehe `AUDIO_AUFTRAEGE_KISTEN.md`.
