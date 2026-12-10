export type Mode = "word" | "sentence";
export type PartOfSpeech = "a" | "v" | "n" | "r" | "x";
export type AntonymSource = "override" | "direct" | "wiktionary" | "indirect" | "affix";
export interface Antonym {
  word: string;
  source: AntonymSource;
}
export interface Dictionary {
  entries: Record<string, Partial<Record<PartOfSpeech, Antonym[]>>>;
  phrases: Record<string, string[]>;
  counts: Record<string, number>;
  bounded: Record<string, string>;
  idioms: string[];
  /** Phrases from the curated override file only; sentence-mode phrasal flips are restricted to these. */
  curatedPhrases: string[];
  /** Phrase keys whose targets come from the Wiktionary gap-fill file. */
  wiktionaryPhrases: string[];
  /** Words the engine must never flip automatically (polysemous, misleading pairs). */
  blocked: string[];
}
export interface RawDictionary {
  entries?: Record<string, Record<string, unknown>>;
  phrases?: Record<string, unknown>;
  counts?: Record<string, unknown>;
}

const SOURCE_CODES: Record<string, AntonymSource> = { o: "override", d: "direct", w: "wiktionary", i: "indirect", f: "affix" };
const SOURCE_RANK: Record<AntonymSource, number> = { override: 0, direct: 1, wiktionary: 2, indirect: 3, affix: 4 };
const POSITIONS: PartOfSpeech[] = ["a", "v", "n", "r", "x"];

function validEntries(entries: unknown): entries is Record<string, Record<string, unknown>> {
  if (!entries || typeof entries !== "object" || Array.isArray(entries)) return false;
  const groups = Object.values(entries);
  if (groups.length < 15000) return false;
  return groups.every((group) => {
    if (!group || typeof group !== "object" || Array.isArray(group)) return false;
    return Object.entries(group).every(([pos, opposites]) =>
      POSITIONS.includes(pos as PartOfSpeech) && Array.isArray(opposites) &&
      opposites.every((item) => Array.isArray(item) && typeof item[0] === "string" && item[0] &&
        ["d", "i", "f", "o"].includes(item[1])));
  });
}

function validPhrases(phrases: unknown): phrases is Record<string, string[]> {
  if (!phrases || typeof phrases !== "object" || Array.isArray(phrases)) return false;
  return Object.values(phrases).every((targets) => Array.isArray(targets) &&
    targets.every((target) => typeof target === "string" && target));
}

function validCounts(counts: unknown): counts is Record<string, number> {
  if (!counts || typeof counts !== "object" || Array.isArray(counts)) return false;
  return Object.values(counts).every((count) => typeof count === "number" && Number.isFinite(count) && count >= 0);
}

// Shape of the generated Wiktionary-derived file: plain string targets, all
// carrying the "wiktionary" source after the merge.
function validExtras(extra: unknown): extra is {
  entries: Record<string, Record<string, string[]>>;
  phrases: Record<string, string[]>;
} {
  if (!extra || typeof extra !== "object" || Array.isArray(extra)) return false;
  const data = extra as Record<string, unknown>;
  if (!data.entries || typeof data.entries !== "object" || Array.isArray(data.entries) || !validPhrases(data.phrases)) return false;
  return Object.values(data.entries).every((positions) => positions && typeof positions === "object" && !Array.isArray(positions) &&
    Object.entries(positions).every(([pos, targets]) => POSITIONS.includes(pos as PartOfSpeech) && Array.isArray(targets) &&
      targets.every((word) => typeof word === "string" && word.trim())));
}

