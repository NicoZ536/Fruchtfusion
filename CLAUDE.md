# Fruchtfusion – Arbeitsregeln

- Antworten auf Deutsch, knapp; Ergebnisse immer prüfen (Playwright), nichts Ungetestetes als fertig melden.
- **Jede Änderung an der Oberfläche gilt für beide Varianten: Smartphone und PC.**
  - PC-Variante = `html.pc` (Maus, Fenster ab 1000 × 600), Styles im Block „PC-VARIANTE“ am Ende des CSS in `index.html`, Layout-Zweig `if (isPc)` in `layout()`.
  - Smartphone-Darstellung darf sich durch PC-Änderungen nicht verändern (Geometrie vorher/nachher vergleichen).
  - Spielmechanik bleibt auf beiden gleich: Welt `W = 400`, am PC feste Glashöhe `PC_H = 520`; am PC nur Darstellung/Zoom (`--k`) ändern, nie Größenverhältnisse von Früchten und Glas.
- Nur eine Variante betreffen (bewusst): Vibration (`Haptics`, nur Smartphone; Schalter im Ton-Menü am PC ausgeblendet) und eigener Cursor (`Cursor`, `#cur`, nur PC mit Maus).
- Veröffentlichen: Version in `<meta name="app-version">` und `version.json` erhöhen, `index.html`, `version.json` (und ggf. `database.rules.json`, README) ins Deploy-Repo NicoZ536/Fruchtfusion (main, GitHub Pages) kopieren, beide Repos committen und pushen, Artefakt aktualisieren.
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
5. **Vollständig:** Jedes Pack deckt alle Ansage-IDs ab (10 Varianten je Ansage, Kisten-Ansagen je 1). Dateien unter `audio/voice/<itemId>/<id>_<n>.mp3`; `data.dir = 'voice/<itemId>/'`, `data.lines = '*'` (alle) oder eine Liste der vorhandenen IDs. Fehlende Zeilen kommen automatisch von der Standardstimme (`VoicePack`), ohne Fehler und ohne Stille.

## Erfolge (Prompt 02)

- **Neuer Erfolg:** Eintrag in `ACHIEVEMENTS` (Katalog-Block) mit `id` (eindeutig, `[a-z0-9_]`), `tier` (1 Trivial … 6 Extrem), `name`, `desc`, `stat` (Schlüssel aus `STAT_DEFS`), `goal` (Zielwert). Extrem-Erfolge (Stufe 6) brauchen `cosmetic` = ID eines mythischen Items mit `obtain: 'achievement'` und `achievement: '<erfolgs-id>'`. Danach `node tools/build-firebase.js` (Ziele landen in `catalog.json` unter `ach`).
- **Belohnungen** kommen nur aus `ERFOLG_REWARDS[tier]` (`coins`, `crates: [[seltenheit, anzahl]]`, `special` = Spezial-Cosmetic), nie pro Erfolg von Hand. Kisten gehen über `grantCrate(seltenheit, quelle)`.
- **Neuer Zähler:** Eintrag in `STAT_DEFS` (`cap` = größter Zuwachs pro Schreibvorgang, `rate` = zusätzlicher Zuwachs pro Sekunde seit dem letzten Schreiben, `max: true` für Bestwerte statt Summen), an der Spielstelle `Stats.add(k, n)` bzw. `Stats.max(k, v)`. Zähler werden gebündelt übertragen (`Stats.flush()` am Rundenende, bei Käufen, beim Wechsel in den Hintergrund) und vom Server nur steigend und gedeckelt angenommen.
- **Speicherung:** `wallets/<uid>/stats/<k>` (Zähler) und `achievements/<uid>/<id> = { t, c }` (t = Serverzeit der Freischaltung, c = abgeholt). Freischalten, Abholen, Münzen und Spezial-Cosmetic gehen im selben Mehrfach-Update wie die Geldbörse; die Regeln prüfen den Zählerstand im selben Schreibvorgang gegen das Ziel aus `/catalog/ach`, `c` kann nie von true zurück.
- **Anzeige:** Freischalt-Popups (`#achPop`) nur außerhalb der Runde (`Ach.flushPopups()`); Ansagen `achievement_unlocked`, `_hard` (Stufe 5), `_extreme` (Stufe 6), `achievement_claimed`.
- **Bestenlisten-Erfolge** (`lb_top` = 101 − Platz) zählen erst ab 10 Einträgen in der Bestenliste.
- **Unsichtbare Vibrations-Flächen** (`.hapHit`) liegen in jedem statischen Knopf; Knöpfe bekommen dafür automatisch `position: relative`. Neue statische Knopfgruppen daher auf dem iPhone-Profil testen (Klick landet auf dem richtigen Knopf).

## Lootkisten (Prompt 03)

