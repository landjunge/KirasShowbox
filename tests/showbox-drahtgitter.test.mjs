import assert from "node:assert/strict";
import test from "node:test";

import { DRAHT, DRAHT_SCENES } from "../showbox-drahtgitter.mjs";
import { validateProject } from "../showbox.mjs";

test("there are 50 wireframe scenes with unique ids, styles and bounded texts", () => {
  assert.equal(DRAHT.length, 50);
  assert.equal(new Set(DRAHT.map(scene => scene.stil)).size, 50);
  for (const scene of DRAHT) {
    assert.equal(typeof DRAHT_SCENES[scene.stil].draw, "function");
    assert.ok(scene.titel.length <= 72 && scene.text.length <= 240);
  }
});

test("wireframe styles are accepted as Showbox interludes", () => {
  const tips = ["a", "b", "c"].map(titel => ({ titel, text: "Tipp lesen." }));
  const demos = [{ nach_tipp: 2, stil: DRAHT[49].stil, titel: DRAHT[49].titel, text: DRAHT[49].text }];
  const project = { app: "kirabridge", seite: "links", kampagne: "k", version: "1.0", format: 1, dauer_ms: 3000, medien: {}, ebenen: [{ typ: "text", text: "x" }, null, null], tipps: tips, demos };
  assert.deepEqual(validateProject(project, project).demos, demos);
});
