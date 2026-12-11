# Cosmetics Welle 1: Bauplan

## Umfang

- 12 Themen. Pro Kategorie ein Item je Thema, also 12 Items pro Kategorie, außer UI-Designs (4, nur die unten markierten Themen).
- 12 Kategorien (Slots): fruitSkin, glass, background, fusionFx, trail, ui, music, sfx, voice, nameStyle, frame, title.
- Gesamt: 11 Kategorien x 12 + 4 UI-Designs = 136 Items. Davon 11 Mythos-Specials (nicht kaufbar).
- 7 Packs.

## Themen

Der Themenschlüssel (Spalte Key) wird in Item-IDs verwendet: <slot>_<key>, z. B. fruitSkin_neon, music_sakura. Alle Items eines Themas haben dieselbe Rarität. Die Rarität eines Packs ist die seines Themas.

| Key | Thema | Rarität | Pack | Farben | Motive | Musikstil (Suno) | Soundeffekt-Charakter | Stimmen-Charakter |
|---|---|---|---|---|---|---|---|---|
| zucker | Zuckerwatte | common | ja | Pastellrosa, Mint, Creme | Süßigkeiten, Zuckerguss, Streusel | verspielt-fröhlich, Glockenspiel, Pizzicato | Pop, Blubbern, Glöckchen | hohe, quirlige, kichernde Stimme (Teenie-Alter) |
| retro | Retro-Arcade | common | ja | Primärfarben, CRT-Grün, Pixel | 8-Bit, Spielhalle, Pixel | Chiptune, 8-Bit | Beeps, Coin-Sounds, Arcade-Jingles | energischer Arcade-Ansager, leicht verzerrt |
| eis | Eiskristall | common | nein | Eisblau, Weiß, Silber | Frost, Schneeflocken, Kristalle | sanfte Piano-/Glöckchenmusik, winterlich | Klirren, Knirschen, Eisglöckchen | zarte, kühle Stimme |
| dschungel | Dschungel | common | nein | Sattgrün, Erdbraun, Tropenbunt | Blätter, Lianen, Tiere | Percussion, Tribal, Natur | Blätter, Trommeln, Vogelrufe | warmer, abenteuerlustiger Entdecker |
| tiefsee | Tiefsee | rare | ja | Dunkelblau, Türkis, Biolumineszenz | Korallen, Quallen, Blasen | Ambient-Chillout, Unterwasser-Pads | Blubbern, Tropfen, Sonar | tiefe, ruhige, hallige Männerstimme (Kapitän) |
| sakura | Sakura-Garten | rare | ja | Rosa, Weiß, Tusche-Schwarz, Papier | Kirschblüten, Torii, Tuschemalerei | japanisch angehaucht, Koto, Shakuhachi, ruhig | Bambusklänge, Glöckchen, Holzblöcke | sanfte, ruhige Stimme (Teemeisterin) |
| geister | Geisterstunde | rare | nein | Violett, Schwarz, Kürbisorange, Nebel | Spuk, Kürbisse, Nebel | verspielt-gruselig, Orgel, Cembalo | Knarren, Spuk-Hall, Kichern | theatralisch-heisere Spukstimme (kindgerecht, nicht verstörend) |
| neon | Neon-Nacht | epic | ja | Magenta, Cyan, Tiefschwarz | Cyberpunk-Stadt, Leuchtröhren, Glitch | Synthwave, 100 bis 120 BPM | elektronische Pings, Synth-Zaps | coole, leicht roboterhafte, selbstbewusste Frauenstimme |
| vulkan | Vulkanglut | epic | ja | Schwarz, Orange, Rot, Glut | Lava, Asche, Funken | epische Trommeln, düster-kraftvoll | Zischen, Grollen, Feuerknistern | raue, kraftvolle, dramatische Stimme |
| weltall | Weltall | legendary | ja | Nachtviolett, Sternweiß, Nebelblau | Galaxien, Sterne, Planeten | orchestral-ambient, Space-Synth | schwebende Whooshes, Funkpiepser | ruhige Bordcomputer-/Kommandanten-Stimme |
| gold | Gold und Luxus | legendary | nein | Gold, Schwarz, Burgunder, Marmor | Glanz, Edelsteine, Prunk | jazzige Lounge, Big Band | Kassenklingeln, Funkeln, Glas anstoßen | vornehmer Butler-/Erzähler-Ton |
| mythos | Mythos (Special) | mythic | nein | Regenbogen-Prisma, Perlmutt, Licht | Prisma, Aurora, Lichtbrechung | hymnisch-episch | magische Chimes, Kristallklänge | erhabene, überirdische Stimme |

