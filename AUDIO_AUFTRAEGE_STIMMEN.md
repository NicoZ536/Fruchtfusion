# Audio-Aufträge: Stimmen

Grundlage: `tools/voicelines.json`, Prüfung: `node tools/voice-check.js` (Ergebnis in `AUDIO_INVENTAR.md`). Erzeugung nur nach Freigabe (ElevenLabs-Guthaben); nie eine Generierung wiederholen. „Orange“ immer als „Orangsche“ schreiben.

## Standard

Stimme unverändert: **FruchtFusion Ansager**, voice_id `rOi4r8sg9KTzLguyHKEs` (eleven_v4, mit Audio-Tags wie in den bestehenden Dateien, z. B. `[excited]`, `[happy]`). Lautstärke wie die bestehenden Ansagen.

### A) Fehlende Ansagen des Standard-Packs (neu aus Prompt 01–03)

| ID | Anlass | Varianten | Texte | Dateien |
|---|---|---|---|---|
| `cosmetic_bought` | Ein Cosmetic gekauft | 10 | „Schick! Gehört jetzt dir.“ · „Neuer Look freigeschaltet!“ · „Gute Wahl!“ · „Das steht dir!“ · „Frisch gekauft!“ · „Stilvoll!“ · „Neu in deiner Sammlung!“ · „Sieht klasse aus!“ · „Gekauft – probier’s gleich aus!“ · „Glänzt schön!“ | `audio/cosmetic_bought_1.mp3` … `_10.mp3` |
| `pack_bought` | Ein Pack gekauft | 10 | „Das ganze Paket!“ · „Pack gesichert!“ · „Volle Ladung Stil!“ · „Alles auf einmal – stark!“ · „Komplettes Set!“ · „Pack ausgepackt!“ · „Jetzt wird’s bunt!“ · „Ganzes Pack, ganzer Spaß!“ · „Sammlung wächst!“ · „Großeinkauf!“ | `audio/pack_bought_1.mp3` … `_10.mp3` |
| `not_enough_gems` | Kauf scheitert an zu wenig Juwelen | 10 | „Da fehlen noch Juwelen.“ · „Noch nicht genug Juwelen.“ · „Ein paar Juwelen mehr, dann klappt’s.“ · „Sammel noch ein bisschen!“ · „Juwelen reichen noch nicht.“ · „Fast – aber noch nicht ganz.“ · „Erst noch Juwelen verdienen!“ · „Das wird noch!“ · „Spar noch ein wenig.“ · „Melonen bringen Juwelen!“ | `audio/not_enough_gems_1.mp3` … `_10.mp3` |
| `cosmetic_equipped` | Item ausgerüstet (nur gelegentlich, etwa jedes vierte Mal) | 10 | „Angelegt!“ · „Neuer Style aktiv!“ · „So gefällt’s mir.“ · „Läuft!“ · „Schick gemacht!“ · „Umgestylt!“ · „Bereit!“ · „Sieht gut aus!“ · „Neuer Look!“ · „Passt!“ | `audio/cosmetic_equipped_1.mp3` … `_10.mp3` |
| `achievement_unlocked` | Erfolg freigeschaltet (Trivial bis Schwer) | 10 | „Erfolg freigeschaltet!“ · „Geschafft – ein neuer Erfolg!“ · „Abgehakt!“ · „Da ist er, dein Erfolg!“ · „Erfolg erreicht!“ · „Weiter so – Erfolg!“ · „Neuer Erfolg in der Sammlung!“ · „Stark gemacht!“ · „Erfolg verdient!“ · „Und wieder einer!“ | `audio/achievement_unlocked_1.mp3` … `_10.mp3` |
| `achievement_unlocked_hard` | Erfolg der Stufe „Sehr schwer“ | 10 | „Wow – das war richtig schwer!“ · „Respekt, ganz großer Erfolg!“ · „Das schafft nicht jeder!“ · „Meisterleistung!“ · „Hut ab – sehr schwer und trotzdem geschafft!“ · „Unglaublich stark!“ · „Ein Erfolg für die Profis!“ · „Damit gehörst du zur Elite!“ · „Was für eine Leistung!“ · „Das war harte Arbeit – und sie hat sich gelohnt!“ | `audio/achievement_unlocked_hard_1.mp3` … `_10.mp3` |
| `achievement_unlocked_extreme` | Extrem-Erfolg (mit Spezial-Cosmetic) | 10 | „Legendär! Ein Extrem-Erfolg!“ · „Unfassbar – das ist Geschichte!“ · „Extrem geschafft! Wahnsinn!“ · „Das ist der Gipfel – absolut legendär!“ · „Fruchtfusion-Legende!“ · „So etwas sieht man fast nie!“ · „Extrem! Du bist eine Klasse für sich!“ · „Ganz, ganz oben angekommen!“ · „Unglaublich – Extrem-Erfolg freigeschaltet!“ · „Das ist reif für die Ruhmeshalle!“ | `audio/achievement_unlocked_extreme_1.mp3` … `_10.mp3` |
| `achievement_claimed` | Belohnung abgeholt | 10 | „Belohnung abgeholt!“ · „Eingesackt!“ · „Gehört dir!“ · „Ab in die Tasche!“ · „Belohnung gesichert!“ · „Schön eingesammelt!“ · „Da ist deine Belohnung!“ · „Verdient ist verdient!“ · „Gut eingesammelt!“ · „Und schon eingelöst!“ | `audio/achievement_claimed_1.mp3` … `_10.mp3` |
| `crate_ready` | Stündliche Kiste ist da | 1 | „Eine neue Kiste wartet auf dich!“ | `audio/crate_ready_1.mp3` |
| `crate_open_start` | Erstes Tippen auf die Kiste | 1 | „Na, was ist wohl drin?“ | `audio/crate_open_start_1.mp3` |
| `crate_reveal_common` | Aufbruch Gewöhnlich | 1 | „Gewöhnliche Kiste!“ | `audio/crate_reveal_common_1.mp3` |
| `crate_reveal_rare` | Aufbruch Selten | 1 | „Selten! Nicht schlecht!“ | `audio/crate_reveal_rare_1.mp3` |
| `crate_reveal_epic` | Aufbruch Episch | 1 | „Episch! Jetzt wird’s spannend!“ | `audio/crate_reveal_epic_1.mp3` |
| `crate_reveal_legendary` | Aufbruch Legendär | 1 | „Legendär!! Wahnsinn!“ | `audio/crate_reveal_legendary_1.mp3` |
| `crate_reveal_mythic` | Aufbruch Mythisch | 1 | „MYTHISCH! Unglaublich!“ | `audio/crate_reveal_mythic_1.mp3` |
| `crate_special_found` | Special gefunden | 1 | „Ein Special! Das hat kaum jemand!“ | `audio/crate_special_found_1.mp3` |
| `crate_cosmetic_found` | Cosmetic gefunden | 1 | „Ein neues Design für dich!“ | `audio/crate_cosmetic_found_1.mp3` |
| `crate_gems_found` | Juwelen gefunden | 1 | „Juwelen! Glänzend!“ | `audio/crate_gems_found_1.mp3` |
| `crate_coins_found` | Münzen gefunden | 1 | „Münzen! Ab in die Tasche!“ | `audio/crate_coins_found_1.mp3` |
| `daily_crates_earned` | Challenge-Belohnung in Kisten (Belohnungs-Popup) | 10 | „Deine Belohnung: Kisten!“ · „Für die Top-Plätze gibt’s Kisten!“ · „Kisten verdient – ab zum Öffnen!“ · „Starke Leistung, hier sind deine Kisten!“ · „Kisten-Zeit!“ · „Deine Challenge-Kisten sind da!“ · „Du hast Kisten gewonnen!“ · „Ganz vorne dabei – Kisten für dich!“ · „Belohnung abholen: Kisten!“ · „Na, was steckt wohl in deinen Kisten?“ | `audio/daily_crates_earned_1.mp3` … `_10.mp3` |
| `crate_stack_full` | Stapel der stündlichen Kisten voll (beim Füllen bzw. beim Öffnen des Kisten-Bildschirms, höchstens einmal pro Minute) | 10 | „Dein Kistenvorrat ist voll!“ · „Drei Kisten warten – mach eine auf!“ · „Voll! Öffne eine Kiste, dann geht’s weiter.“ · „Kein Platz mehr – Zeit zum Öffnen!“ · „Die Uhr steht – dein Vorrat ist voll.“ · „Volles Lager!“ · „Öffnen, sonst verpasst du die nächste!“ · „Drei von drei – jetzt öffnen!“ · „Der Stapel ist voll!“ · „Mach Platz für neue Kisten!“ | `audio/crate_stack_full_1.mp3` … `_10.mp3` |

