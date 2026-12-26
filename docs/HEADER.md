# Versionszeile der Webanwendung

Market, Programm und Demos verwenden denselben Header für den vorhandenen Produktlink. Bei einer veröffentlichten App-Version liefert das Deployment ein Meta-Element mit `name="application-version"` und der tatsächlichen Versionsnummer in `content`. Angaben zur Version einer Kampagne gelten nur für das jeweilige Medienpaket.

Ohne Produktversion zeigt die zweite Zeile eine als **Build** bezeichnete Kennung. Sie stammt aus dem SHA-256 der sortierten HTML-, CSS- und MJS-Dateien im Website-Stamm, ausgenommen die erzeugte Kennung selbst. Nach einer Änderung des Webprogramms und nach der Integration paralleler Zweige die Kennung mit `node scripts/header-build.mjs` erneuern. Mit `node scripts/header-build.mjs --check` vor der Auslieferung verifizieren. Die Dateien `family-header.css`, `family-header.mjs` und `showbox-build.mjs` zusammen mit den Seiten ausliefern.