function readOverrides(raw: unknown): {
  entries: Record<string, Partial<Record<PartOfSpeech, string[]>>>;
  phrases: Record<string, string[]>;
  bounded: Record<string, string>;
  idioms: string[];
  blocked: string[];
} {
  const empty = { entries: {}, phrases: {}, bounded: {}, idioms: [], blocked: [] };
  if (raw === undefined) return empty;
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error("Invalid antonym overrides");
  const data = raw as Record<string, unknown>;
  const record = (value: unknown): value is Record<string, unknown> => Boolean(value && typeof value === "object" && !Array.isArray(value));
  const stringList = (value: unknown): value is string[] => Array.isArray(value) && value.every((item) => typeof item === "string" && item.trim());
  if (!record(data.pairs) || (data.phrases !== undefined && !validPhrases(data.phrases)) ||
    (data.bounded !== undefined && (!record(data.bounded) || !Object.values(data.bounded).every((value) => typeof value === "string" && value.trim()))) ||
    (data.idioms !== undefined && !stringList(data.idioms)) || (data.blocked !== undefined && !stringList(data.blocked))) {
    throw new Error("Invalid antonym overrides");
  }
  const entries: Record<string, Partial<Record<PartOfSpeech, string[]>>> = Object.create(null);
  if (data.pairs && typeof data.pairs === "object") {
    for (const [word, positions] of Object.entries(data.pairs as Record<string, unknown>)) {
      if (!record(positions)) throw new Error(`Invalid antonym overrides: ${word}`);
      for (const [pos, opposites] of Object.entries(positions as Record<string, unknown>)) {
        if (!POSITIONS.includes(pos as PartOfSpeech) || !stringList(opposites)) throw new Error(`Invalid antonym overrides: ${word}/${pos}`);
        const words = opposites.filter((item): item is string => typeof item === "string" && Boolean(item));
        if (!words.length) continue;
        const key = word.trim().toLowerCase();
        if (!key) throw new Error("Invalid empty override word");
        entries[key] ??= {};
        entries[key][pos as PartOfSpeech] = words.map((item) => item.trim().toLowerCase());
      }
    }
  }
  const phrases: Record<string, string[]> = Object.create(null);
  if (data.phrases && typeof data.phrases === "object") {
    for (const [phrase, targets] of Object.entries(data.phrases as Record<string, unknown>)) {
      if (Array.isArray(targets)) {
        const words = targets.filter((item): item is string => typeof item === "string" && Boolean(item));
        if (words.length) phrases[phrase.toLowerCase()] = words;
      }
    }
  }
  const bounded: Record<string, string> = Object.create(null);
  if (data.bounded && typeof data.bounded === "object") {
    for (const [word, opposite] of Object.entries(data.bounded as Record<string, unknown>)) {
      if (typeof opposite === "string" && opposite) bounded[word.toLowerCase()] = opposite.toLowerCase();
    }
  }
  const idioms = Array.isArray(data.idioms)
    ? (data.idioms as unknown[]).filter((item): item is string => typeof item === "string" && Boolean(item))
    : [];
  const blocked = Array.isArray(data.blocked)
    ? (data.blocked as unknown[]).filter((item): item is string => typeof item === "string" && Boolean(item))
    : [];
  return { entries, phrases, bounded, idioms, blocked: blocked.map((item) => item.toLowerCase()) };
}

/** Merge the WordNet data with the hand-curated overrides; overrides win. */
export function buildDictionary(base: RawDictionary, overrides?: unknown, extra?: unknown): Dictionary {
  if (!validEntries(base.entries)) throw new Error("Invalid antonym dictionary");
  const entries: Dictionary["entries"] = Object.create(null);
  for (const [word, positions] of Object.entries(base.entries)) {
    entries[word] = {};
    for (const [pos, opposites] of Object.entries(positions)) {
      entries[word][pos as PartOfSpeech] = (opposites as string[][]).map(([word, code]) => ({
        word,
        source: SOURCE_CODES[code] ?? "direct",
      }));
    }
  }
  const curated = readOverrides(overrides);
  for (const [word, positions] of Object.entries(curated.entries)) {
    const target = entries[word] ??= {};
    for (const [pos, opposites] of Object.entries(positions)) {
      const existing = target[pos as PartOfSpeech] ?? [];
      target[pos as PartOfSpeech] = [
        ...opposites.map((item) => ({ word: item, source: "override" as const })),
        ...existing.filter((item) => !opposites.includes(item.word)),
      ];
    }
  }
  const phrases: Dictionary["phrases"] = Object.create(null);
  const wiktionaryPhrases: string[] = [];
  if (validPhrases(base.phrases)) for (const [phrase, targets] of Object.entries(base.phrases)) phrases[phrase] = [...targets];
  for (const [phrase, targets] of Object.entries(curated.phrases)) {
    const existing = phrases[phrase] ?? [];
    phrases[phrase] = [...targets, ...existing.filter((item) => !targets.includes(item))];
  }
  // Wiktionary-derived pairs fill gaps: they rank below override/direct but
  // above indirect WordNet relations, and never replace existing entries.
  if (extra && validExtras(extra)) {
    for (const [word, positions] of Object.entries(extra.entries)) {
      const key = word.toLowerCase().replace(/\u2019/g, "'");
      if (!key || key.length > 40 || curated.blocked.includes(key)) continue;
      const target = entries[key] ??= {};
      for (const [pos, opposites] of Object.entries(positions)) {
        if (!POSITIONS.includes(pos as PartOfSpeech) || !Array.isArray(opposites)) continue;
        const additions = opposites
          .filter((item) => typeof item === "string" && item && item.toLowerCase() !== key)
          .map((item) => ({ word: item.toLowerCase(), source: "wiktionary" as AntonymSource }));
        const existing = target[pos as PartOfSpeech] ?? [];
        if (!existing.length) { target[pos as PartOfSpeech] = additions; continue; }
        const directEnd = existing.findIndex((item) => SOURCE_RANK[item.source] > SOURCE_RANK.direct);
        const insertAt = directEnd < 0 ? existing.length : directEnd;
        const known = new Set(existing.map((item) => item.word));
        target[pos as PartOfSpeech] = [
          ...existing.slice(0, insertAt),
          ...additions.filter((item) => !known.has(item.word)),
          ...existing.slice(insertAt),
        ];
      }
    }
    for (const [phrase, targets] of Object.entries(extra.phrases)) {
      const key = phrase.toLowerCase().replace(/\s+/g, " ");
      if (!key || key.length > 60 || !Array.isArray(targets)) continue;
      const additions = targets.filter((item) => typeof item === "string" && item && item.toLowerCase() !== key);
      if (!additions.length) continue;
      const existing = phrases[key] ?? [];
      const known = new Set(existing.map((item) => item.toLowerCase()));
      const merged = [...existing, ...additions.filter((item) => !known.has(item.toLowerCase()))];
      if (merged.length !== existing.length) wiktionaryPhrases.push(key);
      phrases[key] = merged;
    }
  }
  return {
    entries,
    phrases,
    counts: validCounts(base.counts) ? base.counts : {},
    bounded: curated.bounded,
    idioms: curated.idioms,
    curatedPhrases: Object.keys(curated.phrases),
    wiktionaryPhrases,
    blocked: curated.blocked,
  };
}

