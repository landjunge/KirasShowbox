# Showbox für eine Zielgröße rendern

Die Standalone-Seite target.html öffnet das aktive Kampagnenpaket von
KiraBridge links, ein lokales Beispiel oder ein ausgewähltes Kampagnen-ZIP.
Für eine Zielfassung Breite und Höhe eingeben und **Für Zielgröße neu rendern**
wählen. Die Eingaben gelten in Pixeln. Die Seite passt die angezeigte Vorschau
an den verfügbaren Platz an und zeigt die tatsächlich berechneten Maße.

## Lokal ausprobieren

Im Verzeichnis dieses Repositories ausführen.

    python3 -m http.server 8246 --bind 127.0.0.1

Unter <http://127.0.0.1:8246/target.html> **Beispielpaket** wählen. Mit
1280 × 720 px erscheinen Bild und Text nebeneinander. Mit 360 × 680 px
stehen sie untereinander und derselbe Text bricht für die neue Breite um.
SVG-Rechteck, SVG-Kreis und SVG-Linie werden für die jeweiligen Maße neu
berechnet.

**Zielfassung als ZIP** speichert eine eigenständige HTML-Datei mit CSS,
Auflösungsbericht und den geprüften Originaldateien. Das ausgepackte
index.html lässt sich im Browser öffnen. Die Darstellung hält die
berechneten Maße. Der Bericht enthält die Originalauflösung jedes Bildes
oder Videos und die Auflösung, die es innerhalb des Zielbereichs nach
Erhalt des Seitenverhältnisses tatsächlich einnimmt. Eine Vergrößerung
vorhandener Pixel wird ausgewiesen. Videos sind mit eigener
Wiedergabesteuerung eingebunden. Für die zeitgesteuerte Kampagnenwiedergabe
mit Blenden ist die reguläre Showbox-Vorschau verfügbar.

Bei serverbasierten Quellen enthält der Export die geprüfte projekt.json
unverändert. Bei einem importierten Kampagnen-ZIP enthält er die
ursprüngliche Archivdatei als quelle.zip sowie die einzelnen Originalmedien.
Das Zielfassungs-ZIP ist eine HTML-Ausgabe. Für einen Kampagnenimport das
ursprüngliche Kampagnen-ZIP verwenden.

## Deklarative Quelldaten

Normale V1-Projekte lassen sich direkt rendern. Die Zielfassung setzt
gespeicherte Textebenen als Text. Ein bereits in ein Bild gerasterter Text
bleibt Teil der Originaldatei. Das lokale Beispiel nutzt zusätzlich
ziel_layout als optionales Feld in projekt.json. Das Paket wird mit Format 1
gelesen, der bestehende Player spielt weiterhin die regulären Ebenen ab.
Der Publisher prüft das optionale Ziellayout vor dem Bereitstellen.
Ein veröffentlichtes oder als ZIP heruntergeladenes Projekt enthält
dieselben Layoutdaten in `projekt.json`.

Unterstützt werden version mit Wert 1, hintergrund und schriftfarbe als
sechsstellige Hex-Farben mit führendem Doppelkreuz, wechsel_ab als
Mindest-Seitenverhältnis für Nebeneinander-Anordnung von 1 bis 2,5 und bis
zu 24 Formen unter geometrie. Die Koordinaten beziehen sich auf Prozentwerte
der Zielbreite und Zielhöhe.

| Typ | Felder |
| --- | --- |
| rechteck | x, y, breite, hoehe, farbe, optional rundung |
| kreis | x und y für den Mittelpunkt, radius und farbe |
| linie | x1, y1, x2 und y2 für die Endpunkte, farbe, optional strich |

Rundung, Radius und Strichstärke beziehen
sich auf die kürzere Seite. Aus diesen Werten erzeugt der Renderer die
entsprechenden SVG-Elemente. Andere Formtypen und SVG-Markup werden
als Quelldaten abgelehnt.
