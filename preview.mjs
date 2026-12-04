import { channels, FEED } from "./catalog.mjs";
import { downloadPackage } from "./package.mjs";
import { mountShowbox } from "./showbox.mjs";

const parameters = new URLSearchParams(location.search);
const local = parameters.get("source") === "zip";
const host = document.querySelector("#preview");
const channel = document.querySelector("#preview-channel");
const current = document.querySelector("#current");
const input = document.querySelector("#zip");
const importResult = document.querySelector("#import-result");
const download = document.querySelector("#zip-download");
let player;

for (const [slot, entry] of channels) {
  channel.add(new Option(`${entry.product} · ${entry.seite}`, slot));
}

const requested = parameters.get("slot");
channel.value = channels.has(requested) ? requested : "kirabridge-links";
download.hidden = local;

function openChannel() {
  player?.destroy();
  current.textContent = "";
  importResult.textContent = "";
  const { app, seite } = channels.get(channel.value);
  player = mountShowbox(host, {
    app,
    seite,
    baseUrl: local ? undefined : FEED,
    onStatus({ displayed }) {
      current.textContent = displayed
        ? `${displayed.kampagne} · Version ${displayed.version}${displayed.veroeffentlichung
          ? ` · Veröffentlichung ${displayed.veroeffentlichung}` : ""}`
        : "";
    },
  });
}

function setBusy(disabled) {
  for (const control of [channel, input, download]) control.disabled = disabled;
}

channel.addEventListener("change", openChannel);
openChannel();

input.addEventListener("change", async () => {
  const file = input.files[0];
  if (!file) return;
  setBusy(true);
  try {
    await player.importCampaign(file);
    importResult.textContent = "Kampagne importiert.";
  } catch {
    importResult.textContent = "Das ZIP konnte für den gewählten Kanal nicht importiert werden.";
  } finally {
    input.value = "";
    setBusy(false);
  }
});

download.addEventListener("click", async () => {
  setBusy(true);
  const { app, seite } = channels.get(channel.value);
  try {
    await downloadPackage({ app, seite, baseUrl: FEED });
    importResult.textContent = "";
  } catch {
    importResult.textContent = "Das aktive Paket ist gerade nicht verfügbar.";
  } finally {
    setBusy(false);
  }
});
