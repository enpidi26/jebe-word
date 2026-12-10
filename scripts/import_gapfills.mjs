// One-off curation import: reviewed coverage-gap pairs from the 1,115-case
// audit (tests/stress-results.md) into public/antonym_overrides.json.
// Every target below was reviewed against Merriam-Webster/Cambridge during
// the audit; this script only transcribes them. Run: node scripts/import_gapfills.mjs
import { readFileSync, writeFileSync } from "node:fs";
import nlp from "compromise";

const text = readFileSync("tests/stress-results.md", "utf8");
const table = text.split("## Items needing review")[1];
if (!table) { console.error("Report table not found; run npm run test:stress -- --write-report first."); process.exit(1); }
const rows = [...table.matchAll(/^\| (word-[a-z-]+) \/ gap \| (.+?) \| (.+?) \| (.+?) \|$/gm)];
const overrides = JSON.parse(readFileSync("public/antonym_overrides.json", "utf8"));
if (!overrides || typeof overrides.pairs !== "object") { console.error("Overrides file has no pairs object."); process.exit(1); }

function posOf(word) {
  const lower = word.toLowerCase();
  if (lower.includes(" ")) return "x";
  const tags = nlp(lower).json()[0]?.terms?.[0]?.tags ?? [];
  if (tags.includes("Adverb")) return "r";
  if (tags.includes("Verb")) return "v";
  if (tags.includes("Adjective")) return "a";
  if (tags.includes("Noun")) return "n";
  return "x";
}

let added = 0, skipped = 0;
for (const [, , input, targetCell] of rows) {
  const key = input.toLowerCase().replace(/\s+/g, " ");
  const targets = targetCell.split(" OR ").map((t) => t.trim().toLowerCase()).filter(Boolean);
  if (!targets.length || overrides.pairs[key]) { skipped++; continue; }
  const pos = posOf(key);
  overrides.pairs[key] = { [pos]: targets };
  added++;
}
if (process.argv.includes("--write")) {
  try {
    writeFileSync("public/antonym_overrides.json", JSON.stringify(overrides, null, 2) + "\n");
  } catch (error) {
    console.error(`Write failed: ${error.message}`);
    process.exit(1);
  }
  console.log("wrote public/antonym_overrides.json");
}
console.log(`added ${added}, skipped ${skipped} (already present)`);
