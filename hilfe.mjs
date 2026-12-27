const APPS = [
  ["kirabridge", "KiraBridge"],
  ["threaddesk", "ThreadDesk"],
  ["4allpass", "4AllPass"],
  ["tollgate", "TollGate"],
  ["agent-authority", "Agent Authority"],
  ["kiros", "KirOS"],
];

const STATUS = {
  ok: ["✓", "Im Code belegt", "Der Knopf hat im Quellcode einen Handler mit der beschriebenen Wirkung."],
  bedingt: ["◐", "Nur unter Bedingung", "Der Knopf wirkt nur, wenn die genannte Bedingung erfüllt ist. Sonst ist er gesperrt oder wirkungslos."],
  nein: ["✕", "Nicht bedienbar", "Das Element ist sichtbar, aber im Code fest deaktiviert."],
  demo: ["◇", "Nur Demo-Daten", "Das Element arbeitet mit erfundenen Beispieldaten und sagt nichts über echte Vorgänge."],
};

const LAYERS = [
  ["Ebene 1 · Ort", "ort"],
  ["Ebene 2 · Du bedienst", "bedienung"],
  ["Ebene 3 · Ergebnis", "ergebnis"],
];

const motion = matchMedia("(prefers-reduced-motion: reduce)");
const cache = new Map();
const state = { app: "kirabridge", query: "", status: "alle" };

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function chip(status) {
  const [symbol, label, title] = STATUS[status] ?? STATUS.bedingt;
  const node = el("span", `help-chip help-chip-${status}`);
  node.title = title;
  node.append(el("span", "help-chip-symbol", symbol), document.createTextNode(` ${label}`));
  return node;
}

async function load(app) {
  if (!cache.has(app)) {
    cache.set(app, fetch(`hilfe/${app}.json`, { credentials: "omit" }).then(response => {
      if (!response.ok) throw new Error("Hilfe nicht verfügbar");
      return response.json();
    }));
  }
  return cache.get(app);
}

function haystack(entry) {
  return [entry.name, entry.zweck, entry.bedienung, entry.ergebnis, entry.hinweis, entry.beispiel, entry.tipp]
    .filter(Boolean).join(" ").toLocaleLowerCase("de");
}

function stage(entry) {
  const box = el("div", "help-stage");
  box.setAttribute("role", "group");
  box.setAttribute("aria-label", "Ablauf in drei Ebenen");
  const layers = LAYERS.map(([title, key], index) => {
    const layer = el("div", `help-layer help-layer-${index + 1}`);
    layer.append(el("strong", "", title), el("p", "", entry[key]));
    return layer;
  });
  box.append(...layers);
  const play = el("button", "help-play", "Ablauf zeigen");
  play.type = "button";
  let timers = [];
  const reset = () => { timers.forEach(clearTimeout); timers = []; };
  play.addEventListener("click", () => {
    reset();
    if (motion.matches) {
      layers.forEach(layer => layer.classList.add("is-on"));
      return;
    }
    layers.forEach(layer => layer.classList.remove("is-on"));
    layers.forEach((layer, index) => timers.push(setTimeout(() => layer.classList.add("is-on"), 120 + index * 700)));
  });
  layers.forEach(layer => layer.classList.add("is-on"));
  return [box, play];
}

function card(entry, open) {
  const details = el("details", `help-card help-card-${entry.status}`);
  details.open = open;
  const summary = el("summary");
  summary.append(el("span", "help-card-name", entry.name), chip(entry.status));
  details.append(summary);
  details.append(el("p", "help-purpose", entry.zweck));
  const [box, play] = stage(entry);
  details.append(box);
  if (entry.hinweis) {
    const note = el("p", "help-note");
    note.append(el("strong", "", entry.status === "nein" ? "Warum nicht: " : "Beachte: "), document.createTextNode(entry.hinweis));
    details.append(note);
  }
  if (entry.beispiel) {
    const example = el("p", "help-example");
    example.append(el("strong", "", "Beispiel: "), document.createTextNode(entry.beispiel));
    details.append(example);
  }
  if (entry.tipp) {
    const tip = el("p", "help-tip");
    tip.append(el("strong", "", "Tipp: "), document.createTextNode(entry.tipp));
    details.append(tip);
  }
  const foot = el("div", "help-foot");
  foot.append(play, el("small", "", `Beleg: ${entry.beleg}`));
  details.append(foot);
  return details;
}

