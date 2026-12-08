# Audio-Inventar

Erzeugt bzw. aktualisiert mit `node tools/voice-check.js` (Ansagen). Grundlage: `tools/voicelines.json` (alle Ansage-IDs mit Anlass, Texten des Standard-Packs, Variantenzahl und Objektbezug).

## Regeln (Zusatz 02 und 03)

- Jede Ansage hat mindestens 10 Varianten, die Kisten-Ansagen genau 1. Das Standard-Pack und jedes Voice-Pack decken dieselbe vollständige Liste ab.
- Ein Voice-Pack ist erst kaufbar (sichtbar), wenn alle Ansagen vollständig sind (`data.complete`), vorher `hidden`. Der Fallback auf die Standardstimme ist nur ein Sicherheitsnetz.
- **Objektbezogen** (nameBound) sind Ansagen, die ein Objekt der Fruchtreihe nennen oder sich darauf beziehen (auch allgemein „Frucht/Früchte“). Für sie gilt die Auswahl (Pack, Skin) → (Pack, neutral) → (Standard, Skin) → (Standard, neutral) → keine Ansage. Nie der Objektname eines anderen Skins.
- Skins mit denselben Objektnamen wie die echten Früchte (`stageNames` gleich `STAGE_NAMES_DEFAULT`) bilden das Namensset `default` und nutzen die normalen Dateien. Skins mit eigenen Objekten brauchen eigene Sätze unter `skins/<skinId>/`.
- Dateien: Standard `audio/<id>_<n>.mp3`, neutral `audio/neutral/<id>_<n>.mp3`, eigenes Namensset `audio/skins/<skinId>/<id>_<n>.mp3`; Voice-Pack `audio/voice/<itemId>/` mit denselben Unterordnern `neutral/` und `skins/<skinId>/`.

## Ansagen

