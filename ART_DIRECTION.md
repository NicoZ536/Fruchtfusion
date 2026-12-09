# Fruchtfusion – Art Direction

Referenz für alles Sichtbare: Spielfeld, Effekte, Oberfläche, Shop und jedes Cosmetic. Wer etwas Neues baut oder ein bestehendes Teil anfasst, prüft es gegen dieses Dokument.

Stand: 09.12.2026 (Grafik-Überarbeitung). Grundlage war eine Bestandsaufnahme mit Bildern aller Zustände in iPhone-Größe (390 × 844) und PC-Größe (1440 × 900), aller Shop-Listen und aller 12 Themen im Spiel.

## 1. Charakter: was Fruchtfusion ausmacht

- **Freundliche Knuddel-Früchte mit Gesicht.** Runde, pralle Formen, große Glanzaugen, rote Bäckchen. Das ist das Herz des Spiels und bleibt.
- **Tiefes Violett als Bühne.** Der Hintergrund ist dunkel und ruhig, die Früchte sind das Bunteste im Bild.
- **Comic-Oberfläche mit dicker Tuschkontur.** Tafeln, Knöpfe und Bänder haben eine dunkle Kontur (`--ink`), einen harten Schlagschatten nach unten und ein helles Innenlicht oben. Cremefarbene Karten auf violetten Tafeln, Orange für Auswahl, Grün für „los“, Blau für „zurück“.
- **Verspielt, nie hektisch.** Bewegungen federn, nichts ruckt linear, nichts blinkt aggressiv.

Das bleibt alles. Die Überarbeitung hebt die Ausführung an, nicht den Stil.

## 2. Mängelliste (ehrlich, vor der Überarbeitung)

### Spielfeld
1. **Das Glas ist fast unsichtbar.** Eine dünne helle Linie ohne Wandstärke, ohne Boden, ohne Spiegelung, ohne Schatten. Die Früchte scheinen in einem Drahtrahmen zu liegen.
2. **Früchte berühren sich nicht glaubhaft.** Kein Kontaktschatten untereinander und auf dem Boden – der Haufen wirkt wie ausgeschnitten und aufgeklebt.
3. **Einzelne Fruchtdetails sind unsauber.** Die Bäckchen der Wassermelone sind braune Flecken statt Rouge, das Netz der Melone wirkt wie zufällige Kratzer, die Glanzlichter sitzen nicht bei allen Stufen an derselben Stelle.
4. **Der Hintergrund im Spiel ist flach.** Ein Verlauf mit wenigen Lichtpunkten, keine Tiefe.
5. **Die Überragungslinie ist eine dünne rote Strichellinie.** Sie trägt die Spannung des „letzten Zugs“ nicht.

### Cosmetics (der größte Mangel)
6. **Frucht-Skins sind meist die Standardfrucht mit dünner Auflage.** Eis ist nur ausgewaschen, Tiefsee nur abgedunkelt mit Punkten, Gold kaum vom Standard zu unterscheiden. Dunkle Themen (Neon, Vulkan, Weltall, Tiefsee) machen die Früchte bräunlich-schmutzig, die Stufenfarben gehen verloren.
7. **Die Rarität sieht man im Spiel nicht.** Ein episches Skin wirkt nicht aufwendiger als ein gewöhnliches.
8. **Glas-Designs sind dünne Farblinien,** Hintergründe flache Verläufe mit wenigen kleinen Motiven. Thema erkennbar, aber billig.
9. **Vorschaubilder im Shop sind zu klein und teils unlesbar.** Glas-Vorschauen zeigen einen kaum sichtbaren Umriss auf gleichfarbigem Grund, Skins drei winzige Früchte.
10. **Abgeschnittene Namen** in den Karten („Zuckerguss-Frü…“, „Gletscherpanor…“, „Leuchtröhren-G…“).
11. **UI-Designs ändern zu wenig.** Zuckerwatte, Retro und Gold tauschen Details an Knöpfen, die Bühne bleibt violett – das Thema kommt nicht an. Nur Neon hat eine eigene Welt.

### Oberfläche
12. **Der Cosmetics-Tab verbraucht die halbe Höhe für Navigation** (drei Reihen Chips), auf dem iPhone bleiben zwei Karten sichtbar.
13. **Pack-Karten zeigen ihren Wert nicht.** Winzige, rechts abgeschnittene Vorschaubilder, der Rabatt ist ein kleines Etikett.
14. **„Meine Sachen“ und leere Zustände sind nüchtern** (Liste ohne Bild des Ausgerüsteten in Aktion).

### Was schon gut ist (nicht anfassen)
- Formen, Gesichter und Farben der Standardfrüchte.
- Hauptmenü, Logo, Knopfstil, Tafeln, Bänder.
- Kisten-Öffnung (neu inszeniert am 09.12.2026).

## 3. Gestaltungsprinzipien

### Licht
- **Ein Licht, von oben links** (etwa 10 Uhr), überall: Früchte, Glas, Kisten, Symbole, Karten.
- Jede runde Form hat vier Zonen: **Glanzpunkt** oben links (hart, klein, weiß), **Eigenfarbe**, **Kernschatten** unten rechts (dunkler, gesättigter – nie grau, nie braun), **Gegenlicht** als schmale helle Kante unten rechts (das trennt Früchte voneinander).
- **Kontaktschatten** dort, wo etwas aufliegt: weich, dunkelviolett (`rgba(20,8,60,…)`), nie schwarz.

