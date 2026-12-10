// Golden case runner for the opposite engine.
// Report mode (default): prints a pass/fail table per category and exits 0.
// Strict mode (--strict): exits 1 if any case fails. Use after engine changes
// to catch regressions.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { flip } from "../src/core/engine.ts";
import { buildDictionary } from "../src/core/dictionary.ts";

const data = JSON.parse(readFileSync(new URL("./golden_cases.json", import.meta.url), "utf8"));
const strict = process.argv.includes("--strict");
const base = JSON.parse(readFileSync(new URL("../public/antonyms.json", import.meta.url), "utf8"));
const overrides = JSON.parse(readFileSync(new URL("../public/antonym_overrides.json", import.meta.url), "utf8"));
const extra = new URL("../public/antonym_wiktionary.json", import.meta.url);
const dictionary = buildDictionary(base, overrides, existsSync(extra) ? JSON.parse(readFileSync(extra, "utf8")) : undefined);

const failures = [];
const stats = new Map();
for (const { i, o, c } of data.cases) {
  let actual;
  try {
    const mode = c === "word-mode" ? "word" : "sentence";
    actual = flip(i, mode, dictionary).parts.map((part) => part.text).join("");
  } catch (error) {
    actual = `ERROR: ${error.message}`;
  }
  const ok = actual === o;
  const stat = stats.get(c) ?? { pass: 0, total: 0 };
  stat.total++;
  if (ok) stat.pass++;
  else stat.total && failures.push({ i, o, actual, c });
  stats.set(c, stat);
}

let pass = 0;
console.log("| Kategori | Lulus / total | Cocok persis |");
console.log("|---|---|---|");
for (const [c, stat] of [...stats].sort((a, b) => (a[1].pass / a[1].total) - (b[1].pass / b[1].total))) {
  console.log(`| ${c} | ${stat.pass}/${stat.total} | ${Math.round((100 * stat.pass) / stat.total)}% |`);
  pass += stat.pass;
}
console.log(`\nTOTAL: ${pass}/${data.cases.length} = ${Math.round((100 * pass) / data.cases.length)}%`);

if (process.argv.includes("--verbose") || strict) {
  for (const f of failures) {
    console.log(`\n[${f.c}] ${f.i}\n  expected: ${f.o}\n  actual:   ${f.actual}`);
  }
}
if (strict) assert.equal(failures.length, 0, `${failures.length} golden cases failed`);
