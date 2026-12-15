import { createShowboxDemo } from "./showbox-demos.mjs";
import { ABLAEUFE, mischen } from "./showbox-ablaeufe.mjs";
import { DRAHT } from "./showbox-drahtgitter.mjs";
import { LUFTKAEMPFE, ROBOTERKAEMPFE } from "./showbox-gefechte.mjs";

const SLOT_MS = 6000;
const $ = id => document.getElementById(id);
const stage = $("stage"), title = $("title"), text = $("text"), count = $("count"), live = $("live");
const toggle = $("toggle"), motion = matchMedia("(prefers-reduced-motion: reduce)");

const randomUnit = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32;
const SETS = { alle: [...ABLAEUFE, ...DRAHT, ...LUFTKAEMPFE, ...ROBOTERKAEMPFE], ablaeufe: ABLAEUFE, draht: DRAHT, luft: LUFTKAEMPFE, arena: ROBOTERKAEMPFE };
let pool = SETS.alle;
let order = mischen(pool, randomUnit);
let index = 0, player, timer, paused = motion.matches;

function show() {
  const flow = order[index];
  clearTimeout(timer);
  player?.destroy();
  player = createShowboxDemo(document, flow.stil);
  stage.replaceChildren(player.element);
  title.textContent = `${flow.produkt}: ${flow.titel}`;
  text.textContent = flow.text;
  count.textContent = `${index + 1}/${order.length}`;
  live.textContent = `Demo ${index + 1} von ${order.length}. ${flow.produkt}: ${flow.titel}. ${flow.text}`;
  if (paused) player.pause(); else { player.play(); timer = setTimeout(() => step(1), SLOT_MS); }
}

function step(direction) {
  const next = index + direction;
  if (next >= order.length) { order = mischen(pool, randomUnit, order[index]); index = 0; }
  else index = next < 0 ? order.length - 1 : next;
  show();
}

function setPaused(value) {
  paused = value;
  toggle.textContent = paused ? "Abspielen" : "Pause";
  toggle.setAttribute("aria-pressed", String(paused));
  show();
}

$("next").addEventListener("click", () => step(1));
$("prev").addEventListener("click", () => step(-1));
document.querySelectorAll('input[name="reihe"]').forEach(radio => radio.addEventListener("change", () => { pool = SETS[radio.value]; order = mischen(pool, randomUnit); index = 0; show(); }));
$("shuffle").addEventListener("click", () => { order = mischen(pool, randomUnit, order[index]); index = 0; show(); });
toggle.addEventListener("click", () => setPaused(!paused));
document.addEventListener("keydown", event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest?.("button") && event.key === " ") return;
  if (event.key === "ArrowRight") step(1);
  else if (event.key === "ArrowLeft") step(-1);
  else if (event.key === " ") { event.preventDefault(); setPaused(!paused); }
});
motion.addEventListener("change", () => setPaused(motion.matches));
document.addEventListener("visibilitychange", () => { if (document.hidden) clearTimeout(timer); else if (!paused) show(); });
setPaused(paused);