UI-Designs gibt es nur für: zucker, retro, neon, gold (4 Items).

## Pack-Zusammensetzung

**Seit 11.12.2026 (-92): Jedes Pack enthält alle Teile seines Themas** – jede Kategorie, in der es ein Item des Themas gibt (Wunsch des Nutzers: „in manchen Packs fehlen Sachen, die eigentlich reingehören“). Im Katalog legt `PACK_THEMES` nur noch fest, welche Themen ein Pack haben; alle Items dieser Themen bekommen die packId. Noch versteckte Audio-Teile (Musik, Soundeffekte, Stimme) erscheinen von selbst im Pack, sobald sie fertig sind. Mythos-Items sind in keinem Pack; Eiskristall, Dschungel, Geisterstunde und Gold haben weiterhin kein Pack.

| Pack | Enthaltene Kategorien |
|---|---|
| Zuckerwatte-Pack, Retro-Arcade-Pack, Neon-Nacht-Pack | fruitSkin, glass, background, fusionFx, trail, ui, nameStyle, frame, title, music, sfx, voice |
| Tiefsee-Pack, Sakura-Garten-Pack, Vulkanglut-Pack, Weltall-Pack | fruitSkin, glass, background, fusionFx, trail, nameStyle, frame, title, music, sfx, voice (kein UI-Design in diesen Themen) |

Ursprüngliche Auswahl (bis -91), zur Nachvollziehbarkeit: Zuckerwatte fruitSkin, glass, background, fusionFx, ui, sfx, title · Retro fruitSkin, glass, fusionFx, ui, music, sfx, voice, nameStyle · Tiefsee fruitSkin, glass, background, trail, music, sfx, frame, title · Sakura fruitSkin, background, fusionFx, trail, music, voice, frame, title · Neon fruitSkin, glass, background, fusionFx, trail, ui, music, nameStyle, frame · Vulkan fruitSkin, glass, background, fusionFx, trail, voice, nameStyle · Weltall fruitSkin, glass, background, fusionFx, trail, music, voice, nameStyle, frame, title.

## Mythos-Specials (nicht kaufbar)

Pro Kategorie (außer UI) ein Mythos-Item mit Thema "mythos" und der Rarität mythic. Sie sind wirklich besonders (animiert, aufwendiger als alles andere der Kategorie).

| Item | Quelle (obtain) |
|---|---|
| fruitSkin_mythos | achievement (Extrem) |
| fusionFx_mythos | achievement (Extrem) |
| nameStyle_mythos | achievement (Extrem), animierter Regenbogen |
| frame_mythos | achievement (Extrem) |
| title_mythos | achievement (Extrem) |
| voice_mythos | achievement (Extrem) |
| glass_mythos | crate |
| background_mythos | crate |
| trail_mythos | crate |
| music_mythos | crate |
| sfx_mythos | crate |

## Gemeinsame Regeln für jede Kategorie in Welle 1