<!-- voice-inv:start (erzeugt aus tools/voicelines.json) -->
| ID | Anlass | Gruppe | Varianten | Objektbezug (Stufen) | Texte (Standard-Pack) |
|---|---|---|---|---|---|
| `start` | Rundenstart | core | 10 | **ja** (alle) | „Los geht's! Lass die Früchte fallen!“ · „Auf die Plätze, fertig … Fruchtfusion!“ · „Neue Runde, neues Glück!“ · „Willkommen zur Fruchtfusion!“ · „Bereit? Dann lass es krachen!“ · „Zeit für Früchte!“ · „Mal sehen, wie weit du heute kommst!“ · „Los, los, los!“ · „Auf geht's zur Wassermelone!“ · „Schön, dass du da bist. Viel Glück!“ |
| `ende` | Spielende (Game Over) | core | 10 | – | „Das war's! Spiel vorbei!“ · „Oh nein … das Glas ist voll!“ · „Schade! Das war knapp.“ · „Aus und vorbei!“ · „Das Glas ist übergelaufen.“ · „Oh nein, alles voll!“ · „Gut gespielt! Nächstes Mal klappt's.“ · „Ende der Fruchtfusion!“ · „Puh. Das war's für diese Runde.“ · „Was? Schon vorbei?“ |
| `rekord` | Neuer Rekord am Rundenende | core | 10 | **ja** (alle) | „Neuer Rekord! Unglaublich!“ · „Rekord! Du bist der Wahnsinn!“ · „Neuer Highscore!“ · „Wahnsinn! Neuer Rekord!“ · „Du hast dich selbst übertroffen!“ · „Rekord geknackt!“ · „Das ist ein neuer Rekord!“ · „Bestleistung! Einfach genial!“ · „Unglaublich! So gut warst du noch nie!“ · „Rekord! Die Früchte sind stolz auf dich!“ |
| `combo2` | Combo ×2 | core | 10 | – | „Doppelt!“ · „Zwei auf einmal!“ · „Doppelpack!“ · „Combo!“ · „Doppelt gemoppelt!“ · „Gleich zwei!“ · „Und noch eine!“ · „Doppel-Combo!“ · „Zwei hintereinander!“ · „Schöne Combo!“ |
| `combo3` | Combo ×3 | core | 10 | – | „Dreifach!“ · „Dreierkette!“ · „Dreifach-Combo!“ · „Drei auf einen Streich!“ · „Hattrick!“ · „Drei hintereinander!“ · „Combo mal drei!“ · „Das läuft!“ · „Dreimal Fusion!“ · „Drei! Weiter so!“ |
| `combo4` | Combo ×4 | core | 10 | – | „Super-Combo!“ · „Vierfach-Combo!“ · „Was für eine Kette!“ · „Vier auf einmal!“ · „Klasse Combo!“ · „Die Kette rollt!“ · „Vierer-Combo!“ · „Sensationell!“ · „Großartige Combo!“ · „Starke Kettenreaktion!“ |
| `combo5` | Combo ×5 | core | 10 | **ja** (alle) | „Mega-Combo!“ · „Fünffach-Combo!“ · „Kettenreaktion!“ · „Fantastisch!“ · „Fünf auf einmal!“ · „Das ist der Wahnsinn!“ · „Unglaubliche Combo!“ · „Riesen-Combo!“ · „Fruchtgewitter!“ · „Gigantisch!“ |
| `combo6` | Combo ×6 | core | 10 | **ja** (alle) | „Ultra-Combo!“ · „Sechsfach-Combo!“ · „Unfassbar!“ · „Monster-Combo!“ · „Das hört gar nicht mehr auf!“ · „Spektakulär!“ · „Fruchtexplosion!“ · „Absolut irre!“ · „Mega-Kettenreaktion!“ · „Legendär!“ |
| `combo7` | Combo ×7 und mehr | core | 10 | – | „Unaufhaltsam!“ · „Combo des Jahrhunderts!“ · „Nicht zu stoppen!“ · „Göttliche Combo!“ · „Fruchtfusion-Meister!“ · „Unbeschreiblich!“ · „Rekord-Kette!“ · „Der absolute Wahnsinn!“ · „Wie machst du das nur?“ · „Völlig unaufhaltsam!“ |
| `frucht_erdbeere` | Frucht der Stufe 2 entsteht zum ersten Mal in der Runde | core | 10 | **ja** (1) | „Erdbeere!“ · „Eine Erdbeere!“ · „Erdbeere! Süß!“ · „Hallo, Erdbeere!“ · „Mmh, Erdbeere!“ · „Da ist die Erdbeere!“ · „Erdbeerzeit!“ · „Erdbeere! Lecker!“ · „Eine saftige Erdbeere!“ · „Erdbeere! Juhu!“ |
| `frucht_traube` | Frucht der Stufe 3 entsteht zum ersten Mal in der Runde | core | 10 | **ja** (2) | „Trauben!“ · „Eine Traube!“ · „Weintrauben!“ · „Hallo, Trauben!“ · „Mmh, Trauben!“ · „Trauben! Lecker!“ · „Da sind die Trauben!“ · „Saftige Trauben!“ · „Trauben! Juhu!“ · „Trauben-Alarm!“ |
| `frucht_orange` | Frucht der Stufe 4 entsteht zum ersten Mal in der Runde | core | 10 | **ja** (3) | „Orangsche!“ · „Eine Orangsche!“ · „Orangsche! Lecker!“ · „Hallo, Orangsche!“ · „Mmh, Orangsche!“ · „Da ist die Orangsche!“ · „Saftige Orangsche!“ · „Orangsche! Juhu!“ · „Frische Orangsche!“ · „Vitamine! Orangsche!“ |
| `frucht_apfel` | Frucht der Stufe 5 entsteht zum ersten Mal in der Runde | core | 10 | **ja** (4) | „Ein Apfel!“ · „Apfel! Lecker!“ · „Hallo, Apfel!“ · „Mmh, Apfel!“ · „Da ist der Apfel!“ · „Knackiger Apfel!“ · „Apfel! Juhu!“ · „Ein frischer Apfel!“ · „Apfelzeit!“ |
| `frucht_birne` | Frucht der Stufe 6 entsteht zum ersten Mal in der Runde | core | 10 | **ja** (5) | „Eine Birne!“ · „Birne! Lecker!“ · „Hallo, Birne!“ · „Mmh, Birne!“ · „Da ist die Birne!“ · „Saftige Birne!“ · „Birne! Juhu!“ · „Eine goldene Birne!“ · „Birne! Weiter so!“ |
| `frucht_pfirsich` | Frucht der Stufe 7 entsteht zum ersten Mal in der Runde | core | 10 | **ja** (6) | „Pfirsich! Lecker!“ · „Ein Pfirsich!“ · „Hallo, Pfirsich!“ · „Mmh, Pfirsich!“ · „Da ist der Pfirsich!“ · „Saftiger Pfirsich!“ · „Pfirsich! Juhu!“ · „Ein flauschiger Pfirsich!“ · „Pfirsich! Stark!“ |
| `frucht_ananas` | Frucht der Stufe 8 entsteht zum ersten Mal in der Runde | core | 10 | **ja** (7) | „Wow, eine Ananas!“ · „Eine Ananas!“ · „Ananas! Wow!“ · „Hallo, Ananas!“ · „Mmh, Ananas!“ · „Da ist die Ananas!“ · „Tropische Ananas!“ · „Ananas! Juhu!“ · „Die stachelige Ananas!“ · „Ananas! Fantastisch!“ |
| `frucht_melone` | Frucht der Stufe 9 entsteht zum ersten Mal in der Runde | core | 10 | **ja** (8) | „Eine Melone! Stark!“ · „Eine Melone!“ · „Melone! Wow!“ · „Hallo, Melone!“ · „Riesige Melone!“ · „Da ist die Melone!“ · „Melone! Fast geschafft!“ · „Melone! Juhu!“ · „Eine prächtige Melone!“ · „Melone! Großartig!“ |
| `frucht_wassermelone` | Frucht der Stufe 10 entsteht zum ersten Mal in der Runde | core | 10 | **ja** (9) | „Die Wassermelone! Wahnsinn!“ · „Eine Wassermelone!“ · „Wassermelone! Unglaublich!“ · „Die Wassermelone ist da!“ · „Wassermelone! Geschafft!“ · „Hallo, Wassermelone!“ · „Wassermelone! Die Königin!“ · „Wassermelone! Wahnsinn!“ · „Eine riesige Wassermelone!“ · „Wassermelone! Juhu!“ |
| `geplatzt` | Zwei Wassermelonen platzen | core | 10 | **ja** (9) | „Geplatzt! Was für ein Knall!“ · „Bumm! Geplatzt!“ · „Die Melonen sind explodiert!“ · „Kawumm!“ · „Saftige Explosion!“ · „Wassermelonen-Explosion!“ · „Das hat gekracht!“ · „Peng! Alles weg!“ · „Was für ein Knall!“ · „Melonen-Feuerwerk!“ |
| `letzter_zug` | Letzter Zug (Glas fast voll) | core | 10 | – | „Achtung! Letzter Zug!“ · „Achtung, letzter Zug!“ · „Jetzt wird's eng!“ · „Vorsicht, das Glas ist voll!“ · „Ein Zug noch!“ · „Pass auf!“ · „Letzte Chance!“ · „Gefahr! Ganz knapp!“ · „Jetzt gut zielen!“ · „Es wird brenzlig!“ |
| `rausgefallen` | Frucht fällt aus dem Glas | core | 10 | **ja** (alle) | „Oh nein, rausgefallen!“ · „Da ist eine abgehauen!“ · „Ups, über den Rand!“ · „Eine Frucht ist rausgefallen!“ · „Hoppla! Daneben!“ · „Oh! Die ist weg!“ · „Über Bord!“ · „Autsch, rausgefallen!“ · „Ups! Das war zu viel!“ |
| `extraleben` | Extra-Leben genommen | core | 10 | – | „Weiter geht's!“ · „Zweite Chance!“ · „Neues Leben!“ · „Du bist zurück!“ · „Noch mal Glück gehabt!“ · „Platz gemacht! Weiter!“ · „Auferstanden!“ · „Jetzt erst recht!“ · „Comeback!“ |
| `extraleben_popup` | Frage nach dem Extra-Leben | core | 10 | **ja** (alle) | „Willst du weiterspielen?“ · „Noch eine Chance gefällig?“ · „Nicht aufgeben! Extra-Leben?“ · „Schnell, rette deine Früchte!“ · „Weiterspielen? Die Zeit läuft!“ · „Ein Extra-Leben könnte helfen!“ · „Gib noch nicht auf!“ · „Zweite Chance gefällig?“ · „Rette deine Runde!“ · „Noch ist nicht alles verloren!“ |
| `highscore` | Persönlicher Highscore während der Runde | core | 10 | – | „Neuer persönlicher Highscore!“ · „Du hast deinen Rekord geknackt!“ · „Persönliche Bestleistung!“ · „So weit warst du noch nie!“ · „Dein alter Rekord ist Geschichte!“ · „Neuer Bestwert! Weiter so!“ · „Rekord gebrochen!“ · „Dein alter Highscore? Längst überholt!“ · „Persönlicher Rekord! Und es geht noch weiter!“ · „Bestmarke geknackt! Stark!“ |
| `platz5` | Bestenliste: Platz 5 | core | 10 | – | „Platz fünf in der Bestenliste!“ · „Du bist in den Top Fünf!“ · „Top Fünf! Willkommen!“ · „Platz fünf! Weiter nach oben!“ · „Jetzt bist du auf Platz fünf!“ · „Ab in die Top Fünf!“ · „Platz fünf erreicht!“ · „Die Top Fünf haben einen Neuzugang!“ · „Fünfter Platz! Da geht noch mehr!“ · „Platz fünf! Die Spitze wartet!“ |
| `platz4` | Bestenliste: Platz 4 | core | 10 | – | „Platz vier!“ · „Vierter Platz in der Bestenliste!“ · „Du kletterst auf Platz vier!“ · „Platz vier! Immer weiter!“ · „Jetzt bist du auf Platz vier!“ · „Platz vier erreicht!“ · „Rauf auf Platz vier!“ · „Platz vier! Das Treppchen ist ganz nah!“ · „Platz vier! Nur noch drei vor dir!“ · „Hallo, Platz vier!“ |
| `platz3` | Bestenliste: Platz 3 | core | 10 | – | „Platz drei! Du stehst auf dem Treppchen!“ · „Bronze! Platz drei!“ · „Dritter Platz in der Bestenliste!“ · „Du bist auf dem Podest!“ · „Platz drei! Weiter so!“ · „Platz drei erreicht!“ · „Jetzt bist du auf Platz drei!“ · „Treppchen! Platz drei!“ · „Platz drei! Nur noch zwei vor dir!“ · „Rauf aufs Podest! Platz drei!“ |
| `platz2` | Bestenliste: Platz 2 | core | 10 | – | „Platz zwei! Silber!“ · „Zweiter Platz in der Bestenliste!“ · „Platz zwei! Nur noch einer vor dir!“ · „Du bist jetzt auf Platz zwei!“ · „Silbermedaille!“ · „Platz zwei! Die Spitze ist ganz nah!“ · „Platz zwei erreicht!“ · „Platz zwei! Silber für dich!“ · „Rauf auf Platz zwei!“ · „Platz zwei! Jetzt fehlt nur noch einer!“ |
| `platz1` | Bestenliste: Platz 1 erreicht | core | 10 | – | „Platz eins! Du bist die Nummer eins!“ · „Gold! Platz eins!“ · „Ganz oben! Platz eins!“ · „Du führst die Bestenliste an!“ · „Neue Spitze! Platz eins!“ · „Platz eins! Unglaublich!“ · „Die Nummer eins bist jetzt du!“ · „An der Spitze! Platz eins!“ · „Platz eins! Niemand ist besser!“ · „Champion! Platz eins!“ |
| `daily_start` | Start der Tages-Challenge | daily | 10 | – | „Die Tages-Challenge beginnt!“ · „Neue Regeln, neues Glück!“ · „Zeig allen, was du drauf hast!“ · „Heute wird's knifflig!“ · „Auf in die Herausforderung!“ · „Mal sehen, wer heute gewinnt!“ · „Los geht's, die Bestenliste wartet!“ · „Viel Glück bei der Tages-Challenge!“ · „Challenge angenommen? Dann los!“ · „Heute zählt jeder Wurf!“ |
| `daily_letzter_versuch` | Letzter Challenge-Versuch | daily | 10 | – | „Letzter Versuch für heute!“ · „Jetzt gilt's! Deine letzte Chance!“ · „Dritter und letzter Versuch!“ · „Gib noch einmal alles!“ · „Das ist deine letzte Chance heute. Viel Glück!“ · „Alles oder nichts!“ · „Konzentration! Letzter Versuch!“ · „Ein letztes Mal für heute!“ · „Jetzt oder nie!“ · „Die letzte Runde! Mach was draus!“ |
| `daily_zehn` | Challenge: noch 10 Sekunden | daily | 10 | – | „Noch zehn Sekunden!“ · „Schnell, die Zeit läuft ab!“ · „Gleich ist die Zeit um!“ · „Zehn Sekunden! Gib alles!“ · „Endspurt!“ · „Nur noch zehn Sekunden!“ · „Tempo, Tempo!“ · „Die Uhr tickt!“ · „Die letzten zehn Sekunden!“ · „Jetzt aber schnell!“ |
| `daily_zeit` | Challenge: Zeit abgelaufen | daily | 10 | – | „Die Zeit ist um!“ · „Zeit abgelaufen!“ · „Schon vorbei? Die Zeit ist rum!“ · „Stopp! Die Zeit ist abgelaufen!“ · „Und Schluss!“ · „Die Uhr ist abgelaufen.“ · „Abpfiff!“ · „Das war's! Die Zeit ist um.“ · „Ende der Spielzeit!“ · „Zeit vorbei! Mal sehen, wie du abgeschnitten hast!“ |
| `daily_fertig` | Challenge: alle Früchte verbraucht | daily | 10 | **ja** (alle) | „Alle Früchte verbraucht!“ · „Das war die letzte Frucht!“ · „Keine Früchte mehr!“ · „Der Korb ist leer!“ · „Alle Würfe verbraucht!“ · „Und das war's! Keine Frucht mehr übrig.“ · „Fertig! Der Vorrat ist leer.“ · „Letzte Frucht gelandet!“ · „Der Vorrat ist aufgebraucht!“ · „Alle Früchte sind weg!“ |
| `daily_geschafft` | Challenge-Ziel erreicht | daily | 10 | – | „Geschafft! Ziel erreicht!“ · „Challenge gemeistert!“ · „Super! Du hast es geschafft!“ · „Ziel erreicht! Klasse!“ · „Mission erfüllt!“ · „Bravo! Herausforderung bestanden!“ · „Ja! Geschafft!“ · „Das war Spitzenklasse!“ · „Hervorragend! Ziel erreicht!“ · „Glückwunsch, Challenge bestanden!“ |
| `daily_nicht_geschafft` | Challenge-Ziel verfehlt | daily | 10 | – | „Leider nicht geschafft.“ · „Knapp daneben ist auch vorbei.“ · „Oh nein, Challenge verloren!“ · „Kopf hoch, das wird schon!“ · „Das Ziel war zum Greifen nah!“ · „Schade, diesmal nicht.“ · „Gescheitert! Aber nur knapp.“ · „Mist! Fast hättest du es geschafft.“ · „Nicht schlimm, das war trotzdem gut!“ · „Die Challenge war heute stärker.“ |
| `daily_tagesbest` | Neue Tagesbestleistung | daily | 10 | – | „Neue Tagesbestleistung!“ · „Tagesbestwert!“ · „Persönliche Bestmarke für heute!“ · „Neuer Tagesrekord für dich!“ · „Das ist dein bester Versuch heute!“ · „Stark! Das kommt in die Wertung!“ · „Spitzenwert!“ · „Toll, ein neuer Bestwert!“ · „Klasse! Dein neues Tagesbest!“ · „So gut warst du heute noch nie!“ |
| `daily_beben` | Challenge-Modus Beben: Warnung | daily | 10 | **ja** (alle) | „Achtung, Erdbeben!“ · „Es wackelt gleich!“ · „Festhalten!“ · „Das Glas bebt gleich!“ · „Gleich wird's wackelig!“ · „Vorsicht, Beben!“ · „Spürst du das?“ · „Ein Erdstoß kommt!“ · „Achtung, jetzt wird geschüttelt!“ · „Gut festhalten, Früchte!“ |
| `daily_belohnung` | Challenge-Belohnung (Münzen, alte Tage Juwelen) | daily | 10 | – | „Belohnung! Du warst ganz vorne dabei!“ · „Münzen für dich!“ · „Deine Belohnung wartet!“ · „Glückwunsch zum Treppchenplatz!“ · „Klingeling! Münzen!“ · „Hier ist dein Gewinn!“ · „Die Tages-Challenge zahlt sich aus!“ · „Verdient ist verdient! Deine Münzen!“ · „Glückwunsch! Ab in die Schatzkiste!“ · „Ein Platz auf dem Treppchen! Gut gemacht!“ |
| `daily_neu` | Neue Tages-Challenge (Hinweis im Menü) | daily | 10 | – | „Eine neue Tages-Challenge!“ · „Heute gibt's was Neues!“ · „Frische Challenge, frisches Glück!“ · „Die heutige Herausforderung ist da!“ · „Neuer Tag, neue Challenge!“ · „Na, traust du dich?“ · „Heute wartet eine besondere Aufgabe!“ · „Bist du bereit für heute?“ · „Die Challenge des Tages!“ · „Drei Versuche, ein Ziel!“ |
| `cosmetic_bought` | Ein Cosmetic gekauft | shop | 10 | – | „Schick! Gehört jetzt dir.“ · „Neuer Look freigeschaltet!“ · „Gute Wahl!“ · „Das steht dir!“ · „Frisch gekauft!“ · „Stilvoll!“ · „Neu in deiner Sammlung!“ · „Sieht klasse aus!“ · „Gekauft – probier’s gleich aus!“ · „Glänzt schön!“ |
| `pack_bought` | Ein Pack gekauft | shop | 10 | – | „Das ganze Paket!“ · „Pack gesichert!“ · „Volle Ladung Stil!“ · „Alles auf einmal – stark!“ · „Komplettes Set!“ · „Pack ausgepackt!“ · „Jetzt wird’s bunt!“ · „Ganzes Pack, ganzer Spaß!“ · „Sammlung wächst!“ · „Großeinkauf!“ |
| `not_enough_gems` | Kauf scheitert an zu wenig Juwelen | shop | 10 | **ja** (8) | „Da fehlen noch Juwelen.“ · „Noch nicht genug Juwelen.“ · „Ein paar Juwelen mehr, dann klappt’s.“ · „Sammel noch ein bisschen!“ · „Juwelen reichen noch nicht.“ · „Fast – aber noch nicht ganz.“ · „Erst noch Juwelen verdienen!“ · „Das wird noch!“ · „Spar noch ein wenig.“ · „Melonen bringen Juwelen!“ |
| `cosmetic_equipped` | Item ausgerüstet (nur gelegentlich, etwa jedes vierte Mal) | shop | 10 | – | „Angelegt!“ · „Neuer Style aktiv!“ · „So gefällt’s mir.“ · „Läuft!“ · „Schick gemacht!“ · „Umgestylt!“ · „Bereit!“ · „Sieht gut aus!“ · „Neuer Look!“ · „Passt!“ |
| `achievement_unlocked` | Erfolg freigeschaltet (Trivial bis Schwer) | ach | 10 | – | „Erfolg freigeschaltet!“ · „Geschafft – ein neuer Erfolg!“ · „Abgehakt!“ · „Da ist er, dein Erfolg!“ · „Erfolg erreicht!“ · „Weiter so – Erfolg!“ · „Neuer Erfolg in der Sammlung!“ · „Stark gemacht!“ · „Erfolg verdient!“ · „Und wieder einer!“ |
| `achievement_unlocked_hard` | Erfolg der Stufe „Sehr schwer“ | ach | 10 | – | „Wow – das war richtig schwer!“ · „Respekt, ganz großer Erfolg!“ · „Das schafft nicht jeder!“ · „Meisterleistung!“ · „Hut ab – sehr schwer und trotzdem geschafft!“ · „Unglaublich stark!“ · „Ein Erfolg für die Profis!“ · „Damit gehörst du zur Elite!“ · „Was für eine Leistung!“ · „Das war harte Arbeit – und sie hat sich gelohnt!“ |
| `achievement_unlocked_extreme` | Extrem-Erfolg (mit Spezial-Cosmetic) | ach | 10 | – | „Legendär! Ein Extrem-Erfolg!“ · „Unfassbar – das ist Geschichte!“ · „Extrem geschafft! Wahnsinn!“ · „Das ist der Gipfel – absolut legendär!“ · „Fruchtfusion-Legende!“ · „So etwas sieht man fast nie!“ · „Extrem! Du bist eine Klasse für sich!“ · „Ganz, ganz oben angekommen!“ · „Unglaublich – Extrem-Erfolg freigeschaltet!“ · „Das ist reif für die Ruhmeshalle!“ |
| `achievement_claimed` | Belohnung abgeholt | ach | 10 | – | „Belohnung abgeholt!“ · „Eingesackt!“ · „Gehört dir!“ · „Ab in die Tasche!“ · „Belohnung gesichert!“ · „Schön eingesammelt!“ · „Da ist deine Belohnung!“ · „Verdient ist verdient!“ · „Gut eingesammelt!“ · „Und schon eingelöst!“ |
| `crate_ready` | Stündliche Kiste ist da | crate | 1 | – | „Eine neue Kiste wartet auf dich!“ |
| `crate_open_start` | Erstes Tippen auf die Kiste | crate | 1 | – | „Na, was ist wohl drin?“ |
| `crate_reveal_common` | Aufbruch Gewöhnlich | crate | 1 | – | „Gewöhnliche Kiste!“ |
| `crate_reveal_rare` | Aufbruch Selten | crate | 1 | – | „Selten! Nicht schlecht!“ |
| `crate_reveal_epic` | Aufbruch Episch | crate | 1 | – | „Episch! Jetzt wird’s spannend!“ |
| `crate_reveal_legendary` | Aufbruch Legendär | crate | 1 | – | „Legendär!! Wahnsinn!“ |
| `crate_reveal_mythic` | Aufbruch Mythisch | crate | 1 | – | „MYTHISCH! Unglaublich!“ |
| `crate_special_found` | Special gefunden | crate | 1 | – | „Ein Special! Das hat kaum jemand!“ |
| `crate_cosmetic_found` | Cosmetic gefunden | crate | 1 | – | „Ein neues Design für dich!“ |
| `crate_gems_found` | Juwelen gefunden | crate | 1 | – | „Juwelen! Glänzend!“ |
| `crate_coins_found` | Münzen gefunden | crate | 1 | – | „Münzen! Ab in die Tasche!“ |
| `daily_crates_earned` | Challenge-Belohnung in Kisten (Belohnungs-Popup) | crate | 10 | – | „Deine Belohnung: Kisten!“ · „Für die Top-Plätze gibt’s Kisten!“ · „Kisten verdient – ab zum Öffnen!“ · „Starke Leistung, hier sind deine Kisten!“ · „Kisten-Zeit!“ · „Deine Challenge-Kisten sind da!“ · „Du hast Kisten gewonnen!“ · „Ganz vorne dabei – Kisten für dich!“ · „Belohnung abholen: Kisten!“ · „Na, was steckt wohl in deinen Kisten?“ |
| `crate_stack_full` | Stapel der stündlichen Kisten voll (beim Füllen bzw. beim Öffnen des Kisten-Bildschirms, höchstens einmal pro Minute) | crate | 10 | – | „Dein Kistenvorrat ist voll!“ · „Drei Kisten warten – mach eine auf!“ · „Voll! Öffne eine Kiste, dann geht’s weiter.“ · „Kein Platz mehr – Zeit zum Öffnen!“ · „Die Uhr steht – dein Vorrat ist voll.“ · „Volles Lager!“ · „Öffnen, sonst verpasst du die nächste!“ · „Drei von drei – jetzt öffnen!“ · „Der Stapel ist voll!“ · „Mach Platz für neue Kisten!“ |
<!-- voice-inv:end -->

