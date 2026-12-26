import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { FILMS, findHelp, validNews } from "../showbox-family.mjs";

const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url)));

test("alle 170 Filme sind dabei", () => assert.equal(FILMS.length, 170));

test("Family-News sind gültig", () => assert.ok(validNews(read("../family-news.json"))));

test("fremde Quellen werden abgelehnt", () => {
  assert.equal(validNews({ meldungen: [{ datum: "2026-12-26", produkt: "x", titel: "x", text: "x", quelle: "javascript:alert(1)" }] }), false);
});

test("jede App hat Hilfeeinträge", () => {
  for (const file of readdirSync(new URL("../hilfe/", import.meta.url))) {
    assert.ok(read(`../hilfe/${file}`).gruppen.flatMap(g => g.eintraege).length, file);
  }
});

test("Aktivhilfe trifft Teilnamen, aber nichts Beliebiges", () => {
  const entries = [{ name: "Threads · Suche" }, { name: "DE / EN" }];
  assert.equal(findHelp(entries, ["Suche"]), entries[0]);
  assert.equal(findHelp(entries, [null, "en"]), entries[1]);
  assert.equal(findHelp(entries, ["Speichern", ""]), null);
});
