# Family-Story · neun Kapitel

Die [gemeinsame Vorschau](../family.html) beginnt bei KiraBridge. Die Kapitelwahl oben wechselt im selben Fenster. Jeder Host kann auch direkt mit dem eigenen Kapitel anfangen. Die deutsche Fassung umfasst 26 eingebaute Folgen und neun zusätzliche Folgen im Prüfstand.

![KiraBridge mit synchroner Frage und Antwort](story/kirabridge.png)

## Bedienung

Ein Lichtpuls übergibt die Frage an die Gegenseite. Die nächste Frage wechselt die Richtung. Bei nur einer offenen Seite stehen beide Texte untereinander. Bei reduzierter Bewegung erscheinen beide sofort und die Uhr startet pausiert. In der Themenauswahl stehen beispielsweise Protokoll sichern, App-Karten und Webseiten, Team oder Einzelmodus und Social Media mit Freigabe. Die neun Striche markieren die Kapitelposition. Die schmale Fortschrittsanzeige gehört zur laufenden Frage.

- Vor und Zurück wechseln die Frage. Stopp setzt die Folge zurück. Pause behält die Position.
- Next Show wechselt die ganze Folge. Shuffle wählt eine andere Folge zufällig und erhält die Reihenfolge ihrer Fragen.
- Autoplay aus hält die letzte Antwort fest. Bei linearer automatischer Einführung kehren die Kampagnenhosts nach der letzten Folge zu den bisherigen Filmen zurück.
- Die Einführung erklärt Arbeitsschritte. Sie ruft keine Fachaktion auf, erteilt keine Rechte und veröffentlicht keine Beiträge.

## Fortsetzung

Jede App besitzt eine lokale Zeitleiste mit Produkt, Folge, Frage, Zeit und Schalterzuständen. Über BroadcastChannel, lokale Speicherereignisse und Ereignisse im selben Fenster gleichen die Seiten ihre Revision ab. Die linke Seite entscheidet den automatischen Übergang, bei Einzelansicht die verbliebene Seite. Das Ende der Einführung markiert das Folgekapitel. Nur ein neuer Marker startet eine Fortsetzung.

Die Mac-Hosts verwenden pro Benutzer Dateien in `~/Library/Application Support/KirasShowbox/`. Jede Datei enthält nur einen zufälligen oder zeitbasierten Wechselwert. Die nativen Handler akzeptieren keine frei wählbaren Pfade, Programme oder Nutzdaten. Der lokale BlockDesign-Server und `python3 story_host.py` bedienen denselben Übergang über einen gleichursprünglichen POST. Eine statisch veröffentlichte Webseite und ein separates iPad haben keinen Zugriff auf die Mac-Dateien. Die reine Webvorschau teilt ihren Fortschritt innerhalb desselben Browserursprungs. Es gibt keinen automatischen Fokuswechsel.

## Neue Inhalte veröffentlichen

1. Im Repository unter `stories/<Produkt>/de.json` eine Folge mit eigener ID, Titel, positiver Version und vollständigen Paaren ergänzen. Das [Beispiel Echo](../stories/kirabridge/de.json) zeigt das Format. Die andere unterstützte Sprachkennung ist en. Der eingebaute Erzähltext ist deutsch.
2. Erhöhe die Paketversion und bei geänderten Folgen die jeweilige Showversion. Führe `node --test tests/*.test.mjs` aus. Prüfe Inhalt, Produkt und Sprache vor der Freigabe. Nur der kontrollierte Hauptbranch main dient als Veröffentlichungsquelle. Der Client vertraut diesem GitHub-Pfad über HTTPS. Eine separate Signaturprüfung findet nicht statt.
3. Der sichtbare Player prüft beim Öffnen, nach Wiederverbindung und stündlich. Das Größenlimit beträgt 64 KiB. Nur deklarative Textpaare sind zulässig. Keine externen Medien, HTML, Skripte oder frei wählbaren URLs. Die Grafik entsteht im installierten Player. Bei ungültigen oder unerreichbaren Paketen bleibt die geprüfte Fassung im lokalen Webspeicher verfügbar, sofern der Host diesen erhält. Die eingebauten Folgen sind immer dabei. 4AllPass verwendet den begrenzten lokalen Relay.
4. Eine neue Player-Version erfordert eine Host-Integration. Weitere freigegebene Textfolgen benötigen dann keinen neuen Produktbuild.

## Prüfnachweis vom 27.12.2026

Die Bilder stammen aus der gemeinsamen Browserprüfung. Weitere Kapitel zeigen [ThreadDesk](story/threaddesk.png), [KirOS](story/kiros.png), [TollGate](story/tollgate.png), [4AllPass](story/4allpass.png), [Agent Authority](story/agent-authority.png), [BlockDesign](story/blockdesign.png), [Kira Audio MIDI Studio](story/kams.png) und [KirasShowbox](story/kirasshowbox.png).

- 21 Node-Tests bestanden. Der [Playwright-Test](../tests/story_browser.py) nutzt eine temporäre Kopie mit dem [festen GitHub-Prüfstand](https://github.com/landjunge/KirasShowbox/tree/11572715dbadcc23ea808fd133c9d99dfda4ea59/stories). Chromium und WebKit haben neun Pakete geladen und die Antworten angezeigt. Für 4AllPass verwendet die Vorschau einen isolierten lokalen Relay. Der echte Relay wurde separat mit Testantworten geprüft. Echo blieb nach simuliertem Netzausfall verfügbar.
- Mit `python3 offline_preview.py Family-Story.html` entsteht eine eigenständige Vorschau. Die lokale Prüfung hat alle neun Kapitel ohne Netzwechsel bedient. Die Zeitprüfung wechselte nach der siebten KiraBridge-Frage synchron zu Protokoll sichern, hielt mit deaktiviertem Autoplay am Ende und öffnete die Fortsetzung bei manueller ThreadDesk-Auswahl.
- KiraBridge und KirOS verwenden vier Panelrouten. Browserprüfung bei 292 Pixeln je Seite, native Tab-, Richtlinien- und WKWebView-Tests bestanden. ThreadDesk bestand den Browsertest mit zwei sichtbaren Seiten und anschließender Kampagnenprüfung. TollGate bestand zehn Workspace-Tests. Agent Authority bestand zehn native Showbox-Tests einschließlich eines Paartests in zwei WKWebViews.
- 4AllPass bestand die Typprüfung, drei Relay-Tests und zwei Browserprüfungen einschließlich der Rückkehr zur Detailansicht im Testtresor. Rust-Prüfungen für ThreadDesk und 4AllPass liefen mit lokalen Testressourcen. Der Start der produktiven Sidecars war kein Testgegenstand.
- BlockDesign und der lokale Market zeigten die richtige Folge und lasen und schrieben Kapitelmarker in einem isolierten Benutzerverzeichnis. Die Studio-App wurde für macOS und iOS-Simulator ohne Signierung gebaut. 185 Core-Tests bestanden. Die eingebettete HTML-Ansicht wurde separat geprüft. Es gab keinen Gerätetest.
- Die installierte Produktfamilie, eine vollständige Übergabekette zwischen neun installierten Apps und eine produktive Feedfreigabe sind offen. Die Folgebranches bleiben getrennt von den vorhandenen Showbox-PRs.
