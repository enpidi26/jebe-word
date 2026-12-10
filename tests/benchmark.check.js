// Automated precision benchmark against the BATS antonym gold pairs.
// Source: BATS 3.0 (Gladkova et al. 2016), lexicographic semantics subset
// L09 "antonyms - gradable" and L10 "antonyms - binary", mirrored at
// https://huggingface.co/datasets/marzena/bats (100 sampled pairs).
// Report mode: prints metrics and always exits 0. Use it to measure engine
// quality changes, not as a pass/fail gate.
import { existsSync, readFileSync } from "node:fs";
import { flip } from "../src/core/engine.ts";
import { buildDictionary } from "../src/core/dictionary.ts";

const base = JSON.parse(readFileSync(new URL("../public/antonyms.json", import.meta.url), "utf8"));
const overrides = JSON.parse(readFileSync(new URL("../public/antonym_overrides.json", import.meta.url), "utf8"));
const extra = new URL("../public/antonym_wiktionary.json", import.meta.url);
const dictionary = buildDictionary(base, overrides, existsSync(extra) ? JSON.parse(readFileSync(extra, "utf8")) : undefined);
const data = JSON.parse(readFileSync(new URL("./bats_antonyms.json", import.meta.url), "utf8"));
const pairs = data.filter((item) => /antonym/i.test(item.sub_category ?? ""));

let exact = 0;
let listed = 0;
let held = 0;
let wrong = 0;
const misses = [];
const byCategory = new Map();

for (const item of pairs) {
  const gold = item.candidates[0].toLowerCase();
  const result = flip(item.target, "word", dictionary);
  const outcome = (() => {
    const part = result.parts[0];
    const flipped = part?.changed && part?.text?.toLowerCase();
    if (flipped === gold) return "exact";
    const labels = (result.choices ?? []).map((choice) => choice.label.toLowerCase());
    if (labels.includes(gold)) return "listed";
    const alternatives = (part?.alternatives ?? []).map((word) => word.toLowerCase());
    if (alternatives.includes(gold)) return "listed";
    return result.changed ? "wrong" : "hold";
  })();
  const stat = byCategory.get(item.sub_category) ?? { total: 0, exact: 0, listed: 0 };
  stat.total++;
  byCategory.set(item.sub_category, stat);
  if (outcome === "exact") { exact++; stat.exact++; }
  else if (outcome === "listed") { listed++; stat.listed++; }
  else if (outcome === "hold") held++;
  else { wrong++; misses.push(`${item.target} (gold: ${gold}, got: ${result.parts[0]?.text ?? "?"})`); }
}

console.log(`BATS antonym benchmark — ${pairs.length} gold pairs`);
console.log("| Subset | Exact | Listed | Total |");
console.log("|---|---|---|---|");
for (const [name, stat] of [...byCategory].sort()) {
  console.log(`| ${name} | ${stat.exact} | ${stat.listed} | ${stat.total} |`);
}
console.log(`\nExact: ${exact}/${pairs.length} (${Math.round((100 * exact) / pairs.length)}%)`);
console.log(`Listed as choice/alternative: ${listed}/${pairs.length} (${Math.round((100 * listed) / pairs.length)}%)`);
console.log(`Held (no change): ${held}/${pairs.length}`);
console.log(`Different from listed reference (not necessarily incorrect): ${wrong}/${pairs.length}`);
if (misses.length) {
  console.log("\nReference mismatches (require sense review):");
  for (const miss of misses) console.log(`  - ${miss}`);
}
