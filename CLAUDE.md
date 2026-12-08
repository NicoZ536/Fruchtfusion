# Fruchtfusion – Arbeitsregeln

- Antworten auf Deutsch, knapp; Ergebnisse immer prüfen (Playwright), nichts Ungetestetes als fertig melden.
- **Jede Änderung an der Oberfläche gilt für beide Varianten: Smartphone und PC.**
  - PC-Variante = `html.pc` (Maus, Fenster ab 1000 × 600), Styles im Block „PC-VARIANTE“ am Ende des CSS in `index.html`, Layout-Zweig `if (isPc)` in `layout()`.
  - Smartphone-Darstellung darf sich durch PC-Änderungen nicht verändern (Geometrie vorher/nachher vergleichen).
  - Spielmechanik bleibt auf beiden gleich: Welt `W = 400`, am PC feste Glashöhe `PC_H = 520`; am PC nur Darstellung/Zoom (`--k`) ändern, nie Größenverhältnisse von Früchten und Glas.
- Nur eine Variante betreffen (bewusst): Vibration (`Haptics`, nur Smartphone; Schalter im Ton-Menü am PC ausgeblendet) und eigener Cursor (`Cursor`, `#cur`, nur PC mit Maus).
- Veröffentlichen: Version in `<meta name="app-version">` und `version.json` erhöhen, `index.html`, `version.json`, `lib/`, `cosmetics/`, `audio/crate/` (und ggf. `database.rules.json`, README) ins Deploy-Repo NicoZ536/Fruchtfusion (main, GitHub Pages) kopieren, beide Repos committen und pushen, Artefakt aktualisieren.
- Sprecher-Texte: „Orange“ als „Orangsche“ schreiben; Stimmen über das ElevenLabs-MCP erzeugen, Generierungen nie wiederholen.

## Cosmetics (Prompt 01)

- **Katalog:** Block `/* CATALOG-START */ … /* CATALOG-END */` in `index.html` (reine Daten, ohne Abhängigkeiten): `COSMETIC_GROUPS`, `COSMETIC_SLOTS` (12 Slots, je ein Item ausgerüstet), `RARITIES` (Farben zentral), `COSMETIC_PRICING`, `COSMETICS_CATALOG`, `COSMETIC_PACKS`, `STAT_DEFS`, `CRATE_TIERS`, `CRATE_LIMITS`.
- **Neues Item:** Eintrag in `COSMETICS_CATALOG` mit `id` (eindeutig, `[a-z0-9_]`), `slot`, `name`, `rarity` (common/rare/epic/legendary/mythic), `obtain` (shop/achievement/crate; mythic nie shop), `data` (Parameter für den Renderer), optional `packId`, `achievement` (Erfolgs-ID bei obtain achievement), `dev: true` (nur mit `?dev=1`). Der Preis kommt aus `COSMETIC_PRICING` (Basis × Kategoriefaktor), nie von Hand.
- **Neues Pack:** Eintrag in `COSMETIC_PACKS` (`id`, `name`, `itemIds`). Preis = 80 % der noch fehlenden kaufbaren Teile; nicht kaufbare zählen nicht.
- **Renderer:** `COSMETIC_RENDERERS[slot]` mit `apply(item)` (im Spiel anwenden; `default` = heutiges Aussehen), `thumb(item)` (Vorschaubild), `kind` (scene/ui/sound/profile für die große Vorschau), bei Sound-Slots `preview(item)`. Spätere Inhalte ergänzen nur Katalog-Einträge und, falls nötig, Renderer-Parameter.
- **Speicherung:** in der Geldbörse (v2): `cosmetics/owned/<id> = true`, `cosmetics/equipped/<slot> = id`, `gs` = insgesamt für Cosmetics ausgegebene Juwelen. Kauf, Besitz und Ausrüsten gehen in einem Schreibvorgang (Mehrfach-Update an der Wurzel). `grantCosmetic(id, source)` vergibt ohne Juwelen (Erfolge, Kisten) und meldet `'granted' | 'owned' | 'invalid'`.
- **Firebase:** Nach jeder Katalog-, Statistik- oder Kisten-Änderung `node tools/build-firebase.js` ausführen. Das erzeugt `catalog.json` (in der Konsole unter `/catalog` importieren) und aktualisiert `database.rules.json` (veröffentlichen).
- **Tests:** Der Mock-Server wertet die echte `database.rules.json` aus (Regel-Engine), Regeln also immer mit Manipulationsversuchen testen.

