// r653: a message from Winter mode is confirmed with a letter, everything else with the boarding pass; no server, no mail.
//   node --test test/*.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { passHtml, passText, isLetter, letterSubject } from "../mail-template.js";
import { leadList } from "../ops/leads.mjs";

const T = { ref: "CS1K7QZ", name: "Ana Ionescu", first: "Ana", email: "ana@example.com", phone: "+40 700 000 000", msg: "Un nume nou.\nȘi o etichetă.", date: "23 DEC 2026", flight: "CS 101",
  klass: "Indie Class", boarding: "In 1–3 months", biz: "Indie / local", when: "1 - 3 months", seat: "1A", gate: "9", terminal: "Coffee", lang: "ro", dreams: ["Branding"], stops: [["BRD", "Branding"]], utm: {} };

test("only a message from winter is a letter, and only for the visitor", () => {
  for (const world of [undefined, "stellar-dark", "stellar-light"]) { assert.equal(isLetter({ ...T, world }), false); assert.match(passHtml({ ...T, world }, "passenger"), /CARTE DE ÎMBARCARE/); }
  assert.doesNotMatch(passHtml({ ...T, world: "winter" }, "passenger"), /ÎMBARCARE|CROMATIC AIR/);
  assert.match(passHtml({ ...T, world: "winter" }, "studio"), /BOARDING PASS[\s\S]*CS1K7QZ/);
});
test("the letter keeps the facts, in both languages, in HTML and in plain text", () => {
  for (const lang of ["ro", "en"]) for (const f of [passHtml, passText]) {
    const m = f({ ...T, lang, world: "winter" }, "passenger");
    for (const x of [T.ref, T.name, T.email, T.phone, "Un nume nou.", "Branding", "Strada Olari 9", "hi@cromaticstudios.com", "+40 728 978 068", lang === "ro" ? "într-o zi lucrătoare" : "within one working day", lang === "ro" ? "23 dec 2026" : "23 Dec 2026"]) assert.ok(m.includes(x), `${lang} ${f.name}: ${x}`);
  }
  assert.equal(letterSubject({ ...T, world: "winter" }), "Scrisoarea ta către Cromatic Studios · CS1K7QZ");
});
test("the letter escapes every word of the visitor", () => {
  const x = `<img src=x onerror="a('1')">&`, m = passHtml({ ...T, ref: x, name: x, first: x, email: x, phone: x, msg: x, date: x, biz: x, when: x, dreams: [x], world: "winter" }, "passenger");
  assert.ok(!m.includes("<img"));
});
test("the leads list shows only the known worlds, and older leads without one", () => {
  const line = (o) => JSON.stringify({ at: "2026-12-23T10:00:00Z", email: "ana@example.com", ...o });
  const l = leadList([line({ ref: "A" }), line({ ref: "B", world: "winter", name_link: 1 }), line({ ref: "C", world: "<b>", name_link: "Ana" })].join("\n"));
  assert.deepEqual(l.map((r) => [r.world, r.nameLink]), [["", false], ["winter", true], ["", false]]);
});
