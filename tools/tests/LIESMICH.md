# Gegenproben (Sicherung der wichtigsten Test-Skripte)

Die Tests des Projekts laufen mit Playwright gegen Testseiten, die `mk.sh` aus `index.html` baut (Test-Haken `window.__t`,
Firebase auf den Test-Server `mock3.js` umgebogen). Die Pfade in den Skripten zeigen auf das Arbeitsverzeichnis der
Entwicklungs-Sitzung (`/tmp/claude-0/s/…/scratchpad`) und müssen in einer neuen Umgebung angepasst werden.

- `mk.sh` – baut `www` (Firebase blockiert, Port 8765) und `www_fb` (Test-Server auf 8791, Port 8766).
- `mock3.js` – Test-Server mit Regel-Engine für `database.rules.json`. Antwortet beim Lesen mit sortierten Schlüsseln und
  beim Schreiben in Schreib-Reihenfolge (wie Firebase). Start: `RULES=<Pfad>/database.rules.json node mock3.js`.
- `t_det.js` – strenge Physik-Gegenprobe: festes Szenario, Punkte/Münzen/Prüfsummen müssen vor und nach einer reinen
  Darstellungs-Änderung Zahl für Zahl gleich sein.
- `t_tunnel2.js` – Früchte dürfen nicht durcheinander durchfallen (`"deep":0`).
- `t_pendloss.js` – vorgemerkte Kisten kommen trotz ständigem Fensterwechsel an (`OPEN=1` = erst alle Kisten öffnen).
- `t_cratebuy.js` – Kisten kaufen: Anzeige (Handy, 320 × 460, PC), Kauf, „Sicher?“, Regel mit Manipulationsversuchen, ältere Regeln (zweiter Test-Server auf 8792 mit den Regeln vor dem Kauf: `PORT=8792 RULES=<alte Regeln> node mock3.js`), Schnellkauf, Neuladen mitten im Kauf.
- `t_nowait.js` – Kisten aus Challenge/Erfolgen ohne Wartezeit: neue Regeln (alles sofort, Obergrenze je Konto), ältere Regeln auf 8792 (in Raten wie früher).
- `t_touch.js` – Cosmetics-Tab und Erfolge: echtes Touch-Wischen (CDP) in allen Reihen/Listen und Klick-Treffer mit `.hapHit` bei 390 × 844, 360 × 640, 320 × 460.
- `t_lauf.js` – Durchlauf durch Shop, Meine Sachen, Erfolge, Kisten, Listen, Einstellungen und eine Runde (iPhone, PC 1440 × 900, PC 1000 × 600, reduzierte Bewegung); keine Seitenfehler.

Vor jedem Veröffentlichen zusätzlich: `grep -o '^function [A-Za-z_$0-9]*' index.html | sort | uniq -d` muss leer sein.