## Prüfung (voice-check)

<!-- voice-check:start (erzeugt von node tools/voice-check.js, nicht von Hand ändern) -->
### Vollständigkeit je Pack (Dateien vorhanden)

| ID | Soll | Standard | zucker | retro | eis | dschungel | tiefsee | sakura | geister | neon | vulkan | weltall | gold | mythos |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `start` | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `ende` | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `rekord` | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `combo2` | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `combo3` | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `combo4` | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `combo5` | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `combo6` | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `combo7` | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `frucht_erdbeere` | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `frucht_traube` | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `frucht_orange` | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `frucht_apfel` | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `frucht_birne` | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `frucht_pfirsich` | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `frucht_ananas` | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `frucht_melone` | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `frucht_wassermelone` | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `geplatzt` | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `letzter_zug` | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `rausgefallen` | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `extraleben` | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `extraleben_popup` | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `highscore` | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `platz5` | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `platz4` | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `platz3` | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `platz2` | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `platz1` | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `daily_start` | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `daily_letzter_versuch` | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `daily_zehn` | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `daily_zeit` | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `daily_fertig` | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `daily_geschafft` | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `daily_nicht_geschafft` | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `daily_tagesbest` | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `daily_beben` | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `daily_belohnung` | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `daily_neu` | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `cosmetic_bought` | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `pack_bought` | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `not_enough_gems` | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `cosmetic_equipped` | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `achievement_unlocked` | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `achievement_unlocked_hard` | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `achievement_unlocked_extreme` | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `achievement_claimed` | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `crate_ready` | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `crate_open_start` | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `crate_reveal_common` | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `crate_reveal_rare` | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `crate_reveal_epic` | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `crate_reveal_legendary` | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `crate_reveal_mythic` | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `crate_special_found` | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `crate_cosmetic_found` | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `crate_gems_found` | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `crate_coins_found` | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `daily_crates_earned` | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `crate_stack_full` | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

