import { PROVIDERS } from "./anbieter-logos.mjs";

const SVG = "http://www.w3.org/2000/svg";
const motion = matchMedia("(prefers-reduced-motion: reduce)");

function svg(tag, attrs = {}) {
  const node = document.createElementNS(SVG, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  return node;
}

function shape(spec) {
  let node;
  if (spec.t === "circle") node = svg("circle", { cx: spec.cx, cy: spec.cy, r: spec.r });
  else if (spec.t === "rect") node = svg("rect", { x: spec.x, y: spec.y, width: spec.w, height: spec.h, rx: spec.rx });
  else node = svg("path", { d: spec.d });
  node.setAttribute("pathLength", "1");
  if (spec.rotate) node.setAttribute("transform", `rotate(${spec.rotate} 50 50)`);
  return node;
}

// Drei Ebenen: 1 Gitter-Hintergrund, 2 Zeichen, 3 Glanz.
function mark(provider) {
  const root = svg("svg", { viewBox: "0 0 100 100", role: "img", "aria-label": `${provider.name}, vereinfachte Nachzeichnung` });
  const back = svg("g", { class: "layer-back" });
  for (let i = 10; i < 100; i += 20) {
    back.append(svg("line", { x1: i, y1: 0, x2: i, y2: 100 }), svg("line", { x1: 0, y1: i, x2: 100, y2: i }));
  }
  const body = svg("g", { class: "layer-mark" });
  for (const spec of provider.shapes) body.append(shape(spec));
  const gloss = svg("g", { class: "layer-gloss" });
  gloss.append(svg("rect", { x: -40, y: 0, width: 24, height: 100 }));
  root.append(back, body, gloss);
  return root;
}

function tile(provider, index) {
  const card = document.createElement("article");
  card.className = `tile effect-${provider.effect}`;
  card.style.setProperty("--hue", String(provider.hue));
  const stage = document.createElement("div");
  stage.className = "tile-stage";
  stage.append(mark(provider));
  const title = document.createElement("h2");
  title.textContent = `${index + 1}. ${provider.name}`;
  const effect = document.createElement("p");
  effect.textContent = `Effekt: ${provider.effect}`;
  const replay = document.createElement("button");
  replay.type = "button";
  replay.textContent = "Neu abspielen";
  replay.setAttribute("aria-label", `${provider.name}: Demo neu abspielen`);
  replay.addEventListener("click", () => {
    card.classList.remove("is-playing");
    void card.offsetWidth;
    card.classList.add("is-playing");
  });
  card.append(stage, title, effect, replay);
  if (!motion.matches) card.classList.add("is-playing");
  return card;
}

document.getElementById("grid").replaceChildren(...PROVIDERS.map(tile));
document.getElementById("count").textContent = `${PROVIDERS.length} Demos`;
if (motion.matches) document.getElementById("motion").hidden = false;
