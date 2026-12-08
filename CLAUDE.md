# Fruchtfusion – Arbeitsregeln

- Antworten auf Deutsch, knapp; Ergebnisse immer prüfen (Playwright), nichts Ungetestetes als fertig melden.
- **Jede Änderung an der Oberfläche gilt für beide Varianten: Smartphone und PC.**
  - PC-Variante = `html.pc` (Maus, Fenster ab 1000 × 600), Styles im Block „PC-VARIANTE“ am Ende des CSS in `index.html`, Layout-Zweig `if (isPc)` in `layout()`.
  - Smartphone-Darstellung darf sich durch PC-Änderungen nicht verändern (Geometrie vorher/nachher vergleichen).
  - Spielmechanik bleibt auf beiden gleich: Welt `W = 400`, am PC feste Glashöhe `PC_H = 520`; am PC nur Darstellung/Zoom (`--k`) ändern, nie Größenverhältnisse von Früchten und Glas.
- Nur eine Variante betreffen (bewusst): Vibration (`Haptics`, nur Smartphone; Schalter im Ton-Menü am PC ausgeblendet) und eigener Cursor (`Cursor`, `#cur`, nur PC mit Maus).
- Veröffentlichen: Version in `<meta name="app-version">` und `version.json` erhöhen, `index.html`, `version.json` (und ggf. `database.rules.json`, README) ins Deploy-Repo NicoZ536/Fruchtfusion (main, GitHub Pages) kopieren, beide Repos committen und pushen, Artefakt aktualisieren.
- Sprecher-Texte: „Orange“ als „Orangsche“ schreiben; Stimmen über das ElevenLabs-MCP erzeugen, Generierungen nie wiederholen.