Packs: Standard 400/511 · voice_zucker 0/511 · voice_retro 0/511 · voice_eis 0/511 · voice_dschungel 0/511 · voice_tiefsee 0/511 · voice_sakura 0/511 · voice_geister 0/511 · voice_neon 0/511 · voice_vulkan 0/511 · voice_weltall 0/511 · voice_gold 0/511 · voice_mythos 0/511

Fehlend insgesamt: **6243** von 6643 Dateien.

### Objektbezogene Ansagen (Zusatz 03): N = 19

Namenssets der Skins: `default` (13 Skins inkl. Standard; gleiche Objektnamen = gleiches Set).

| Pack | neutral | eigene Namenssets |
|---|---|---|
| Standard | 0/190 | – (alle Skins nutzen die normalen Sätze) |
| voice_zucker | 0/190 | – (alle Skins nutzen die normalen Sätze) |
| voice_retro | 0/190 | – (alle Skins nutzen die normalen Sätze) |
| voice_eis | 0/190 | – (alle Skins nutzen die normalen Sätze) |
| voice_dschungel | 0/190 | – (alle Skins nutzen die normalen Sätze) |
| voice_tiefsee | 0/190 | – (alle Skins nutzen die normalen Sätze) |
| voice_sakura | 0/190 | – (alle Skins nutzen die normalen Sätze) |
| voice_geister | 0/190 | – (alle Skins nutzen die normalen Sätze) |
| voice_neon | 0/190 | – (alle Skins nutzen die normalen Sätze) |
| voice_vulkan | 0/190 | – (alle Skins nutzen die normalen Sätze) |
| voice_weltall | 0/190 | – (alle Skins nutzen die normalen Sätze) |
| voice_gold | 0/190 | – (alle Skins nutzen die normalen Sätze) |
| voice_mythos | 0/190 | – (alle Skins nutzen die normalen Sätze) |

