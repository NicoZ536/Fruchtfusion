# Audio-Aufträge: Stimmen

**Entscheidung (08.12.2026): alle neu zu erzeugenden Sätze mit 5 Varianten je Ansage** (Kisten-Ansagen 1). Bestehende Standard-Dateien mit 10 Varianten bleiben unverändert.

Grundlage: `tools/voicelines.json`, Prüfung: `node tools/voice-check.js` (Ergebnis in `AUDIO_INVENTAR.md`). Erzeugung nur nach Freigabe (ElevenLabs-Guthaben); nie eine Generierung wiederholen. „Orange“ immer als „Orangsche“ schreiben.

## Standard

Stimme unverändert: **FruchtFusion Ansager**, voice_id `rOi4r8sg9KTzLguyHKEs` (eleven_v4, mit Audio-Tags wie in den bestehenden Dateien, z. B. `[excited]`, `[happy]`). Lautstärke wie die bestehenden Ansagen.

### A) Fehlende Ansagen des Standard-Packs (neu aus Prompt 01–03)

| ID | Anlass | Varianten | Texte | Dateien |
|---|---|---|---|---|
| `cosmetic_bought` | Ein Cosmetic gekauft | 5 | „Schick! Gehört jetzt dir.“ · „Neuer Look freigeschaltet!“ · „Gute Wahl!“ · „Das steht dir!“ · „Frisch gekauft!“ | `audio/cosmetic_bought_1.mp3` … `_5.mp3` |
| `pack_bought` | Ein Pack gekauft | 5 | „Das ganze Paket!“ · „Pack gesichert!“ · „Volle Ladung Stil!“ · „Alles auf einmal – stark!“ · „Komplettes Set!“ | `audio/pack_bought_1.mp3` … `_5.mp3` |
| `not_enough_gems` | Kauf scheitert an zu wenig Juwelen | 5 | „Da fehlen noch Juwelen.“ · „Noch nicht genug Juwelen.“ · „Ein paar Juwelen mehr, dann klappt’s.“ · „Sammel noch ein bisschen!“ · „Juwelen reichen noch nicht.“ | `audio/not_enough_gems_1.mp3` … `_5.mp3` |
| `cosmetic_equipped` | Item ausgerüstet (nur gelegentlich, etwa jedes vierte Mal) | 5 | „Angelegt!“ · „Neuer Style aktiv!“ · „So gefällt’s mir.“ · „Läuft!“ · „Schick gemacht!“ | `audio/cosmetic_equipped_1.mp3` … `_5.mp3` |
| `achievement_unlocked` | Erfolg freigeschaltet (Trivial bis Schwer) | 5 | „Erfolg freigeschaltet!“ · „Geschafft – ein neuer Erfolg!“ · „Abgehakt!“ · „Da ist er, dein Erfolg!“ · „Erfolg erreicht!“ | `audio/achievement_unlocked_1.mp3` … `_5.mp3` |
| `achievement_unlocked_hard` | Erfolg der Stufe „Sehr schwer“ | 5 | „Wow – das war richtig schwer!“ · „Respekt, ganz großer Erfolg!“ · „Das schafft nicht jeder!“ · „Meisterleistung!“ · „Hut ab – sehr schwer und trotzdem geschafft!“ | `audio/achievement_unlocked_hard_1.mp3` … `_5.mp3` |
| `achievement_unlocked_extreme` | Extrem-Erfolg (mit Spezial-Cosmetic) | 5 | „Legendär! Ein Extrem-Erfolg!“ · „Unfassbar – das ist Geschichte!“ · „Extrem geschafft! Wahnsinn!“ · „Das ist der Gipfel – absolut legendär!“ · „Fruchtfusion-Legende!“ | `audio/achievement_unlocked_extreme_1.mp3` … `_5.mp3` |
| `achievement_claimed` | Belohnung abgeholt | 5 | „Belohnung abgeholt!“ · „Eingesackt!“ · „Gehört dir!“ · „Ab in die Tasche!“ · „Belohnung gesichert!“ | `audio/achievement_claimed_1.mp3` … `_5.mp3` |

Summe A: 40 Dateien. (Kisten-Ansagen: eigene Stimme, siehe AUDIO_AUFTRAEGE_KISTEN.md)

### B) Neutrale Varianten der objektbezogenen Ansagen (Zusatz 03, Sicherheitsnetz)

Ohne Objektnamen und ohne „Frucht/Früchte“ (der Spielname „Fruchtfusion“ ist erlaubt). Dateien unter `audio/neutral/<id>_<n>.mp3`; danach die IDs in `VOICE_AVAIL.neutral` eintragen.

