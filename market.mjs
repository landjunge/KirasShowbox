import { assignment, channels, embedCode, embedUrl, FEED } from "./catalog.mjs";
import { downloadPackage } from "./package.mjs";

const element = id => document.getElementById(id);
const catalog = element("catalog");
const host = element("market-player");
const embed = element("embed-code");
const embedPanel = element("embed-panel");
const embedToggle = element("show-embed");
const message = element("market-message");
const links = new Map();
let active;

for (const [slot, entry] of channels) {
  const link = document.createElement("a");
  link.href = `#${slot}`;
  const group = document.createElement("small");
  group.textContent = `${entry.product} · ${entry.seite}`;
  const name = document.createElement("strong");
  name.textContent = entry.title;
  link.append(group, name);
  links.set(slot, link);
  catalog.append(link);
}

function choose() {
  const requested = location.hash.slice(1);
  const slot = channels.has(requested) ? requested : "kirabridge-links";
  if (slot === active) return;
  active = slot;
  const entry = channels.get(slot);
  for (const [key, link] of links) {
    if (key === slot) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  }
  element("selected-name").textContent = entry.title;
  element("selected-app").textContent = `${entry.product} · ${entry.seite}`;
  element("open-preview").href = embedUrl(slot);
  element("target-link").href = `target.html?slot=${slot}`;
  embed.value = embedCode(slot);
  message.textContent = "";
  const frame = document.createElement("iframe");
  frame.title = `Vorschau: ${entry.title}`;
  frame.src = embedUrl(slot);
  host.replaceChildren(frame);
}

async function copy(value, success, fallback) {
  try {
    await navigator.clipboard.writeText(value);
    message.textContent = success;
  } catch {
    fallback();
  }
}

element("copy-link").addEventListener("click", () => {
  copy(embedUrl(active), "Link kopiert.", () => {
    element("open-preview").focus();
    message.textContent = "Den Link erhältst du über „Vorschau öffnen“.";
  });
});

embedToggle.addEventListener("click", () => {
  embedPanel.hidden = !embedPanel.hidden;
  embedToggle.setAttribute("aria-expanded", String(!embedPanel.hidden));
  if (!embedPanel.hidden) embed.focus();
});

element("copy-embed").addEventListener("click", () => {
  copy(embed.value, "Einbettcode kopiert.", () => {
    embed.select();
    message.textContent = "Der Einbettcode ist markiert und bereit zum Kopieren.";
  });
});

const download = element("download-zip");
download.addEventListener("click", async () => {
  download.disabled = true;
  try {
    await downloadPackage({ ...await assignment(active), baseUrl: FEED });
    message.textContent = "ZIP heruntergeladen.";
  } catch {
    message.textContent = "Das ZIP ist gerade nicht verfügbar.";
  } finally {
    download.disabled = false;
  }
});

window.addEventListener("hashchange", choose);
choose();