let pending: Promise<Dictionary> | undefined;

export function loadDictionary(): Promise<Dictionary> {
  pending ??= Promise.all([
    fetch(`${import.meta.env.BASE_URL}antonyms.json`, { signal: AbortSignal.timeout(15000) })
      .then((response) => {
        if (!response.ok) throw new Error(`Dictionary request failed (${response.status})`);
        return response.json() as Promise<RawDictionary>;
      }),
    fetch(`${import.meta.env.BASE_URL}antonym_overrides.json`, { signal: AbortSignal.timeout(15000) })
      .then((response) => {
        if (!response.ok) throw new Error(`Override dictionary request failed (${response.status})`);
        return response.json();
      }),
    // Gap-fill sources are optional: the core dictionary works without them.
    fetch(`${import.meta.env.BASE_URL}antonym_wiktionary.json`, { signal: AbortSignal.timeout(15000) })
      .then((response) => (response.ok ? response.json() : undefined))
      .catch(() => undefined),
  ])
    .then(([base, overrides, wiktionary]) => buildDictionary(base, overrides, wiktionary))
    .catch((error: unknown) => {
      pending = undefined;
      throw error;
    });
  return pending;
}

/** Opposites for one word in one part of speech, best first. */
export function lookup(dictionary: Dictionary, word: string, pos?: PartOfSpeech): Antonym[] {
  const key = word.toLowerCase().replace(/\u2019/g, "'");
  if (dictionary.blocked.includes(key)) return [];
  if (!Object.hasOwn(dictionary.entries, key)) return [];
  const entry = dictionary.entries[key];
  if (pos) return entry[pos] ?? [];
  const merged: Antonym[] = [];
  for (const position of POSITIONS) {
    merged.push(...entry[position] ?? []);
  }
  merged.sort((a, b) => SOURCE_RANK[a.source] - SOURCE_RANK[b.source] ||
    (a.source === "override" ? 0 : oppositeRank(dictionary, b.word) - oppositeRank(dictionary, a.word)));
  const seen = new Set<string>();
  return merged.filter((item) => !seen.has(item.word) && Boolean(seen.add(item.word)));
}

export function lookupPhrase(dictionary: Dictionary, phrase: string): string[] | undefined {
  return dictionary.phrases[phrase.toLowerCase().replace(/\s+/g, " ")];
}

export function oppositeRank(dictionary: Dictionary, word: string): number {
  return dictionary.counts[word.toLowerCase()] ?? 0;
}
