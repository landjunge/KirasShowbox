import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { FILMS, FILM_MS, filmsFor, findHelp, validNews } from "../showbox-family.mjs";
import { ABLAUF_SCENES } from "../showbox-ablaeufe.mjs";
import { DRAHT_SCENES } from "../showbox-drahtgitter.mjs";
import { GEFECHT_SCENES } from "../showbox-gefechte.mjs";

const SCENES = { ...ABLAUF_SCENES, ...DRAHT_SCENES, ...GEFECHT_SCENES };

const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url)));

test("alle 173 Filme sind dabei und wechseln im Minutenabstand", () => {
  assert.equal(FILMS.length, 173);
  assert.equal(FILM_MS, 60_000);
});

test("jede App zeigt die allgemeinen Filme und nur ihre eigenen", () => {
  const apps = {
    kirabridge: "KiraBridge", threaddesk: "ThreadDesk", "4allpass": "4AllPass",
    tollgate: "TollGate", "agent-authority": "Agent Authority", kiros: "KirOS",
  };
  const general = FILMS.filter(film => !Object.values(apps).includes(film.produkt));
  assert.equal(general.length, 152);
  for (const [app, name] of Object.entries(apps)) {
    const own = FILMS.filter(film => film.produkt === name);
    assert.ok(own.length, `${name} hat eigene Filme`);
    assert.deepEqual(new Set(filmsFor(app)), new Set([...general, ...own]), name);
  }
});

test("kein Film zeichnet mit ungültigen Koordinaten", () => {
  const bad = new Set();
  let film;
  const target = { measureText: text => ({ width: String(text).length * 11 }) };
  const gradient = { addColorStop() {} };
  const ctx = new Proxy(target, {
    get: (object, key) => key in object ? object[key] : (...values) => {
      if (values.some(value => typeof value === "number" && !Number.isFinite(value))) bad.add(film.id);
      return gradient;
    },
    set: (object, key, value) => {
      if (/NaN|undefined/.test(String(value))) bad.add(film.id);
      object[key] = value;
      return true;
    },
  });
  for (film of FILMS) for (const time of [0.3, 0.9]) SCENES[film.stil].draw(ctx, time);
  assert.deepEqual([...bad], []);
});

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
  const extra = [{ name: "Neu → Anlegen" }, { name: "Whiteboard öffnen / schließen", knoepfe: ["Whiteboard schließen"] }];
  assert.equal(findHelp(extra, ["Neu n", "Neu"]), extra[0]);
  assert.equal(findHelp(extra, ["Whiteboard schließen"]), extra[1]);
});
