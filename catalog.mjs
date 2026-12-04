export const FEED = "https://v2202608211799501333.goodsrv.de/showbox/v1/";

const apps = [
  ["kirabridge", "KiraBridge", "Agent auswählen", "Antwort zuordnen"],
  ["threaddesk", "ThreadDesk", "Notiz festhalten", "Den Plan wiederfinden"],
  ["4allpass", "4AllPass", "Tresor öffnen", "Browser-Import"],
  ["tollgate", "TollGate", "Budget prüfen", "Nutzung nachsehen"],
  ["agent-authority", "Agent Authority", "Aktion nachvollziehen", "Beleg wiederfinden"],
  ["kiros", "KirOS", "Sitzung starten", "Modell auswählen"],
];

export const channels = new Map(apps.flatMap(([app, product, left, right]) =>
  [["links", left], ["rechts", right]].map(([seite, title]) =>
    [`${app}-${seite}`, { app, seite, product, title }])));

export function channelFor(app, seite) {
  return channels.get(`${app}-${seite}`);
}

export async function assignment(slot) {
  const response = await fetch("./embeds.json", { cache: "no-store", credentials: "omit" });
  if (!response.ok) throw new Error("Showbox assignment unavailable");
  const map = await response.json();
  const entry = map && Object.hasOwn(map, slot) ? map[slot] : undefined;
  const channel = entry && channelFor(entry.app, entry.seite);
  if (!channel) throw new Error("Unknown Showbox assignment");
  return channel;
}

export function embedUrl(slot) {
  const url = new URL("embed.html", location.href);
  url.searchParams.set("slot", slot);
  return url.href;
}

export function embedCode(slot) {
  return `<iframe src="${embedUrl(slot)}" title="Showbox" width="420" height="468" loading="lazy" style="border:0;max-width:100%"></iframe>`;
}