## Voice-Packs (verbindlich für alle Items im Slot `voice`)

1. **Steckbrief zuerst:** Für jedes Voice-Pack vor der Audio-Erzeugung einen Steckbrief festlegen (Charakter, Alter, Tonlage, Tempo, Stimmung, Sprache Deutsch), passend zum Thema des Packs.
2. **Eigene Stimme:** Per ElevenLabs-MCP eine neue Stimme erzeugen (Voice Design), wenn keine vorhandene wirklich passt; sonst gezielt eine passende vorhandene wählen. Nie eine Stimme für mehrere Packs wiederverwenden; die Stimmen müssen sich klar unterscheiden.
3. **Dokumentieren:** `voiceId` und `voiceProfile` (Steckbrief) in `data` des Katalogeintrags und im Abschnitt „Stimmen“ von `VOICELINES_NEU.md`.
4. **Standard bleibt:** „default“ behält den bestehenden Ansager (`rOi4r8sg9KTzLguyHKEs`, „FruchtFusion Ansager“).
5. **Vollständig:** Jedes Pack deckt alle Ansage-IDs ab (5 Varianten je Ansage; Entscheidung 08.12.2026, `VOICE_VARIANTS_NEW`; Kisten-Ansagen gehören nicht dazu, Zusatz 04). Dateien unter `audio/voice/<itemId>/<id>_<n>.mp3`; `data.dir = 'voice/<itemId>/'`, `data.lines = '*'` (alle) oder eine Liste der vorhandenen IDs. Fehlende Zeilen kommen automatisch von der Standardstimme (`VoicePack`), ohne Fehler und ohne Stille.

## Erfolge (Prompt 02)

- **Neuer Erfolg:** Eintrag in `ACHIEVEMENTS` (Katalog-Block) mit `id` (eindeutig, `[a-z0-9_]`), `tier` (1 Trivial … 6 Extrem), `name`, `desc`, `stat` (Schlüssel aus `STAT_DEFS`), `goal` (Zielwert). Extrem-Erfolge (Stufe 6) brauchen `cosmetic` = ID eines mythischen Items mit `obtain: 'achievement'` und `achievement: '<erfolgs-id>'`. Danach `node tools/build-firebase.js` (Ziele landen in `catalog.json` unter `ach`).
- **Belohnungen** kommen nur aus `ERFOLG_REWARDS[tier]` (`coins`, `crates` = Anzahl Kisten, `special` = Spezial-Cosmetic), nie pro Erfolg von Hand. Kisten gehen über `grantCrate(anzahl, quelle)`.
- **Neuer Zähler:** Eintrag in `STAT_DEFS` (`cap` = größter Zuwachs pro Schreibvorgang, `rate` = zusätzlicher Zuwachs pro Sekunde seit dem letzten Schreiben, `max: true` für Bestwerte statt Summen), an der Spielstelle `Stats.add(k, n)` bzw. `Stats.max(k, v)`. Zähler werden gebündelt übertragen (`Stats.flush()` am Rundenende, bei Käufen, beim Wechsel in den Hintergrund) und vom Server nur steigend und gedeckelt angenommen.
- **Speicherung:** `wallets/<uid>/stats/<k>` (Zähler) und `achievements/<uid>/<id> = { t, c }` (t = Serverzeit der Freischaltung, c = abgeholt). Freischalten, Abholen, Münzen und Spezial-Cosmetic gehen im selben Mehrfach-Update wie die Geldbörse; die Regeln prüfen den Zählerstand im selben Schreibvorgang gegen das Ziel aus `/catalog/ach`, `c` kann nie von true zurück.
- **Belohnungen:** Kisten nur als Anzahl (`ERFOLG_REWARDS[stufe].crates`), Anzeige „3 Kisten“, keine Kistenstufe.
- **Anzeige:** Freischalt-Popups (`#achPop`) nur außerhalb der Runde (`Ach.flushPopups()`); Ansagen `achievement_unlocked`, `_hard` (Stufe 5), `_extreme` (Stufe 6), `achievement_claimed`.
- **Bestenlisten-Erfolge** (`lb_top` = 101 − Platz) zählen erst ab 10 Einträgen in der Bestenliste.
- **Unsichtbare Vibrations-Flächen** (`.hapHit`) liegen in jedem statischen Knopf; Knöpfe bekommen dafür automatisch `position: relative`. Neue statische Knopfgruppen daher auf dem iPhone-Profil testen (Klick landet auf dem richtigen Knopf).