Summe A: 111 Dateien.

### B) Neutrale Varianten der objektbezogenen Ansagen (Zusatz 03, Sicherheitsnetz)

Ohne Objektnamen und ohne „Frucht/Früchte“ (der Spielname „Fruchtfusion“ ist erlaubt). Dateien unter `audio/neutral/<id>_<n>.mp3`; danach die IDs in `VOICE_AVAIL.neutral` eintragen.

| ID | Texte (10) |
|---|---|
| `start` | „Los geht's!“ · „Auf die Plätze, fertig, los!“ · „Neue Runde, neues Glück!“ · „Willkommen zur Fruchtfusion!“ · „Bereit? Dann los!“ · „Viel Glück!“ · „Mal sehen, wie weit du kommst!“ · „Auf geht's!“ · „Zeig, was du kannst!“ · „Schön, dass du da bist. Los!“ |
| `rekord` | „Neuer Rekord!“ · „Rekord geknackt!“ · „Unglaublich, neuer Rekord!“ · „Bestleistung!“ · „Du hast dich selbst übertroffen!“ · „Rekord! Einfach genial!“ · „Das ist ein neuer Rekord!“ · „Wahnsinn! Rekord!“ · „So gut warst du noch nie!“ · „Rekord! Glückwunsch!“ |
| `combo5` | „Fünffach-Combo!“ · „Kettenreaktion!“ · „Fantastisch!“ · „Fünf auf einmal!“ · „Das ist der Wahnsinn!“ · „Unglaubliche Combo!“ · „Riesen-Combo!“ · „Combo-Gewitter!“ · „Gigantisch!“ · „Fünf am Stück!“ |
| `combo6` | „Sechsfach-Combo!“ · „Unfassbar!“ · „Monster-Combo!“ · „Das hört gar nicht mehr auf!“ · „Spektakulär!“ · „Combo-Explosion!“ · „Absolut irre!“ · „Mega-Kettenreaktion!“ · „Legendär!“ · „Sechs am Stück!“ |
| `frucht_erdbeere` | „Die nächste Stufe!“ · „Eins weiter!“ · „Schön verschmolzen!“ · „Es geht aufwärts!“ · „Zweite Stufe geschafft!“ · „Guter Anfang!“ · „Und schon größer!“ · „Weiter so!“ · „Da wächst was!“ · „Ein kleiner Schritt nach oben!“ |
| `frucht_traube` | „Stufe drei!“ · „Noch ein Stück größer!“ · „Prima Fusion!“ · „Es wird bunter!“ · „Weiter nach oben!“ · „Schön kombiniert!“ · „Die Reihe wächst!“ · „Stufe für Stufe!“ · „Das läuft!“ · „Wieder eine Stufe mehr!“ |
| `frucht_orange` | „Stufe vier!“ · „Ordentlich gewachsen!“ · „Klasse Fusion!“ · „Schon mittelgroß!“ · „Weiter so, nach oben!“ · „Das wird immer besser!“ · „Sauber verschmolzen!“ · „Ein ganzes Stück größer!“ · „Stark gemacht!“ · „Die nächste Größe!“ |
| `frucht_apfel` | „Stufe fünf!“ · „Halbzeit in der Reihe!“ · „Tolle Fusion!“ · „Schon richtig groß!“ · „Weiter, immer weiter!“ · „Super kombiniert!“ · „Das macht Eindruck!“ · „Hoch hinaus!“ · „Eine Stufe mehr!“ · „So geht das!“ |
| `frucht_birne` | „Stufe sechs!“ · „Mehr als die Hälfte!“ · „Starke Fusion!“ · „Es wird ernst!“ · „Du kommst voran!“ · „Großartig verschmolzen!“ · „Die oberen Stufen rufen!“ · „Schön groß!“ · „Nicht schlecht!“ · „Weiter so, das läuft!“ |
| `frucht_pfirsich` | „Stufe sieben!“ · „Schon weit oben!“ · „Prächtige Fusion!“ · „Das wird richtig groß!“ · „Klasse gemacht!“ · „Hoch oben angekommen!“ · „Beeindruckend!“ · „Nur noch wenige Stufen!“ · „Wunderbar!“ · „Die Spitze kommt näher!“ |
| `frucht_ananas` | „Stufe acht!“ · „Fast ganz oben!“ · „Was für eine Fusion!“ · „Gewaltig!“ · „Die großen Stufen beginnen!“ · „Fantastisch verschmolzen!“ · „Das ist schon richtig groß!“ · „Weiter so, gleich bist du oben!“ · „Stark, sehr stark!“ · „Eine der Größten!“ |
| `frucht_melone` | „Stufe neun!“ · „Die vorletzte Stufe!“ · „Riesige Fusion!“ · „Nur noch eine Stufe!“ · „Fast geschafft!“ · „Gigantisch!“ · „Das ist enorm!“ · „Jetzt fehlt nur noch die Krönung!“ · „Unglaublich groß!“ · „Die Spitze ist ganz nah!“ |
| `frucht_wassermelone` | „Die höchste Stufe!“ · „Ganz oben angekommen!“ · „Die Krönung!“ · „Größer geht es nicht!“ · „Geschafft! Die Spitze!“ · „Das ist die Königsklasse!“ · „Wahnsinn! Ganz oben!“ · „Der Gipfel ist erreicht!“ · „Die größte Fusion von allen!“ · „Absolute Spitze!“ |
| `geplatzt` | „Bumm! Geplatzt!“ · „Kawumm!“ · „Was für ein Knall!“ · „Peng! Alles weg!“ · „Das hat gekracht!“ · „Riesen-Explosion!“ · „Platz da!“ · „Feuerwerk!“ · „Wahnsinn, geplatzt!“ · „Und weg damit!“ |
| `rausgefallen` | „Oh nein, rausgefallen!“ · „Ups, über den Rand!“ · „Hoppla! Daneben!“ · „Oh! Die ist weg!“ · „Über Bord!“ · „Autsch, rausgefallen!“ · „Ups! Das war zu viel!“ · „Da ist was abgehauen!“ · „Oje, über den Rand!“ · „Weg ist sie!“ |
| `extraleben_popup` | „Willst du weiterspielen?“ · „Noch eine Chance gefällig?“ · „Nicht aufgeben! Extra-Leben?“ · „Schnell, rette deine Runde!“ · „Weiterspielen? Die Zeit läuft!“ · „Ein Extra-Leben könnte helfen!“ · „Gib noch nicht auf!“ · „Zweite Chance gefällig?“ · „Noch ist nicht alles verloren!“ · „Jetzt weitermachen?“ |
| `daily_fertig` | „Alles verbraucht!“ · „Das war der letzte Wurf!“ · „Nichts mehr übrig!“ · „Der Vorrat ist leer!“ · „Alle Würfe verbraucht!“ · „Und das war's!“ · „Fertig! Der Vorrat ist leer.“ · „Letzter Wurf gelandet!“ · „Der Vorrat ist aufgebraucht!“ · „Alles weg!“ |
| `daily_beben` | „Achtung, Erdbeben!“ · „Es wackelt gleich!“ · „Festhalten!“ · „Das Glas bebt gleich!“ · „Gleich wird's wackelig!“ · „Vorsicht, Beben!“ · „Spürst du das?“ · „Ein Erdstoß kommt!“ · „Achtung, jetzt wird geschüttelt!“ · „Gut festhalten!“ |
| `not_enough_gems` | „Da fehlen noch Juwelen.“ · „Noch nicht genug Juwelen.“ · „Ein paar Juwelen mehr, dann klappt's.“ · „Sammel noch ein bisschen!“ · „Juwelen reichen noch nicht.“ · „Fast, aber noch nicht ganz.“ · „Erst noch Juwelen verdienen!“ · „Das wird noch!“ · „Spar noch ein wenig.“ · „Große Fusionen bringen Juwelen!“ |

