# KirasShowbox

**Deutsch** · [English](README.en.md)

Der vollständige Übergabe- und Pflegebericht steht in
[`docs/SHOWBOX-BETRIEBSBERICHT.md`](docs/SHOWBOX-BETRIEBSBERICHT.md). Er beschreibt
Paketformat, Serverpfade, Agentenrollen, Veröffentlichung, Rücksprung und
Abnahme.

Webvorschau, Kampagnen-Download und Einbettung für die Showboxes der
KiraBridge Family. Der kostenlose Market ist erreichbar unter
[showbox.netzwerkpunkt.de](https://showbox.netzwerkpunkt.de/).

Showbox verwendet dasselbe Projektpaket wie die Apps der KiraBridge Family.
Im ZIP liegen `projekt.json` und die Originaldateien unter `medien/`. Die
Projektdatei nennt die relative Datei, ihre Bytezahl und die SHA-256-Prüfsumme.
In der Auslieferung wird das entpackte Paket auf einen festen Versionspfad
gelegt. Eine neu gestaltete Version erhält einen neuen Pfad.

<!-- family-discovery-v1 -->
## Einstieg

**Zeig Inhalte als Webvorschau und bette sie auf einer anderen Seite ein.**

Showbox ist wie ein kleiner Webplayer für Inhalte aus der Family: Du kannst ein vorbereitetes Paket im Browser ansehen, teilen oder auf einer eigenen Seite einbetten. Wer selbst hostet, kann die angezeigte Fassung austauschen, ohne den Einbettungslink jedes Mal zu ändern.

Den Webplayer und das lokale Beispiel kannst du separat ausprobieren. Die Einbindung in weitere Oberflächen der Family ist noch in Entwicklung.

[KiraBridge Family: Übersicht](https://github.com/landjunge/KiraBridge#the-kirabridge-family)

**Mitmachen:** [Offene Aufgaben und Fehler ansehen](https://github.com/landjunge/KirasShowbox/issues).

**Erste Aufgaben zum Mitmachen:** [Erste Webvorschau prüfen](https://github.com/landjunge/KirasShowbox/issues/1) · [Lokales Beispiel prüfen](https://github.com/landjunge/KirasShowbox/issues/2).

## Das Beispiel lokal starten

Starte im Verzeichnis dieses Repositories einen lokalen Webserver.

```sh
python3 story_host.py
```

- [Family-Story](http://127.0.0.1:8000/family.html) mit neun Kapiteln und synchroner Wiedergabe. [Inhalte, Tests und Freigabe](docs/FAMILY-STORY.md).
- [Showbox-Market](http://127.0.0.1:8000/) mit Vorschau und Kampagnen-Download.
- [Lokales Beispiel](http://127.0.0.1:8000/embed.html?slot=kirabridge-links&source=example)
  mit Projekt und Medien aus `example/`.
- [ZIP-Import](http://127.0.0.1:8000/preview.html?source=zip) zum Abspielen eines Kampagnenpakets.
  Wähle die App und Seite des Pakets im Feld „Kanal“. Die Vorschau spielt
  die geprüften Originaldateien direkt aus dem ZIP ab.
- [Zielgrößen-Renderer](http://127.0.0.1:8000/target.html) mit lokalem Beispiel und HTML-Export.

## Das Paket auf den eigenen Webserver legen

1. Stelle die Dateien aus diesem Repository über HTTPS bereit. Verwende den MIME-Typ
   `text/javascript` für `.mjs`. Statische Dateien und eine HTTPS-Adresse
   reichen für die Wiedergabe.
2. Entpacke dein ZIP unter
   `example/kirabridge/links/pakete/<kampagne>/<version>/`. Die Namen im Pfad,
   die Projekt-ID, die Version und der Kanal in der Projektdatei müssen
   zusammenpassen.
3. Berechne SHA-256 über die unveränderten Bytes der Projektdatei. Aktualisiere
   die Felder `kampagne`, `version`, `paket` und `sha256` in
   `example/kirabridge/links/current.json` entsprechend. Stelle zuerst das
   vollständige Paket bereit. Ersetze den Zeiger atomar und erhöhe
   `veroeffentlichung`. Verwende bei mehreren Herausgebern eine gemeinsame
   Sperre für den Vergleich der aktiven Nummer und den Austausch des Zeigers.
4. Liefere den Zeiger `current.json` und die Zuordnung `embeds.json` ohne
   Browsercache aus. Bei Apache mit `mod_headers` übernimmt das die
   mitgelieferte `.htaccess`. Vollständig geprüfte Versionspfade dürfen dauerhaft
   gecacht werden. Lies Projekt und Medien vor dem Aktivieren über HTTPS
   zurück. Bei anderem Ursprung, an dem ausschließlich öffentliche Pakete
   liegen, müssen diese GET-Abrufe über CORS erlaubt sein.

Die folgende Version muss in ein neues Paketverzeichnis. Beim Rücksprung zeige
mit einer höheren Veröffentlichungsnummer wieder auf den alten Versionspfad.
Das Modul übernimmt Projekte erst nach vollständiger Prüfung und spielt die
letzte gültige Fassung bei einem Abruffehler weiter.

## Einen stabilen Einbettcode verwenden

Im Market kopierst du unter „Zu meiner Webseite hinzufügen“ einen Link mit
einer dauerhaften `slot`-Kennung. Der iFrame enthält keine Kampagnen-Version.
Lasse diese Kennung und den Link unverändert. Ändere das aktive Projekt über
`current.json` oder ordne der Kennung auf dem Server in `embeds.json` eine
andere gültige Kombination aus App und Seite zu. Prüfe den Zielkanal
vorher und ersetze die Zuordnungsdatei im selben Verzeichnis atomar.
Die Einbettung übernimmt die Zuordnung beim nächsten Abruf. Ein defekter neuer Abruf lässt die zuletzt
geprüfte Darstellung sichtbar. Wenn der Browser die Speicherung in einem
fremden iFrame einschränkt, gilt der Cache für die Dauer der offenen Einbettung.

Für das beigefügte Selbsthosting-Beispiel:

```html
<iframe src="http://127.0.0.1:8000/embed.html?slot=kirabridge-links&amp;source=example"
        title="Showbox" width="420" height="468" loading="lazy"
        style="border:0;max-width:100%"></iframe>
```

Auf einer öffentlichen Webseite verwende die HTTPS-Adresse deines Webservers.
Erlaube das Einbetten von `embed.html` in der Serverkonfiguration für die
gewünschten Webseiten. Stabile Kennungen werden beim Veröffentlichen
beibehalten. Die Zuordnungsdatei verwaltest du auf dem Server.

## In einer Zielgröße neu rendern

`target.html` berechnet Layout, Textumbruch und deklarative SVG-Elemente für
die eingegebene Breite und Höhe. Das Rastermaterial bleibt bytegleich in der
Zielfassung. Der Bericht weist eine Vergrößerung der Originalpixel aus. Der
Market verlinkt den Zielgrößen-Renderer für die ausgewählte Kampagne. Mit
„Beispielpaket“ siehst du die Umbruch- und SVG-Funktionen auch offline.
Das [Format der deklarativen Geometrie](TARGET-SIZE.md) beschreibt die
Projektfelder und den Inhalt der exportierten HTML-Zielfassung.

## Lizenz

Die [Netzwerkpunkt Personal Use License 1.0](LICENSE) gilt wie bei den übrigen
Tools der KiraBridge Family.