## Lootkisten (Prompt 03, ersetzt durch Zusatz 04 „Aufwertung per Tipp“)

- **Prinzip:** Jede Kiste startet auf **Gewöhnlich** – egal aus welcher Quelle. Beim Öffnen gibt es `CRATE_UPGRADE.taps` (= 4) Tipps; jeder kann die Stufe erhöhen (`CRATE_UPGRADE.chance[stufe]`, Sprung 1/2/3 nach `CRATE_UPGRADE.jump`, höchstens Mythisch). Die **Endstufe** wählt `LOOT_TABLES[endstufe]`, daraus gibt es **genau eine** Belohnung (Münzen ODER Juwelen ODER Cosmetic ODER Special). Die Endstufe garantiert die Tabelle, kein bestimmtes Item.
- **Würfeln:** `rollCrate(isOwned, rnd, devOk, force)` (rein, Katalog-Block) legt beim Start des Öffnens ALLES fest: `u` = Stufe nach jedem Tipp (z. B. `'0113'`), `t` = Endstufe, Belohnung. `crateTierDist()` = exakte Endstufen-Verteilung (Info-Dialog, Prüfung). Tipp-Tempo/-Ort ändern nichts.
- **Tabellen:** `LOOT_TABLES[stufe]`: `drops` (genau ein Fund, `w` = Gewicht; `coins`/`gems` mit `min`/`max`; `cosmetic` mit `rarity`-Gewichten), `special` (Chance auf ein Kisten-Special statt des Funds, nur ab Episch), `fallback` (genau eins von `coins`/`gems`, wenn alle passenden Items besessen sind). Keine Zusatzfunde (`extra` gibt es nicht mehr). Höchstwerte müssen in `CRATE_LIMITS.coins/gems[stufe]` passen, Specials insgesamt < 0,5 % je Kiste – `node tools/build-firebase.js` bricht sonst ab.
- **Kistentauglich:** Cosmetics mit `obtain: 'shop'` kommen als normaler Fund (passende Rarität, nur Nicht-Besessenes, nicht `hidden`); Specials brauchen `rarity: 'mythic'` und `obtain: 'crate'`. Erfolgs-Specials kommen nie aus Kisten.
- **Vorrat:** einfacher Zähler `crates/k` (alle Kisten gleich). Quellen vergeben nur eine **Anzahl**: `grantCrate(anzahl, quelle)` (Budget `grantCap`/`grantRate`). Stündlich (`CRATE_LIMITS.hourStack`), Tages-Challenge (so viele Kisten wie früher Juwelen), Erfolge (`ERFOLG_REWARDS[stufe].crates` = Anzahl: Mittel 1, Schwer 2, Sehr schwer 7, Extrem 8 – Ausgleich für die früheren Kistenstufen).
- **Zeitlogik:** nur Serverzeit (`SrvTime`), nie `Date.now()`. Anker `crates/h`, Stapelzähler `hh` (stündliche im Vorrat, ≤ k; beim Öffnen werden stündliche zuerst verbraucht, voller Stapel = Zeit steht, beim Öffnen aus vollem Stapel rückt `h` nach). Regeln: `Δh ≥ Δhk · 1 h`, `h ≤ now`, `hh ≤ k`.
- **Öffnen:** je Schreibvorgang genau eine Kiste (`Δo = 1`, `Δk = −1`), ohne Gutschrift im selben Schreibvorgang; Freibetrag = Obergrenze der Endstufe `last/t`; `last.u` muss auf der Endstufe enden; genau eine Belohnung; Cosmetic nur Nicht-Besessenes; Special nur ab Endstufe Episch. Ergebnis in `Wallet.q.op` (übersteht Neuladen), gezeigt erst nach dem Speichern; Gespeichertes, aber nicht Gezeigtes kommt aus `crates/log` (Merker `fruchtfusion.crateSeen`) mit „Ergebnis anzeigen“. Frühere Form (`n` je Stufe + Liste `l`) wird automatisch auf `k` = Summe umgestellt (eigene Regel, nichts öffnen/gutschreiben).
- **Ablauf (`CrateFx`):** Auftakt (Fallen, Wumms, Staub) → Warten („Tippe!“, Stufenleiter oben, 4 Tipp-Punkte, Hand nach 8 s) → 4 Tipps (Squash, Risse, Funken; Aufwertung: Flash, Farbwechsel, +5 % je Stufe, Leiter läuft hoch) → Aufladen → Aufbruch (Blitz in Endstufen-Farbe, Druckwelle, Zeitlupe) → genau eine Belohnung (Banner der Endstufe; Münzen/Juwelen zählen hoch, Cosmetic-Karte dreht sich, Special mit eigener Regenbogen-Inszenierung) → Weiter (nächste Kiste fällt direkt) / Fertig. „Schnell“ (während des Öffnens, Tipps laufen automatisch) und „Alle öffnen“ (Zusammenfassung als Raster) nutzen dieselbe Würfelfunktion; einen eigenen „Schnell öffnen“-Knopf im Kisten-Menü gibt es nicht mehr. Partikel-Pool fest (`CR_MAXP`), Kisten-Bilder vorgerendert (`CrateArt.sprite`), `prefers-reduced-motion` ohne Wackeln/Blitze. Stufenfarben bleiben unverändert (UI-Themes färben nur Rahmen/Texte).
- **Verträglich mit älteren Server-Regeln:** Lehnt der Server das neue Kistenformat ab (Regeln vor Zusatz 04 noch live), legt die App Geldbörsen im früheren Format an bzw. lässt die Kisten unverändert (`Wallet.crateLegacy`) – Münzen, Käufe und Spielstand speichern normal, Kisten ruhen mit Hinweis „werden gerade eingerichtet“ (`Crates.blocked()`), Gutschriften bleiben vorgemerkt. Alle 3 Minuten neuer Versuch; sobald die neuen Regeln veröffentlicht sind, stellt sich alles von selbst um. Fehlt die Serverzeit, fragt der Kisten-Bildschirm alle 10 s nach.
- **Dev:** mit `?dev=1` im Kisten-Bildschirm Stufe, Fund und Weg (Sprung/stufenweise) erzwingen (`CrateDev`), „+3 Kisten“.
- **Kisten-Ansager:** eine feste epische Stimme (`CRATE_ANNOUNCER`), Dateien `audio/crate/announcer/<id>.mp3` (je 1 Variante, IDs in `CRATE_VOICE_IDS`, vorhandene in `CRATE_VOICE_AVAIL`). Nicht Teil des Voice-Slots und **ausdrücklich nicht** Teil der Voice-Pack-Pflicht (Zusatz 02/03, `voice-check`); kein Ersatz durch andere Stimmen. Texte und Steckbrief: `tools/crate_announcer.json`, `AUDIO_AUFTRAEGE_KISTEN.md`. Stimme `RVGhIdYDt5rz6ZLqcVQq`, Ansagen mit `eleven_v4` + Regieanweisungen (Schwung kommt aus der Sprechweise, nicht aus einer übertriebenen Stimme). Alle 17 Ansagen und alle 20 Kisten-Sounds liegen vor (08.12.2026).
- **Kisten-Sounds:** fest, nicht Teil der Soundeffekt-Packs (`CRATE_SFX_IDS`, Dateien `audio/crate/sfx/<id>.mp3`, vorhandene in `CRATE_SFX_AVAIL`, sonst Synth). Tipp = eine Datei, Tonhöhe steigt je Tipp.
- **Prüfen:** `node tools/sim-crates.js` (1.000.000 Öffnungen ab Gewöhnlich: Endstufen, Belohnungsarten, Ø Münzen/Juwelen, Cosmetic-/Special-Chance, Wirtschaftsvergleich) nach jeder Änderung an `CRATE_UPGRADE` oder `LOOT_TABLES`.