| ID | Texte (5) |
|---|---|
| `start` | „Los geht's!“ · „Auf die Plätze, fertig, los!“ · „Neue Runde, neues Glück!“ · „Willkommen zur Fruchtfusion!“ · „Bereit? Dann los!“ |
| `rekord` | „Neuer Rekord!“ · „Rekord geknackt!“ · „Unglaublich, neuer Rekord!“ · „Bestleistung!“ · „Du hast dich selbst übertroffen!“ |
| `combo5` | „Fünffach-Combo!“ · „Kettenreaktion!“ · „Fantastisch!“ · „Fünf auf einmal!“ · „Das ist der Wahnsinn!“ |
| `combo6` | „Sechsfach-Combo!“ · „Unfassbar!“ · „Monster-Combo!“ · „Das hört gar nicht mehr auf!“ · „Spektakulär!“ |
| `frucht_erdbeere` | „Die nächste Stufe!“ · „Eins weiter!“ · „Schön verschmolzen!“ · „Es geht aufwärts!“ · „Zweite Stufe geschafft!“ |
| `frucht_traube` | „Stufe drei!“ · „Noch ein Stück größer!“ · „Prima Fusion!“ · „Es wird bunter!“ · „Weiter nach oben!“ |
| `frucht_orange` | „Stufe vier!“ · „Ordentlich gewachsen!“ · „Klasse Fusion!“ · „Schon mittelgroß!“ · „Weiter so, nach oben!“ |
| `frucht_apfel` | „Stufe fünf!“ · „Halbzeit in der Reihe!“ · „Tolle Fusion!“ · „Schon richtig groß!“ · „Weiter, immer weiter!“ |
| `frucht_birne` | „Stufe sechs!“ · „Mehr als die Hälfte!“ · „Starke Fusion!“ · „Es wird ernst!“ · „Du kommst voran!“ |
| `frucht_pfirsich` | „Stufe sieben!“ · „Schon weit oben!“ · „Prächtige Fusion!“ · „Das wird richtig groß!“ · „Klasse gemacht!“ |
| `frucht_ananas` | „Stufe acht!“ · „Fast ganz oben!“ · „Was für eine Fusion!“ · „Gewaltig!“ · „Die großen Stufen beginnen!“ |
| `frucht_melone` | „Stufe neun!“ · „Die vorletzte Stufe!“ · „Riesige Fusion!“ · „Nur noch eine Stufe!“ · „Fast geschafft!“ |
| `frucht_wassermelone` | „Die höchste Stufe!“ · „Ganz oben angekommen!“ · „Die Krönung!“ · „Größer geht es nicht!“ · „Geschafft! Die Spitze!“ |
| `geplatzt` | „Bumm! Geplatzt!“ · „Kawumm!“ · „Was für ein Knall!“ · „Peng! Alles weg!“ · „Das hat gekracht!“ |
| `rausgefallen` | „Oh nein, rausgefallen!“ · „Ups, über den Rand!“ · „Hoppla! Daneben!“ · „Oh! Die ist weg!“ · „Über Bord!“ |
| `extraleben_popup` | „Willst du weiterspielen?“ · „Noch eine Chance gefällig?“ · „Nicht aufgeben! Extra-Leben?“ · „Schnell, rette deine Runde!“ · „Weiterspielen? Die Zeit läuft!“ |
| `daily_fertig` | „Alles verbraucht!“ · „Das war der letzte Wurf!“ · „Nichts mehr übrig!“ · „Der Vorrat ist leer!“ · „Alle Würfe verbraucht!“ |
| `daily_beben` | „Achtung, Erdbeben!“ · „Es wackelt gleich!“ · „Festhalten!“ · „Das Glas bebt gleich!“ · „Gleich wird's wackelig!“ |
| `not_enough_gems` | „Da fehlen noch Juwelen.“ · „Noch nicht genug Juwelen.“ · „Ein paar Juwelen mehr, dann klappt's.“ · „Sammel noch ein bisschen!“ · „Juwelen reichen noch nicht.“ |

Summe B: 95 Dateien.

## Packs (Welle 1)

Je Pack eine eigene Stimme (Voice Design nach Steckbrief, keine Wiederverwendung, klar unterscheidbar). Texte je Ansage-ID im Charakter: `AUDIO_AUFTRAEGE_STIMMEN_<key>.md` (48 Ansagen × 5 + 19 × 5 neutrale Varianten = 335 Dateien je Pack). Kisten-Ansagen gehören nicht dazu (Zusatz 04: feste Kisten-Stimme). Alle 12 Frucht-Skins zeigen echte Früchte, deshalb keine eigenen Skin-Sätze.