1. Daten: Katalogeinträge nach dem Format des Cosmetics-Systems. ID = <slot>_<key>. Name auf Deutsch, kreativ, eindeutig, zum Thema passend. Rarität laut Themen-Tabelle. obtain "shop", außer Mythos laut Tabelle. packId laut Pack-Tabelle. Preis nie hartkodieren, immer aus COSMETIC_PRICING berechnen.
2. Dev-Testitem des jeweiligen Slots aus dem Grundsystem entfernen, sobald echte Items da sind.
3. Original-Designs: keine geschützten Figuren, Marken, Logos, Schriften oder Melodien. Alles selbst entworfen bzw. frei lizenziert.
4. Vorschau (Pflicht, nach Prompt 01): jedes Item im Shop ansehen bzw. anhören, ohne es zu besitzen, ohne den Ausrüstungsstand zu ändern. Pack-Vorschau zeigt alle Teile zusammen.
5. Spielbarkeit hat Vorrang vor Optik: Die 11 Fruchtstufen müssen jederzeit unterscheidbar bleiben. Die Überragungslinie, der Score und das HUD müssen mit JEDER Kombination gut lesbar sein. Physik und Kollision bleiben unverändert (reine Optik/Klang).
6. Performance auf dem iPhone: flüssig bleiben. Aufwendiges einmal vorrendern und cachen (Offscreen-Canvas), keine Objekte pro Frame neu anlegen, Partikel über einen Pool mit fester Obergrenze, Animationen billig halten (Transform/Opacity bzw. CSS). Nur Ausgerüstetes laden, alles andere erst bei Vorschau. Fällt etwas aus oder fehlt eine Datei, unauffällig auf default zurückfallen.
7. Barrierearme Details: Animationen respektieren prefers-reduced-motion (dann statisch bzw. stark reduziert).
8. Sicherheit: Nutzernamen und andere Nutzerdaten nie über innerHTML einfügen, nur als Text.
9. Kombinierbarkeit: Jedes Item muss mit jedem anderen Item anderer Slots sauber zusammen aussehen.
10. Audio (music, sfx, voice): Zugriff auf die MCP-Dienste prüfen (Suno für Musik, ElevenLabs für Soundeffekte und Stimmen). Vor jeder Generierung die Anzahl der Generierungen nennen und auf meine Freigabe warten, weil sie Guthaben verbrauchen. Nie dieselbe Generierung wiederholen. Ist kein Zugriff vorhanden, schreibe stattdessen eine Auftragsdatei (AUDIO_AUFTRAEGE_<KATEGORIE>.md) mit allem, was nötig ist (Prompts, Texte, Dateinamen, Längen), damit ich die Dateien separat erzeugen lassen kann. Normalisierte Lautstärke, kleine Dateigrößen (MP3), Dateinamen im bestehenden Schema des Ordners audio/.
11. Abschluss jeder Kategorie: CLAUDE.md um Besonderheiten ergänzen, version.json erhöhen, Tests (jedes Item: Vorschau, Kauf, Ausrüsten, im Spiel, Neuladen, Kombination mit anderen Slots, iPhone-Größe, Performance-Stichprobe), Kurzbericht mit Anzahl umgesetzter Items, Prüfungen und Offenem. Keine Wiederholung des Codes.

12. Skin-bezogene Ansagen (Zusatz 03, Pflicht): Jedes Frucht-Skin hat `stageNames` (Objektname je Stufe mit Artikel, Genus, Plural). Ansagen, die ein Objekt der Fruchtreihe nennen, gibt es je Kombination aus Skin und Voice-Pack (je mindestens 10 Variationen) plus 10 neutrale Varianten je Voice-Pack. Neues Frucht-Skin = Ansagen für alle Voice-Packs erzeugt oder als Auftrag geplant; neues Voice-Pack = deckt alle Skins ab. Nie der Objektname eines anderen Skins. Details: CLAUDE.md, AUDIO_INVENTAR.md.

## Empfohlene Reihenfolge der Kategorie-Prompts

01 Frucht-Skins, 02 Glas, 03 Hintergründe, 04 Fusions-Effekte, 05 Drop-Trails, 06 UI-Designs, 07 Namensstile, 08 Rahmen, 09 Titel, 10 Musik, 11 Soundeffekte, 12 Stimmen. Audio zuletzt, weil es Guthaben verbraucht.

> **Entscheidung (08.12.2026):** Alle neu zu erzeugenden Ansage-Sätze (Voice-Packs, neutrale Sätze, eigene Skin-Namenssets, neue Standard-Ansagen) haben **5 Varianten je Ansage** statt 10 (Kisten-Ansagen 1). Überall, wo oben „10 Varianten“ steht, gilt für neue Sätze 5. Die bestehenden Standard-Ansagen mit 10 Varianten bleiben.

> **Zusatz 04 (Kisten, Vorrang):** Kisten starten immer auf Gewöhnlich und werden per Tipp aufgewertet; Kisten-Ansagen (fester Kisten-Ansager) und Kisten-Sounds sind fest und **nicht** Teil der Voice-Packs bzw. Soundeffekt-Packs. Die Soundeffekt-Packs umfassen daher 29 IDs (19 Kernspiel + 10 Menü/Shop/Erfolge), Voice-Packs 48 Ansagen ohne Kisten-Ansagen.
