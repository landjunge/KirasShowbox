import { mountShowbox } from "./showbox.mjs";
import { assignment, channelFor, FEED } from "./catalog.mjs";

const root = document.querySelector("#embedded-player");
const notice = document.querySelector("#embed-notice");
const slot = new URLSearchParams(location.search).get("slot") || "kirabridge-links";
const storageKey = `showbox.embed.${slot}`;
const local = new URLSearchParams(location.search).get("source") === "example";
const baseUrl = local ? new URL("example/", location.href).href : FEED;
const restricted = window !== window.top && typeof document.hasStorageAccess === "function"
  && !await document.hasStorageAccess().catch(() => false);
let active, pending, reading = false;

function memoryStorage() {
  let state = {};
  return {
    async read() { return state; },
    async accept(campaign) { return state = { active: campaign }; },
    async select(selection) { return state = { ...state, selection }; },
    close() {},
  };
}

function publish(entry) {
  const key = `${entry.app}/${entry.seite}`;
  if (active?.key === key) {
    clearPending();
    return;
  }
  if (pending?.key === key) return;
  clearPending();
  const element = document.createElement("div");
  element.hidden = true;
  root.append(element);
  const next = { key, element };
  pending = next;
  next.player = mountShowbox(element, {
    ...entry,
    baseUrl,
    storage: local || restricted ? memoryStorage() : undefined,
    onStatus({ state, displayed }) {
      if (pending !== next || !displayed || !["ready", "stale"].includes(state)) return;
      active?.player.destroy();
      active?.element.remove();
      clearTimeout(next.timer);
      active = next;
      pending = undefined;
      element.hidden = false;
      notice.hidden = true;
      if (!local) {
        try { localStorage.setItem(storageKey, JSON.stringify(entry)); } catch {}
      }
    },
  });
  next.timer = setTimeout(() => {
    if (pending !== next) return;
    clearPending();
    if (!active) notice.textContent = "Die Showbox ist gerade nicht verfügbar.";
  }, 20_000);
}

function clearPending() {
  if (!pending) return;
  clearTimeout(pending.timer);
  pending.player.destroy();
  pending.element.remove();
  pending = undefined;
}

async function checkMapping() {
  if (reading) return;
  reading = true;
  try {
    publish(await assignment(slot));
  } catch {
    if (!active && !pending) notice.textContent = "Diese Showbox ist gerade nicht verfügbar.";
  } finally {
    reading = false;
  }
}

if (/^[a-z0-9][a-z0-9-]{0,80}$/.test(slot)) {
  if (local && slot === "kirabridge-links") {
    publish(channelFor("kirabridge", "links"));
  } else {
    try {
      const cached = JSON.parse(localStorage.getItem(storageKey));
      const checked = cached && channelFor(cached.app, cached.seite);
      if (checked) publish(checked);
    } catch {}
    checkMapping();
    setInterval(checkMapping, 30_000);
    addEventListener("online", checkMapping);
  }
} else {
  notice.textContent = "Diese Showbox-Adresse ist ungültig.";
}
