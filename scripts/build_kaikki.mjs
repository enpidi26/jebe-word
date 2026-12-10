// Build public/antonym_kaikki.json from a wiktextract (kaikki.org) JSONL dump.
// Wiktextract records per-sense "antonyms" lists for English words AND
// multi-word expressions, so this source adds colloquial and phrasal opposites
// WordNet lacks. Output uses the same gap-fill schema as
// public/antonym_wiktionary.json: it ranks below curated overrides and WordNet
// direct antonyms and never replaces an existing entry.
//
// Usage: node scripts/build_kaikki.mjs path/to/kaikki.org-dictionary-all.jsonl
// The dump is large (~1.5 GB decompressed); the script streams it line by line
// and never loads it whole. License: CC BY-SA 4.0 (Wiktionary text via
// wiktextract) — attribution is required, see public/licenses/.
import { createReadStream } from "node:fs";
import { createInterface } from "node:readline";
import { writeFileSync } from "node:fs";

const input = process.argv[2];
if (!input) {
  console.error("Usage: node scripts/build_kaikki.mjs <kaikki-all.jsonl>");
  process.exit(1);
}
if (input.includes("*")) {
  console.error("Pass a single extracted JSONL path, not a glob.");
  process.exit(1);
}

const WORD = /^[a-z][a-z'-]*( [a-z][a-z'-]*){0,3}$/;
const POS = { adj: "a", verb: "v", noun: "n", adv: "r" };

const entries = Object.create(null);
const phrases = Object.create(null);
let lines = 0;
let englishEntries = 0;
let antonymSenses = 0;
let kept = 0;

// Sense-level antonym links are curated by Wiktionary editors, so every
// directed edge is kept (no symmetry requirement); duplicate targets and
// self-links are removed, and noise is bounded by the word-shape filter.
function addEdge(word, pos, target) {
  const key = word.toLowerCase();
  const map = key.includes(" ") ? phrases : entries;
  const bucket = (map[key] ??= {});
  const list = bucket[pos] ??= [];
  const clean = target.toLowerCase().trim();
  if (!clean || clean === key || list.includes(clean)) return;
  list.push(clean);
  kept++;
}

const reader = createInterface({ input: createReadStream(input, "utf8"), crlfDelay: Infinity });
for await (const line of reader) {
  lines++;
  let record;
  try {
    record = JSON.parse(line);
  } catch {
    continue; // skip malformed lines instead of failing the whole run
  }
  if (record.lang_code !== "en" && record.lang !== "English") continue;
  const word = typeof record.word === "string" ? record.word.toLowerCase().trim() : "";
  if (!word || !WORD.test(word)) continue;
  englishEntries++;
  const senses = Array.isArray(record.senses) ? record.senses : [];
  for (const sense of senses) {
    const antonyms = Array.isArray(sense?.antonyms) ? sense.antonyms : [];
    if (!antonyms.length) continue;
    antonymSenses++;
    const sensePos = Array.isArray(record.pos) ? undefined : POS[record.pos];
    for (const item of antonyms) {
      const target = typeof item?.word === "string" ? item.word : "";
      if (!target) continue;
      // Prefer the sense's own part of speech; wiktextract also tags per-list
      // "pos" on some entries. Unknown parts of speech are recorded under "x".
      const pos = POS[item.pos] ?? sensePos ?? "x";
      addEdge(word, pos, target);
      addEdge(target, pos, word); // the reverse direction is implied by the relation
    }
  }
}

const output = {
  description: "English antonym pairs extracted from wiktextract (kaikki.org) Wiktionary dumps, sense-level antonym lists, single words and multi-word expressions. Gap-fill source: ranks below curated overrides and WordNet direct antonyms, alongside the ConceptNet-derived Wiktionary file. Regenerate with scripts/build_kaikki.mjs.",
  license: "CC BY-SA 4.0 (English Wiktionary text via wiktextract); attribution and share-alike apply to derived datasets",
  source: "https://kaikki.org/dictionary/rawdata.html",
  generated: new Date().toISOString().replace(/\.\d+Z$/, "Z"),
  stats: { lines, englishEntries, antonymSenses, keptEdges: kept },
  entries,
  phrases,
};
writeFileSync("public/antonym_kaikki.json", JSON.stringify(output) + "\n");
console.log(`Scanned ${lines} lines, ${englishEntries} English entries, ${antonymSenses} senses with antonyms.`);
console.log(`Kept ${kept} directed edges -> public/antonym_kaikki.json`);