Summe B: 190 Dateien.


## Packs (Welle 1)

Je Pack eine eigene Stimme (Voice Design nach Steckbrief, keine Wiederverwendung, klar unterscheidbar). Texte je Ansage-ID im Charakter: `AUDIO_AUFTRAEGE_STIMMEN_<key>.md` (61 Ansagen + 19 × 10 neutrale Varianten = 701 Dateien je Pack). Alle 12 Frucht-Skins zeigen echte Früchte, deshalb keine eigenen Skin-Sätze.

| Pack | Figur | Steckbrief | Dateien | Zeichen (ca.) |
|---|---|---|---|---|
| `voice_zucker` | Zuckerfee Fritzi | Quirlige Zuckerfee, Teenie-Alter (ca. 14), hohe helle Stimme, schnelles Tempo, kichert gern, verspielt-fröhlich, liebt Süßes; Deutsch, kindgerecht. | 701 | 15354 |
| `voice_retro` | Arcade-Ansager | Energischer Spielhallen-Ansager, erwachsen (ca. 35), mittlere Tonlage, sehr zügig, leicht verzerrt wie aus einem Automatenlautsprecher, laut und begeistert; Deutsch. | 701 | 14790 |
| `voice_eis` | Eisprinzessin | Zarte, kühle Frauenstimme, junge Erwachsene (ca. 25), helle klare Tonlage, ruhiges Tempo, sanft und glitzernd-elegant, leicht hauchig; Deutsch. | 701 | 16667 |
| `voice_dschungel` | Dschungelforscher | Warmer, abenteuerlustiger Entdecker, Mann (ca. 45), tiefere warme Tonlage, mittleres Tempo, begeistert und mutig wie auf Expedition; Deutsch. | 701 | 15551 |
| `voice_tiefsee` | Kapitän Tiefsee | Tiefe, ruhige, leicht hallige Männerstimme eines alten Kapitäns (ca. 60), sehr tiefe Tonlage, langsames Tempo, gelassen und weise; Deutsch. | 701 | 15248 |
| `voice_sakura` | Teemeisterin | Sanfte, ruhige Frauenstimme einer Teemeisterin (ca. 40), mittlere weiche Tonlage, langsames bedächtiges Tempo, freundlich und achtsam; Deutsch. | 701 | 15581 |
| `voice_geister` | Spukgraf | Theatralisch-heisere Spukstimme, Mann (ca. 50), mitteltief, mal langsam schaurig, mal kichernd, verspielt-gruselig und kindgerecht, nie verstörend; Deutsch. | 701 | 17103 |
| `voice_neon` | Neon-Navigatorin | Coole, selbstbewusste Frauenstimme (ca. 30), mittlere Tonlage, zügig, leicht roboterhaft-synthetisch, lässig und futuristisch; Deutsch. | 701 | 14859 |
| `voice_vulkan` | Feuerriese | Raue, kraftvolle, dramatische Männerstimme (ca. 50), sehr tief und rau, mittleres Tempo, mächtig und episch wie grollendes Feuer; Deutsch. | 701 | 15571 |
| `voice_weltall` | Bordcomputer | Ruhige Bordcomputer-/Kommandantenstimme, neutral-weiblich (ca. 35), klare mittlere Tonlage, gleichmäßiges Tempo, sachlich-freundlich mit leichtem Funkklang; Deutsch. | 701 | 14896 |
| `voice_gold` | Butler Gustav | Vornehmer Butler-Erzähler, Mann (ca. 65), tiefe sonore Tonlage, langsames elegantes Tempo, höflich und kultiviert mit feinem Humor; Deutsch. | 701 | 19696 |
| `voice_mythos` | Stimme des Prismas | Erhabene, überirdische, geschlechtsneutrale Stimme, alterslos, mittlere Tonlage mit sanftem Hall und Schimmer, langsam und feierlich, warm und magisch; Deutsch. | 701 | 19013 |

## Gesamtbedarf

| Teil | Dateien | Zeichen (ca.) |
|---|---|---|
| Standard: fehlende neue Ansagen (A) | 111 | 6146 |
| Standard: neutrale Varianten (B) | 190 | ~3.000 |
| 12 Voice-Packs (je 701) | 8412 | 194329 |
| **Summe** | **8713** | **≈ 203475** |

Pro Ansage-ID eine Generierung mit allen Varianten (getrennt durch Pausen, danach geschnitten, wie bei den bestehenden Dateien): Standard 40, je Pack 80 → **1.000 Generierungen**. Dazu 12 Voice-Designs.
Formel aus Zusatz 03 (Skins × Packs × N × 10 + Packs × N × 10 = 34.580) entfällt größtenteils, weil alle Skins das Namensset `default` nutzen; nötig sind nur die neutralen Sätze (13 × 190 = 2.470, oben enthalten).

**Staffelung (Vorschlag):** 1) Standard (A+B, 301 Dateien). 2) Die 7 Pack-Themen (zucker, retro, tiefsee, sakura, neon, vulkan, weltall), je Pack zuerst die Kernspiel-Ansagen, Pack vollständig vor dem nächsten. 3) eis, dschungel, geister, gold, mythos.
