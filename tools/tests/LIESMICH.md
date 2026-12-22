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
- `t_save_exact.js` – Spielstand bitgenau: klassisch (auch mitten in einer Fusion und im Extra-Leben-Angebot) und 17 Challenge-Modi sichern, auf neuer Seite laden, weiterspielen – Endzustand Zahl für Zahl gleich, kein Zufallsaufruf beim Laden.
- `t_save_flow.js` – Speichern & verlassen, Tab schließen, Fortsetzen auf dem zweiten Gerät, Rundenende löscht, Challenge vom Vortag; Münzen, Juwelen, Statistik und Versuche zählen genau einmal.
- `t_lock.js` – Ein Gerät je Konto: zweites Gerät ausgesperrt und schreibt nichts, Übernahme nach Schließen/Absturz, laufende Runde geht vor, zwei Tabs, 18 Regel-Versuche (`sessions`, `games`, `prefs`).
- `t_sync.js` – Zeit bis ins Konto (Münzen, Kauf, Einstellung, Pause), Bündelung, Einstellungen zwischen zwei Geräten, verlorene Antwort/Neuladen ohne Doppelbuchung, Schreibvorgänge je Minute.
- `t_konto_alt.js` – ältere Regeln (8792): keine Sperre, alles wie -84; Version -84 (`mk_rel84.sh`, Port 8795) gegen die neuen Regeln.
- `t_konto_ui.js` – neue Knöpfe und Dialoge (Fortsetzen, Pause-Menü, „Sicher?“, Rückfrage, Sperr-Hinweis, Abgleich) mit echten Tipps/Klicks auf iPhone 390 × 844, 320 × 460, PC 1440 × 900, 1000 × 600, reduzierte Bewegung, Retro-Design. Hilfen: `t_konto_lib.js`.
- `t_own.js` – Sicherheitsnetz der Sperre: Sitzungsbeginn auf dem Gerät verloren bzw. im Konto abweichend → kein Selbst-Aussperren, Schreibvorgang geht sofort noch einmal; fremde Sitzung sperrt weiterhin aus.
- `t_alltap.js` – „Alle öffnen“: jeder Tipp dauert 0,4 s (auch nach einer Aufwertung), Handy und PC.
- `t_bigloot.js` – höhere Funde ab Episch: neue Regeln nehmen die Höchstwerte an, ältere Regeln (8792) → Fund auf die frühere Grenze gekürzt, Manipulation abgelehnt, Info-Dialog auf 320 × 460 und PC.
- `t_pwlock.js` – Power-ups nur zwischen den Runden: laufende/gespeicherte klassische Runde sperrt den Kauf (Hinweis, graue Knöpfe, Wallet), Challenge sperrt nicht, nach Rundenende/Verwerfen frei; 390 × 844, 320 × 460, PC 1440 × 900, 1000 × 600.
- `t_cosprice.js` – Cosmetics-Preise (früher × 0,8, aufgerundet): Anzeige, Einzelkauf und Pack gegen neuen und früheren Katalog, Pack mit einem fehlenden Teil, Manipulation.
- `t_achdup.js` – Erfolge nur einmal abholbar: normales Abholen, schon woanders abgeholt (Belohnung zurückgenommen), offline vorgemerkt, Regel-Versuche, zwei Geräte gleichzeitig mit älteren Regeln (8792).
- `t_allstop.js` – „Alle öffnen“ abbrechen: mitten im Lauf und direkt nach dem Start, Zusammenfassung, Rest im Vorrat, Konto stimmt; 390 × 844, 320 × 460, PC 1000 × 600.
- `t_combo.js` – Combo je Zug (kein Zeitfenster), Zug-Punkte = (Summe der Fusionswerte des Zugs) mal Combo (-96) und nur der Zuwachs wird gutgeschrieben (-93), neuer Wurf und eingesetztes Power-up = neuer Zug, Grundpunkte für Rundenbonus und Punkte-Erfolge, Zahlformat bis E150, Hochzählen großer Zahlen, Spielstand in den Formaten 1–3, Fortsetzen mitten im Zug, Challenge „nur Combos“.
- `t_scorecap.js` – Bestenliste mit großen Punkteständen: aktuelle Regeln (8791) bis 1e150, Regeln von -92 (8793, `RULES=rules_92.json` = `database.rules.json` aus dem Git-Stand -92) gekappt auf 9 Brd., ältere Regeln (8792) auf 100 Mio.; kein Dauerfeuer, Rekord übersteht Neuladen.
- `t_packs.js` – Packs enthalten alle Teile ihres Themas; „Pack testen“ zeigt Spielwelt (Hintergrund, Glas, Skin des Packs), Trail, Effekt, UI-Design und Profil aus den echten Modulen; vier Bildschirmgrößen. Andere Testseite/anderer Test-Server über `PAGE=` bzw. `MOCK2=`.
- `t_dailyrew.js` – Tages-Challenge: Belohnungen ×5, Anzeige je Platz auf vier Größen, Auszahlung (Kisten sofort, Münzen über das Budget), `MOCK2=` für einen eigenen Test-Server.

Vor jedem Veröffentlichen zusätzlich: `grep -o '^function [A-Za-z_$0-9]*' index.html | sort | uniq -d` muss leer sein.
- `t_emoji.js` – Namen mit Emojis: Prüfung (7 Symbole, Hautton/Flagge zählen als eins, zu lang/ungültig), Eingabefeld, Reservierung und Bestenlisten-Eintrag gegen die echten Regeln.
- `t_polish.js` – Feinschliff -98: Guthaben neben „Kisten“, Erfolgs-Hinweis beim Rundenstart, Esc (Pause und Fenster), dazu Bilder von Extra-Leben, Ergebnis, Challenge, Name, Verbinden, Update, Sperre und Kiste. `OUT=<ordner> node t_polish.js <name> [geräte]`
- `t_audit.js` – alle Bildschirme auf fünf Größen (iphone, se, klein, pc, pcKlein) aufnehmen und automatisch prüfen: abgeschnittener Text, Schrift unter 11 px, kleine Tippziele, Knöpfe ohne Namen. `OUT=<ordner> node t_audit.js <name> [geräte]`
- `t_polish2.js` – Bilder von Packs, Pack-Vorschau, Belohnung, vollem Glas, Extra-Leben (Geräte als Argument).
