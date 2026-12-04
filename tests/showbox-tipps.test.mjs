import assert from "node:assert/strict";
import test from "node:test";

import { validateProject } from "../showbox.mjs";

const project = {
  app: "kirabridge", seite: "links", kampagne: "erste-schritte", version: "1.0", format: 1,
  dauer_ms: 3000, medien: {}, ebenen: [{ typ: "text", text: "Cover" }, null, null],
};

test("a v1 project without tips keeps its existing behavior in every app", () => {
  for (const app of ["kirabridge", "threaddesk", "4allpass", "tollgate", "agent-authority", "kiros"]) {
    const ordinary = { ...project, app };
    const accepted = validateProject(ordinary, ordinary);
    assert.equal(Object.hasOwn(accepted, "tipps"), false);
    assert.equal(accepted.wiederholen, true);
    assert.equal(accepted.ebenen[0].end, project.dauer_ms);
  }
});

test("KiraBridge tips preserve literal text and count Unicode code points", () => {
  const title = "🧭".repeat(72);
  const text = "<b>Text</b>\n" + "🧭".repeat(228);
  const tips = [{ titel: title, text }];
  for (const seite of ["links", "rechts"]) {
    const value = { ...project, seite, tipps: tips };
    assert.deepEqual(validateProject(value, value).tipps, tips);
  }
  assert.equal(validateProject({ ...project, tipps: Array(8).fill(tips[0]) }, project).tipps.length, 8);
});

test("tip validation rejects incorrect apps, shape, length and blank strings", () => {
  const tip = { titel: "Title", text: "Text" };
  const invalid = [
    null, undefined, {}, [], Array(9).fill(tip), Array(1),
    [{ titel: "Title", text: "" }], [{ titel: " \n\t" , text: "Text" }],
    [{ titel: "Title", text: "🧭".repeat(241) }], [{ titel: "🧭".repeat(73), text: "Text" }],
    [{ titel: 1, text: "Text" }], [{ titel: "Title", text: { content: "Text" } }],
    [{ title: "Title", text: "Text" }], [{ ...tip, url: "https://example.test/" }],
  ];
  for (const tipps of invalid) {
    assert.throws(() => validateProject({ ...project, tipps }, project), /Invalid KiraBridge Showbox tips/);
  }
  for (const app of ["threaddesk", "4allpass", "tollgate", "agent-authority", "kiros"]) {
    const foreign = { ...project, app, tipps: [tip] };
    assert.throws(() => validateProject(foreign, foreign), /Invalid KiraBridge Showbox tips/);
  }
});
