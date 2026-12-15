import assert from "node:assert/strict";
import test from "node:test";

import { GEFECHTE, GEFECHT_SCENES, LUFTKAEMPFE, ROBOTERKAEMPFE } from "../showbox-gefechte.mjs";
import { validateProject } from "../showbox.mjs";

test("there are 50 air battles and 50 robot battles with unique styles and bounded texts", () => {
  assert.equal(LUFTKAEMPFE.length, 50);
  assert.equal(ROBOTERKAEMPFE.length, 50);
  assert.equal(new Set(GEFECHTE.map(entry => entry.stil)).size, 100);
  for (const entry of GEFECHTE) {
    assert.equal(typeof GEFECHT_SCENES[entry.stil].draw, "function");
    assert.ok(entry.titel.length <= 72, entry.titel);
    assert.ok(entry.text.length <= 240, entry.text);
  }
});

test("battle styles are accepted as Showbox interludes", () => {
  const tips = ["a", "b", "c"].map(titel => ({ titel, text: "Tipp lesen." }));
  const pick = [LUFTKAEMPFE[0], ROBOTERKAEMPFE[49]];
  const demos = pick.map((entry, index) => ({ nach_tipp: index + 1, stil: entry.stil, titel: entry.titel, text: entry.text }));
  const project = { app: "kirabridge", seite: "links", kampagne: "k", version: "1.0", format: 1, dauer_ms: 3000, medien: {}, ebenen: [{ typ: "text", text: "x" }, null, null], tipps: tips, demos };
  assert.deepEqual(validateProject(project, project).demos, demos);
});
