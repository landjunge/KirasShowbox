const SVG = "http://www.w3.org/2000/svg";
const COLOUR = /^#[0-9a-f]{6}$/i;
const MIN = 160;
const MAX = 4096;
const MAX_PIXELS = 12_000_000;
const THEME = { hintergrund: "#15151c", schriftfarbe: "#f7f5ff" };
const bounded = (value, min, max) => Number.isFinite(value) && value >= min && value <= max;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const record = value => Boolean(value && typeof value === "object" && !Array.isArray(value));

function requireValue(value, problem) {
  if (!value) throw new Error(problem);
}

export function targetSize(width, height) {
  requireValue(Number.isInteger(width) && Number.isInteger(height)
    && bounded(width, MIN, MAX) && bounded(height, MIN, MAX)
    && width * height <= MAX_PIXELS, "Wähle ganze Maße zwischen 160 und 4.096 Pixeln und höchstens 12 Megapixel.");
  return { width, height };
}

function colour(value) {
  requireValue(typeof value === "string" && value.length === 7 && COLOUR.test(value), "Die Zielfarben müssen als #RRGGBB angegeben sein.");
  return value;
}

function shape(value) {
  requireValue(record(value), "Ungültige Zielgeometrie.");
  if (value.typ === "rechteck") {
    const { x, y, breite, hoehe, rundung = 0 } = value;
    requireValue(bounded(x, 0, 100) && bounded(y, 0, 100)
      && bounded(breite, 1, 100 - x) && bounded(hoehe, 1, 100 - y)
      && bounded(rundung, 0, 25), "Ungültiges Rechteck für die Zielgröße.");
    return { kind: "rect", x, y, width: breite, height: hoehe, radius: rundung, colour: colour(value.farbe) };
  }
  if (value.typ === "kreis") {
    const { x, y, radius } = value;
    requireValue(bounded(x, 0, 100) && bounded(y, 0, 100)
      && bounded(radius, 1, Math.min(x, 100 - x, y, 100 - y)), "Ungültiger Kreis für die Zielgröße.");
    return { kind: "circle", x, y, radius, colour: colour(value.farbe) };
  }
  if (value.typ === "linie") {
    const { x1, y1, x2, y2, strich = 1 } = value;
    requireValue([x1, y1, x2, y2].every(item => bounded(item, 0, 100))
      && bounded(strich, 0.1, 5), "Ungültige Linie für die Zielgröße.");
    return { kind: "line", x1, y1, x2, y2, stroke: strich, colour: colour(value.farbe) };
  }
  throw new Error("Die Zielgeometrie unterstützt Rechtecke, Kreise und Linien.");
}

function layoutSource(project) {
  const value = project.ziel_layout;
  if (value === undefined) return { ...THEME, declared: false, shapes: [], threshold: 1.24 };
  requireValue(record(value) && value.version === 1, "Das angehängte Ziellayout ist ungültig oder wird noch nicht unterstützt.");
  const { geometrie = [], hintergrund = THEME.hintergrund, schriftfarbe = THEME.schriftfarbe,
    wechsel_ab = 1.24 } = value;
  requireValue(Array.isArray(geometrie) && geometrie.length <= 24
    && bounded(wechsel_ab, 1, 2.5), "Ungültige Vorgaben für die Anordnung der Zielgröße.");
  return { declared: true, shapes: geometrie.map(shape), threshold: wechsel_ab,
    hintergrund: colour(hintergrund), schriftfarbe: colour(schriftfarbe) };
}

function computeAreas(width, height, layout, hasMedia, hasText) {
  const padding = hasText ? clamp(Math.round(Math.min(width, height) * 0.065), 10, 64) : 0;
  const inner = { x: padding, y: padding, width: width - 2 * padding, height: height - 2 * padding };
  if (!hasMedia || !hasText) return hasMedia ? { mode: "media", media: inner } : { mode: "text", text: inner };
  const gap = Math.max(8, Math.round(padding * 0.7));
  if (width / height >= layout.threshold) {
    const mediaWidth = Math.round((inner.width - gap) * 0.53);
    return {
      mode: "split",
      media: { ...inner, width: mediaWidth },
      text: { ...inner, x: inner.x + mediaWidth + gap, width: inner.width - gap - mediaWidth },
    };
  }
  const mediaHeight = Math.round((inner.height - gap) * 0.52);
  return {
    mode: "stack",
    media: { ...inner, height: mediaHeight },
    text: { ...inner, y: inner.y + mediaHeight + gap, height: inner.height - gap - mediaHeight },
  };
}

function applyArea(element, area) {
  Object.assign(element.style, {
    left: area.x + "px", top: area.y + "px", width: area.width + "px", height: area.height + "px",
  });
}

function svgElement(document, tag, attributes) {
  const element = document.createElementNS(SVG, tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, String(value));
  return element;
}

function geometry(document, layout, { width, height }) {
  const svg = svgElement(document, "svg", { viewBox: "0 0 " + width + " " + height,
    width, height, "aria-hidden": "true", class: "target-geometry" });
  const x = value => width * value / 100;
  const y = value => height * value / 100;
  const radial = value => Math.min(x(value), y(value));

  for (const item of layout.shapes) {
    if (item.kind === "rect") {
      svg.append(svgElement(document, "rect", { x: x(item.x), y: y(item.y), width: x(item.width),
        height: y(item.height), rx: radial(item.radius), fill: item.colour }));
    } else if (item.kind === "circle") {
      svg.append(svgElement(document, "circle", { cx: x(item.x), cy: y(item.y), r: radial(item.radius), fill: item.colour }));
    } else {
      svg.append(svgElement(document, "line", { x1: x(item.x1), y1: y(item.y1), x2: x(item.x2), y2: y(item.y2),
        stroke: item.colour, "stroke-width": radial(item.stroke), "stroke-linecap": "round" }));
    }
  }
  return svg;
}