| Pack | Figur | Steckbrief | Dateien | Zeichen (ca.) |
|---|---|---|---|---|
| `voice_zucker` | Zuckerfee Fritzi | Quirlige Zuckerfee, Teenie-Alter (ca. 14), hohe helle Stimme, schnelles Tempo, kichert gern, verspielt-fröhlich, liebt Süßes; Deutsch, kindgerecht. | 335 | 7111 |
| `voice_retro` | Arcade-Ansager | Energischer Spielhallen-Ansager, erwachsen (ca. 35), mittlere Tonlage, sehr zügig, leicht verzerrt wie aus einem Automatenlautsprecher, laut und begeistert; Deutsch. | 335 | 6829 |
| `voice_eis` | Eisprinzessin | Zarte, kühle Frauenstimme, junge Erwachsene (ca. 25), helle klare Tonlage, ruhiges Tempo, sanft und glitzernd-elegant, leicht hauchig; Deutsch. | 335 | 7861 |
| `voice_dschungel` | Dschungelforscher | Warmer, abenteuerlustiger Entdecker, Mann (ca. 45), tiefere warme Tonlage, mittleres Tempo, begeistert und mutig wie auf Expedition; Deutsch. | 335 | 7122 |
| `voice_tiefsee` | Kapitän Tiefsee | Tiefe, ruhige, leicht hallige Männerstimme eines alten Kapitäns (ca. 60), sehr tiefe Tonlage, langsames Tempo, gelassen und weise; Deutsch. | 335 | 7012 |
| `voice_sakura` | Teemeisterin | Sanfte, ruhige Frauenstimme einer Teemeisterin (ca. 40), mittlere weiche Tonlage, langsames bedächtiges Tempo, freundlich und achtsam; Deutsch. | 335 | 7151 |
| `voice_geister` | Spukgraf | Theatralisch-heisere Spukstimme, Mann (ca. 50), mitteltief, mal langsam schaurig, mal kichernd, verspielt-gruselig und kindgerecht, nie verstörend; Deutsch. | 335 | 7833 |
| `voice_neon` | Neon-Navigatorin | Coole, selbstbewusste Frauenstimme (ca. 30), mittlere Tonlage, zügig, leicht roboterhaft-synthetisch, lässig und futuristisch; Deutsch. | 335 | 6862 |
| `voice_vulkan` | Feuerriese | Raue, kraftvolle, dramatische Männerstimme (ca. 50), sehr tief und rau, mittleres Tempo, mächtig und episch wie grollendes Feuer; Deutsch. | 335 | 7371 |
| `voice_weltall` | Bordcomputer | Ruhige Bordcomputer-/Kommandantenstimme, neutral-weiblich (ca. 35), klare mittlere Tonlage, gleichmäßiges Tempo, sachlich-freundlich mit leichtem Funkklang; Deutsch. | 335 | 6835 |
| `voice_gold` | Butler Gustav | Vornehmer Butler-Erzähler, Mann (ca. 65), tiefe sonore Tonlage, langsames elegantes Tempo, höflich und kultiviert mit feinem Humor; Deutsch. | 335 | 9464 |
| `voice_mythos` | Stimme des Prismas | Erhabene, überirdische, geschlechtsneutrale Stimme, alterslos, mittlere Tonlage mit sanftem Hall und Schimmer, langsam und feierlich, warm und magisch; Deutsch. | 335 | 8957 |

## Gesamtbedarf

| Teil | Dateien | Zeichen (ca.) |
|---|---|---|
| Standard: fehlende neue Ansagen (A) | 40 | 844 |
| Standard: neutrale Varianten (B) | 95 | 1740 |
| 12 Voice-Packs (je 335) | 4020 | 90408 |
| **Summe** | **4155** | **≈ 92992** |

Pro Ansage-ID eine Generierung mit allen Varianten (getrennt durch Pausen, danach geschnitten, wie bei den bestehenden Dateien): Standard 27, je Pack 67 → **831 Generierungen**. Dazu 12 Voice-Designs. Abgerechnet wird nach Zeichen; Pausen-Markierungen und Audio-Tags kommen etwas hinzu.
Kisten-Ansagen (17 Dateien, eigene Stimme): siehe `AUDIO_AUFTRAEGE_KISTEN.md`.
Formel aus Zusatz 03 mit 5 Varianten (Skins × Packs × N × 5 + Packs × N × 5 = 17.290) entfällt größtenteils, weil alle Skins das Namensset `default` nutzen; nötig sind nur die neutralen Sätze (13 × 95 = 1.235, oben enthalten).

**Staffelung (Vorschlag):** 1) Standard (A+B, 135 Dateien). 2) Die 7 Pack-Themen (zucker, retro, tiefsee, sakura, neon, vulkan, weltall), Pack vollständig vor dem nächsten. 3) eis, dschungel, geister, gold, mythos.