function render(data) {
  const panel = document.getElementById("panel");
  const query = state.query.trim().toLocaleLowerCase("de");
  const all = data.gruppen.flatMap(group => group.eintraege);
  const counts = { alle: all.length };
  for (const key of Object.keys(STATUS)) counts[key] = all.filter(entry => entry.status === key).length;

  const head = el("div", "help-head");
  head.append(el("h2", "", data.name), el("p", "help-intro", data.kurz));
  const meta = el("p", "help-meta", `Stand der Prüfung: ${data.stand}`);
  head.append(meta);

  const tools = el("div", "help-tools");
  const label = el("label", "help-search");
  label.append(el("span", "", "Suchen"));
  const input = el("input");
  input.type = "search";
  input.value = state.query;
  input.placeholder = "Knopf oder Funktion …";
  input.addEventListener("input", () => {
    state.query = input.value;
    sync();
    render(data);
    const next = document.querySelector(".help-search input");
    next?.focus();
    next?.setSelectionRange(next.value.length, next.value.length);
  });
  label.append(input);
  tools.append(label);

  const filters = el("div", "help-filters");
  filters.setAttribute("role", "group");
  filters.setAttribute("aria-label", "Nach Status filtern");
  for (const key of ["alle", ...Object.keys(STATUS)]) {
    const button = el("button", "help-filter", key === "alle" ? `Alle (${counts.alle})` : `${STATUS[key][1]} (${counts[key]})`);
    button.type = "button";
    button.setAttribute("aria-pressed", String(state.status === key));
    if (!counts[key]) button.disabled = true;
    button.addEventListener("click", () => { state.status = key; sync(); render(data); });
    filters.append(button);
  }
  tools.append(filters);

  const legend = el("details", "help-legend");
  legend.append(el("summary", "", "Was bedeuten die Marken?"));
  const list = el("ul");
  for (const [symbol, name, text] of Object.values(STATUS)) {
    list.append(el("li", "", `${symbol} ${name}: ${text}`));
  }
  legend.append(list);

  panel.replaceChildren(head, tools, legend);

  let shown = 0;
  for (const group of data.gruppen) {
    const entries = group.eintraege.filter(entry =>
      (state.status === "alle" || entry.status === state.status) && (!query || haystack(entry).includes(query)));
    if (!entries.length) continue;
    shown += entries.length;
    const section = el("section", "help-group");
    section.append(el("h3", "", group.titel));
    for (const entry of entries) section.append(card(entry, Boolean(query) && entries.length <= 3));
    panel.append(section);
  }
  if (!shown) panel.append(el("p", "help-empty", "Kein Bedienelement passt zu Suche und Filter. Suchwort kürzen oder den Filter auf „Alle“ stellen."));

  const limits = el("section", "help-limits");
  limits.append(el("h3", "", "Grenzen dieser Hilfe"));
  const items = el("ul");
  for (const text of data.grenzen) items.append(el("li", "", text));
  limits.append(items);
  panel.append(limits);
}

function tabs() {
  const host = document.getElementById("app-tabs");
  host.replaceChildren(...APPS.map(([id, name]) => {
    const button = el("button", "help-tab", name);
    button.type = "button";
    button.setAttribute("role", "tab");
    button.setAttribute("aria-selected", String(id === state.app));
    button.tabIndex = id === state.app ? 0 : -1;
    button.addEventListener("click", () => select(id));
    button.addEventListener("keydown", event => {
      const index = APPS.findIndex(([value]) => value === state.app);
      const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
      if (!step) return;
      event.preventDefault();
      select(APPS[(index + step + APPS.length) % APPS.length][0], true);
    });
    return button;
  }));
}

function sync() {
  const url = new URL(location.href);
  url.searchParams.set("app", state.app);
  state.query ? url.searchParams.set("q", state.query) : url.searchParams.delete("q");
  state.status === "alle" ? url.searchParams.delete("status") : url.searchParams.set("status", state.status);
  history.replaceState(null, "", url);
}

async function select(app, focus = false) {
  state.app = app;
  state.status = "alle";
  state.query = "";
  tabs();
  if (focus) document.querySelector('.help-tab[aria-selected="true"]')?.focus();
  sync();
  const panel = document.getElementById("panel");
  try {
    render(await load(app));
  } catch {
    panel.replaceChildren(el("p", "help-empty", "Die Hilfe für diese App konnte nicht geladen werden. Öffne die Seite über einen Webserver (siehe README) und versuche es erneut."));
  }
}

const params = new URLSearchParams(location.search);
const requested = params.get("app");
if (APPS.some(([id]) => id === requested)) state.app = requested;
tabs();
state.query = params.get("q") ?? "";
state.status = Object.hasOwn(STATUS, params.get("status")) ? params.get("status") : "alle";
load(state.app).then(render, () => {
  document.getElementById("panel").replaceChildren(el("p", "help-empty", "Die Hilfe konnte nicht geladen werden. Öffne die Seite über einen Webserver (siehe README) und versuche es erneut."));
});
