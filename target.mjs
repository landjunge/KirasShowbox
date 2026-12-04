import { activePackage, makeZip } from "./package.mjs";
import { readCampaignZip } from "./showbox.mjs";
import { renderTarget, staticTargetHTML, targetSize } from "./target-render.mjs";
import { assignment, channels, FEED } from "./catalog.mjs";

const example = new URL("examples/showbox/v1/", location.href).href;
const defaultSlot = "kirabridge-links";
const requested = new URLSearchParams(location.search).get("slot");
const slot = channels.has(requested) ? requested : defaultSlot;
const form = document.getElementById("target-form");
const source = document.getElementById("target-source");
const zip = document.getElementById("target-zip");
const zipLabel = document.getElementById("target-zip-label");
const width = document.getElementById("target-width");
const height = document.getElementById("target-height");
const render = document.getElementById("target-render");
const download = document.getElementById("target-download");
const status = document.getElementById("target-status");
const figure = document.getElementById("target-result");
const notes = document.getElementById("target-notes");
const frame = document.getElementById("target-frame");
let preview;
let active;
let downloading = false;

function fitViewport() {
  if (!preview) return;
  const { width, height } = preview.report;
  const scale = Math.min(1, figure.clientWidth / width, 640 / height);
  frame.style.width = width * scale + "px";
  frame.style.height = height * scale + "px";
  frame.style.setProperty("--target-scale", String(scale));
}
new ResizeObserver(fitViewport).observe(figure);

function displayReport(report) {
  const values = [];
  if (report.media.length && !report.wrapping) {
    values.push("In Bildern eingebrannter Text kann nicht neu umbrechen. Änderbare Textebenen werden für die Zielgröße umbrochen.");
  }
  for (const media of report.media) {
    const { width, height } = media.source;
    const filename = media.path.split("/").at(-1);
    const dimensions = media.drawn.width + " × " + media.drawn.height + " px";
    let line = filename + " · Original " + width + " × " + height + " px, Darstellung " + dimensions + ".";
    if (media.upscaled) line += " Die Darstellung vergrößert die Originalpixel.";
    values.push(line);
  }
  if (!report.textFits) values.push("Der Text passt bei der kleinsten Schriftgröße nicht vollständig in die Zielfläche.");
  notes.replaceChildren(...values.map(text => {
    const item = document.createElement("li");
    item.textContent = text;
    return item;
  }));
}

source.addEventListener("change", () => { zipLabel.hidden = source.value !== "zip"; });

async function selectedPackage() {
  const channel = source.value === "example" ? channels.get(defaultSlot) : await assignment(slot);
  if (source.value === "zip") {
    const archive = zip.files[0];
    if (!archive) throw new Error("Wähle zuerst ein Kampagnen-ZIP.");
    const campaign = await readCampaignZip(archive, channel.app, channel.seite);
    return { campaign, archive };
  }
  const campaign = await activePackage({ ...channel, baseUrl: source.value === "example" ? example : FEED });
  return { campaign };
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  if (render.disabled) return;
  render.disabled = true;
  download.disabled = true;
  status.textContent = "Paket wird geprüft und für die Zielgröße gerendert …";
  let pending;
  try {
    const size = targetSize(width.valueAsNumber, height.valueAsNumber);
    const candidate = await selectedPackage();
    pending = await renderTarget(document, candidate.campaign, size);
    frame.replaceChildren(pending.scene);
    figure.hidden = false;
    pending.fitText();
    preview?.dispose();
    preview = pending;
    active = candidate;
    displayReport(preview.report);
    fitViewport();
    status.textContent = candidate.campaign.pointer.kampagne + " · " + size.width + " × " + size.height + " px";
  } catch (error) {
    if (pending) {
      pending.dispose();
      if (preview) frame.replaceChildren(preview.scene);
      else figure.hidden = true;
    }
    status.textContent = "Die Zielfassung konnte nicht erstellt werden. " + error.message;
  } finally {
    render.disabled = false;
    download.disabled = !preview || downloading;
  }
});

download.addEventListener("click", async () => {
  if (!preview || downloading || render.disabled) return;
  downloading = true;
  download.disabled = true;
  render.disabled = true;
  const prior = status.textContent;
  try {
    const current = preview;
    const { campaign, archive } = active;
    const response = await fetch(new URL("target-scene.css", location.href));
    if (!response.ok) throw new Error("Die Stildatei ist nicht erreichbar.");
    const encode = text => new TextEncoder().encode(text);
    const assets = Object.entries(campaign.files);
    const files = [
      ["index.html", encode(staticTargetHTML(document, current))],
      ["scene.css", await response.arrayBuffer()],
      ["zielgroesse.json", encode(JSON.stringify(current.report, null, 2) + "\n")],
      ...assets,
      archive ? ["quelle.zip", await archive.arrayBuffer()] : ["projekt.json", campaign.projectBytes],
    ];
    const url = URL.createObjectURL(makeZip(files));
    const link = document.createElement("a");
    link.href = url;
    link.download = campaign.pointer.kampagne + "-" + current.report.width + "x" + current.report.height + ".zip";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 15_000);
    status.textContent = prior;
  } catch {
    status.textContent = "Die Zielfassung konnte nicht als ZIP gespeichert werden.";
  } finally {
    downloading = false;
    render.disabled = false;
    download.disabled = false;
  }
});

window.addEventListener("pagehide", event => { if (!event.persisted) preview?.dispose(); });