## Cosmetics Welle 1

- **Cosmetics Welle 1: Bauplan und gemeinsame Regeln stehen in COSMETICS_WELLE1.md. Bei jeder Cosmetics-Arbeit zuerst lesen.**
- **Daten im Katalog-Block:** `COSMETIC_THEMES` (12 Themen mit Rarität), `PACK_SLOTS` (welche Slots je Pack), `MYTHOS_OBTAIN` (Quelle der Mythos-Specials). Eine Kategorie entsteht mit `addWelle1(slot, { themeKey: 'Name' }, { themeKey: data })`: ID `<slot>_<key>`, Rarität/Quelle/packId automatisch, das Dev-Testitem des Slots entfällt. IDs dürfen Großbuchstaben enthalten (`[A-Za-z0-9_]`).
- **Packs:** `COSMETIC_PACKS` hat nur `id`, `name`, `rarity`, `theme`; die Teile kommen ausschließlich aus `packId` der Items (`packItems(p)`). Packs ohne sichtbare Items erscheinen nicht im Shop.
- **Mythos-Specials:** Extrem-Erfolge verweisen mit `cosmetic` auf `<slot>_mythos` (title, fusionFx, voice, frame, fruitSkin, nameStyle); das Item bekommt seinen Erfolg automatisch. Solange das Item fehlt oder `hidden` ist, ist der Erfolg nicht abholbar („Belohnung folgt“), damit nichts verloren geht. Kisten-Specials (glass, background, trail, music, sfx) landen automatisch im Special-Pool von `rollCrate` (mythic + obtain crate), es braucht nur den Katalogeintrag.
- **Auslagerung (Entscheidung Prompt 00):** Ja. `index.html` hat schon 524 KB; 136 Items mit eigenen Renderern würden sie um ein Vielfaches an Code vergrößern, und laut Regel 6 soll nur Ausgerüstetes geladen werden. Darum: Katalog (Namen, Rarität, Pack, Quelle, Daten für Werkzeuge) bleibt im Katalog-Block von `index.html`, Renderer und Darstellungsdaten liegen je Kategorie in `cosmetics/<slot>.js` (klassisches Skript, kein Build-Schritt).
  - Modul-Aufbau: `CosMods.def(slot, { apply(it), off(), thumb(it), stage?(box, it, set), css? })`. `apply` wendet das Item im Spiel an, `off` räumt auf (Wechsel auf Standard/anderes Item), `thumb` liefert das Shop-Bild, `stage` die große Vorschau, `css` wird einmal eingehängt.
  - Laden: `CosMods.load(slot)` (Promise) beim Ausrüsten, beim Öffnen der Shop-Kategorie (Platzhalter bis geladen) und in der Vorschau. URL `cosmetics/<slot>.js?v=<app-version>`, damit das Update-Popup automatisch die neuen Module holt. Fehlt die Datei oder wirft sie, bleibt der Standard.
  - Veröffentlichen: den Ordner `cosmetics/` mit ins Deploy-Repo kopieren und beim Artefakt mit hochladen. Tests: `mk.sh` verlinkt `cosmetics/` in die Testseiten.

