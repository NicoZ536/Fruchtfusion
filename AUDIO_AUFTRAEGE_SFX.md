# Audio-Aufträge: Soundeffekte (ElevenLabs)

Je Pack 47 Sound-IDs: 19 Kernspiel-Sounds (müssen vollständig sein, sonst bleibt das Pack versteckt) und 28 UI-/Meta-Sounds (dürfen auf den Standard zurückfallen). Kurz, unterscheidbar, nicht nervig bei vielen Aufrufen; Fusionsstufen klingen mit steigender Stufe „höherwertiger“.
Dateien: `audio/sfx/<key>/<id>.mp3` (MP3, klein, auf den Pegel der Standard-Effekte normalisiert). Danach `node tools/audio-check.js`, Schlüssel in `AUDIO_READY.sfx` eintragen.

Prompt je Datei = **Thema-Charakter + Sound-Beschreibung**, z. B. „sweet candy theme: …, small bright merge sound, cute mobile game, 0.4 s“.

## Thema-Charakter

| Pack | Charakter (englisch für den Generator) |
|---|---|
| `zucker` | sweet candy theme: bubbly pops, tiny glockenspiel bells, sugary sparkles |
| `retro` | retro arcade 8-bit chiptune: square-wave beeps, coin blips, pixel jingles |
| `eis` | ice crystal theme: glassy clinks, crunchy frost, icy chimes |
| `dschungel` | jungle theme: wooden percussion, rustling leaves, soft bird-like whistles |
| `tiefsee` | deep sea theme: bubbles, water drops, soft sonar pings |
| `sakura` | japanese garden theme: bamboo knocks, small temple bells, wood blocks |
| `geister` | playful spooky theme: creaky wood, ghostly echo, mischievous giggle-like tones, not scary |
| `neon` | neon synth theme: electronic pings, synth zaps, glitchy digital tones |
| `vulkan` | volcano theme: hisses, deep rumbles, crackling fire |
| `weltall` | space theme: floaty whooshes, radio beeps, soft sci-fi tones |
| `gold` | luxury gold theme: cash register rings, sparkling glints, clinking glasses |
| `mythos` | prismatic magic theme: crystal chimes, magical shimmering tones, ethereal resonance, the most elaborate |

## Sound-IDs

