// Canonicalize public/antonym_overrides.json while preserving choice priority.
import { readFileSync, writeFileSync } from "node:fs";
const raw = JSON.parse(readFileSync(new URL("../public/antonym_overrides.json", import.meta.url), "utf8"));
const sorted = (obj) => Object.fromEntries(Object.entries(obj).sort(([a], [b]) => a.localeCompare(b)));
const out = {
  description: raw.description,
  pairs: sorted(Object.fromEntries(Object.entries(raw.pairs).map(([w, pos]) => [w, sorted(pos)]))),
  phrases: sorted(raw.phrases),
  idioms: [...raw.idioms].sort(),
  bounded: sorted(raw.bounded),
  blocked: [...new Set(raw.blocked ?? [])].sort(),
};
writeFileSync(new URL("../public/antonym_overrides.json", import.meta.url), JSON.stringify(out, null, 2) + "\n");
let count = 0;
for (const pos of Object.values(out.pairs)) for (const list of Object.values(pos)) count += list.length;
console.log(`pairs: ${Object.keys(out.pairs).length} words / ${count} opposites; phrases: ${Object.keys(out.phrases).length}; idioms: ${out.idioms.length}; bounded: ${Object.keys(out.bounded).length}`);