## Ansagen: Vollständigkeit und Skin-Bezug (Zusatz 02 und 03, verbindlich)

- **Vollständig:** Das Standard-Pack und jedes Voice-Pack decken ALLE Ansage-IDs aus `tools/voicelines.json` ab (Cosmetics und Erfolge eingeschlossen; Kisten-Ansagen ausdrücklich NICHT – feste Kisten-Stimme, Zusatz 04), je mindestens 5 Varianten (`VOICE_VARIANTS_NEW`; die bestehenden Standard-Ansagen haben 10), Kisten-Ansagen genau 1. Der Fallback auf die Standardstimme ist nur ein Sicherheitsnetz, kein Dauerzustand. Ein Voice-Pack ist erst sichtbar/kaufbar mit `data.complete: true`, vorher `hidden`. Neue Ansage-ID: in `tools/voicelines.json` eintragen (Texte, Varianten, ggf. `nameBound`).
- **Prüfen:** `node tools/voice-check.js` zählt die Dateien je ID und Pack (Standard: `audio/`, Pack: `audio/voice/<itemId>/`) und schreibt Tabellen in `AUDIO_INVENTAR.md`.
- **Objektbezogene Ansagen (`VOICE_NAMEBOUND`):** nennen ein Objekt der Fruchtreihe (oder allgemein „Frucht/Früchte“). Jedes Frucht-Skin hat `data.stageNames` (je Stufe `{ n, a, g, pl }`). Auswahl zur Laufzeit (`VoiceSel`): (Pack, Skin) → (Pack, neutral) → (Standard, Skin) → (Standard, neutral) → keine Ansage. Nie der Objektname eines anderen Skins.
- **Pflichtpunkt (Definition of Done):** Neues Frucht-Skin → für ALLE Voice-Packs inkl. Standard die objektbezogenen Ansagen mit ≥ 5 Varianten erzeugen oder als Auftrag planen (`AUDIO_AUFTRAEGE_STIMMEN_<packKey>.md`, je Skin je ID 5 Texte). Neues Voice-Pack → deckt ALLE Skins inkl. Standard ab, plus 5 neutrale Varianten je objektbezogener ID. Skins mit denselben `stageNames` wie die echten Früchte teilen sich die normalen Dateien (Namensset `default`).
- **Dateien:** neutral `audio/neutral/<id>_<n>.mp3`, eigenes Namensset `audio/skins/<skinId>/<id>_<n>.mp3`, im Pack dieselben Unterordner unter `audio/voice/<itemId>/`. Vorhandene Sätze eintragen: Standard in `VOICE_AVAIL`, Packs in `data.neutral` / `data.skins`.
- **Generieren:** erst nach Freigabe der genannten Gesamtzahl (Guthaben), in Stufen: alle Skins für ein Pack vollständig, dann das nächste (Reihenfolge: Standard, die 7 Pack-Themen, der Rest).