### Kontur
- Früchte: dunklere Variante der Eigenfarbe (`dark`), nie Schwarz. Dicke wächst leicht mit der Stufe.
- Oberfläche: `--ink` (dunkles Violett), 3–4 px, mit hartem Schlagschatten nach unten.

### Farbe
- Die Früchte sind die gesättigtesten Flächen im Bild. Hintergründe hinter dem Glas sind dunkler oder heller und weniger gesättigt als jede Frucht („ruhige Zone“).
- **Stufenfarben bleiben in jedem Skin unterscheidbar.** Ein Skin darf die Palette verschieben, aber die zehn Stufen müssen zehn klar verschiedene Farbtöne/Helligkeiten behalten. Dunkle Themen färben nicht „alles dunkel“, sondern arbeiten mit leuchtender Eigenfarbe auf dunklem Körper oder mit farbigem Schein.
- Raritätsfarben (zentral in `RARITIES`): Gewöhnlich hellgrau-violett, Selten blau, Episch violett, Legendär gold, Mythisch regenbogen/rosa.

### Rarität muss man sehen
| Stufe | Im Spiel | Im Shop |
|---|---|---|
| Gewöhnlich | sauberes Material, ein Motiv, keine Animation | schlichter Rahmen |
| Selten | zweites Detail (Muster + Akzent), ruhige Bewegung erlaubt | farbiger Rahmen, Verlauf |
| Episch | Tiefe: Schein, Lichtkanten, leuchtende Teile, eine deutliche Animation | Rahmen mit Schein |
| Legendär | Pracht: mehrere Ebenen, Glanzlauf, Partikel, aufwendige Animation | Goldrahmen, Glanzlauf |
| Mythisch | etwas, das es sonst nirgends gibt: Prisma, Farbwanderung, Lichtbrechung | Regenbogenrahmen, bewegt |

Gewöhnlich darf nie billig wirken: weniger Aufwand, nicht weniger Sorgfalt.

### Bewegung
- **Reaktionen: Ease-out** (schnell los, weich aus), 120–220 ms.
- **Verspieltes: Feder** (kurz überschwingen), 300–500 ms. `Ease.outBack` bzw. `cubic-bezier(.2,1.5,.4,1)`.
- **Nichts linear,** außer Dauerläufern (Drehung, Glanzlauf).
- **Gewicht:** Große Früchte bewegen sich träger, quetschen weniger, wackeln länger nach.
- **Stauchen und Strecken** bei Aufprall und Fusion, immer volumenerhaltend (breiter = flacher).
- **Treffer-Stopp und Zeitlupe** nur bei großen Momenten (ab Ananas, Platzen, Kisten-Aufbruch).
- `prefers-reduced-motion`: keine Wackler, keine Blitze, keine Zooms; Zustände wechseln weich oder sofort.

### Lesbarkeit geht vor
- Überragungslinie, Punktestand, nächste Frucht und die zehn Stufen sind mit jeder Kombination aus Cosmetics sofort lesbar.
- Effekte liegen nie länger als einen Wimpernschlag über dem Stapel. Was länger bleibt, liegt hinter den Früchten oder am Rand.
- Kleinster Text 11 px, Zahlen mit festen Ziffernbreiten (`tabular-nums`).

## 4. Technik-Regeln (Performance ist ein hartes Budget)

- **60 Bilder/s auf dem iPhone.** Alles Aufwendige wird einmal vorgerendert (Offscreen-Canvas) und im Bild nur noch gezeichnet, gedreht, skaliert, überblendet.
- **Keine Allokation pro Bild**, Partikel aus festen Pools, keine Vollbild-Filter oder Weichzeichner im Dauerbetrieb.
- **Schärfe:** Jeder Canvas rechnet mit `devicePixelRatio` (höchstens 3 im Spiel, 2 bei Vollbild-Effekten).
- **Qualitätsstufe:** Fällt die geglättete Bildzeit unter das Ziel, werden Zusatzebenen und Partikel reduziert (`fxLoad` im Spiel, `CrateFx.lite` bei Kisten). Neue Effekte hängen sich daran.
- **Physik und Darstellung sind getrennt:** Die Physik läuft mit festem Zeitschritt in Echtzeit, die Darstellung interpoliert. Optik ändert nie Kollision, Größen oder Tempo.

## 5. Checkliste für ein neues oder überarbeitetes Cosmetic

1. Thema auf einen Blick erkennbar (Farbe, Motiv, Stimmung laut `COSMETICS_WELLE1.md`)?
2. Rarität sichtbar (Tabelle oben)?
3. Alle zehn Stufen unterscheidbar, Linie und HUD lesbar – auch mit fremdem Hintergrund und fremdem Glas?
4. Licht von oben links, Kontur in Eigenfarbe, Kontaktschatten vorhanden?
5. Vorschaubild im Shop bei 96 px Kantenlänge lesbar?
6. Name passt ohne Abschneiden in die Karte?
7. Vorgerendert, keine Allokation pro Bild, ruhige Variante bei reduzierter Bewegung?
8. Bild im Spiel und im Shop geprüft (iPhone- und PC-Größe)?