| ID | Gruppe | Anlass | Beschreibung | Zieldauer |
|---|---|---|---|---|
| `sfx_drop` | Kernspiel | Frucht wird fallen gelassen | kurzer weicher Wusch mit kleinem Plopp | 0.3 s |
| `sfx_aufprall` | Kernspiel | Frucht landet | weicher, kurzer Aufprall | 0.3 s |
| `sfx_fusion_klein` | Kernspiel | Fusion kleine Stufen (1–3) | kleines helles Verschmelzen | 0.4 s |
| `sfx_fusion_mittel` | Kernspiel | Fusion mittlere Stufen (4–6) | satteres Verschmelzen mit aufsteigendem Ton | 0.7 s |
| `sfx_fusion_gross` | Kernspiel | Fusion große Stufen (7–9) | großes, belohnendes Verschmelzen mit Glanz | 1.0 s |
| `sfx_wassermelone` | Kernspiel | Wassermelone entsteht | triumphale kurze Fanfare | 1.8 s |
| `sfx_platzen` | Kernspiel | Zwei Wassermelonen platzen | große, fröhliche Explosion mit Nachklang | 1.5 s |
| `sfx_fruchtplopp` | Kernspiel | Frucht verschwindet (Power-up) | winziges Plopp | 0.2 s |
| `sfx_warnung` | Kernspiel | Warnton (Glas fast voll) | kurzer, dezenter Warn-Tick | 0.2 s |
| `sfx_letzter_zug` | Kernspiel | Letzter Zug | zwei kurze warnende Töne | 0.8 s |
| `sfx_gameover` | Kernspiel | Spielende | kurzes, leicht trauriges Jingle | 1.8 s |
| `sfx_rekord` | Kernspiel | Neuer Rekord | festliche Fanfare | 1.8 s |
| `sfx_muenze` | Kernspiel | Münze | helles Münz-Klingeln | 0.3 s |
| `sfx_juwel` | Kernspiel | Juwel | kristallines Funkeln | 0.4 s |
| `sfx_tauschen` | Kernspiel | Power-up Tauschen | schneller magischer Tausch-Wusch | 0.4 s |
| `sfx_schuetteln` | Kernspiel | Power-up Schütteln | rumpelndes Schütteln | 1.4 s |
| `sfx_hammer` | Kernspiel | Power-up Hammer | comichafter Hammerschlag | 0.6 s |
| `sfx_extraleben_popup` | Kernspiel | Extra-Leben-Angebot | spannender Herzschlag mit Hoffnungsschimmer | 1.0 s |
| `sfx_extraleben_explosion` | Kernspiel | Extra-Leben eingelöst | Kette kleiner, fröhlicher Explosionen | 1.3 s |
| `sfx_klick` | UI/Meta | UI-Klick | kurzer runder Klick | 0.1 s |
| `sfx_kaufen` | UI/Meta | Kauf (Münzen) | Kassen-Kling mit Glitzer | 0.9 s |
| `sfx_fehler` | UI/Meta | Fehler | freundliches Nein-Geräusch | 0.4 s |
| `sfx_cos_kauf` | UI/Meta | Cosmetic gekauft | glitzerndes Klingeln | 0.6 s |
| `sfx_pack_kauf` | UI/Meta | Pack gekauft | größere Glitzer-Fanfare | 1.2 s |
| `sfx_ausruesten` | UI/Meta | Ausrüsten | Einrast-Klick mit Wusch | 0.3 s |
| `sfx_gesperrt` | UI/Meta | Gesperrt/zu wenig Juwelen | dumpfes freundliches Doppel-Bonk | 0.4 s |
| `sfx_erfolg` | UI/Meta | Erfolg freigeschaltet | Trophäen-Fanfare | 1.0 s |
| `sfx_erfolg_extrem` | UI/Meta | Extrem-Erfolg | große glitzernde Fanfare | 2.0 s |
| `sfx_abholen` | UI/Meta | Belohnung abgeholt | Münzklimpern mit Ka-Ching | 0.6 s |
| `sfx_kiste_tipp_1` | UI/Meta | Kiste antippen 1 | leises Knacken | 0.3 s |
| `sfx_kiste_tipp_2` | UI/Meta | Kiste antippen 2 | stärkeres Knarzen | 0.3 s |
| `sfx_kiste_tipp_3` | UI/Meta | Kiste antippen 3 | lauter Riss mit Energie | 0.4 s |
| `sfx_muenzregen` | UI/Meta | Münzregen | viele klimpernde Münzen | 1.2 s |
| `sfx_juwelen_funkeln` | UI/Meta | Juwelen gefunden | kristallines Funkeln | 0.8 s |
| `sfx_cos_karte` | UI/Meta | Cosmetic-Karte | Swish mit warmem Akkord | 0.8 s |
| `sfx_special_fanfare` | UI/Meta | Special gefunden | große Sieges-Fanfare | 2.5 s |
| `sfx_kiste_bereit` | UI/Meta | Kiste bereit | dreitöniges Ding | 0.6 s |
| `sfx_kiste_landen_common` | UI/Meta | Kiste landet (Gewöhnlich) | Kiste plumpst auf den Boden, Glanz je nach Stufe | 0.6 s |
| `sfx_kiste_auf_common` | UI/Meta | Kiste springt auf (Gewöhnlich) | Aufbruch mit Fanfare, größer je höher die Stufe | 1.0 s |
| `sfx_kiste_landen_rare` | UI/Meta | Kiste landet (Selten) | Kiste plumpst auf den Boden, Glanz je nach Stufe | 0.6 s |
| `sfx_kiste_auf_rare` | UI/Meta | Kiste springt auf (Selten) | Aufbruch mit Fanfare, größer je höher die Stufe | 1.3 s |
| `sfx_kiste_landen_epic` | UI/Meta | Kiste landet (Episch) | Kiste plumpst auf den Boden, Glanz je nach Stufe | 0.6 s |
| `sfx_kiste_auf_epic` | UI/Meta | Kiste springt auf (Episch) | Aufbruch mit Fanfare, größer je höher die Stufe | 1.6 s |
| `sfx_kiste_landen_legendary` | UI/Meta | Kiste landet (Legendär) | Kiste plumpst auf den Boden, Glanz je nach Stufe | 0.6 s |
| `sfx_kiste_auf_legendary` | UI/Meta | Kiste springt auf (Legendär) | Aufbruch mit Fanfare, größer je höher die Stufe | 1.9 s |
| `sfx_kiste_landen_mythic` | UI/Meta | Kiste landet (Mythisch) | Kiste plumpst auf den Boden, Glanz je nach Stufe | 0.6 s |
| `sfx_kiste_auf_mythic` | UI/Meta | Kiste springt auf (Mythisch) | Aufbruch mit Fanfare, größer je höher die Stufe | 2.2 s |

## Generierungen

- Alle 12 Packs vollständig: 12 × 47 = **564**
- Vorschlag Stufe 1: 7 Pack-Themen, nur Kernspiel: 7 × 19 = **133**
- Stufe 2: übrige 5 Packs Kernspiel: 5 × 19 = 95; Stufe 3: UI/Meta für alle: 12 × 28 = 336
