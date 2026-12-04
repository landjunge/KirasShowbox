# Showbox-Betriebs- und Übergabebericht

Stand: 04.12.2026  
Projekt: `KirasShowbox`  
Öffentliche Adresse: <https://showbox.netzwerkpunkt.de/>  
Lizenz: Netzwerkpunkt Personal Use License 1.0

## Zweck

Die Showbox ist gleichzeitig Vorschau, interaktive Hilfe und kleines
Programmformat für die KiraBridge Family. Sie kann eine Szene als Kampagne
abspielen, Tipps zu Kira/Tib und den Apps zeigen, Grafikdemos (Comic,
Partikel, Lichtspur) vorführen und ein Projekt als ZIP für Download oder
Selbsthosting ausgeben. Die sechs Apps haben jeweils einen eigenen Kanal für
`links` und `rechts`. Ein Kanal besitzt eigene Medien und eigene Gestaltung.

Die Webshow enthält außerdem optionale, voneinander getrennte Gimmicks:

- Uhr mit lokaler Browserzeit
- lokaler MP3-Player ohne Upload und ohne automatischen Start
- Wetter für Berlin über Open-Meteo mit Zeitstempel und letztem gültigem Wert
- datierte KI-News mit Quellen, keine ungeprüfte Live-News-Automatik

Die Gimmicks dürfen die reguläre KiraBridge-Oberfläche nicht verändern.

## Aktueller Stand

- Repository: `landjunge/KirasShowbox`, Branch `main`
- geprüfter Showbox-Stand: Commit `73255a7267d3048b4815e4c3cfb0c669a36d0d5ef`
- Domain und Market laufen statisch unter `showbox.netzwerkpunkt.de`
- öffentliche Vorschau, stabile Embed-Links, ZIP-Download und Zielgrößen-Renderer
  sind vorhanden
- die beiden aktiven KiraBridge-Kanäle sind versioniert veröffentlicht;
  weitere App-Kanäle bleiben getrennt und werden erst nach eigener Abnahme
  aktiviert
- die signierte native KiraBridge-Erweiterung ist vorbereitet. Eine Installation
  darf nur in einem ausdrücklich freigegebenen Wartungsfenster erfolgen, weil
  sie den laufenden Bridge-Prozess kurz neu startet

## Verbindliche Struktur

Im Git-Repository liegen Webcode und Beispielmaterial. Produktionspakete liegen
nicht im Git-Arbeitsbaum, sondern auf dem Server in unveränderlichen
Versionspfaden.

```text
KirasShowbox/
├── index.html                 Market mit Vorschau, Link, Embedcode, ZIP
├── programm.html              TV-artige Programmübersicht
├── embed.html                 stabiler Einbett-Player
├── preview.html               ZIP-Import und Kanalwahl
├── target.html                Rendern auf Breite/Höhe
├── projekt.json               nur in einem Kampagnenpaket
├── medien/                    nur in einem Kampagnenpaket, Originaldateien
├── example/                   lokales Beispielpaket
├── tests/                     Player- und Importtests
├── docs/                      Betriebs- und Formatdokumentation
├── embeds.json                stabile Slot-Zuordnung
└── LICENSE                    gemeinsame Lizenz
```

Serverseitig gilt:

```text
/srv/Showbox/
├── public/                    statischer Market und Player
├── apps/<app>/<seite>/
│   ├── pakete/<kampagne>/<version>/projekt.json
│   ├── pakete/<kampagne>/<version>/medien/...
│   └── current.json           atomarer Aktivzeiger
├── intern/betrieb/            Validatoren, Logs und Übergabeprotokolle
└── backups/                   nur geprüfte Sicherungen
```

`<app>` ist einer von `kirabridge`, `threaddesk`, `4allpass`, `tollgate`,
`agent-authority` oder `kiros`. `<seite>` ist ausschließlich `links` oder
`rechts`. Keine App darf in den Pfad einer anderen App schreiben.