### Welle 1 – 01 Frucht-Skins (`cosmetics/fruitSkin.js`)
- Skin-Engine: `paintFruit` mit getauschter Palette (`withPalette`) + Thema-`post` (Muster, Kontur, Deko, Compositing nur auf Fruchtpixeln) + optional `sat` (Sättigung), `pixel` (Pixel-Raster), `glow` (Schein um die Silhouette). Formen und Merkmale je Stufe bleiben (Lesbarkeit der Merge-Reihe).
- Spiel: `CosFx.skinMod.sprite(t, R, k)` ersetzt die Sprites in `buildSprites`; animierte Skins (Weltall, Gold, Mythos) über `CosFx.skinAnim` = ein vorgerendertes Overlay je Stufe, nur gedreht/überblendet; `prefers-reduced-motion` schaltet es ab. `CosFx.skinPalette[t] = [hell, Grund]` für Fusions-Effekte.
- Alle 12 Skins zeigen Früchte: `stageNames` = `STAGE_NAMES_DEFAULT` (Namensset `default`, keine eigenen Ansage-Sätze nötig). Ein Skin mit anderen Objekten braucht eigene `stageNames` und die Ansagen laut Zusatz 03.

### Welle 1 – 02 Glas-Designs (`cosmetics/glass.js`)
- Je Design `back` (Innenraum, nur dezente Tönung) und `front` (Wände/Dekor nur außerhalb 0…W × …H), einmal in die Glas-Canvases von `buildGlass` gezeichnet (`CosFx.glassMod`). Kollisionsgeometrie bleibt exakt.
- Überragungslinie: `CosFx.glassLine` (idle-Farbe/-Deckkraft/-Breite je Design); Warnung bleibt rot, letzter Zug gelb (sofort erkennbar), Werte in `GLASS_LINE_DEFAULT`.
- Animation (Tiefsee, Neon, Vulkan, Weltall, Gold, Mythos) über `CosFx.glassAnim(c, clock, H)`: vorgerendertes Overlay mit wechselnder Deckkraft oder wenige Kreise.

