import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { EFFECTS, PROVIDERS } from "../anbieter-logos.mjs";

test("es gibt genau 20 Demos mit eindeutigen Kennungen und Namen", () => {
  assert.equal(PROVIDERS.length, 20);
  assert.equal(new Set(PROVIDERS.map(provider => provider.id)).size, 20);
  assert.equal(new Set(PROVIDERS.map(provider => provider.name)).size, 20);
});

test("jede Demo hat Formen und einen bekannten Effekt", () => {
  for (const provider of PROVIDERS) {
    assert.ok(provider.shapes.length >= 1, provider.id);
    assert.ok(EFFECTS.includes(provider.effect), provider.id);
    for (const shape of provider.shapes) {
      assert.ok(["path", "circle", "rect"].includes(shape.t), provider.id);
      if (shape.t === "path") assert.match(shape.d, /^M[\d\s.,MLCHVZ-]+$/);
    }
  }
});

test("alle Dateien der Anbieter-Demos zusammen bleiben unter 128 KB", () => {
  const files = ["anbieter.html", "anbieter.mjs", "anbieter-logos.mjs", "anbieter.css"];
  const bytes = files.reduce((sum, file) => sum + readFileSync(new URL(`../${file}`, import.meta.url)).length, 0);
  assert.ok(bytes < 128 * 1024, `${bytes} Bytes`);
});