function loaded(element, video) {
  return new Promise((resolve, reject) => {
    const event = video ? "loadedmetadata" : "load";
    const ready = () => complete(null);
    const failed = () => complete(new Error("Ein Medium konnte für die Zielfassung nicht geöffnet werden."));
    const timer = setTimeout(failed, 8000);
    function complete(error) {
      clearTimeout(timer);
      element.removeEventListener(event, ready);
      element.removeEventListener("error", failed);
      if (error) reject(error);
      else resolve();
    }
    element.addEventListener(event, ready, { once: true });
    element.addEventListener("error", failed, { once: true });
  });
}

function resolution(layer, element, area, video) {
  const width = video ? element.videoWidth : element.naturalWidth;
  const height = video ? element.videoHeight : element.naturalHeight;
  requireValue(width > 0 && height > 0, "Die Auflösung eines Originals konnte nicht ermittelt werden.");
  const scale = Math.min(area.width / width, area.height / height);
  const drawn = { width: Math.round(width * scale), height: Math.round(height * scale) };
  return { path: layer.medium, source: { width, height }, drawn,
    upscaled: drawn.width > width || drawn.height > height };
}

function fitCopy(panel, area) {
  const limit = clamp(Math.round(Math.min(area.width * 0.10, area.height * 0.36)), 12, 144);
  let min = 12;
  let max = limit;
  let chosen = min;
  let fits = false;
  while (min <= max) {
    const size = Math.floor((max + min) / 2);
    panel.style.setProperty("--target-font", size + "px");
    if (panel.scrollHeight <= panel.clientHeight && panel.scrollWidth <= panel.clientWidth) {
      chosen = size;
      fits = true;
      min = size + 1;
    } else {
      max = size - 1;
    }
  }
  panel.style.setProperty("--target-font", chosen + "px");
  return fits;
}

export async function renderTarget(document, campaign, requested) {
  const { width, height } = targetSize(requested.width, requested.height);
  const layout = layoutSource(campaign.project);
  const layers = campaign.project.ebenen.filter(Boolean);
  const pictures = layers.filter(layer => layer.medium);
  const captions = layers.filter(layer => layer.typ === "text");
  const areas = computeAreas(width, height, layout, pictures.length > 0, captions.length > 0);
  const scene = document.createElement("section");
  scene.className = "target-scene";
  scene.dataset.layout = areas.mode;
  scene.style.width = width + "px";
  scene.style.height = height + "px";
  scene.style.setProperty("--target-background", layout.hintergrund);
  scene.style.setProperty("--target-text-colour", layout.schriftfarbe);
  scene.setAttribute("aria-label", "Zielfassung " + width + " × " + height + " Pixel");
  if (layout.shapes.length) scene.append(geometry(document, layout, { width, height }));

  const media = document.createElement("div");
  const copy = document.createElement("div");
  const sources = new Map();
  media.className = "target-media";
  copy.className = "target-copy";
  let resolutions = [];
  if (areas.media) {
    applyArea(media, areas.media);
    scene.append(media);
  }
  if (areas.text) {
    applyArea(copy, areas.text);
    for (const layer of captions) {
      const text = document.createElement("p");
      text.textContent = layer.text;
      copy.append(text);
    }
    scene.append(copy);
  }

  function dispose() {
    for (const video of media.querySelectorAll("video")) {
      video.pause();
      video.removeAttribute("src");
      video.load();
    }
    for (const url of sources.values()) URL.revokeObjectURL(url);
    sources.clear();
  }

  try {
    resolutions = await Promise.all(pictures.map(async layer => {
      const video = layer.typ === "video";
      if (!sources.has(layer.medium)) {
        const bytes = campaign.files[layer.medium];
        requireValue(bytes, "Ein geprüftes Originalmedium fehlt.");
        sources.set(layer.medium, URL.createObjectURL(new Blob([bytes], { type: video ? "video/mp4" : "image/png" })));
      }
      const node = document.createElement(video ? "video" : "img");
      node.dataset.original = layer.medium;
      if (video) {
        node.preload = "metadata";
        node.playsInline = true;
        node.controls = true;
      } else {
        node.alt = "";
      }
      media.append(node);
      const ready = loaded(node, video);
      node.src = sources.get(layer.medium);
      await ready;
      return resolution(layer, node, areas.media, video);
    }));
  } catch (error) {
    dispose();
    throw error;
  }

  return {
    scene, dispose,
    report: { width, height, layout: areas.mode, areas, source: campaign.pointer,
      geometry: layout.shapes.length, wrapping: captions.length > 0, sourceLayout: layout.declared,
      media: resolutions, textFits: true },
    fitText() {
      if (!areas.text) return true;
      this.report.textFits = fitCopy(copy, areas.text);
      return this.report.textFits;
    },
  };
}

export function staticTargetHTML(document, preview) {
  const result = preview.scene.cloneNode(true);
  for (const element of result.querySelectorAll("[data-original]")) element.src = element.dataset.original;
  const template = document.implementation.createHTMLDocument("Showbox · Zielfassung");
  template.documentElement.lang = "de";
  const meta = template.createElement("meta");
  meta.setAttribute("charset", "utf-8");
  const stylesheet = template.createElement("link");
  stylesheet.rel = "stylesheet";
  stylesheet.href = "scene.css";
  template.head.prepend(meta);
  template.head.append(stylesheet);
  template.body.className = "target-export";
  template.body.append(result);
  return "<!doctype html>\n" + template.documentElement.outerHTML;
}
