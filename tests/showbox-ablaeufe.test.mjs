import assert from "node:assert/strict";
import test from "node:test";

import { ABLAEUFE, ABLAUF_SCENES, mischen } from "../showbox-ablaeufe.mjs";
import { validateProject } from "../showbox.mjs";

test("there are 20 flows with unique ids, a scene each and short plain texts", () => {
  assert.equal(ABLAEUFE.length, 20);
  assert.equal(new Set(ABLAEUFE.map(flow => flow.id)).size, 20);
  for (const flow of ABLAEUFE) {
    assert.equal(typeof ABLAUF_SCENES[flow.stil].draw, "function");
    assert.ok([2, 3, 4].includes(flow.stationen.length));
    assert.ok(flow.titel.length <= 72 && flow.text.length <= 240);
  }
});

test("shuffle keeps every flow once per round and never repeats the previous one", () => {
  let seed = 7;
  const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  let previous;
  for (let round = 0; round < 200; round++) {
    const order = mischen(ABLAEUFE, random, previous);
    assert.equal(new Set(order).size, ABLAEUFE.length);
    assert.notEqual(order[0], previous);
    previous = order.at(-1);
  }
});

test("flow styles are accepted as Showbox interludes", () => {
  const tips = ["a", "b", "c"].map(titel => ({ titel, text: "Tipp lesen." }));
  const demos = [{ nach_tipp: 1, stil: ABLAEUFE[0].stil, titel: ABLAEUFE[0].titel, text: ABLAEUFE[0].text }];
  const project = { app: "kirabridge", seite: "links", kampagne: "k", version: "1.0", format: 1, dauer_ms: 3000, medien: {}, ebenen: [{ typ: "text", text: "x" }, null, null], tipps: tips, demos };
  assert.deepEqual(validateProject(project, project).demos, demos);
});