Qwen und DeepSeek müssen ihre lokalen Arbeitskopien ebenfalls trennen. Der
Worker-Ordner ist nur Arbeitsraum, nie Produktionsquelle:

```text
~/.config/kirabridge/workers/qwen/       # Qwen-Arbeitskopie
~/.config/kirabridge/workers/deepseek/   # DeepSeek-Arbeitskopie
```

Jeder Agent arbeitet in einem eigenen Git-Worktree oder Branch. Gemeinsame
Dateien werden nur über Commit, Review und Merge verändert. Niemals aus einem
Worker direkt nach `/srv/Showbox` kopieren.

## Paketformat

Jedes Kampagnenpaket enthält mindestens:

```text
projekt.json
medien/<originaldatei>
```

`projekt.json` enthält App, Seite, Kampagne, Version, Szenen, relative
Medienpfade und SHA-256-Prüfsummen. Medien bleiben unverändert. Layout, Text
und deklarative SVG-Geometrie werden aus dem Projekt neu berechnet. Fotos und
Videos werden nicht still hochskaliert. Bei zu kleiner Originalauflösung zeigt
der Zielgrößen-Renderer einen deutlichen Warnhinweis.

Die Zielgröße wird immer als Breite und Höhe angegeben. Das Layout entscheidet
abhängig vom Seitenverhältnis zwischen Neben- und Untereinander-Anordnung,
bricht Text neu um und berechnet SVG-Koordinaten neu. Ein Export enthält die
geprüfte Projektdatei, die Originalmedien und den Auflösungsbericht.

## Veröffentlichung und Rücksprung

1. Neues Paket in einem neuen Versionspfad vollständig hochladen.
2. `projekt.json`, jede Mediendatei und alle Prüfsummen validieren.
3. Paket über HTTPS zurücklesen und einen unabhängigen Browser-Test ausführen.
4. `current.json` erst danach atomar ersetzen und die Veröffentlichungsnummer
   erhöhen.
5. Den aktiven Zeiger erneut lesen und Version, SHA-256 und Kanal dokumentieren.

Bei Fehlern bleibt der zuletzt gültige Stand aktiv. Für einen Rücksprung wird
`current.json` mit einer höheren Veröffentlichungsnummer auf den alten,
unveränderten Versionspfad gesetzt. Alte geprüfte Pakete werden nicht
überschrieben oder gelöscht.

Stabile Einbettcodes enthalten nur eine Slot-ID, zum Beispiel
`kirabridge-links`. Der einmal kopierte Embedcode bleibt unverändert. Der
Server darf später in `embeds.json` oder über den Kanalzeiger ein anderes
gültiges Projekt zuordnen. Ein defekter Abruf darf die zuletzt sichtbare
Fassung nicht verdrängen.

## So wird die Showbox benutzt

- Market öffnen und eine App sowie `links` oder `rechts` auswählen.
- Vorschau starten und mit den vorhandenen Pfeilen durch Szene und Tipps gehen.
- Programmseite für die TV-artige Abfolge aus Vorspann, Tipp und Grafikdemo
  verwenden.
- `Zu meiner Webseite hinzufügen` öffnet den stabilen Embedcode.
- `ZIP herunterladen` erzeugt das geprüfte Paketformat für Selbsthosting.
- `preview.html?source=zip` importiert ein lokales ZIP ohne Serveränderung.
- `target.html` rendert dieselbe Szene auf eine konkrete Breite und Höhe.
- MP3 nur über die lokale Dateiauswahl laden. Es gibt keinen Upload und keinen
  Autostart.

Für Selbsthosting wird HTTPS, `text/javascript` für `.mjs`, CORS für öffentliche
Paketabrufe und die mitgelieferte Cache-Regel benötigt. Versionspfade dürfen
lang gecacht werden, `current.json` und `embeds.json` nicht.

## Pflege durch andere Agenten

Vor jeder Änderung muss der Agent:

1. den aktuellen Git-Commit und den aktiven `current.json`-Zeiger lesen,
2. die betroffene App und Seite eindeutig benennen,
3. einen eigenen Branch/Worktree verwenden,
4. bestehende Buttons, IDs, Slot-Namen und das KiraBridge-Shell-Layout als
   unveränderliche Schnittstelle behandeln,
5. Tests und einen manuellen Browser-Sichttest ausführen,
6. einen kurzen Übergabebericht mit Version, Ergebnis und Rücksprungziel
   hinterlassen.

Qwen darf besonders redaktionelle Tipps, Szenenbeschreibungen und
Programmfolgen pflegen. DeepSeek darf insbesondere Validatoren, Import- und
Synchronisationsprüfungen sowie technische Dokumentation pflegen. Diese Rollen
sind Vorschläge, keine Berechtigung zum Überschreiben des jeweils anderen
Arbeitsbereichs. Beide Agenten müssen dieselben Paket- und Pfadregeln nutzen.

Nicht erlaubt sind direkte Änderungen an KiraBridge-AppKit/Tauri-UI,
Navigation, globalen Buttons, Plesk-Domainverwaltung, DNS oder fremden
Showbox-Kanälen ohne eigenen Auftrag. Ein native Update wird nur nach
Wartungsfreigabe und Sichtprüfung des laufenden Prozesses ausgeführt.

## Abnahme vor jeder Veröffentlichung

- Projektdatei parsebar, Version und Kanal passend zum Pfad
- alle Medien vorhanden, unverändert und SHA-256 korrekt
- keine Pfade außerhalb des Pakets, keine Skript-Injektion, keine fremden
  Netzwerkabrufe in einer Szene
- Preview, Embed, ZIP-Import und Zielgrößen-Renderer funktionieren
- Pfeile, Play/Sound und vorhandene Bedienelemente bleiben an derselben Stelle
- Desktop und Web zeigen dieselbe Szene
- automatische Synchronisierung übernimmt einen gültigen neuen Zeiger
- fehlerhaftes Paket, Netzwerkfehler und Rücksprung zeigen den letzten gültigen
  Stand
- reduzierte Bewegung bleibt nutzbar; Grafikdemos funktionieren offline
- mindestens Chromium und WebKit geprüft, bei Medien zusätzlich Pause und
  Kanalwechsel
- öffentlicher Abruflink, Commit, Version, Prüfsummen und nächster Schritt
  dokumentiert

## Entscheidungsprotokoll

- Showbox bleibt ein eigenständiger Arbeitsbereich. KiraBridge-UI und andere
  Apps werden nicht umgebaut.
- Gemeinsames Paketformat mit `projekt.json` und `medien/` ist verbindlich.
- Versionierte, unveränderliche Pakete plus `current.json` ermöglichen sicheren
  Sync und Rücksprung.
- Einbettcodes bleiben stabil; nur die Serverzuordnung wechselt.
- Originalmedien bleiben Originalmedien. Zielgrößen werden deklarativ neu
  berechnet, zu kleine Auflösungen werden gemeldet.
- Uhr, MP3, Wetter und KI-News sind optionale Showbox-Gimmicks und dürfen den
  Offline-Kernplayer nicht blockieren.
- Grafikdemos werden klein, reproduzierbar und offline-fähig ausgeliefert.
- Öffentliche Quellen werden bei Wetter und News sichtbar verlinkt und mit
  Zeitstempel versehen.

## Übergabeprotokoll

Bei jeder Übergabe mindestens diese Angaben ergänzen:

```text
App / Seite:
Kampagne / Version:
Git-Commit:
Projekt-SHA256:
Aktivierter current.json-Zeiger:
Geprüfte Abrufadresse:
Browser- und Importtests:
Rücksprungziel:
Geändert:
Nächster Schritt:
```

Damit kann jeder freigegebene Agent den Betrieb übernehmen, ohne lokale
Annahmen, versteckte Dateien oder den Zustand der KiraBridge-Oberfläche zu
benötigen.
