// Build public/antonym_wiktionary.json from a ConceptNet 5.7 assertions dump.
// Only /r/Antonym edges between English terms sourced from Wiktionary (or
// WordNet) are kept, both directions, split into single-word entries (per
// part of speech) and multi-word phrases.
// Usage: node scripts/build_sources.mjs path/to/conceptnet-assertions-5.7.0.csv.gz
import { createReadStream } from "node:fs";
import { createGunzip } from "node:zlib";
import { createInterface } from "node:readline";
import { writeFileSync } from "node:fs";

const input = process.argv[2];
if (!input) {
  console.error("Usage: node scripts/build_sources.mjs <conceptnet-assertions.csv.gz>");
  process.exit(1);
}
const POS = { a: "a", s: "a", n: "n", v: "v", r: "r" };
const WORD = /^[a-z][a-z'-]*( [a-z][a-z'-]*){0,3}$/;

function term(concept) {
  const match = /^\/c\/en\/([^/]+)(?:\/([ansr]))?$/.exec(concept);
  if (!match) return null;
  const text = decodeURIComponent(match[1]).replace(/_/g, " ").toLowerCase().trim();
  if (!text || !WORD.test(text)) return null;
  return { text, pos: POS[match[2] ?? "n"] ?? null };
}

const entries = Object.create(null);
const phrases = Object.create(null);
// Unordered pair bookkeeping: quality = at least one direction is sourced
// from Wiktionary/WordNet; symmetric = ConceptNet also knows the reverse
// edge (any source). Symmetry filters out one-off parser noise.
const pairs = new Map();
let scanned = 0;
let antonymEdges = 0;

const reader = createInterface({ input: createReadStream(input).pipe(createGunzip()), crlfDelay: Infinity });
for await (const line of reader) {
  scanned++;
  if (!line.includes("/r/Antonym\t")) continue;
  const [, rel, startRaw, endRaw, metaRaw] = line.split("\t");
  if (rel !== "/r/Antonym") continue;
  antonymEdges++;
  const start = term(startRaw);
  const end = term(endRaw);
  if (!start || !end || start.text === end.text) continue;
  const quality = /resource\/(wiktionary\/en|wordnet)/.test(metaRaw);
  const key = start.text < end.text ? `${start.text}\u0000${end.text}` : `${end.text}\u0000${start.text}`;
  const record = pairs.get(key) ?? {
    a: start.text < end.text ? start : end,
    b: start.text < end.text ? end : start,
    quality: false, forward: false, reverse: false,
  };
  if (start.text < end.text) record.forward = true; else record.reverse = true;
  if (quality) record.quality = true;
  pairs.set(key, record);
}

let kept = 0;
for (const record of pairs.values()) {
  if (!record.quality || !(record.forward && record.reverse)) continue;
  const add = (from, to) => {
    kept++;
    if (to.pos && !to.text.includes(" ")) {
      (entries[from.text] ??= {})[to.pos] ??= [];
      const list = entries[from.text][to.pos];
      if (!list.includes(to.text)) list.push(to.text);
    } else {
      const key = from.text;
      phrases[key] ??= [];
      if (!phrases[key].includes(to.text)) phrases[key].push(to.text);
    }
  };
  add(record.a, record.b);
  add(record.b, record.a);
}

for (const word of Object.keys(entries)) {
  for (const pos of Object.keys(entries[word])) {
    entries[word][pos].sort();
  }
}
for (const phrase of Object.keys(phrases)) phrases[phrase].sort();

const output = {
  description: "English antonym pairs extracted from ConceptNet 5.7 (mostly sourced from English Wiktionary). Gap-fill source: ranks below curated overrides and WordNet direct antonyms, above WordNet indirect relations. Regenerate with scripts/build_sources.mjs.",
  license: "CC BY-SA 4.0 (ConceptNet 5.7; underlying Wiktionary text)",
  source: "https://conceptnet.io + https://kaikki.org (via wikiparsec extraction)",
  generated: new Date().toISOString(),
  entries,
  phrases,
};
writeFileSync("public/antonym_wiktionary.json", JSON.stringify(output) + "\n");
console.log(`scanned ${scanned} lines, ${antonymEdges} antonym edges, kept ${kept} directed pairs`);
console.log(`single-word entries: ${Object.keys(entries).length}, phrases: ${Object.keys(phrases).length}`);