### Welle 1 – 03 Hintergründe (`cosmetics/background.js`)
- Eigener Canvas `#bgCv` hinter dem Spiel (z-index 0), eigene 30-fps-Schleife (pausiert bei verstecktem Tab). Je Szene: statische Himmelsebene mit eingebackener ruhiger Zone hinter dem Glas (`calm`, abgedunkelt bzw. bei hellen Szenen farbig getönt), langsame Ebenen (Drift, Aurora, Nebel, Quallen, Glühen, Glanz) als Zwischenbild 10×/s (Aurora 5×/s), schnelle Teile (Gitter, Partikel-Pool mit fester Obergrenze) je Bild. Hinter dem Glas werden Partikel und Gitter nicht gezeichnet.
- Auflösung: 1 CSS-Pixel je Pixel, große Fenster 0,7 (weiche Motive). Im Menü auf 70 % gedämpft. Die `body`-Farben (`--bg1..3`) werden passend gesetzt, `CosFx.noAmbient` schaltet die Standard-Lichtpunkte ab.

### Welle 1 – 04 Fusions-Effekte (`cosmetics/fusionFx.js`)
- `CosFx.fxMod.merge(x, y, tier, cmb)` / `.burst(x, y)` ersetzen die farbigen Ringe und Partikel in `fxMerge`/`fxMelonBurst` (Lichtblitz, Wackeln, Zeitlupe bleiben). Partikel = Sprites (kind 4) aus dem Spiel-Pool (`cosApi().fxEmit`), höchstens 150 gleichzeitig (`fxSprites`), bei Last (geglättete Bildzeit `fxLoad` > 1/40 s) halbiert. Intensität nach Stufe und Combo; Platzen mit eigener Inszenierung. Skin-Palette (`CosFx.skinPalette`) färbt Teile (Zucker, Retro, Neon).
- Die Vorschau nutzt dieselben Effektfunktionen mit einem lokalen Mini-Pool (`localEmitter`).

### Welle 1 – 05 Drop-Trails (`cosmetics/trail.js`)
- Eigener kleiner Pool (höchstens 90 Partikel), Ausstoß 30×/s nur während des Falls (`!b.thud && !b.merging`), gezeichnet in `renderTrails` – also nach der Zielhilfe und vor den Früchten (Trail liegt hinter der Frucht, nie über der Zielhilfe). Neon/Mythos zusätzlich Lichtband entlang `b.tr`.
- Zielhilfe: nur Farben/Strichmuster je Trail (`CosFx.trailMod.guide`), Position und Landekreis unverändert.

### Welle 1 – 07 Namensstile, 08 Rahmen, 09 Titel (`cosmetics/nameStyle.js`, `frame.js`, `title.js`)
- Reines CSS an Klassen: `.ns-<id>` (Name), `.fr-<id>` + `.cosFr` (Zeile, Umrandung per box-shadow und zwei SVG-Eckzierden – Zeilenhöhe/Aufbau unverändert), `.ti-<id>` (Titel-Pille mit SVG-Symbol). Titeltext steht im Katalog (`data.text`) und kommt nur per `textContent`; der Titel sitzt in der zweiten Zeile der Listenzeile, gleiche Höhe wie ohne Titel.
- `decorateProfile` lädt die Module fremder Profile nach (Bestenliste, Top 3, Tageslisten über `profileOf(uid)`); ungültige oder fremde Slot-IDs fallen auf den Standard zurück. Animationen nur an sichtbaren Zeilen (`cosVis` über IntersectionObserver) und nicht bei reduzierter Bewegung.
- Namen werden nirgends auf dem Canvas gezeichnet; `nameStyle.canvasStyle(it)` liefert trotzdem Farbe/Schatten als Ersatz.

### Welle 1 – 06 UI-Designs (`cosmetics/ui.js`)
- Theme = Klasse `.uiT-<key>` am `<html>` (oder an einem Container für die Vorschau). Sie setzt die Variablen `--ink`, `--cream`, `--gold`, `--pn1..3` (Fenster), `--ch1..2` (Chips/HUD), `--co1..2` (Münz-Pillen), `--scrim` (Abdunklung) und stylt Bausteine (Fenster, Bänder, Knöpfe nach Farbklasse, Kacheln, Listen, Shop-Karten, Toasts, Balken, Einstellungen). Die Standardwerte stehen als Fallback in den Regeln (`var(--pn1,#7d60f7)` …) – ohne Theme sieht alles aus wie vorher.
- Nur Optik: keine Größen, Abstände oder Touch-Ziele ändern; nur Systemschriften (Retro-Bänder Monospace in kleinerer Größe, Gold-Bänder Georgia). Raritätsfarben und Kisten-Raritätsfarben bleiben.
- Neue UI-Bausteine mit festen Farben: über diese Variablen färben, sonst passen sie nicht zu den Themes.

