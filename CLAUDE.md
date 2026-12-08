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
