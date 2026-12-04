import { mountShowbox } from "./showbox.mjs";
import { downloadPackage } from "./package.mjs";

const local = new URLSearchParams(location.search).get("source") === "zip";
const feed = "https://v2202608211799501333.goodsrv.de/showbox/v1/";
const current = document.querySelector("#current");
const input = document.querySelector("#zip");
const importResult = document.querySelector("#import-result");
const download = document.querySelector("#zip-download");
download.hidden = local;

const player = mountShowbox(document.querySelector("#preview"), {
  app: "kirabridge",
  seite: "links",
  baseUrl: local ? undefined : feed,
  onStatus({ displayed }) {
    current.textContent = displayed
      ? `${displayed.kampagne} · Version ${displayed.version}${displayed.veroeffentlichung
        ? ` · Veröffentlichung ${displayed.veroeffentlichung}` : ""}`
      : "";
  },
});

input.addEventListener("change", async () => {
  const file = input.files[0];
  if (!file) return;
  try {
    await player.importCampaign(file);
    importResult.textContent = "Kampagne importiert.";
  } catch {
    importResult.textContent = "Das ZIP konnte nicht geprüft oder importiert werden.";
  } finally {
    input.value = "";
  }
});

download.addEventListener("click", async () => {
  download.disabled = true;
  try {
    await downloadPackage({ app: "kirabridge", seite: "links", baseUrl: feed });
    importResult.textContent = "";
  } catch {
    importResult.textContent = "Das aktive Paket ist gerade nicht verfügbar.";
  } finally {
    download.disabled = false;
  }
});