### Welle 1 – 10 Musik, 11 Soundeffekte, 12 Stimmen (`cosmetics/music.js`, `sfx.js`, `voice.js`)
- **Sichtbarkeit:** Audio-Items sind `hidden`, bis ihre Dateien vollständig da sind; dann die Item-ID in `AUDIO_READY.music/sfx/voice` (Katalog-Block) eintragen. Voice-Packs zusätzlich nur mit `data.complete: true`. `Cosmetics.buy` lehnt versteckte Items ab; Mythos-Erfolge bleiben bis dahin „Belohnung folgt“.
- **Musik:** `audio/music/<itemId>.mp3` (Loop). Fehlt die Datei, spielt die Standard-Playlist weiter; Wechsel mit kurzer Überblendung. Vorschau = 20-s-Ausschnitt mit Ausblenden. Menü-Musik bleibt immer die Standardmusik.
- **Soundeffekte:** IDs in `tools/sfx_ids.json` (`SFX_CORE` 19 Spiel-Sounds, `SFX_META` 10 Menü/Shop/Erfolge; Kisten-Sounds sind fest und nicht Teil der Packs). Dateien `audio/sfx/<itemId>/<id>.mp3`. Reihenfolge zur Laufzeit (`SfxPack`): Pack-Datei → Standard-Datei → Synth. Fehlende Dateien also nie Stille.
- **Variantenzahl:** Jede Ansage-Bank lädt `variants` Varianten (Packs, neutral, Skin-Sätze: `VOICE_VARIANTS_NEW` = 5, überschreibbar mit `data.variants`; Standard-Bank `VOICE_VARIANTS` = 10, neue Standard-IDs per `VOICE_COUNTS` = 5). So gibt es keine Anfragen nach nicht vorhandenen Dateien.
- **Stimmen:** Steckbrief in `data.voiceProfile`, `voiceId` nach dem Voice Design eintragen; Texte je Pack in `AUDIO_AUFTRAEGE_STIMMEN_<key>.md` (335 Dateien, ohne Kisten-Ansagen), Standard in `AUDIO_AUFTRAEGE_STIMMEN.md`.
- **Prüfen:** `node tools/audio-check.js` (Musik/SFX je Pack) und `node tools/voice-check.js` (Ansagen) schreiben `AUDIO_INVENTAR.md`. Aufträge: `AUDIO_AUFTRAEGE_MUSIK.md`, `AUDIO_AUFTRAEGE_SFX.md`. Generieren nur nach Freigabe der genannten Anzahl, nie wiederholen.

## Geräte verbinden: QR-Code in der App scannen

- Tab „QR-Code scannen“ (Vorhandenes Konto nutzen) öffnet die Kamera direkt in der App (`QrScan`, `getUserMedia`, Rückkamera bevorzugt). Erkennung mit `BarcodeDetector`, wo vorhanden, sonst mit jsQR (`lib/jsQR.min.js`, Apache 2.0, wird nur beim Scannen geladen). Erkannt wird der Spiel-Link mit `#link=CODE` oder der reine 8-Zeichen-Code; danach läuft dasselbe Verbinden wie beim Eintippen.
- Auf Touch-Geräten ist der Scanner vorausgewählt, am PC „Code eingeben“ (Webcam-Scan geht trotzdem). Kamera aus bei Tabwechsel, Zurück, Schließen, App im Hintergrund und nach dem Fund. Kein Kamerazugriff/keine Kamera: Hinweis auf den Zeichencode und „Erneut versuchen“.
- Veröffentlichen: den Ordner `lib/` mit ins Deploy-Repo kopieren und beim Artefakt mit hochladen. Tests: `mk.sh` braucht `lib/` in den Testseiten (Symlink).