- **Inhalt:** `LOOT_TABLES[stufe]` im Katalog-Block: `drops` (genau ein Hauptfund; `w` = Gewicht; `coins`/`gems` mit `min`/`max`; `cosmetic` mit `rarity`-Gewichten), `extra` (Zusatzfunde mit `chance`), `special` (Chance je Kiste auf ein mythisches Kisten-Special, nur ab Episch, < 1 %), `fallback` (Ersatz, wenn alle passenden Items besessen sind). Höchstwerte müssen in `CRATE_LIMITS.coins/gems` passen – `node tools/build-firebase.js` bricht sonst ab. Würfeln: `rollCrate()` (rein, im Katalog-Block).
- **Kistentauglich:** Cosmetics mit `obtain: 'shop'` kommen als normaler Fund (passende Rarität, nur Nicht-Besessenes); Specials brauchen `rarity: 'mythic'` und `obtain: 'crate'`. Erfolgs-Specials (`obtain: 'achievement'`) kommen nie aus Kisten.
- **Quellen:** stündlich (`CRATE_SOURCES.hour`, Stapel `CRATE_LIMITS.hourStack`), Tages-Challenge (`CRATE_SOURCES.daily`; ab `CRATE_CONF.dailyFrom` so viele Kisten wie früher Juwelen, ältere Tage weiter Juwelen), Erfolge (`ERFOLG_REWARDS`). Vergabe immer über `grantCrate(stufe, quelle)` (Budget `grantCap`/`grantRate`).
- **Zeitlogik:** nur Serverzeit (`SrvTime`: Firebase-Zeitstempel + `performance.now()`), nie `Date.now()`. Anker `crates/h`: fällig sind `floor((jetzt − max(h, jetzt − (Stapel − hh)·1 h)) / 1 h)`, höchstens bis der Stapel voll ist; voller Stapel = Zeit steht (beim Öffnen einer stündlichen Kiste aus vollem Stapel rückt `h` nach). Regeln: `Δh ≥ Δhk · 1 h`, `h ≤ now`, beim Anlegen `h ≥ now − (Stapel − hh) · 1 h − Toleranz`.
- **Öffnen:** je Schreibvorgang genau eine Kiste, ohne Gutschriften im selben Schreibvorgang (Regel: Freibetrag nur dann). Ergebnis wird vor dem Schreiben in `Wallet.q.op` festgelegt (übersteht Neuladen), gezeigt erst nach dem Speichern; Gespeichertes, aber nicht Gezeigtes kommt aus `crates/log` (Merker `fruchtfusion.crateSeen`).
- **Prüfen:** `node tools/sim-crates.js` (100.000 Kisten je Stufe, Vergleich mit der Konfiguration) nach jeder Änderung an `LOOT_TABLES`.

## Cosmetics Welle 1

- **Cosmetics Welle 1: Bauplan und gemeinsame Regeln stehen in COSMETICS_WELLE1.md. Bei jeder Cosmetics-Arbeit zuerst lesen.**
- **Daten im Katalog-Block:** `COSMETIC_THEMES` (12 Themen mit Rarität), `PACK_SLOTS` (welche Slots je Pack), `MYTHOS_OBTAIN` (Quelle der Mythos-Specials). Eine Kategorie entsteht mit `addWelle1(slot, { themeKey: 'Name' }, { themeKey: data })`: ID `<slot>_<key>`, Rarität/Quelle/packId automatisch, das Dev-Testitem des Slots entfällt. IDs dürfen Großbuchstaben enthalten (`[A-Za-z0-9_]`).
- **Packs:** `COSMETIC_PACKS` hat nur `id`, `name`, `rarity`, `theme`; die Teile kommen ausschließlich aus `packId` der Items (`packItems(p)`). Packs ohne sichtbare Items erscheinen nicht im Shop.
- **Mythos-Specials:** Extrem-Erfolge verweisen mit `cosmetic` auf `<slot>_mythos` (title, fusionFx, voice, frame, fruitSkin, nameStyle); das Item bekommt seinen Erfolg automatisch. Solange das Item fehlt oder `hidden` ist, ist der Erfolg nicht abholbar („Belohnung folgt“), damit nichts verloren geht. Kisten-Specials (glass, background, trail, music, sfx) landen automatisch im Special-Pool von `rollCrate` (mythic + obtain crate), es braucht nur den Katalogeintrag.
- **Auslagerung (Entscheidung Prompt 00):** Ja. `index.html` hat schon 524 KB; 136 Items mit eigenen Renderern würden sie um ein Vielfaches an Code vergrößern, und laut Regel 6 soll nur Ausgerüstetes geladen werden. Darum: Katalog (Namen, Rarität, Pack, Quelle, Daten für Werkzeuge) bleibt im Katalog-Block von `index.html`, Renderer und Darstellungsdaten liegen je Kategorie in `cosmetics/<slot>.js` (klassisches Skript, kein Build-Schritt).
  - Modul-Aufbau: `CosMods.def(slot, { apply(it), off(), thumb(it), stage?(box, it, set), css? })`. `apply` wendet das Item im Spiel an, `off` räumt auf (Wechsel auf Standard/anderes Item), `thumb` liefert das Shop-Bild, `stage` die große Vorschau, `css` wird einmal eingehängt.
  - Laden: `CosMods.load(slot)` (Promise) beim Ausrüsten, beim Öffnen der Shop-Kategorie (Platzhalter bis geladen) und in der Vorschau. URL `cosmetics/<slot>.js?v=<app-version>`, damit das Update-Popup automatisch die neuen Module holt. Fehlt die Datei oder wirft sie, bleibt der Standard.
  - Veröffentlichen: den Ordner `cosmetics/` mit ins Deploy-Repo kopieren und beim Artefakt mit hochladen. Tests: `mk.sh` verlinkt `cosmetics/` in die Testseiten.