Formel aus Zusatz 03 (Skins × Packs × N × 10 + Packs × N × 10): 13 × 13 × 19 × 10 + 13 × 19 × 10 = **34580**.
Tatsächlich nötig, weil Skins mit gleichen Objektnamen die normalen Dateien teilen: **2470** (nur neutrale Sätze und eigene Namenssets).
<!-- voice-check:end -->

## Soundeffekte (Inventar)

<!-- sfx-inv:start (erzeugt von node tools/audio-check.js) -->
| ID | Gruppe | Anlass | Ist-Dauer | Quelle heute |
|---|---|---|---|---|
| `sfx_drop` | Kernspiel | Frucht wird fallen gelassen | 0.16 s | Datei |
| `sfx_aufprall` | Kernspiel | Frucht landet | 0.31 s | Datei |
| `sfx_fusion_klein` | Kernspiel | Fusion kleine Stufen (1–3) | 0.39 s | Datei |
| `sfx_fusion_mittel` | Kernspiel | Fusion mittlere Stufen (4–6) | 0.65 s | Datei |
| `sfx_fusion_gross` | Kernspiel | Fusion große Stufen (7–9) | 0.97 s | Datei |
| `sfx_wassermelone` | Kernspiel | Wassermelone entsteht | 1.88 s | Datei |
| `sfx_platzen` | Kernspiel | Zwei Wassermelonen platzen | 1.52 s | Datei |
| `sfx_fruchtplopp` | Kernspiel | Frucht verschwindet (Power-up) | 0.16 s | Datei |
| `sfx_warnung` | Kernspiel | Warnton (Glas fast voll) | 0.16 s | Datei |
| `sfx_letzter_zug` | Kernspiel | Letzter Zug | 0.76 s | Datei |
| `sfx_gameover` | Kernspiel | Spielende | 1.75 s | Datei |
| `sfx_rekord` | Kernspiel | Neuer Rekord | 1.75 s | Datei |
| `sfx_muenze` | Kernspiel | Münze | 0.37 s | Datei |
| `sfx_juwel` | Kernspiel | Juwel | – | Synth |
| `sfx_tauschen` | Kernspiel | Power-up Tauschen | 0.39 s | Datei |
| `sfx_schuetteln` | Kernspiel | Power-up Schütteln | 1.41 s | Datei |
| `sfx_hammer` | Kernspiel | Power-up Hammer | 0.63 s | Datei |
| `sfx_extraleben_popup` | Kernspiel | Extra-Leben-Angebot | 1.04 s | Datei |
| `sfx_extraleben_explosion` | Kernspiel | Extra-Leben eingelöst | 1.28 s | Datei |
| `sfx_klick` | UI/Meta | UI-Klick | 0.16 s | Datei |
| `sfx_kaufen` | UI/Meta | Kauf (Münzen) | 0.91 s | Datei |
| `sfx_fehler` | UI/Meta | Fehler | 0.39 s | Datei |
| `sfx_cos_kauf` | UI/Meta | Cosmetic gekauft | – | Synth |
| `sfx_pack_kauf` | UI/Meta | Pack gekauft | – | Synth |
| `sfx_ausruesten` | UI/Meta | Ausrüsten | – | Synth |
| `sfx_gesperrt` | UI/Meta | Gesperrt/zu wenig Juwelen | – | Synth |
| `sfx_erfolg` | UI/Meta | Erfolg freigeschaltet | – | Synth |
| `sfx_erfolg_extrem` | UI/Meta | Extrem-Erfolg | – | Synth |
| `sfx_abholen` | UI/Meta | Belohnung abgeholt | – | Synth |
| `sfx_kiste_tipp_1` | UI/Meta | Kiste antippen 1 | – | Synth |
| `sfx_kiste_tipp_2` | UI/Meta | Kiste antippen 2 | – | Synth |
| `sfx_kiste_tipp_3` | UI/Meta | Kiste antippen 3 | – | Synth |
| `sfx_muenzregen` | UI/Meta | Münzregen | – | Synth |
| `sfx_juwelen_funkeln` | UI/Meta | Juwelen gefunden | – | Synth |
| `sfx_cos_karte` | UI/Meta | Cosmetic-Karte | – | Synth |
| `sfx_special_fanfare` | UI/Meta | Special gefunden | – | Synth |
| `sfx_kiste_bereit` | UI/Meta | Kiste bereit | – | Synth |
| `sfx_kiste_landen_common` | UI/Meta | Kiste landet (Gewöhnlich) | – | Synth |
| `sfx_kiste_auf_common` | UI/Meta | Kiste springt auf (Gewöhnlich) | – | Synth |
| `sfx_kiste_landen_rare` | UI/Meta | Kiste landet (Selten) | – | Synth |
| `sfx_kiste_auf_rare` | UI/Meta | Kiste springt auf (Selten) | – | Synth |
| `sfx_kiste_landen_epic` | UI/Meta | Kiste landet (Episch) | – | Synth |
| `sfx_kiste_auf_epic` | UI/Meta | Kiste springt auf (Episch) | – | Synth |
| `sfx_kiste_landen_legendary` | UI/Meta | Kiste landet (Legendär) | – | Synth |
| `sfx_kiste_auf_legendary` | UI/Meta | Kiste springt auf (Legendär) | – | Synth |
| `sfx_kiste_landen_mythic` | UI/Meta | Kiste landet (Mythisch) | – | Synth |
| `sfx_kiste_auf_mythic` | UI/Meta | Kiste springt auf (Mythisch) | – | Synth |
<!-- sfx-inv:end -->

## Musik und Soundeffekt-Packs (Stand)

<!-- audio-check:start -->
| Thema | Musik | SFX Kernspiel | SFX UI/Meta | Musik bereit | SFX bereit |
|---|---|---|---|---|---|
| zucker | fehlt | 0/19 | 0/28 | – | – |
| retro | fehlt | 0/19 | 0/28 | – | – |
| eis | fehlt | 0/19 | 0/28 | – | – |
| dschungel | fehlt | 0/19 | 0/28 | – | – |
| tiefsee | fehlt | 0/19 | 0/28 | – | – |
| sakura | fehlt | 0/19 | 0/28 | – | – |
| geister | fehlt | 0/19 | 0/28 | – | – |
| neon | fehlt | 0/19 | 0/28 | – | – |
| vulkan | fehlt | 0/19 | 0/28 | – | – |
| weltall | fehlt | 0/19 | 0/28 | – | – |
| gold | fehlt | 0/19 | 0/28 | – | – |
| mythos | fehlt | 0/19 | 0/28 | – | – |
<!-- audio-check:end -->
