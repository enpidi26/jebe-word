// Holdout runner — report-only quality measurement.
// These cases were authored AFTER the grammar/form fixes were finished and the
// engine was not tuned on them. Unlike golden/hard checks this is not a
// pass/fail gate: it measures generalization on unseen inputs. Run:
//   node tests/holdout.check.js            (report)
//   node tests/holdout.check.js --strict   (exit 1 on mismatches, for CI later)
// A `null` target means the input must stay unchanged with a reason (hold).
import { readFileSync } from "node:fs";
import { flip } from "../src/core/engine.ts";
import { buildDictionary } from "../src/core/dictionary.ts";

const read = (name) => JSON.parse(readFileSync(new URL(name, import.meta.url), "utf8"));
const dictionary = buildDictionary(read("../public/antonyms.json"), read("../public/antonym_overrides.json"), read("../public/antonym_wiktionary.json"));
const data = read("./holdout_cases.json");

const rows = [];
let pass = 0;
const failures = [];
for (const [category, cases] of Object.entries(data.sentence)) {
  for (const [input, expected] of cases) {
    const result = flip(input, "sentence", dictionary);
    const output = result.parts.map((part) => part.text).join("");
    const held = expected === null;
    const ok = held
      ? output === input && result.parts.some((part) => part.reason)
      : Array.isArray(expected) && expected.includes(output) && result.changed > 0;
    rows.push({ category, input, expected: held ? "(hold with reason)" : expected.join(" OR "), output, ok, confidence: result.confidence });
    if (ok) pass++;
    else failures.push(rows.at(-1));
  }
}
for (const [input, expected] of data.word) {
  const result = flip(input, "word", dictionary);
  const targets = Array.isArray(expected) ? expected : [expected];
  const shown = result.parts[0].text;
  const offered = result.choices?.some((choice) => targets.includes(choice.label)) ?? false;
  const ok = targets.includes(shown) || offered;
  rows.push({ category: "holdout-word", input, expected: targets.join(" OR "), output: shown, ok, confidence: result.confidence });
  if (ok) pass++;
  else failures.push(rows.at(-1));
}

const byCategory = new Map();
for (const row of rows) {
  const stat = byCategory.get(row.category) ?? { pass: 0, total: 0 };
  stat.total++;
  if (row.ok) stat.pass++;
  byCategory.set(row.category, stat);
}
console.log("| Category | Pass / total |");
console.log("|---|---|");
for (const [category, stat] of byCategory) console.log(`| ${category} | ${stat.pass}/${stat.total} |`);
console.log(`\nHOLDOUT: ${pass}/${rows.length} = ${Math.round((100 * pass) / rows.length)}% (report-only; not tuned on these cases)`);
for (const failure of failures) {
  console.log(`\nMISS [${failure.category}] ${failure.input}\n  target:  ${failure.expected}\n  actual:  ${failure.output} (${failure.confidence})`);
}
if (process.argv.includes("--strict") && failures.length) process.exitCode = 1;
