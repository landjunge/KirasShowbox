import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { validPack } from "../family-story.mjs";

const root = new URL("../stories/",import.meta.url);
const apps = readdirSync(root);
const load = path => JSON.parse(readFileSync(new URL(path,root)));
test("all released pairs match their product, language and size",()=>{
  assert.equal(apps.length,9);
  for(const app of apps){
    for(const file of readdirSync(new URL(app+"/",root))){
      assert.match(file,/^(de|en)\.json$/);
      const path=app+"/"+file;
      assert.ok(readFileSync(new URL(path,root)).length<=65536);
      const pack=load(path);
      for(const other of apps) assert.equal(validPack(pack,other,file.slice(0,2)),other===app);
    }
  }
});
test("reject executable, ambiguous, incomplete and oversized input",()=>{
  const base=load("kirabridge/de.json");
  assert.equal(validPack(base,"kirabridge","en"),false);
  for(const mutate of [
    p=>p.version=0, p=>p.schema=2, p=>p.shows[0].id="intro",
    p=>p.shows.push(p.shows[0]), p=>p.shows[0].pairs[0].pop(),
    p=>p.shows[0].pairs[0][1]="<img onerror=alert()>", p=>p.shows[0].src="https://invalid/",
    p=>p.shows[0].pairs[0][0]="x".repeat(86),p=>p.shows[0].pairs[0][1]="\u202eabc"
  ]){
    const pack=structuredClone(base);
    mutate(pack);
    assert.ok(!validPack(pack,"kirabridge","de"));
  }
});
