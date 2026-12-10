import nlp from "compromise";
import { lookup, lookupPhrase, oppositeRank, type Antonym, type Dictionary, type Mode } from "./dictionary.ts";

export interface Replacement {
  original: string;
  replacement: string;
  source: "override" | "wordnet-direct" | "wiktionary" | "wordnet-indirect" | "affix" | "negation";
}
export interface Decision {
  word: string;
  action: string;
  detail: string;
}
export interface ResultPart {
  text: string;
  changed: boolean;
  reason?: string;
  method?: "antonym" | "negation" | "quantifier";
  replacements?: Replacement[];
  confidence?: "high" | "medium" | "low";
  alternatives?: string[];
}
export interface FlipResult {
  parts: ResultPart[];
  changed: number;
  note: string;
  choices?: Array<{ label: string; text: string }>;
  replacements?: Replacement[];
  confidence?: "high" | "medium" | "low";
  alternatives?: string[];
  decisions?: Decision[];
}
export interface FlipOptions {
  debug?: boolean;
}

type Source = Replacement["source"];
type Edit = { start: number; end: number; original: string; replacement: string; source: Source; method: ResultPart["method"] };
interface Term {
  text: string;
  pre: string;
  post: string;
  tags: string[];
}
interface Verb {
  terms: Term[];
  verb: {
    root: string;
    infinitive: string;
    negative: boolean;
    grammar: { form: string; copula: boolean; isInfinitive?: boolean };
  };
}

const SOURCE_LABEL: Record<string, Source> = {
  override: "override",
  direct: "wordnet-direct",
  wiktionary: "wiktionary",
  indirect: "wordnet-indirect",
  affix: "affix",
};

function sourceOf(item: Antonym): Source {
  return SOURCE_LABEL[item.source] ?? "wordnet-direct";
}

// Everyday contradictory pairs for function words and quantifiers. Applied as
// frame flips; they never combine with a predicate antonym except for the
// sentence-initial time frames ("Earlier, ...").
const QUANT_PAIRS: Array<{ from: string; to: string; frame?: boolean }> = [
  { from: "almost nothing", to: "everything" },
  { from: "nearly nothing", to: "everything" },
  { from: "always", to: "never" },
  { from: "sometimes", to: "never" },
  { from: "usually", to: "rarely" },
  { from: "often", to: "rarely" },
  { from: "many", to: "few" },
  { from: "few", to: "many" },
  { from: "some", to: "no" },
  { from: "much", to: "little" },
  { from: "little", to: "much" },
  { from: "earlier", to: "later", frame: true },
  { from: "later", to: "earlier", frame: true },
  { from: "everything", to: "nothing" },
  { from: "something", to: "nothing" },
  { from: "everybody", to: "nobody" },
  { from: "somebody", to: "nobody" },
  { from: "someone", to: "no one" },
  { from: "everywhere", to: "nowhere" },
  { from: "up", to: "down" },
  { from: "down", to: "up" },
];

// Function-word contradictory pairs used when the predicate has no antonym.
const FUNCTION_PAIRS: Array<{ from: string; to: string }> = [
  { from: "over", to: "under" }, { from: "under", to: "over" },
  { from: "above", to: "below" }, { from: "below", to: "above" },
  { from: "inside", to: "outside" }, { from: "outside", to: "inside" },
  { from: "into", to: "out of" }, { from: "out of", to: "into" },
  { from: "in front of", to: "behind" }, { from: "behind", to: "in front of" },
  { from: "with", to: "without" }, { from: "without", to: "with" },
  { from: "before", to: "after" }, { from: "after", to: "before" },
  { from: "on", to: "off" }, { from: "off", to: "on" },
  { from: "left", to: "right" }, { from: "right", to: "left" },
  { from: "forward", to: "backward" }, { from: "backward", to: "forward" },
];

// Noun pairs that are safe to flip inside sentences as a secondary flip next
// to a predicate antonym (or alone when nothing else flips). Human-relation
// nouns (mother/father) are NOT here on purpose: flipping them blindly would
// change who is being talked about.
const NOUN_CONTEXT = new Set(["day", "night", "sunrise", "sunset", "dawn", "dusk", "noon",
  "midnight", "summer", "winter", "north", "south", "east", "west", "upstairs", "downstairs",
  "entrance", "exit", "arrival", "departure", "beginning", "end", "top", "bottom",
  "maximum", "minimum", "majority", "minority", "advantage", "disadvantage", "war", "peace"]);

const NEGATIVE_COUNTERPARTS: Record<string, string> = {
  "nobody": "somebody", "no one": "someone", "nothing": "something", "nowhere": "somewhere",
  "never": "always", "rarely": "often", "seldom": "often", "none": "some",
};
const DOWN_TONER_CHUNKS: Array<{ from: RegExp; to: string }> = [
  { from: /\b(almost|nearly|hardly|scarcely|barely)\s+nothing\b/gi, to: "something" },
  { from: /\b(hardly|scarcely|barely)\s+any(one|body)\b/gi, to: "everyone" },
];

const MODAL_NEGATION: Record<string, string> = {
  "can": "cannot", "will": "will not", "must": "must not", "should": "should not",
  "could": "could not", "would": "would not", "may": "may not", "might": "might not", "shall": "shall not",
};
const MODAL_POSITIVE: Record<string, string> = {
  "cannot": "can", "can't": "can", "can not": "can", "will not": "will", "won't": "will",
  "must not": "must", "mustn't": "must", "should not": "should", "shouldn't": "should",
  "could not": "could", "couldn't": "could", "would not": "would", "wouldn't": "would",
  "may not": "may", "might not": "might", "mightn't": "might", "shall not": "shall", "shan't": "shall",
};

// Polarity items: the negative-friendly form swaps in when a clause gains a
// negation, and back when the negation is removed.
const NEGATIVE_POLARITY: Record<string, string> = {
  "some": "any", "someone": "anyone", "somebody": "anybody", "something": "anything",
  "somewhere": "anywhere", "already": "yet", "too": "either",
};
const POSITIVE_POLARITY: Record<string, string> = {
  "any": "some", "anyone": "someone", "anybody": "somebody", "anything": "something",
  "anywhere": "somewhere", "anymore": "still", "yet": "already", "either": "too",
  "ever": "already",
};

const NEGATION_CUE = /\b(not|no|none|never|nobody|no one|nothing|nowhere|without|neither|nor|hardly|barely|scarcely|rarely|seldom|cannot)\b|n['\u2019]t\b/i;
const POLARITY_TRIGGER = /\b(already|yet|too|either)\b/i;

// Verbs whose "opposite" (like/dislike, run/idle) distorts the sentence more
// than a plain negation would; statements about them are negated instead of
// paired. Questions keep the antonym (negation sounds unnatural there), except
// for the small second list.
const NEGATE_FIRST = new Set(["like", "know", "smile", "run", "go", "come", "work", "live",
  "stay", "walk", "arrive", "leave", "say", "think", "want", "see", "look", "eat", "drink",
  "sleep", "have", "seem", "finish"]);
const NEGATE_FIRST_QUESTION = new Set(["know"]);
// Adjectives that co-occur with the day/night-style noun pairs; only then may a
// secondary noun flip join the primary adjective flip ("The day was long.").
const TEMPORAL_ADJECTIVES = new Set(["long", "short", "early", "late"]);

// Double negation simplifies to its positive form: "doesn't not bend" -> "does bend".
const DOUBLE_NEGATION = /\b(doesn['\u2019]t|don['\u2019]t|didn['\u2019]t|isn['\u2019]t|aren['\u2019]t|wasn['\u2019]t|weren['\u2019]t|haven['\u2019]t|hasn['\u2019]t|hadn['\u2019]t|can['\u2019]t|couldn['\u2019]t|won['\u2019]t|wouldn['\u2019]t|shan['\u2019]t|shouldn['\u2019]t|mightn['\u2019]t|mustn['\u2019]t|cannot|am not|is not|are not|was not|were not|do not|does not|did not|has not|have not|had not|can not|could not|will not|would not|shall not|should not|may not|might not|must not)\s+not\b/gi;
const AUX_BASE: Record<string, string> = {
  "doesn't": "does", "don't": "do", "didn't": "did", "isn't": "is", "aren't": "are",
  "wasn't": "was", "weren't": "were", "haven't": "have", "hasn't": "has", "hadn't": "had",
  "can't": "can", "couldn't": "could", "won't": "will", "wouldn't": "would", "shan't": "shall",
  "shouldn't": "should", "mightn't": "might", "mustn't": "must", "cannot": "can",
};

function simplifyDoubleNegation(text: string): string {
  const contracted = text.replace(DOUBLE_NEGATION, (matched) => {
    const key = matched.toLowerCase().replace(/\u2019/g, "'").replace(/\s+/g, " ");
    const head = key.split(" ")[0];
    const base = AUX_BASE[key] ?? AUX_BASE[head] ?? head;
    return matchCase(matched, base);
  });
  return contracted.replace(/\bnot\s+not\b\s*/gi, "");
}

function matchCase(original: string, replacement: string): string {
  if (original.length > 1 && original === original.toUpperCase()) return replacement.toUpperCase();
  return /^[A-Z]/.test(original) ? replacement[0].toUpperCase() + replacement.slice(1) : replacement;
}

function review(text: string, reason: string, confidence: "high" | "medium" | "low" = "low"): ResultPart {
  return { text, changed: false, reason, confidence };
}

function textChange(original: string, replacement: string, source: Source): Replacement {
  const before = original.split(/(\s+)/);
  const after = replacement.split(/(\s+)/);
  while (before.length && after.length && before[0] === after[0]) { before.shift(); after.shift(); }
  while (before.length && after.length && before.at(-1) === after.at(-1)) { before.pop(); after.pop(); }
  return { original: before.join("").trim(), replacement: after.join("").trim(), source };
}

function conjugateForms(base: string): Record<string, string> | undefined {
  try {
    const forms = nlp(base).verbs().conjugate()[0] as Record<string, string> | undefined;
    if (forms && typeof forms.PastTense === "string") return forms;
  } catch {
    // fall through to regular rules
  }
  return regularForms(base);
}

// Compromise's conjugate() returns nothing for verbs outside its lexicon
// ("halt"); these regular suffix rules cover that gap. Phrasal verbs inflect
// their head word ("pick up" -> "picked up").
function regularForms(base: string): Record<string, string> | undefined {
  const parts = base.toLowerCase().split(/\s+/);
  const head = parts[0];
  if (!/^[a-z]+$/.test(head)) return undefined;
  const stem = head.replace(/e$/, "");
  let past: string, present: string, gerund: string;
  if (/[^aeiou]y$/.test(head)) {
    past = `${head.slice(0, -1)}ied`;
    gerund = `${head}ing`;
    present = `${head.slice(0, -1)}ies`;
  } else if (head.length <= 3 && /[^aeiou][aeiou][bcdfgklmnprstvz]$/.test(head)) {
    past = `${head}${head.slice(-1)}ed`;
    gerund = `${head}${head.slice(-1)}ing`;
    present = `${head}s`;
  } else if (/e$/.test(head)) {
    past = `${head}d`;
    gerund = `${stem}ing`;
    present = `${head}s`;
  } else {
    past = `${head}ed`;
    gerund = `${head}ing`;
    present = `${head}s`;
  }
  const forms = { PastTense: past, PresentTense: present, Gerund: gerund };
  if (parts.length === 1) return forms;
  return { ...forms, PastTense: `${past} ${parts.slice(1).join(" ")}`, PresentTense: `${present} ${parts.slice(1).join(" ")}`, Gerund: `${gerund} ${parts.slice(1).join(" ")}` };
}

// Re-inflect a replacement to the tense/form of the original word so
// "executed" flips to "halted", never to a bare "halt". `pastTense` carries
// the sentence-level tag when the isolated word cannot be parsed as a verb
// ("rose" the flower vs "We rose."); without it irregular pasts lose their
// tense ("We rose." -> "We fall").
function inflectLike(original: string, base: string, participle = false, pastTense = false): string {
  const baseForms = conjugateForms(base);
  if (!baseForms) return base;
  const word = original.toLowerCase();
  if (/(?:ing)$/.test(word) && baseForms.Gerund) return baseForms.Gerund;
  if (participle) return baseForms.Participle ?? baseForms.PastTense ?? base;
  if (pastTense || /(?:ed)$/.test(word) || nlp(word).has("#PastTense")) {
    if (baseForms.PastTense) return baseForms.PastTense;
  }
  if (/(?:[^s]s)$/.test(word)) {
    if (baseForms.PresentTense) return baseForms.PresentTense;
  }
  return base;
}

// Irregular comparison plus a syllable guard: "difficult" must become
// "more difficult", never the malformed "difficulter"; "many" becomes
// "more", never "manier".
const COMPARATIVE_IRREGULAR: Record<string, string> = {
  "good": "better", "well": "better", "bad": "worse", "ill": "worse",
  "many": "more", "much": "more", "little": "less", "far": "further",
};
const SUPERLATIVE_IRREGULAR: Record<string, string> = {
  "good": "best", "well": "best", "bad": "worst", "ill": "worst",
  "many": "most", "much": "most", "little": "least", "far": "furthest",
};
function syllables(word: string): number {
  const groups = word.toLowerCase().replace(/(?:[^aeiou])e$/, "").match(/[aeiouy]+/g);
  return Math.max(1, groups?.length ?? 1);
}
function analytic(base: string, degree: "more" | "most"): string | undefined {
  // Long words and common adjective suffixes take periphrastic comparison.
  if (syllables(base) >= 3 || /(ful|ous|ive|ing|ed|ant|ent|ish|al|ic|able|ible|less)$/i.test(base)) {
    return `${degree} ${base}`;
  }
  return undefined;
}
function comparative(base: string): string {
  const irregular = COMPARATIVE_IRREGULAR[base.toLowerCase()];
  if (irregular) return irregular;
  if (analytic(base, "more")) return analytic(base, "more")!;
  if (/[^aeiou]y$/.test(base)) return `${base.slice(0, -1)}ier`;
  if (/e$/.test(base)) return `${base}r`;
  if (base.length <= 3 && /^[a-z]*[aeiou][bcdfgklmnprstvz]$/.test(base)) return `${base}${base.slice(-1)}er`;
  return `${base}er`;
}
function superlative(base: string): string {
  const irregular = SUPERLATIVE_IRREGULAR[base.toLowerCase()];
  if (irregular) return irregular;
  if (analytic(base, "most")) return analytic(base, "most")!;
  if (/[^aeiou]y$/.test(base)) return `${base.slice(0, -1)}iest`;
  if (/e$/.test(base)) return `${base}st`;
  if (base.length <= 3 && /^[a-z]*[aeiou][bcdfgklmnprstvz]$/.test(base)) return `${base}${base.slice(-1)}est`;
  return `${base}est`;
}
// "taller" -> "shorter", "the tallest" -> "the shortest".
function inflectAdjective(original: string, base: string, lemma: string): string {
  const word = original.toLowerCase();
  // Inflected irregulars map straight to their reviewed opposite form, keyed
  // by lemma so context choices survive: "easier" -> "harder" (the lemma's
  // listed opposite "difficult" would give the malformed "difficulter"),
  // "fewer" -> "more", never "manier". A material context still wins:
  // "The stone is harder." keeps flipping to "softer".
  const irregularByLemma: Record<string, Record<string, string>> = {
    easy: { easier: "harder", easiest: "hardest" },
    few: { fewer: "more", fewest: "most" },
    little: { less: "more", least: "most" },
    good: { better: "worse", best: "worst" },
    bad: { worse: "better", worst: "best" },
  };
  const irregular = irregularByLemma[lemma]?.[word];
  if (irregular) return irregular;
  if (word === lemma) return base;
  if (word === base || /\s/.test(base)) return base;
  if (/(?:est)$/.test(word) && !/(?:est)$/.test(base)) return superlative(base);
  if (/(?:er)$/.test(word) && !/(?:er)$/.test(base)) return comparative(base);
  return base;
}
function pluralizeNoun(original: string, base: string): string {
  if (!/(?:[^s]s)$/.test(original.toLowerCase())) return base;
  // Invariant s-nouns ("upstairs" -> "downstairs") are not pluralized again.
  if (/s$/.test(base)) return base;
  if (/(?:s|x|z|ch|sh)$/.test(base)) return `${base}es`;
  if (/[^aeiou]y$/.test(base)) return `${base.slice(0, -1)}ies`;
  return `${base}s`;
}

// a/an hygiene: "an honest" keeps "an", "a unique" keeps "a".
const AN_KEEP = /^(honest|honorable|honourable|heir|hour|hours)/i;
const A_KEEP = /^(uni|use|usi|usu|util|utens|unit|urin|euro|euph|eul|one|once|ones)/i;
function fixArticles(text: string): string {
  return text.replace(/\b(a|an)\s+([\w'-]+)/gi, (_matched, article: string, word: string) => {
    const next = AN_KEEP.test(word) || (/^[aeiou]/i.test(word) && !A_KEEP.test(word)) ? "an" : "a";
    return `${matchCase(article, next)} ${word}`;
  });
}

const IDIOM_PATTERNS = new WeakMap<Dictionary, RegExp[]>();

function idiomSpans(text: string, dictionary: Dictionary): Array<[number, number]> {
  const spans: Array<[number, number]> = [];
  let patterns = IDIOM_PATTERNS.get(dictionary);
  if (!patterns) {
    // ponytail: inflect the idiom's first verb only; add pronoun slots and interrupted forms with reviewed attachment cases.
    patterns = (dictionary.idioms ?? []).map((idiom) => {
      const [head, ...tail] = idiom.split(" ");
      // Judge the head word alone: Compromise parses whole idioms like
      // "cut corners" as adjective+noun, which suppressed every variant.
      const forms = nlp(head).has("#Verb") ? Object.values(conjugateForms(head) ?? {}) : [];
      const heads = [...new Set([head, ...forms.filter((form) => !form.includes(" "))])];
      const escape = (word: string) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      // Slots cover reviewed variants: "someone's" matches any possessive
      // ("pulled his/her/my leg"), "you" in the tail matches the subject
      // pronoun of the comparison ("more than he can chew"). Verb-headed
      // idioms match loosely in the middle — up to tail.length + 2 words
      // before the final tail word — so interrupted forms ("kicked the
      // proverbial bucket", "spilled all the beans", "threw him under the
      // bus") are recognized and held. Extra matches only cause holds,
      // which is the conservative outcome.
      const tailPattern = tail.map((word) => {
        if (/^(one's|someone's)$/i.test(word)) return "(?:my|your|his|her|its|our|their)";
        if (/^you$/i.test(word)) return "(?:you|he|she|they|we|one)";
        return escape(word);
      }).join("\\s+");
      const isVerbHead = nlp(head).has("#Verb");
      if (isVerbHead && tail.length) {
        // Article-anchored idioms ("spill the beans"): middle words may precede
        // the article and one word may sit inside it ("the proverbial bucket"),
        // but the article itself is required — otherwise literal uses ("The
        // spilled beans are hot.") would be held as idiom variants.
        if (/^(?:the|a|an)$/i.test(tail[0])) {
          const rest = tail.slice(1).map((word) => {
            if (/^(one's|someone's)$/i.test(word)) return "(?:my|your|his|her|its|our|their)";
            if (/^you$/i.test(word)) return "(?:you|he|she|they|we|one)";
            return escape(word);
          }).join("\\s+");
          return new RegExp(`\\b(?:${heads.map(escape).join("|")})(?:\\s+[\\w'-]+){0,${tail.length + 2}}\\s+${escape(tail[0])}(?:\\s+[\\w'-]+)?\\s+${rest}\\b`, "ig");
        }
        const last = tail[tail.length - 1];
        const lastPattern = /^(one's|someone's)$/i.test(last) ? "(?:my|your|his|her|its|our|their)" : escape(last);
        return new RegExp(`\\b(?:${heads.map(escape).join("|")})(?:\\s+[\\w'-]+){0,${tail.length + 2}}\\s+${lastPattern}\\b`, "ig");
      }
      return new RegExp(`\\b(?:${heads.map(escape).join("|")})(?:\\s+[\\w-]+)?${tail.length ? `\\s+${tailPattern}` : ""}\\b`, "ig");
    });
    IDIOM_PATTERNS.set(dictionary, patterns);
  }
  for (const pattern of patterns) {
    pattern.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(text))) spans.push([match.index, match.index + match[0].length]);
  }
  return spans;
}

// Exact curated-phrase replacements ("red-team" -> "blue-team"). Phrases are
// whole-unit opposites: they replace before clause stages run, and their
// spans are protected so no stage re-flips the replacement.
function phraseEdits(text: string, dictionary: Dictionary, spans: Array<[number, number]>): Edit[] {
  // Two-token verb+particle phrases ("put on") are handled by the predicate
  // stage, which inflects tense correctly; the phrase pass would replace them
  // with a bare form ("take off") and break "She put on her coat."
  const particlePhrase = /^[a-z'-]+ (?:on|off|up|down|in|out|over|under|away|around|through|ahead|behind|aboard|apart)$/i;
  const curated = Object.entries(dictionary.phrases)
    .filter(([from]) => dictionary.curatedPhrases.includes(from) && !particlePhrase.test(from))
    .sort((left, right) => right[0].length - left[0].length);
  const escape = (word: string) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const edits: Edit[] = [];
  const taken: Array<[number, number]> = [...spans];
  for (const [from, targets] of curated) {
    if (!targets.length) continue;
    // Verb-headed multi-token phrases match every inflected form of the head
    // verb ("keep an eye on" -> "kept an eye on") and inflect the target head
    // back ("lose track of" -> "lost track of"), so idioms with a verb head
    // flip as a unit instead of word-by-word nonsense.
    const words = from.split(" ");
    // Only a pure verb head takes inflected matching: "red" can carry a Verb
    // tag in Compromise, but "red team" must replace literally ("blue team",
    // never "blued team").
    const firstTags = ((nlp(words[0]).json()[0]?.terms ?? []) as Array<{ tags: string[] }>)[0]?.tags ?? [];
    const headForms = words.length > 1 && firstTags.includes("Verb") && !firstTags.includes("Adjective") && !firstTags.includes("Noun")
      ? conjugateForms(words[0])
      : undefined;
    const heads = [words[0]];
    if (headForms) {
      const forms = Object.values(headForms)
        .filter((form): form is string => typeof form === "string" && !form.includes(" "));
      heads.push(...new Set(forms));
    }
    const pattern = new RegExp(`\\b(?:${heads.map(escape).join("|")})${words.length > 1 ? `\\s+${words.slice(1).map(escape).join("\\s+")}` : ""}\\b`, "gi");
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(text))) {
      const start = match.index;
      const end = start + match[0].length;
      if (taken.some((span) => overlaps(span, start, end))) continue;
      taken.push([start, end]);
      const target = targets[0];
      const matchedHead = match[0].split(/\s+/)[0];
      // Inflect the target head to the matched form: "kept an eye on" ->
      // "lost track of" keeps its tense ("lost" is past of "lose"), so the
      // reverse pass regains "kept an eye on", never a bare "keep".
      const pastTense = Boolean(headForms && matchedHead.toLowerCase() === String(headForms.PastTense ?? "").split(" ")[0].toLowerCase());
      const participle = Boolean(headForms && matchedHead.toLowerCase() === String(headForms.Participle ?? "").split(" ")[0].toLowerCase());
      const replacement = headForms
        ? `${matchCase(matchedHead, inflectLike(matchedHead, target.split(" ")[0], participle, pastTense))} ${target.split(" ").slice(1).join(" ")}`
        : matchCase(match[0], target);
      edits.push({ start, end, original: match[0], replacement, source: "override", method: "antonym" });
    }
  }
  return edits;
}

function applyPhraseMatches(clause: string, dictionary: Dictionary, spans: Array<[number, number]>): {
  text: string; replacements: Replacement[]; ranges: Array<[number, number]>;
} | undefined {
  const edits = phraseEdits(clause, dictionary, spans);
  if (!edits.length) return undefined;
  const applied = applyEdits(clause, edits);
  // Replacement ranges in the new text, accounting for length changes of
  // earlier (leftward) edits.
  let delta = 0;
  const ranges: Array<[number, number]> = [];
  for (const edit of [...edits].sort((left, right) => left.start - right.start)) {
    const start = edit.start + delta;
    ranges.push([start, start + edit.replacement.length]);
    delta += edit.replacement.length - (edit.end - edit.start);
  }
  return { text: applied.text, replacements: applied.replacements, ranges };
}

function blankRanges(text: string, spans: Array<[number, number]>): string {
  const chars = text.split("");
  for (const [start, end] of spans) {
    for (let index = start; index < end && index < chars.length; index++) {
      if (chars[index] !== " ") chars[index] = " ";
    }
  }
  return chars.join("");
}

function overlaps(span: [number, number], start: number, end: number): boolean {
  return start < span[1] && span[0] < end;
}

function hasVerb(terms: Term[]): boolean {
  return terms.some((term) => term.tags.includes("Verb") || term.tags.includes("PastTense") ||
    term.tags.includes("PresentTense") || term.tags.includes("Auxiliary") || term.tags.includes("Copula"));
}

function termSpans(text: string, doc: ReturnType<typeof nlp>): Array<{ text: string; start: number; end: number; tags: string[] }> {
  const spans: Array<{ text: string; start: number; end: number; tags: string[] }> = [];
  let offset = 0;
  for (const term of (doc.json()[0]?.terms ?? []) as Term[]) {
    const index = text.indexOf(term.text, offset);
    if (index < 0) continue;
    spans.push({ text: term.text, start: index, end: index + term.text.length, tags: term.tags });
    offset = index + term.text.length;
  }
  return spans;
}

// ---------------------------------------------------------------------------
// Word-sense choice: context rules first, then the frequency-ordered lookup.
// ---------------------------------------------------------------------------
const PERSON_WORDS = /^(he|she|i|you|they|we|it|man|woman|boy|girl|person|people|someone|someone|child|kid|student|teacher|friend|brother|sister|father|mother|alice|bob|john|mary)$/i;
const LIVING_NOUNS = /^(oak|tree|plant|flower|bush|dog|cat|bird|horse|cow|sheep|animal|elephant|lion|bear|fish|rose|pine|maple)$/i;
const FOOD_NOUNS = /^(soup|meal|dish|salad|lunch|dinner|breakfast|supper|snack|dessert|stew|broth|casserole)$/i;
const QUESTION_NOUNS = /^(question|problem|test|task|exam|puzzle|assignment)$/i;
const MATERIAL_NOUNS = /^(wood|rock|stone|steel|metal|bread|bed|surface|table|floor|ground|brick|concrete|diamond|granite|marble|glass|tile|ceramic|bone|ice)$/i;
const WEIGHT_NOUNS = /^(bag|box|load|suitcase|package|luggage|backpack|cart|crate|feather|pillow|leaf|paper|parcel|blanket|hay|bale)$/i;
const ROOM_NOUNS = /^(room|hall|bedroom|kitchen|office|sky|color|colour|shade|hair|skin|wall)$/i;
// Nouns whose "cold/warm" sense is emotional, not thermal: a cold welcome
// turns warm, not hot.
const SOCIAL_NOUNS = /^(welcome|greeting|reception|response|reply|stare|glance|smile|shoulder|attitude|manner)$/i;

function headNoun(text: string): string {
  const noun = ((nlp(text).nouns().json()[0]?.terms ?? []) as Term[]).find((term) =>
    term.tags.includes("Noun") && !term.tags.includes("Possessive"));
  return noun?.text ?? text.trim().replace(/^(the|a|an|this|that|my|your|his|her|our|their|its)\s+/i, "").split(/\s+/)[0].replace(/[^a-z'-]/gi, "");
}

function contextOpposite(word: string, subject: string, after: string, options: Antonym[]):
  { word: string; source: Source } | undefined {
  const names = options.map((item) => item.word);
  const has = (target: string) => names.includes(target);
  // "It/this/that" refer to things as often as people; they must not pick a
  // person sense ("It was an old house." -> new, not young).
  const person = (PERSON_WORDS.test(headNoun(subject)) || PERSON_WORDS.test(subject.trim())) &&
    !/^(it|this|that)$/i.test(subject.trim()) || nlp(subject).people().found;
  switch (word.toLowerCase()) {
    case "old":
      if (has("young") && (person || LIVING_NOUNS.test(headNoun(subject)) || /^(he|she|i|you|they)$/i.test(subject.trim()))) return { word: "young", source: sourceOf(options.find((item) => item.word === "young")!) };
      if (has("new")) return { word: "new", source: sourceOf(options.find((item) => item.word === "new")!) };
      return undefined;
    case "light":
      if (/\bon\b/i.test(after) && has("heavy")) return { word: "heavy", source: sourceOf(options.find((item) => item.word === "heavy")!) };
      if (/\bin color\b|\bin colour\b/i.test(after) && has("dark")) return { word: "dark", source: sourceOf(options.find((item) => item.word === "dark")!) };
      if (WEIGHT_NOUNS.test(headNoun(subject)) && has("heavy")) return { word: "heavy", source: sourceOf(options.find((item) => item.word === "heavy")!) };
      if (ROOM_NOUNS.test(headNoun(subject)) && has("dark")) return { word: "dark", source: sourceOf(options.find((item) => item.word === "dark")!) };
      // Activity/flow nouns take the intensity sense, not the colour sense:
      // "The traffic is light." -> heavy, never dark.
      if (/^(traffic|workload|volume|demand|rain|snow|wind|breeze)\b/i.test(headNoun(subject)) && has("heavy")) {
        return { word: "heavy", source: sourceOf(options.find((item) => item.word === "heavy")!) };
      }
      // Food takes the richness/weight sense ("The soup is light." -> heavy).
      if (FOOD_NOUNS.test(headNoun(subject)) && has("heavy")) {
        return { word: "heavy", source: sourceOf(options.find((item) => item.word === "heavy")!) };
      }
      // Exercise intensity has no listed opposite; "strenuous" is the reviewed
      // substitution instead of the colour fallback ("The exercise is dark.").
      if (/^(exercise|workout|training|activity)\b/i.test(headNoun(subject))) return { word: "strenuous", source: "override" };
      return undefined;
    case "hard":
      if ((QUESTION_NOUNS.test(headNoun(subject)) || QUESTION_NOUNS.test(headNoun(after))) && has("easy")) return { word: "easy", source: sourceOf(options.find((item) => item.word === "easy")!) };
      if ((MATERIAL_NOUNS.test(headNoun(subject)) || MATERIAL_NOUNS.test(headNoun(after))) && has("soft")) return { word: "soft", source: sourceOf(options.find((item) => item.word === "soft")!) };
      return undefined;
    case "thin":
      if (person && has("fat")) return { word: "fat", source: sourceOf(options.find((item) => item.word === "fat")!) };
      if (has("thick")) return { word: "thick", source: sourceOf(options.find((item) => item.word === "thick")!) };
      return undefined;
    case "sweet":
      // A person's disposition is at stake, not taste: "The child is sweet."
      // turns unkind, never bitter.
      if (person) return { word: "unkind", source: "override" };
      return undefined;
    case "fine":
      // Weather "fine" means pleasant; the textile sense ("coarse") is wrong.
      if (/^(weather|day|morning|evening|afternoon)\b/i.test(headNoun(subject))) return { word: "bad", source: "override" };
      return undefined;
    case "sharp":
      // Taste sharpness turns mild; image sharpness turns blurry; a blade edge
      // keeps its listed opposite.
      if (/^(cheese|taste|flavor|flavour|sauce)\b/i.test(headNoun(subject))) return { word: "mild", source: "override" };
      if (/^(image|photo|photograph|picture|screen|video|copy|print)\b/i.test(headNoun(subject))) return { word: "blurry", source: "override" };
      return undefined;
    case "clear":
      // Transparent materials turn opaque/cloudy; statements and explanations
      // keep the comprehensibility sense.
      if (/^(glass|water|window|sky|liquid|crystal)\b/i.test(headNoun(subject))) {
        if (has("cloudy")) return { word: "cloudy", source: sourceOf(options.find((item) => item.word === "cloudy")!) };
        if (has("opaque")) return { word: "opaque", source: sourceOf(options.find((item) => item.word === "opaque")!) };
        return { word: "cloudy", source: "override" };
      }
      return undefined;
    case "rise":
      if (/\b(sun|moon)\b/i.test(subject) && has("set")) return { word: "set", source: sourceOf(options.find((item) => item.word === "set")!) };
      return undefined;
    case "short":
      if (person && has("tall")) return { word: "tall", source: sourceOf(options.find((item) => item.word === "tall")!) };
      if (has("long")) return { word: "long", source: sourceOf(options.find((item) => item.word === "long")!) };
      return undefined;
    case "bright":
      if (!person && has("dark")) return { word: "dark", source: sourceOf(options.find((item) => item.word === "dark")!) };
      return undefined;
    case "cold":
      if ((SOCIAL_NOUNS.test(headNoun(subject)) || SOCIAL_NOUNS.test(headNoun(after))) && has("warm")) {
        return { word: "warm", source: sourceOf(options.find((item) => item.word === "warm")!) };
      }
      return undefined;
    case "warm":
      if ((SOCIAL_NOUNS.test(headNoun(subject)) || SOCIAL_NOUNS.test(headNoun(after))) && has("cold")) {
        return { word: "cold", source: sourceOf(options.find((item) => item.word === "cold")!) };
      }
      return undefined;
    case "fail":
      // Academic/selection sense: a student or candidate fails a test and the
      // reviewed opposite is passing, not succeeding at an arbitrary task.
      if (/\b(student|pupil|candidate|applicant|examinee|test|exam|course)\b/i.test(subject) && has("pass")) {
        return { word: "pass", source: sourceOf(options.find((item) => item.word === "pass")!) };
      }
      return undefined;
    case "right":
      // "right" can mean correct or directional; use the correctness sense when
      // it describes a person, an answer, or a choice.
      if (has("wrong") && (/\b(answer|choice|decision|option|way|thing)\b/i.test(headNoun(subject)) ||
        PERSON_WORDS.test(headNoun(subject)) || /^\s+(answer|choice|decision|option)\b/i.test(after))) {
        return { word: "wrong", source: sourceOf(options.find((item) => item.word === "wrong")!) };
      }
      return undefined;
    case "keep":
      // "kept working" means continued, not owned: the opposite is stopping.
      if (/^\s+[\p{L}]+ing\b/u.test(after)) return { word: "stop", source: "override" };
      return undefined;
    default:
      return undefined;
  }
}

// ---------------------------------------------------------------------------
// Fragment path: ported from the previous engine. Fragments have no finite
// verb ("hardly anyone", "Yes.", "aging down", "no one over 29").
// ---------------------------------------------------------------------------
const PAIRS: Array<{ from: string; to: string; method: "antonym" | "negation" | "quantifier"; fragmentOnly?: boolean; modal?: boolean }> = [
  ...["hardly", "scarcely", "barely"].flatMap((adverb) => [
    { from: `${adverb} anyone`, to: "everyone", method: "negation" as const },
    { from: `${adverb} anybody`, to: "everyone", method: "negation" as const },
  ]),
  { from: "no one", to: "someone", method: "negation" },
  { from: "someone", to: "no one", method: "negation" },
  { from: "nobody", to: "somebody", method: "negation" },
  { from: "somebody", to: "nobody", method: "negation" },
  { from: "nothing", to: "something", method: "negation" },
  { from: "something", to: "nothing", method: "negation" },
  { from: "rarely", to: "often", method: "negation" },
  { from: "seldom", to: "often", method: "negation" },
  { from: "often", to: "rarely", method: "negation" },
  { from: "always", to: "never", method: "negation" },
  { from: "never", to: "always", method: "negation" },
  { from: "everything", to: "nothing", method: "negation" },
  { from: "everywhere", to: "nowhere", method: "negation" },
  { from: "nowhere", to: "somewhere", method: "negation" },
  { from: "every", to: "no", method: "negation" },
  { from: "some", to: "no", method: "negation" },
  { from: "many", to: "few", method: "negation" },
  { from: "few", to: "many", method: "negation" },
  { from: "much", to: "little", method: "negation" },
  { from: "little", to: "much", method: "negation" },
  { from: "earlier", to: "later", method: "negation" },
  { from: "later", to: "earlier", method: "negation" },
  { from: "before", to: "after", method: "negation" },
  { from: "after", to: "before", method: "negation" },
  { from: "past", to: "future", method: "negation" },
  { from: "future", to: "past", method: "negation" },
  { from: "forward", to: "backward", method: "negation" },
  { from: "backward", to: "forward", method: "negation" },
  { from: "up", to: "down", method: "negation" },
  { from: "down", to: "up", method: "negation" },
  { from: "will", to: "won't", method: "negation", fragmentOnly: true, modal: true },
  { from: "won't", to: "will", method: "negation", fragmentOnly: true, modal: true },
  { from: "can", to: "can't", method: "negation", fragmentOnly: true, modal: true },
  { from: "can't", to: "can", method: "negation", fragmentOnly: true, modal: true },
  { from: "must", to: "must not", method: "negation", fragmentOnly: true, modal: true },
  { from: "must not", to: "must", method: "negation", fragmentOnly: true, modal: true },
  { from: "should", to: "shouldn't", method: "negation", fragmentOnly: true, modal: true },
  { from: "shouldn't", to: "should", method: "negation", fragmentOnly: true, modal: true },
  { from: "yes", to: "no", method: "negation", fragmentOnly: true },
];

const NEGATION_PREFIXES = ["ir", "il", "im", "in", "un", "dis"];
// Negation-prefix rule for adjectives, only against words the dictionary knows.
function affixOpposite(word: string, dictionary: Dictionary): { word: string; source: Source } | undefined {
  if (!nlp(word).has("#Adjective")) return undefined;
  const lower = word.toLowerCase();
  for (const prefix of [...NEGATION_PREFIXES].sort((a, b) => b.length - a.length)) {
    if (lower.startsWith(prefix) && lower.length - prefix.length >= 3) {
      const bare = lower.slice(prefix.length);
      const found = lookup(dictionary, bare, "a");
      if (found.some((item) => item.word === lower && /^(override|direct)$/.test(item.source))) return { word: bare, source: "affix" };
    }
  }
  for (const prefix of NEGATION_PREFIXES) {
    const found = lookup(dictionary, prefix + lower, "a");
    if (found.some((item) => item.word === lower && /^(override|direct)$/.test(item.source))) return { word: prefix + lower, source: "affix" };
  }
  return undefined;
}

const NEGATION_LEFTOVER = /\b(not|cannot|no|none|nobody|nothing|nowhere|without|hardly|barely|rarely|seldom|scarcely)\b|n['\u2019]t\b/i;

function fragmentFlip(text: string, dictionary: Dictionary, spans: Array<[number, number]>,
  decisions_: Decision[] | undefined): ResultPart {
  const doc = nlp(text);
  const fragment = !(doc.has("#PastTense") || doc.has("#PresentTense") || doc.has("#Auxiliary"));
  type PairLike = { from: string; to: string; method: "antonym" | "negation" | "quantifier"; fragmentOnly?: boolean; modal?: boolean };
  const phrasePairs: PairLike[] = Object.entries(dictionary.phrases).filter(([from]) => dictionary.curatedPhrases.includes(from)).flatMap(([from, targets]) =>
    targets.map((target) => ({ from, to: target, method: "antonym" as const })));
  const applicable: PairLike[] = [...phrasePairs, ...PAIRS]
    .sort((left, right) => right.from.length - left.from.length)
    .filter((pair) => !(pair.fragmentOnly && !fragment));
  if (!applicable.length) return review(text, "A clear English verb was not found.");
  const byMatch = new Map(applicable.map((pair) => [pair.from.toLowerCase(), pair]));
  const pattern = new RegExp(applicable.map((pair) => `\\b${pair.from.split(" ").join("\\s+")}\\b`).join("|"), "gi");
  const edits: Edit[] = [];
  let found: RegExpExecArray | null;
  while ((found = pattern.exec(text))) {
    const pair = byMatch.get(found[0].toLowerCase().replace(/\s+/g, " "));
    if (!pair) continue;
    if (spans.some((span) => overlaps(span, found!.index, found!.index + found![0].length))) continue;
    if (pair.modal) {
      const after = text.slice(found.index + found[0].length).match(/^\s+([\p{L}']+)/u);
      if (!after || !nlp(after[1]).has("#Verb")) continue;
    }
    edits.push({
      start: found.index, end: found.index + found[0].length, original: found[0],
      replacement: matchCase(found[0], pair.to), source: pair.method === "antonym" ? "override" : "negation",
      method: pair.method,
    });
  }
  if (edits.some((edit) => edit.method === "antonym")) {
    for (let index = edits.length - 1; index >= 0; index--) if (edits[index].method === "negation") edits.splice(index, 1);
  }
  // "Nothing reversible" scopes the negation over the noun phrase: keep the
  // quantifier and flip the adjective.
  const quantifiers = new Set(["nothing", "no one", "nobody", "someone", "somebody", "something", "everything"]);
  const pinned: Edit[] = [];
  for (let index = edits.length - 1; index >= 0; index--) {
    const edit = edits[index];
    const after = text.slice(edit.end).match(/^\s+([a-z][a-z'-]*)/i);
    if (quantifiers.has(edit.original.toLowerCase().replace(/\s+/g, " ")) && after && !/^(over|under|above|below)$/i.test(after[1])) {
      const adjective = (() => {
        const options = lookup(dictionary, after[1], "a");
        return options.length ? { word: options[0].word, source: sourceOf(options[0]) } : undefined;
      })() ?? affixOpposite(after[1], dictionary);
      if (adjective) {
        pinned.push({ ...edit, replacement: edit.original, source: edit.source, method: "negation" });
        edits.splice(index, 1);
      }
    }
  }
  // "not a X" scopes over the whole noun phrase: swap in X's antonym and
  // drop the negation ("not a lecture" -> "a lecture", "not a happy man" ->
  // "a sad man"); when X has no opposite, only the negation is removed.
  const notArticle = /\bnot\s+(an?)\s+([a-z][a-z'-]*)/gi;
  let notMatch: RegExpExecArray | null;
  const consumed: Array<[number, number]> = [...spans];
  while ((notMatch = notArticle.exec(text))) {
    const start = notMatch.index;
    const end = start + notMatch[0].length;
    if (edits.concat(pinned).some((edit) => start < edit.end && edit.start < end)) continue;
    if (consumed.some((span) => overlaps(span, start, end))) continue;
    const article = notMatch[1].toLowerCase();
    const word = notMatch[2];
    const target = lookup(dictionary, word)[0]?.word;
    const articleFor = (candidate: string) =>
      AN_KEEP.test(candidate) || (/^[aeiou]/i.test(candidate) && !A_KEEP.test(candidate)) ? "an" : "a";
    const replacement = target ? `${articleFor(target)} ${target}` : `${article} ${word}`;
    consumed.push([start, end]);
    edits.push({ start, end, original: notMatch[0], replacement: matchCase(notMatch[0], replacement), source: "negation", method: "negation" });
  }
  if (negationLeftoverTest(text, edits.concat(pinned).map((edit) => edit.original))) {
    decisions_?.push({ word: text, action: "hold", detail: "Another negation word owns the scope." });
    return review(text, "A leftover negation word means another operator owns the scope.");
  }
  const adjectives = ((doc.json()[0]?.terms ?? []) as Array<{ tags: string[] }>).filter((term) => term.tags.includes("Adjective"));
  const finite = doc.has("#PastTense") || doc.has("#PresentTense") || doc.has("#Auxiliary");
  if (!edits.length && adjectives.length === 1 && (!finite || pinned.length > 0) && !/["\u201c\u201d\u2018\u2019]/.test(text)) {
    for (const term of (doc.json()[0]?.terms ?? []) as Array<{ text: string; tags: string[] }>) {
      if (!term.tags.includes("Adjective")) continue;
      const termOptions = lookup(dictionary, term.text, "a");
      const fallback = termOptions.length ? { word: termOptions[0].word, source: sourceOf(termOptions[0]) } : affixOpposite(term.text, dictionary);
      if (!fallback) continue;
      const adjectivePattern = new RegExp(`\\b${term.text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "gi");
      let occurrence: RegExpExecArray | null;
      while ((occurrence = adjectivePattern.exec(text))) {
        const start = occurrence.index;
        const end = start + occurrence[0].length;
        if (pinned.some((edit) => start < edit.end && edit.start < end)) continue;
        if (spans.some((span) => overlaps(span, start, end))) continue;
        if (sideSense(text, start, end)) continue;
        const choice = contextOpposite(term.text, text, text.slice(end), termOptions) ?? fallback;
        edits.push({ start, end, original: occurrence[0], replacement: matchCase(occurrence[0], choice.word), source: choice.source, method: "antonym" });
      }
    }
  }
  if (!edits.length) return review(text, "A clear English verb was not found.");
  edits.sort((left, right) => right.start - left.start);
  let result = text;
  const replacements: Replacement[] = [];
  for (const edit of edits) {
    result = result.slice(0, edit.start) + edit.replacement + result.slice(edit.end);
    replacements.push({ original: edit.original, replacement: edit.replacement, source: edit.source });
  }
  if (/\b(almost|hardly|scarcely|barely|nearly)\s+(something|somebody|someone|everyone|often)\b/i.test(result)) {
    return review(text, "A restrictive adverb changed the scope; guessing would be wrong.");
  }
  decisions_?.push(...replacements.map((item) => ({ word: item.original, action: "flip", detail: `-> ${item.replacement} (${item.source})` })));
  return {
    text: result, changed: true, method: edits.some((edit) => edit.method === "antonym") ? "antonym" : "negation",
    replacements, confidence: replacements.some((item) => item.source === "affix" || item.source === "wordnet-indirect") ? "medium" : "high",
  };
}

// ---------------------------------------------------------------------------
// Clause engine
// ---------------------------------------------------------------------------
interface ClausePart {
  text: string;
  changed: boolean;
  reason?: string;
  method?: ResultPart["method"];
  replacements: Replacement[];
  confidence: "high" | "medium" | "low";
  alternatives: string[];
}

const SUBORDINATORS = /\b(because|although|though|even though|whereas|while|whilst|since|if|unless|until|when|whenever|where|wherever|once|so that|even if|as if|as though|that|who|whom|whose|which)\b/i;
const COORDINATORS = /\b(and|or|but|nor|for|so|yet)\b/i;

interface Segment {
  text: string;
  joiner: string;
}

function splitClauses(text: string, spans: Array<[number, number]>): Segment[] {
  const words = [...text.matchAll(/([A-Za-z']+)|([^A-Za-z']+)/g)];
  const candidates: Array<{ index: number; word: string }> = [];
  let cursor = 0;
  for (const entry of words) {
    if (entry[1]) {
      const lower = entry[1].toLowerCase();
      if ((SUBORDINATORS.test(lower) && lower !== "that") || lower === "that" || COORDINATORS.test(lower) || lower === ",") {
        candidates.push({ index: cursor, word: entry[1] });
      }
      cursor += entry[1].length;
    } else {
      for (const separator of entry[2].matchAll(/[,;\u2014\u2013\u2026]/g)) candidates.push({ index: cursor + separator.index, word: separator[0] });
      cursor += entry[2].length;
    }
  }
  const verbAt = (start: number, end: number): boolean => {
    const slice = text.slice(start, end).trim();
    if (!slice) return false;
    return hasVerb((nlp(slice).json()[0]?.terms ?? []) as Term[]);
  };
  const cuts: Array<{ index: number; word: string }> = [];
  for (const candidate of candidates) {
    if (spans.some((span) => overlaps(span, candidate.index, candidate.index + candidate.word.length))) continue;
    if (/^[,;\u2014\u2013\u2026]$/.test(candidate.word)) {
      // An em-dash may attach an adjective fragment ("The room is empty —
      // absolutely empty."): only the leading side needs a verb there.
      if (candidate.word === "\u2014" ? verbAt(0, candidate.index)
        : (verbAt(0, candidate.index) && verbAt(candidate.index + 1, text.length))) {
        cuts.push(candidate);
      }
      continue;
    }
    const after = text.slice(candidate.index + candidate.word.length);
    if (!verbAt(candidate.index + candidate.word.length, text.length)) continue;
    const lower = candidate.word.toLowerCase();
    if (lower === "that" && candidate.index === 0) continue;
    if (lower === "so" && /^\s+that\b/i.test(after)) continue;
    // "yet" is a coordinator only after a clause boundary (", yet ...");
    // mid-clause it is the polarity adverb ("has not yet met"), and cutting
    // there tore the clause apart ("She has" + "yet did not meet anybody.").
    if (lower === "yet" && candidate.index > 0 && !/[,;\u2014\u2013]\s*$/.test(text.slice(0, candidate.index))) continue;
    if (COORDINATORS.test(lower) || SUBORDINATORS.test(lower) || lower === "that") {
      cuts.push({ index: candidate.index, word: candidate.word });
    }
  }
  if (!cuts.length) return [{ text, joiner: "" }];
  const segments: Segment[] = [];
  let start = 0;
  let joiner = "";
  for (const cut of cuts) {
    if (cut.index <= start) continue;
    segments.push({ text: text.slice(start, cut.index), joiner });
    start = cut.index;
    joiner = cut.word;
  }
  segments.push({ text: text.slice(start), joiner });
  return segments;
}

function applyEdits(text: string, edits: Edit[]): { text: string; replacements: Replacement[] } {
  const sorted = [...edits].sort((left, right) => right.start - left.start);
  let result = text;
  const replacements: Replacement[] = [];
  for (const edit of sorted) {
    result = result.slice(0, edit.start) + edit.replacement + result.slice(edit.end);
    replacements.push({ original: edit.original, replacement: edit.replacement, source: edit.source });
  }
  return { text: result, replacements };
}

function negationLeftoverTest(text: string, originals: string[]): boolean {
  let scrambledText = text;
  for (const original of originals) scrambledText = scrambledText.replace(original, " ");
  return NEGATION_LEFTOVER.test(scrambledText);
}

function findBoundedFlip(text: string, dictionary: Dictionary, spans: Array<[number, number]>): Edit | undefined {
  const pattern = /\b(isn't|aren't|wasn't|weren't|is not|are not|was not|were not|am not|not)\s+([\p{L}]+)/giu;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text))) {
    const target = match[2].toLowerCase();
    const opposite = dictionary.bounded[target];
    if (!opposite) continue;
    const start = match.index;
    const end = match.index + match[0].length;
    if (spans.some((span) => overlaps(span, start, end))) continue;
    const aux = match[1].toLowerCase();
    const base = AUX_BASE[aux] ?? (aux.includes(" ") ? aux.split(" ")[0] : undefined);
    if (base) {
      // "isn't dead" -> "is alive": expand the contraction and swap the pair.
      const replacement = `${base} ${opposite}`;
      return { start, end, original: match[0], replacement: matchCase(match[1], replacement), source: "override", method: "antonym" };
    }
    return { start, end, original: match[0], replacement: matchCase(match[0], opposite), source: "override", method: "antonym" };
  }
  return undefined;
}

function flipPolarity(text: string, table: Record<string, string>, spans: Array<[number, number]>): string {
  const doc = nlp(text);
  const predicate = doc.verbs().first().json({ offset: true })[0]?.offset?.start ?? 0;
  const subjects = doc.verbs().subjects().json({ offset: true }) as Array<{ offset: { start: number; length: number } }>;
  return text.replace(new RegExp(`\\b(?:${Object.keys(table).join("|")})\\b`, "gi"), (word: string, start: number) => {
    if (start < predicate) return word;
    if (subjects.some((subject) => start >= subject.offset.start && start < subject.offset.start + subject.offset.length)) return word;
    if (spans.some((span) => overlaps(span, start, start + word.length))) return word;
    // Additive "too/either" belongs at the end; keep degree "too happy" and choice "either tea or coffee".
    if (/^(too|either)$/i.test(word) && !/^\s*[,.!?]*\s*$/.test(text.slice(start + word.length))) return word;
    return matchCase(word, table[word.toLowerCase()]);
  });
}

function negateModal(text: string, decisions_: Decision[] | undefined): string | undefined {
  const pattern = /\b(can|will|must|should|could|would|may|might|shall)\b/i;
  const match = text.match(pattern);
  if (!match || match.index === undefined) return undefined;
  const modal = match[1].toLowerCase();
  const negated = MODAL_NEGATION[modal];
  if (!negated) return undefined;
  decisions_?.push({ word: modal, action: "flip", detail: `-> ${negated} (negation)` });
  return text.slice(0, match.index) + matchCase(match[1], negated) + text.slice(match.index + match[1].length);
}

function deModal(text: string): string | undefined {
  const pattern = /\b(cannot|can't|can not|will not|won't|must not|mustn't|should not|shouldn't|could not|couldn't|would not|wouldn't|may not|might not|mightn't|shall not|shan't)\b/i;
  const match = text.match(pattern);
  if (!match || match.index === undefined) return undefined;
  const key = match[1].toLowerCase().replace(/\u2019/g, "'");
  const base = MODAL_POSITIVE[key];
  if (!base) return undefined;
  return text.slice(0, match.index) + matchCase(match[1], base) + text.slice(match.index + match[1].length);
}

function processNegative(clause: string, dictionary: Dictionary, spans: Array<[number, number]>, decisions_: Decision[] | undefined): ClausePart {
  const blank: ClausePart = { text: clause, changed: false, replacements: [], confidence: "low", alternatives: [] };
  const noLonger = /\bno\s+longer\b/i.exec(clause);
  if (noLonger) {
    const edit: Edit = { start: noLonger.index, end: noLonger.index + noLonger[0].length, original: noLonger[0], replacement: matchCase(noLonger[0], "still"), source: "negation", method: "negation" };
    // The rest of the clause keeps its negative polarity items until they are
    // flipped too: "She no longer remembers anything." -> "...something".
    const text = flipPolarity(applyEdits(clause, [edit]).text, POSITIVE_POLARITY, spans);
    return { text, changed: true, method: "negation", replacements: [textChange(clause, text, "negation")], confidence: "high", alternatives: [] };
  }
  // "has not yet met" denegates as a unit to "has already met", with the
  // polarity items flipping too (anybody -> somebody). Compromise mangles the
  // intermediate forms, so this frame short-circuits the generic denegation.
  if (/\bnot\s+yet\b/i.test(clause) && /\b(?:have|has|had)\b/i.test(clause)) {
    const text = flipPolarity(clause.replace(/\bnot\s+yet\b/i, "already"), POSITIVE_POLARITY, spans);
    return { text, changed: true, method: "negation", replacements: [textChange(clause, text, "negation")], confidence: "high", alternatives: [] };
  }
  // ponytail: separate negative operators can express concord or nested scope; require review until a tested scope parser is available.
  const operators = clause.match(/\b(?:not|no one|nobody|nothing|nowhere|never|none|without|neither|nor|cannot|hardly|scarcely|barely|rarely|seldom)\b|n['\u2019]t\b/gi) ?? [];
  if (operators.length > 1) return { ...blank, reason: "Multiple negative operators need context." };
  // "Not all students passed." -> "All students passed."
  const universal = clause.match(/^\s*(not\s+)?(all|every|everyone|everybody|everything|everywhere)\b/i);
  if (universal && universal[1]) {
    const stripped = clause.replace(/^\s*not\s+/i, "");
    decisions_?.push({ word: "not", action: "flip", detail: "-> removed (negation)" });
    return { text: stripped, changed: true, method: "quantifier", replacements: [{ original: "not", replacement: "", source: "negation" }], confidence: "high", alternatives: [] };
  }
  const prefixed = /\bnot\s+((?:un|dis|im|in|ir|il)[a-z]+)\b/i.exec(clause);
  if (prefixed) {
    const opposite = affixOpposite(prefixed[1], dictionary);
    if (opposite && prefixed[1].toLowerCase().endsWith(opposite.word)) {
      const replacement = matchCase(prefixed[1], opposite.word);
      decisions_?.push({ word: prefixed[0], action: "flip", detail: `-> ${replacement} (prefix simplification)` });
      return { text: clause.slice(0, prefixed.index) + replacement + clause.slice(prefixed.index + prefixed[0].length), changed: true, method: "negation", replacements: [{ original: prefixed[0], replacement, source: "affix" }], confidence: "medium", alternatives: [] };
    }
  }
  // Bounded pairs: "He is not dead." -> "He is alive.". Do-support imperatives
  // ("Do not open the gate.") are denegated instead: flipping "not open" there
  // produced the malformed "Do closed the gate.".
  const imperativeDoNegation = /^\s*(?:do\s+not|don['\u2019]t)\s/i.test(clause);
  const bounded = POLARITY_TRIGGER.test(clause) || imperativeDoNegation ? undefined : findBoundedFlip(clause, dictionary, spans);
  if (bounded) {
    const applied = applyEdits(clause, [bounded]);
    decisions_?.push({ word: bounded.original, action: "flip", detail: `-> ${bounded.replacement} (bounded pair)` });
    return { text: applied.text, changed: true, method: "antonym", replacements: applied.replacements, confidence: "high", alternatives: [] };
  }
  // Restrictive chunks: "I have almost nothing" -> "I have something".
  for (const chunk of DOWN_TONER_CHUNKS) {
    chunk.from.lastIndex = 0;
    const match = chunk.from.exec(clause);
    if (match) {
      const start = match.index;
      const end = start + match[0].length;
      if (!spans.some((span) => overlaps(span, start, end))) {
        const replacement = matchCase(match[0], chunk.to);
        decisions_?.push({ word: match[0], action: "flip", detail: `-> ${replacement} (negation)` });
        return {
          text: clause.slice(0, start) + replacement + clause.slice(end), changed: true, method: "negation",
          replacements: [{ original: match[0], replacement, source: "negation" }], confidence: "high", alternatives: [],
        };
      }
    }
  }
  // Contradictory quantifier words: "Nobody came." -> "Somebody came."
  const cues: Array<{ word: string; index: number; end: number }> = [];
  for (const [word] of Object.entries(NEGATIVE_COUNTERPARTS)) {
    const pattern = new RegExp(`\\b${word.split(" ").join("\\s+")}\\b`, "ig");
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(clause))) {
      const found = match;
      const start = found.index;
      const end = start + found[0].length;
      if (!spans.some((span) => overlaps(span, start, end))) {
        cues.push({ word, index: start, end });
      }
    }
  }
  if (cues.length) {
    const first = cues.sort((left, right) => left.index - right.index)[0];
    const opposite = NEGATIVE_COUNTERPARTS[first.word];
    const original = clause.slice(first.index, first.end);
    const replacement = matchCase(original, opposite);
    let text = clause.slice(0, first.index) + replacement + clause.slice(first.end);
    decisions_?.push({ word: original, action: "flip", detail: `-> ${replacement} (negation)` });
    // "None of the doors is open." -> "Some of the doors are open.": flipping
    // none to some makes the noun phrase plural, so singular copulas agree.
    if (first.word === "none" && /^\s*of\s+the\s+[\w-]+s\b/i.test(clause.slice(first.end))) {
      text = text.replace(/\b(is|was|has)\b/g, (word) => ({ is: "are", was: "were", has: "have" })[word.toLowerCase()]!);
    }
    text = flipPolarity(text, POSITIVE_POLARITY, spans);
    return {
      text, changed: true, method: "negation",
      replacements: [{ original, replacement, source: "negation" }], confidence: "high", alternatives: [],
    };
  }
  // "no" before an ordinary noun: "There is no water left." -> "...some water..."
  const noNoun = /(^|[^\p{L}])no\s+(?!one\b|ne\b|thing\b|where\b|body\b|problem\b|reason\b|doubt\b|idea\b|way\b|wonder\b)([\p{L}]+)/giu;
  const noMatch = noNoun.exec(clause);
  if (noMatch && !spans.some((span) => overlaps(span, noMatch.index, noMatch.index + noMatch[0].length))) {
    const wordStart = noMatch.index + noMatch[0].length - noMatch[2].length;
    const text = clause.slice(0, noMatch.index + noMatch[1].length) + "some " +
      clause.slice(wordStart);
    decisions_?.push({ word: "no", action: "flip", detail: "-> some (negation)" });
    return {
      text, changed: true, method: "negation",
      replacements: [{ original: "no", replacement: "some", source: "negation" }], confidence: "medium", alternatives: [],
    };
  }
  // Modal negation: "She cannot swim." -> "She can swim."
  const modal = deModal(clause);
  // Grammatical de-negation with do-support: "He did not go." -> "He went."
  const doc = nlp(clause);
  doc.verbs().toLowerCase();
  doc.sentences().toPositive();
  let positive = modal ?? doc.text();
  // Compromise drops the complement of semi-modals ("He does not have to go."
  // -> "He has to."); denegate them manually so the main verb survives. The
  // same applies to "need not leave" ("She need leave" was ungrammatical).
  if (/\bneed(?:\s+not|n['\u2019]t)\b/i.test(clause)) positive = manualDenegate(clause) ?? positive;
  if (/\b(?:does|do|did)\s+not\s+(?:have|has|need|needs|use|used)\s+to\b/i.test(clause) ||
    /\b(?:does|do|did)n['\u2019]t\s+(?:have|need|use|used)\s+to\b/i.test(clause)) {
    positive = manualDenegate(clause) ?? positive;
  }
  if (positive === clause || NEGATION_CUE.test(positive.replace(/\bwithout\b/gi, " "))) {
    positive = manualDenegate(clause) ?? positive;
  }
  if (positive === clause || /\bnot\b|n['\u2019]t\b|\bcannot\b/i.test(positive)) {
    decisions_?.push({ word: clause, action: "hold", detail: "The negation pattern could not be removed safely." });
    return { ...blank, reason: "This negation pattern could not be safely removed." };
  }
  // "any longer"/"any more" and "at all" only read naturally under negation;
  // they must be rewritten before the polarity swap turns "any" into "some".
  positive = positive.replace(/\bany\s+(?:longer|more)\b/gi, "still").replace(/\s+at\s+all\b/gi, "");
  positive = flipPolarity(positive, POSITIVE_POLARITY, spans);
  const finalText = positive.replace(/\b(has|have|had|is|are|am|was|were|can|could|will|would|should|must|may|might|shall)\s+(.+?)\s+already(,?\s+too)?([.!?]*)$/i, (_match, auxiliary: string, middle: string, additive: string | undefined, punctuation: string) => {
    middle += additive ?? "";
    if (!/\?/.test(punctuation)) return `${auxiliary} already ${middle}${punctuation}`;
    const terms = (nlp(`${auxiliary} ${middle}?`).json()[0]?.terms ?? []) as Term[];
    const predicate = terms.slice(1).find((term) => term.tags.includes("Verb"));
    const start = predicate ? middle.indexOf(predicate.text) : -1;
    return start < 0 ? `${auxiliary} ${middle} already${punctuation}` : `${auxiliary} ${middle.slice(0, start)}already ${middle.slice(start)}${punctuation}`;
  })
    .replace(/\b(is|are|am|was|were)\s+(.+?)\s+still([.!?]*)$/i, "$1 still $2$3");
  const replacements = [textChange(clause, finalText, "negation")];
  decisions_?.push({ word: "negation", action: "flip", detail: "-> removed (negation)" });
  return { text: finalText, changed: true, method: "negation", replacements, confidence: "high", alternatives: [] };
}

// True when the token is already an attested past-tense form of some
// infinitive ("used" <- "use", "watched" <- "watch"), including when
// Compromise parses the token only as an adjective.
function alreadyPast(verb: string): boolean {
  const lower = verb.toLowerCase();
  if (nlp(lower).has("#PastTense")) return true;
  if (!/e?d$/.test(lower)) return false;
  const stems = [/ed$/.test(lower) ? lower.slice(0, -2) : "", /d$/.test(lower) ? lower.slice(0, -1) : ""]
    .filter((stem) => stem.length >= 2);
  return stems.some((stem) => conjugateForms(stem)?.PastTense === lower);
}

// Manual do-support denegation used when Compromise cannot rewrite the clause.
function manualDenegate(clause: string): string | undefined {
  // "need not leave" / "needn't come" are semi-modal: denegation rebuilds the
  // semi-modal with "to" ("She needs to leave."), never the bare "need leave".
  const need = /\bneed(?:\s+not|n['\u2019]t)\s+([\p{L}]+)(.*)$/iu.exec(clause);
  if (need) {
    const subject = clause.slice(0, need.index).trim();
    const third = /\b(he|she|it|this|that|there)\b/i.test(subject) ||
      (subject.split(/\s+/).pop() && !/^(i|you|we|they|and|but|or)$/i.test(subject.split(/\s+/).pop()!));
    return `${subject} ${third ? "needs" : "need"} to ${need[1]}${need[2] ?? ""}`;
  }
  const pattern = /\b(does\s+not|doesn['\u2019]t|do\s+not|don['\u2019]t|did\s+not|didn['\u2019]t|is\s+not|isn['\u2019]t|are\s+not|aren['\u2019]t|was\s+not|wasn['\u2019]t|were\s+not|weren['\u2019]t|am\s+not|has\s+not|hasn['\u2019]t|have\s+not|haven['\u2019]t|had\s+not|hadn['\u2019]t)\s+([\p{L}]+)(.*)$/giu;
  const match = pattern.exec(clause);
  if (!match) return undefined;
  const auxiliary = match[1].toLowerCase().replace(/\u2019/g, "'");
  const helper = AUX_BASE[auxiliary] ?? auxiliary.replace(/\s+not$/, "");
  const verb = match[2];
  const rest = match[3] ?? "";
  let base = verb;
  if (/^(did)$/i.test(helper)) {
    // "used to" tokens parse as adjectives with no conjugation table; a
    // regular re-conjugation would give the malformed "useded". Keep a verb
    // that is already an attested past form of its own infinitive.
    base = alreadyPast(verb) ? verb : conjugateForms(verb)?.PastTense ?? verb;
  } else if (/^(does)$/i.test(helper)) {
    const subject = clause.slice(0, match.index).trim();
    const third = /\b(he|she|it|this|that|there)\b/i.test(subject) ||
      (subject.split(/\s+/).pop() && !/^(i|you|we|they|and|but|or)$/i.test(subject.split(/\s+/).pop()!));
    base = third ? conjugateForms(verb)?.PresentTense ?? verb : verb;
  }
  const prefix = clause.slice(0, match.index);
  return `${prefix}${/^(do|does|did)$/.test(helper) ? "" : `${helper} `}${base}${rest}`;
}

function lookupOptions(word: string, pos: "a" | "v" | "n" | "r" | "x", dictionary: Dictionary): Antonym[] {
  return lookup(dictionary, word, pos);
}

function bestOption(options: Antonym[]): { word: string; source: Source } | undefined {
  if (!options.length) return undefined;
  return { word: options[0].word, source: sourceOf(options[0]) };
}

// Verb+particle/preposition units whose meaning is not compositional:
// flipping the function word alone turns the unit into nonsense ("looked
// after" -> "looked before", "gave up smoking" -> "gave down smoking").
// Such clauses are held instead, unless a curated phrase pair covers the
// whole unit (the predicate stage handles those before this guard runs).
const BOUND_UNITS = new Set(["give up", "give in", "look after", "look for", "look into", "look up",
  "take after", "get over", "run into", "come across", "put off", "care for", "wait for", "listen to", "break down",
  "back up", "back down"]);
// Bound units whose verb flip is nonsense even with a retained particle
// ("fixed down", "backed down the files"); the predicate stage skips them.
// "give up" stays out: its verb antonym keeps the particle validly ("gave up
// smoking" -> "taken up smoking").
const PREDICATE_BOUND_UNITS = new Set(["break down", "back up", "back down"]);

// Root of the verb directly before position `start`, for BOUND_UNITS checks.
function boundUnitRoot(clause: string, start: number): string | undefined {
  const before = clause.slice(0, start).trim().match(/([\p{L}']+)\s*$/u)?.[1];
  if (!before) return undefined;
  const lower = before.toLowerCase();
  return (nlp(lower).verbs().json() as Verb[])[0]?.verb?.infinitive?.split(" ")[0] ?? lower;
}

// Indirect satellite relations are weak evidence: they only appear as
// alternatives when no curated/direct option exists at all is too noisy, so
// weak-only sets are omitted entirely.
function displayAlternatives(options: Array<{ word: string; source: string }>, chosen: string, limit = 2): string[] {
  const rest = options.filter((item) => item.word !== chosen);
  const strong = rest.filter((item) => item.source !== "indirect" && item.source !== "wordnet-indirect");
  return (strong.length ? strong : []).slice(0, limit).map((item) => item.word);
}

// Verb+object collocations where flipping the verb changes an achievement
// or speech act into damage ("break a record" is not the opposite of
// "fix a record"). The verb is held for these objects.
const VERB_SENSE_HOLDS = /^\s+(the\s+)?((world|national|local)\s+)?(record|habit|silence|heart|law|promise|rule|rules|streak|cycle)\b/i;

function findQuantifierFlip(clause: string, spans: Array<[number, number]>, dictionary: Dictionary): { edit: Edit; frame: boolean } | undefined {
  const applicable = QUANT_PAIRS.sort((left, right) => right.from.length - left.from.length);
  for (const pair of applicable) {
    const pattern = new RegExp(`\\b${pair.from.split(" ").join("\\s+")}\\b`, "i");
    const match = clause.match(pattern);
    if (!match || match.index === undefined) continue;
    let start = match.index;
    const end = start + match[0].length;
    if (spans.some((span) => overlaps(span, start, end))) continue;
    if (["up", "down"].includes(pair.from)) {
      const before = clause.slice(0, start).trim().split(/\s+/).pop() ?? "";
      const group = (nlp(clause).verbs().json() as Verb[]).find((verb) => verb.terms.some((term) => term.text === before));
      const root = group?.verb?.infinitive?.split(" ")[0];
      if (root && dictionary.curatedPhrases.includes(`${root} ${pair.from}`)) continue;
      // "gave up smoking" is a phrasal verb, not a direction.
      if (root && BOUND_UNITS.has(`${root} ${pair.from}`)) continue;
      // Separated particle: the verb sits before the object ("She looked the
      // address up."); check every verb in the clause, not just the word
      // immediately before the particle.
      const roots = (nlp(clause).verbs().json() as Verb[])
        .map((verb) => verb.verb?.infinitive?.split(" ")[0]?.toLowerCase())
        .filter((item): item is string => Boolean(item));
      if (roots.some((item) => dictionary.curatedPhrases.includes(`${item} ${pair.from}`) || BOUND_UNITS.has(`${item} ${pair.from}`))) continue;
    }
    const frame = Boolean(pair.frame) && start === 0;
    // "Many a student has failed." is a fixed construction; flipping the
    // quantifier inside it produced "Few a student has failed." — negate the
    // clause instead.
    if (/^(many|few|much|little)$/.test(pair.from) && /^\s+a\b/i.test(clause.slice(end))) continue;
    // "Some of the boxes are empty." -> "None of the boxes are empty.";
    // the plain quantifier pair would give the malformed "No of the boxes".
    const target = pair.from.toLowerCase() === "some" && /^of\b/i.test(clause.slice(end).trim()) ? "none" : pair.to;
    if (/^(few|little)$/.test(pair.from)) {
      const article = /\ba\s+$/i.exec(clause.slice(0, start));
      if (article) start = article.index;
    }
    return {
      edit: {
        start, end, original: clause.slice(start, end), replacement: matchCase(clause.slice(start, end), target),
        source: "override", method: "quantifier",
      },
      frame,
    };
  }
  return undefined;
}

// Particle guard: "grew up" is a phrasal verb; never flip the bare particle.
function isPhraseParticle(clause: string, index: number, dictionary: Dictionary): boolean {
  const before = clause.slice(0, index).trim().match(/([\p{L}]+)\s*$/u);
  if (!before) return false;
  const verb = before[1].toLowerCase();
  const after = clause.slice(index).trim().match(/^([\p{L}]+)/u);
  if (!after) return false;
  const phrase = `${verb} ${after[1].toLowerCase()}`;
  return Object.hasOwn(dictionary.phrases, phrase) || nlp(verb).has("#Verb");
}

// "left" can be the past tense of leave, and "on the left" a location; neither
// is a direction word to swap for its opposite.
function sideSense(clause: string, start: number, end: number): "skip" | undefined {
  const word = clause.slice(start, end).toLowerCase();
  const before = clause.slice(0, start);
  const after = clause.slice(end);
  if (word === "left") {
    if (/\b(turn|turned|turning|face|facing)\s+$/i.test(before)) return undefined;
    if (/\b(on|to|from|in|at)\s+(the\s+)?$/i.test(before)) return undefined;
    if (/^\s+(side|hand|wing|direction)\b/i.test(after)) return undefined;
    return "skip";
  }
  if (word === "right") {
    if (/\b(turn|turned|turning|face|facing)\s+$/i.test(before)) return undefined;
    if (/\b(on|to|from|in|at)\s+(the\s+)?$/i.test(before)) return undefined;
    if (/^\s+(side|hand|wing|direction)\b/i.test(after)) return undefined;
    if (/\b(answer|choice|decision|option|way|thing|person|man|woman|he|she|i|you|they|student)\b/i.test(before) ||
      /^\s+(answer|choice|decision|option)\b/i.test(after) || /\b(is|are|was|were|am|be)\s+$/i.test(before)) return undefined;
    return "skip";
  }
  if ((word === "on" || word === "off") && /^\s+(the\s+)?(left|right|north|south|east|west)\b/i.test(after)) return "skip";
  return undefined;
}

function findFunctionFlip(clause: string, spans: Array<[number, number]>, dictionary: Dictionary): Edit | undefined {
  const candidates = [...FUNCTION_PAIRS];
  for (const pair of candidates.sort((left, right) => right.from.length - left.from.length)) {
    const pattern = new RegExp(`\\b${pair.from.split(" ").join("\\s+")}\\b`, "ig");
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(clause))) {
      const start = match.index;
      const end = start + match[0].length;
      if (spans.some((span) => overlaps(span, start, end))) continue;
      if (sideSense(clause, start, end)) continue;
      if (["up", "down", "in", "out", "on", "off"].includes(pair.from) && isPhraseParticle(clause, start, dictionary)) continue;
      // "looked after the children": the preposition belongs to the verb.
      const bound = boundUnitRoot(clause, start);
      if (bound && BOUND_UNITS.has(`${bound} ${pair.from}`)) continue;
      return {
        start, end, original: match[0], replacement: matchCase(match[0], pair.to),
        source: "negation", method: "negation",
      };
    }
  }
  return undefined;
}

function processPositive(clause: string, dictionary: Dictionary, spans: Array<[number, number]>, decisions_: Decision[] | undefined): ClausePart {
  const blank: ClausePart = { text: clause, changed: false, replacements: [], confidence: "low", alternatives: [] };
  const doc = nlp(clause);
  const terms = (doc.json()[0]?.terms ?? []) as Term[];
  const spans_ = termSpans(clause, doc);
  const isQuestion = /\?\s*$/.test(clause);
  const isImperative = detectImperative(doc, terms);
  // Semi-modal "have to" frames negate as a whole; lexical flips inside the
  // frame distort it ("She has to report early." -> "She has to report late.").
  if (!isImperative && /\b(?:have|has|had)\s+to\s+\w/i.test(clause)) {
    const negated = negateClause(clause, spans, decisions_);
    if (negated) return negated;
  }
  // Reported speech: negate the reporting verb ("He does not think the answer
  // is correct."), never the reported content — the adjective stage would
  // otherwise flip inside the report before negation gets its turn.
  if (!isImperative && !isQuestion && /\b(?:thinks?|said|says|believes?|claims?|argues?)\b/i.test(clause) &&
    /\b(?:is|are|am|was|were)\b/i.test(clause)) {
    const negated = negateClause(clause, spans, decisions_);
    if (negated) return negated;
  }
  const degree = /\b(more|less|most|least)\s+(?=[a-z])/i.exec(clause);
  if (degree && !spans.some((span) => overlaps(span, degree.index, degree.index + degree[1].length))) {
    const following = spans_.find((span) => span.start === degree.index + degree[0].length);
    if (following?.tags.some((tag) => tag === "Adjective" || tag === "Adverb")) {
      const target = { more: "less", less: "more", most: "least", least: "most" }[degree[1].toLowerCase()]!;
      const edit: Edit = { start: degree.index, end: degree.index + degree[1].length, original: degree[1], replacement: matchCase(degree[1], target), source: "override", method: "antonym" };
      return { ...applyEdits(clause, [edit]), changed: true, method: "antonym", confidence: "high", alternatives: [] };
    }
  }
  if (!isImperative && !doc.verbs().subjects().found && terms.length > 1 &&
    terms.some((term) => term.tags.includes("Infinitive"))) {
    const edits: Edit[] = [];
    for (const span of spans_) {
      if (!span.tags.includes("Infinitive") || span.tags.includes("Particle")) continue;
      // A curated phrase replacement owns this span ("Lose track of ...");
      // re-flipping its head produced "Win track of the door.".
      if (spans.some((protected_) => overlaps(protected_, span.start, span.end))) continue;
      const target = lookup(dictionary, span.text, "v")[0];
      if (target?.source === "override") edits.push({ ...span, original: span.text, replacement: matchCase(span.text, target.word), source: "override", method: "antonym" });
    }
    const time = findQuantifierFlip(clause, spans, dictionary);
    if (time) edits.push(time.edit);
    if (edits.length) {
      const applied = applyEdits(clause, edits);
      decisions_?.push(...applied.replacements.map((item) => ({ word: item.original, action: "flip", detail: `-> ${item.replacement} (${item.source}; action list)` })));
      return { ...applied, changed: true, method: "antonym", confidence: "medium", alternatives: [] };
    }
  }
  // "All students passed." -> "Not all students passed." (everything/everybody
  // use the direct quantifier swaps below instead.)
  const universal = clause.match(/^\s*(not\s+)?(all|every|everyone)\b/i);
  if (universal && !universal[1]) {
    const quantifier = universal[2].toLowerCase();
    const replacement = matchCase(universal[0], `not ${quantifier}`);
    decisions_?.push({ word: quantifier, action: "flip", detail: `-> not ${quantifier} (quantifier)` });
    return {
      text: replacement + clause.slice(universal[0].length), changed: true, method: "quantifier",
      replacements: [{ original: quantifier, replacement: `not ${quantifier}`, source: "negation" }],
      confidence: "high", alternatives: [],
    };
  }

  // Polarity-sensitive adverbs prefer the negation path: "already", "too".
  if (POLARITY_TRIGGER.test(clause) && !spans.some((span) => overlaps(span, clause.search(POLARITY_TRIGGER), clause.search(POLARITY_TRIGGER) + 5))) {
    if (!isImperative) {
      if (/\balready\b/i.test(clause) && !isQuestion) {
        const negated = negateClause(clause.replace(/\balready\s*/i, ""), spans, decisions_);
        if (negated) {
          const withYet = negated.text.replace(/(,?\s+either)?([.!?]*)\s*$/i, " yet$1$2");
          decisions_?.push({ word: "already", action: "flip", detail: "-> not ... yet (negation)" });
          return {
            text: withYet, changed: true, method: "negation",
            replacements: [{ original: clause, replacement: withYet, source: "negation" }],
            confidence: "high", alternatives: [],
          };
        }
      } else {
        const negated = negateClause(clause, spans, decisions_);
        if (negated) return negated;
      }
    }
  }

  // Contradictory quantifier: "He always arrives on time." -> "He never arrives on time."
  const separated = separatedPhrase(clause, dictionary, spans);
  if (separated) return { ...applyEdits(clause, [separated]), changed: true, method: "antonym", confidence: "medium", alternatives: [] };
  const quantifier = findQuantifierFlip(clause, spans, dictionary);
  if (quantifier && !quantifier.frame) {
    const applied = applyEdits(clause, [quantifier.edit]);
    decisions_?.push({ word: quantifier.edit.original, action: "flip", detail: `-> ${quantifier.edit.replacement} (quantifier)` });
    return { text: applied.text, changed: true, method: "quantifier", replacements: applied.replacements, confidence: "high", alternatives: [] };
  }

  if (isImperative) {
    const imperative = flipImperative(doc, terms, clause, dictionary, decisions_, spans);
    if (imperative) return imperative;
  } else {
    // Manner/time adverb: "She arrived early." -> "She arrived late."
    const adverb = flipAdverb(terms, spans_, clause, dictionary, spans, decisions_);
    if (adverb) {
      const applied = applyEdits(clause, [adverb.edit]);
      return {
        text: applied.text, changed: true, method: "antonym", replacements: applied.replacements,
        confidence: adverb.confidence, alternatives: adverb.alternatives,
      };
    }
    // Predicate adjectives (copula complement and attributive) come before the
    // verb: "He bought a new car." flips "new", not "bought".
    const adjectiveStage = flipAdjectives(doc, terms, spans_, clause, dictionary, spans, decisions_);
    if (adjectiveStage) {
      const applied = applyEdits(clause, adjectiveStage.edits);
      return {
        text: fixArticles(applied.text), changed: true, method: "antonym", replacements: applied.replacements,
        confidence: adjectiveStage.confidence, alternatives: adjectiveStage.alternatives,
      };
    }
  }

  const frame = quantifier?.edit;
  if (frame) {
    const rest = clause.slice(frame.end);
    const next = processPositive(rest, dictionary, idiomSpans(rest, dictionary), decisions_);
    const applied = applyEdits(clause, [frame]);
    decisions_?.push({ word: frame.original, action: "flip", detail: `-> ${frame.replacement} (quantifier)` });
    if (next.changed) return { ...next, text: applied.text.slice(0, frame.start + frame.replacement.length) + next.text, replacements: [...applied.replacements, ...next.replacements] };
    return { text: applied.text, changed: true, method: "quantifier", replacements: applied.replacements, confidence: "high", alternatives: [] };
  }

  if (!isImperative) {
    const predicate = flipPredicate(doc, terms, spans_, clause, dictionary, decisions_, isQuestion, spans);
    if (predicate) {
      const applied = applyEdits(clause, [predicate.edit]);
      return { text: fixArticles(applied.text), changed: true, method: "antonym", replacements: applied.replacements, confidence: predicate.confidence, alternatives: predicate.alternatives };
    }
  }

  // Function words follow predicate antonyms; activity verbs remain unchanged.
  const functionFlip = findFunctionFlip(clause, spans, dictionary);
  if (functionFlip) {
    const applied = applyEdits(clause, [functionFlip]);
    decisions_?.push({ word: functionFlip.original, action: "flip", detail: `-> ${functionFlip.replacement} (function word)` });
    return { text: applied.text, changed: true, method: "negation", replacements: applied.replacements, confidence: "high", alternatives: [] };
  }

  // Noun pairs as a last resort before negation: "I work during the day." ->
  // "I work during the night." — also in imperatives ("Go upstairs." ->
  // "Go downstairs."), where the negation fallback was the only outcome.
  if (!/\bused\s+to\s+\w/i.test(clause)) {
    const nounFlip = findNounContextFlip(clause, undefined, spans, dictionary);
    if (nounFlip) {
      const applied = applyEdits(clause, [nounFlip]);
      decisions_?.push({ word: nounFlip.original, action: "flip", detail: `-> ${nounFlip.replacement} (noun pair)` });
      return { text: applied.text, changed: true, method: "antonym", replacements: applied.replacements, confidence: "high", alternatives: [] };
    }
  }

  if (isImperative) {
    // Function-word and noun-pair stages had their chance above; the do-support
    // negation is the imperative's last resort ("Please do not wait here.").
    const negated = negateImperative(doc, clause, decisions_, spans);
    if (negated) return negated;
  }

  if (!isImperative) {
    const negated = negateClause(clause, spans, decisions_);
    if (negated) return negated;
  }
  decisions_?.push({ word: clause, action: "hold", detail: "No supported opposite found." });
  return { ...blank, reason: "This sentence pattern is not supported." };
}

function detectImperative(doc: ReturnType<typeof nlp>, terms: Term[]): boolean {
  // A question is never an imperative, even when Compromise tags the leading
  // verb as one ("Have the prices dropped?" tags "Have" as imperative, which
  // suppressed the perfect-question handling and inflected the participle as
  // a simple past: "Have the prices rose?").
  if (/\?\s*$/.test(doc.text())) return false;
  if (doc.verbs().isImperative().found) return true;
  const firstVerb = terms.findIndex((term) => term.tags.includes("Verb") || term.tags.includes("Infinitive"));
  if (firstVerb !== 0) return false;
  if (!terms[firstVerb].tags.includes("Infinitive")) return false;
  if (terms.some((term) => term.tags.includes("Noun") || term.tags.includes("Pronoun"))) return false;
  return true;
}

function subjectOf(doc: ReturnType<typeof nlp>): string {
  const subject = doc.verbs().subjects();
  if (subject.found) return subject.text();
  return "";
}

interface PredicateOutcome {
  edit: Edit;
  confidence: "high" | "medium" | "low";
  alternatives: string[];
}

// Recover a verb form only when conjugating the dictionary lemma reproduces it.
function verbRoot(word: string, dictionary: Dictionary): string | undefined {
  const lower = word.toLowerCase();
  const parsed = (nlp(lower).verbs().json() as Verb[])[0]?.verb?.infinitive?.split(" ")[0];
  const stem = lower.replace(/(?:ing|ed)$/, "");
  const candidates = [parsed, lower, stem, `${stem}e`, stem.replace(/([^aeiou])\1$/, "$1"),
    lower.replace(/ied$/, "y"), lower.replace(/ies$/, "y"), lower.replace(/es$/, ""), lower.replace(/s$/, "")];
  return candidates.find((candidate): candidate is string => Boolean(candidate && lookup(dictionary, candidate, "v").length &&
    (candidate === lower || Object.values(conjugateForms(candidate) ?? {}).includes(lower))));
}

function separatedPhrase(clause: string, dictionary: Dictionary, protected_: Array<[number, number]>): Edit | undefined {
  // ponytail: short objects end at a particle before punctuation or coordination; expand with reviewed attachment tests.
  const doc = nlp(clause);
  const clauseTerms = (doc.json()[0]?.terms ?? []) as Term[];
  for (const group of doc.verbs().json() as Verb[]) {
    const main = group.terms.find((term) => term.tags.includes("Verb") && !term.tags.some((tag) => ["Auxiliary", "Copula", "Particle"].includes(tag)));
    if (!main) continue;
    const start = clause.indexOf(main.text);
    const root = group.verb?.infinitive?.split(" ")[0];
    if (start < 0 || !root || !/^(turn|switch|pick|put|take|plug|hand|bring)$/.test(root)) continue;
    const rest = clause.slice(start + main.text.length);
    const match = /^\s+((?:it|them|him|her|me|us|you)|(?:the|a|an|my|your|his|her|its|our|their|this|that|these|those)\s+[a-z]+(?:\s+[a-z]+){0,2}|(?:both|all|each|several|two|three|four|five|many|few)\s+[a-z]+)\s+(on|off|up|down|in|out|away)(?=\s*(?:[,;.!?]|$)|\s+(?:and|or|but|before|after|when|while|because|now|please|then|first|today|tomorrow|immediately)\b)/i.exec(rest);
    if (!match) continue;
    const phrase = `${root} ${match[2].toLowerCase()}`;
    if (!dictionary.curatedPhrases.includes(phrase)) continue;
    const target = lookupPhrase(dictionary, phrase)?.[0];
    const end = start + main.text.length + match[0].length;
    if (!target || protected_.some((span) => overlaps(span, start, end))) continue;
    const [head, ...particle] = target.split(" ");
    const participle = main.tags.includes("Participle") || /perfect|passive/.test(group.verb?.grammar.form ?? "");
    // "put" has identical present and past forms; like the predicate stage, a
    // declarative subject (a pronoun/noun right before the verb, no auxiliary)
    // defaults to past ("She put the book down." -> "picked"), while "Please
    // put ..." and bare imperatives keep the base form.
    const mainIndex = clauseTerms.findIndex((term) => term.text === main.text);
    const previous = mainIndex > 0 ? clauseTerms[mainIndex - 1] : undefined;
    const declarativePut = root === "put" && main.text.toLowerCase() === "put" &&
      Boolean(previous && (previous.tags.includes("Pronoun") || previous.tags.includes("Noun"))) &&
      !clauseTerms.some((term) => term.tags.includes("Auxiliary") || term.tags.includes("Modal"));
    const headForm = declarativePut ? conjugateForms(head)?.PastTense ?? head : head;
    const replacement = `${matchCase(main.text, declarativePut ? headForm : inflectLike(main.text, headForm, participle))} ${match[1]}${particle.length ? ` ${particle.join(" ")}` : ""}`;
    return { start, end, original: clause.slice(start, end), replacement, source: "override", method: "antonym" };
  }
  return undefined;
}

function flipPredicate(doc: ReturnType<typeof nlp>, terms: Term[], spans_: Array<{ text: string; start: number; end: number; tags: string[] }>, clause: string, dictionary: Dictionary, decisions_: Decision[] | undefined, isQuestion: boolean, protected_: Array<[number, number]> = []): PredicateOutcome | undefined {
  // "used to" is a semi-modal frame: the opposite is clause negation
  // ("He used to smoke." -> "He did not use to smoke."), never a lexical
  // verb flip inside the frame ("talk" -> "keep quiet").
  if (/\bused\s+to\s+\w/i.test(clause)) {
    decisions_?.push({ word: "used to", action: "skip", detail: "A 'used to' frame is negated as a whole; trying later stages." });
    return undefined;
  }
  const verbs = doc.verbs().json() as Verb[];
  if (!verbs.length) return undefined;
  const copulaGroup = verbs.find((verb) => verb.verb?.grammar.copula);
  if (copulaGroup) {
    const complement = flipCopulaComplement(terms, spans_, clause, dictionary, doc, decisions_, isQuestion);
    if (complement) return complement;
    // No complement flip: fall through to the other verb groups so reported
    // speech negates the reporting verb ("He does not think the answer is
    // correct.") instead of flipping the reported content.
  }
  // Try every verb group compromise found; use the first whose root has a
  // usable antonym ("Prices increased." may mis-parse "Prices" as the verb).
  for (const group of verbs) {
    const metadata = group.verb;
    if (!metadata) continue;
    const verbTerms = group.terms;
    // An adverb inside the verb group ("She completely agreed.") is not the
    // main verb: choosing it misaligned the replacement span and produced
    // "She disagree agreed.".
    const main = verbTerms.find((term) => !term.tags.includes("Auxiliary") && !term.tags.includes("Copula") && !term.tags.includes("Particle") && !term.tags.includes("Adverb")) ??
      verbTerms[verbTerms.length - 1];
    if (!main) continue;
    const invertedPerfect = isQuestion && /^\s*(has|have|had)\b/i.test(clause);
    // Sentence-initial has/have/had in a question is the perfect auxiliary,
    // even when Compromise misses the participle ("Had the sun set?" tags
    // "set" as a noun). Flipping it produced "Lacked the sun set?".
    const trailingVerb = (() => {
      for (let index = terms.length - 1; index >= 0; index--) {
        if (/[\p{L}]/u.test(terms[index].text)) return nlp(terms[index].text).has("#Verb");
      }
      return false;
    })();
    if (invertedPerfect && /^(has|have|had)$/i.test(main.text) && (verbs.length > 1 || trailingVerb)) continue;
    const participle = main.tags.includes("Participle") || /perfect|passive/.test(metadata.grammar.form ?? "") || invertedPerfect;
    const root = (metadata.infinitive || metadata.root || main.text).toLowerCase().split(" ")[0].replace(/[^a-z'-]/g, "");
    const mainSpan = spans_.find((span) => span.text === main.text);
    const start = mainSpan?.start ?? clause.indexOf(main.text);
    if (start < 0) continue;
    // A curated phrase pass already owns this span ("Pick up" -> "Put down"):
    // flipping the verb again would undo the phrase replacement.
    if (protected_.some((span) => overlaps(span, start, start + main.text.length))) continue;
    // Achievement/speech-act collocations ("broke the record"): flipping the
    // verb pairs damage with achievement; hold instead.
    if (VERB_SENSE_HOLDS.test(clause.slice(start + main.text.length))) {
      decisions_?.push({ word: root, action: "skip", detail: `This verb+object collocation ("${root} ...") changes meaning when paired; trying later stages.` });
      continue;
    }
    // "Keep the window open." keeps an object in a state; pairing keep/lose
    // distorts it ("Lose the window open."). Flip the complement instead.
    if (/^keep$/i.test(root) && /^\s+(?:the|a|an|my|your|his|her|its|our|their|this|that|these|those)\s+[\p{L}]+\s+[\p{L}]+/iu.test(clause.slice(start + main.text.length))) {
      decisions_?.push({ word: root, action: "skip", detail: `"keep" holds an object in a state; the complement flips instead; trying later stages.` });
      continue;
    }
    // An adjective-capable word in COMPLEMENT position (after a copula,
    // "Are these answers correct?" — Compromise mis-tags "correct") is the
    // complement stage's job; flipping it as a verb gave "answers falsify".
    // Sentence-initial or post-subject verbs ("Open the door.", "Does she
    // like tea?") keep their antonym path.
    const mainIndex = terms.findIndex((term) => term.text === main.text);
    const complementPosition = mainIndex > 0 && terms.slice(0, mainIndex).some((term) => term.tags.includes("Copula"));
    if (main.tags.includes("Infinitive") && complementPosition &&
      (lookup(dictionary, root, "a").length || nlp(root).has("#Adjective"))) continue;
    // Phrasal verb: "turned on" -> "turned off" (curated pairs only, so a
    // WordNet phrase like "live in/live out" cannot hijack a sentence).
    const particle = clause.slice(start + main.text.length).match(/^\s+([\p{L}]+)\b/u);
    if (particle) {
      const phrase = `${root} ${particle[1].toLowerCase()}`;
      // "take off" without a clothing object can mean departure or flight.
      if (phrase === "take off" && !/^\s+(the|a|an|my|your|his|her|its|our|their|this|that|these|those)\b/i.test(clause.slice(start + main.text.length + particle[0].length))) continue;
      // Bound units whose verb flip is nonsense ("broke down" -> "fixed
      // down"); they are negated instead. "give up" is exempt: its verb
      // antonym keeps the particle validly ("gave up smoking" -> "taken up
      // smoking"), so it stays out of this set.
      if (PREDICATE_BOUND_UNITS.has(phrase)) {
        decisions_?.push({ word: phrase, action: "skip", detail: `"${phrase}" is a bound unit; pairing the verb distorts it; trying later stages.` });
        continue;
      }
      if (dictionary.curatedPhrases.includes(phrase)) {
        const targets = lookupPhrase(dictionary, phrase);
        if (targets?.length) {
          const target = targets[0];
          const targetHead = target.split(" ")[0];
    // "put" has identical present and past forms; a declarative subject
    // (a pronoun/noun right before the verb, no auxiliary) defaults to past
    // for this curated phrase — "Please put ..." keeps the base form.
    const mainIndex = terms.findIndex((term) => term.text === main.text);
    const previous = mainIndex > 0 ? terms[mainIndex - 1] : undefined;
    const subjectBefore = Boolean(previous && (previous.tags.includes("Pronoun") || previous.tags.includes("Noun")));
    const inflected = root === "put" && main.text.toLowerCase() === "put" &&
      subjectBefore && !terms.some((term) => term.tags.includes("Auxiliary") || term.tags.includes("Modal"))
      ? conjugateForms(targetHead)?.PastTense ?? targetHead : inflectLike(main.text, targetHead, participle);
          const replacement = matchCase(main.text, `${inflected} ${target.split(" ").slice(1).join(" ")}`.trim());
          const end = start + main.text.length + particle[0].length;
          decisions_?.push({ word: `${root} ${particle[1]}`, action: "flip", detail: `-> ${replacement} (override phrase)` });
          return {
            edit: { start, end, original: clause.slice(start, end).trim(), replacement, source: "override", method: "antonym" },
            confidence: "high", alternatives: targets.slice(1),
          };
        }
      }
    }
    const options = lookupOptions(root, "v", dictionary);
    if (!options.length) {
      decisions_?.push({ word: root, action: "skip", detail: "No verb antonym; trying the next verb." });
      continue;
    }
    const context = contextOpposite(root, subjectOf(doc), clause.slice(start + main.text.length), options);
    // A context rule may name a word outside the listed senses ("kept
    // working" -> "stopped"); it outranks the frequency-ordered list.
    const listed = context ? options.find((item) => item.word === context.word) : undefined;
    const chosen = context && !listed ? { word: context.word, source: "override" as const } : listed ?? options[0];
    const flipAllowed = isQuestion
      ? (chosen.source === "override" || chosen.source === "direct") && !NEGATE_FIRST_QUESTION.has(root)
      : chosen.source !== "indirect" && !NEGATE_FIRST.has(root);
    if (!flipAllowed) {
      decisions_?.push({ word: root, action: "skip", detail: `Statement verbs like this are negated instead of paired (${chosen.word} felt wrong); trying later stages.` });
      continue;
    }
    // Coordinated antonym verbs ("She has bought and sold houses.") merely
    // swap into each other; the pair needs scope context and is negated.
    const otherVerbRoots: string[] = [];
    for (const term of terms) {
      if (term === main || !(term.tags.includes("Verb") || term.tags.includes("PastTense") || term.tags.includes("Participle"))) continue;
      const other = verbRoot(term.text, dictionary);
      if (other) otherVerbRoots.push(other.toLowerCase());
    }
    if (otherVerbRoots.includes(chosen.word.toLowerCase())) {
      decisions_?.push({ word: root, action: "skip", detail: `Coordinated pair ("${root} ... ${chosen.word}") swaps into itself; negated instead; trying later stages.` });
      continue;
    }
    const replacement = inflectLike(main.text, chosen.word, participle, main.tags.includes("PastTense"));
    const end = start + main.text.length;
    decisions_?.push({
      word: root, action: "flip",
      detail: `-> ${replacement} (${chosen.source})${options.length > 1 ? `; alternatives: ${displayAlternatives(options, chosen.word).join(", ")}` : ""}`,
    });
    return {
      edit: { start, end, original: main.text, replacement: matchCase(main.text, replacement), source: sourceOf(chosen), method: "antonym" },
      confidence: chosen.source === "indirect" || chosen.source === "affix" ? "medium" : "high",
      alternatives: displayAlternatives(options, chosen.word),
    };
  }
  // Compromise can tag a finite verb as an adjective ("Prices increased.").
  // Restrict recovery to inflected, curated verbs with a preceding subject.
  for (let index = 1; index < terms.length; index++) {
    const term = terms[index];
    if (!/(ed|ing)$/i.test(term.text) || terms[index + 1]?.tags.includes("Noun")) continue;
    // A gerund noun ("the building", "the ending") is not a finite verb form;
    // flipping it produced "Stay inside the destroying.".
    if (term.tags.includes("Noun") && !term.tags.includes("Verb")) continue;
    const root = verbRoot(term.text, dictionary);
    const chosen = root ? lookup(dictionary, root, "v")[0] : undefined;
    if (!root || !chosen || chosen.source !== "override" || NEGATE_FIRST.has(root)) continue;
    const span = spans_.find((item) => item.text === term.text);
    if (!span) continue;
    const replacement = matchCase(term.text, inflectLike(term.text, chosen.word, false, term.tags.includes("PastTense")));
    decisions_?.push({ word: term.text, action: "flip", detail: `-> ${replacement} (curated verb form; POS recovery)` });
    return { edit: { ...span, original: term.text, replacement, source: "override", method: "antonym" }, confidence: "medium", alternatives: [] };
  }
  // Inverted perfect question whose participle Compromise tagged as a noun
  // ("Had the sun set?"): flip that trailing verb in its participle form
  // instead of turning the auxiliary into a main verb ("Lacked the sun set?").
  if (isQuestion && /^\s*(has|have|had)\b/i.test(clause) && verbs.length === 1) {
    let last: Term | undefined;
    for (let index = terms.length - 1; index >= 0; index--) {
      if (/[\p{L}]/u.test(terms[index].text)) { last = terms[index]; break; }
    }
    const root = last && nlp(last.text).has("#Verb") ? verbRoot(last.text, dictionary) : undefined;
    const chosen = root ? lookup(dictionary, root, "v")[0] : undefined;
    const span = last ? spans_.find((item) => item.text === last.text) : undefined;
    if (last && root && chosen && span) {
      const replacement = matchCase(last.text, inflectLike(last.text, chosen.word, true));
      decisions_?.push({ word: last.text, action: "flip", detail: `-> ${replacement} (participle recovery in inverted perfect question)` });
      return { edit: { ...span, original: last.text, replacement, source: sourceOf(chosen), method: "antonym" }, confidence: "medium", alternatives: displayAlternatives([chosen], chosen.word) };
    }
  }
  decisions_?.push({ word: clause, action: "skip", detail: "No verb antonym; trying later stages." });
  return undefined;
}

function flipCopulaComplement(terms: Term[], spans_: Array<{ text: string; start: number; end: number; tags: string[] }>, clause: string, dictionary: Dictionary, doc: ReturnType<typeof nlp>, decisions_: Decision[] | undefined, isQuestion: boolean): PredicateOutcome | undefined {
  // Reported speech / attitude ("He thinks the answer is correct."): the
  // opposite negates the reporting verb ("He does not think ..."), not the
  // reported content, whose truth is out of scope. Compare in string
  // space: slice the clause up to the copula TEXT, not the term index.
  const copulaTermIndex = terms.findIndex((term) => term.tags.includes("Copula") || /^be$/i.test(term.text));
  const copulaStart = copulaTermIndex >= 0 ? clause.indexOf(terms[copulaTermIndex].text) : -1;
  if (copulaStart >= 0 && /\b(?:thinks?|says?|said|believes?|claims?|argues?|knows?)\b/i.test(clause.slice(0, copulaStart))) {
    decisions_?.push({ word: "clause", action: "skip", detail: "Reported speech negates the reporting verb, not the content; trying later stages." });
    return undefined;
  }
  const copulaIndex = terms.findIndex((term) => term.tags.includes("Copula") || /^be$/i.test(term.text));
  if (copulaIndex < 0) return undefined;
  let index = copulaIndex + 1;
  while (index < terms.length && /^(very|really|quite|extremely|so|too)$/i.test(terms[index]?.text ?? "")) index++;
  // Inverted questions put the subject after the copula: "Is he tall?" —
  // skip the subject pronoun/noun before looking at the complement ("Was the
  // decision fair?" — "decision" is the subject, "fair" the complement).
  if (isQuestion) {
    while (index < terms.length && terms[index] && (terms[index].tags.includes("Pronoun") ||
      terms[index].tags.includes("Determiner") || terms[index].tags.includes("Possessive") ||
      terms[index].tags.includes("Noun"))) index++;
  }
  if (/^(a|an|the)$/i.test(terms[index]?.text ?? "") && terms[index + 1] &&
    adjectiveLemma(terms[index + 1].text, dictionary) !== terms[index + 1].text.toLowerCase()) index++;
  const complement = terms[index];
  if (!complement) return undefined;
  const span = spans_.find((item) => item.text === complement.text);
  const start = span?.start ?? clause.indexOf(complement.text);
  if (start < 0) return undefined;
  const subject = subjectOf(doc);
  const after = clause.slice(start + complement.text.length);
  if (complement.tags.includes("Adjective") || nlp(complement.text).has("#Adjective") ||
    (!/^(a|an|the)$/i.test(complement.text) && /(?:er|est)$/i.test(complement.text) && adjectiveOptions(complement.text, dictionary).length)) {
    const word = adjectiveLemma(complement.text, dictionary);
    if (word === "bright" && PERSON_WORDS.test(headNoun(subject))) return undefined;
    if (/ing$/.test(word)) {
      const root = verbRoot(word, dictionary);
      const target = root ? lookup(dictionary, root, "v")[0] : undefined;
      if (target?.source === "override" && root && !NEGATE_FIRST.has(root)) {
        const replacement = inflectLike(word, target.word);
        decisions_?.push({ word, action: "flip", detail: `-> ${replacement} (curated progressive verb)` });
        return { edit: { start, end: start + word.length, original: complement.text, replacement, source: "override", method: "antonym" }, confidence: "medium", alternatives: [] };
      }
    }
    const options = adjectiveOptions(complement.text, dictionary);
    if (!options.length) {
      decisions_?.push({ word, action: "skip", detail: "No adjective antonym; trying later stages." });
      return undefined;
    }
    const context = contextOpposite(word, subject, after, options);
    if (!context && options[0].source === "indirect") return undefined;
    const chosen = context ?? bestOption(options)!;
    // The antonym must be adjectival: a verb-only opposite ("correct" ->
    // "falsify") produced "Are these answers falsify?".
    if (nlp(chosen.word).has("#Verb") && !nlp(chosen.word).has("#Adjective")) return undefined;
    const inList = options.some((item) => item.word === chosen.word);
    if (!inList) {
      decisions_?.push({ word, action: "flip", detail: `-> ${chosen.word} (context rule)` });
      return {
        edit: { start, end: start + complement.text.length, original: complement.text, replacement: matchCase(complement.text, inflectAdjective(complement.text, chosen.word, word)), source: "override", method: "antonym" },
        confidence: "medium", alternatives: options.slice(0, 2).map((item) => item.word),
      };
    }
    const source = chosen.source === "override" ? "override" : sourceOf(options.find((item) => item.word === chosen.word)!);
    decisions_?.push({
      word, action: "flip",
      detail: `-> ${chosen.word} (${context ? "context rule, " : ""}${source})${options.length > 1 ? `; alternatives: ${options.filter((item) => item.word !== chosen.word).slice(0, 2).map((item) => item.word).join(", ")}` : ""}`,
    });
    return {
      edit: { start, end: start + complement.text.length, original: complement.text, replacement: matchCase(complement.text, inflectAdjective(complement.text, chosen.word, word)), source, method: "antonym" },
      confidence: source === "override" || source === "wordnet-direct" ? (context ? "medium" : "high") : "medium",
      alternatives: displayAlternatives(options, chosen.word),
    };
  }
  // Non-adjective complements: "on", "inside", "above", nouns like "doctor".
  if (sideSense(clause, start, start + complement.text.length)) return undefined;
  const options = lookupOptions(complement.text, "x", dictionary);
  if (options.length) {
    decisions_?.push({ word: complement.text, action: "flip", detail: `-> ${options[0].word} (${options[0].source})` });
    return {
      edit: { start, end: start + complement.text.length, original: complement.text, replacement: matchCase(complement.text, options[0].word), source: sourceOf(options[0]), method: "antonym" },
      confidence: "high", alternatives: options.length > 1 ? displayAlternatives(options, options[0].word) : [],
    };
  }
  const nounOptions = complement.tags.includes("Noun") ? lookupOptions(complement.text, "n", dictionary) : [];
  if (nounOptions.length && NOUN_CONTEXT.has(complement.text.toLowerCase())) {
    decisions_?.push({ word: complement.text, action: "flip", detail: `-> ${nounOptions[0].word} (noun pair)` });
    return {
      edit: { start, end: start + complement.text.length, original: complement.text, replacement: matchCase(complement.text, pluralizeNoun(complement.text, nounOptions[0].word)), source: sourceOf(nounOptions[0]), method: "antonym" },
      confidence: "high", alternatives: [],
    };
  }
  decisions_?.push({ word: complement.text, action: "skip", detail: "Complement has no antonym; trying later stages." });
  return undefined;
}

function flipAdverb(terms: Term[], spans_: Array<{ text: string; start: number; end: number; tags: string[] }>, clause: string, dictionary: Dictionary, spans: Array<[number, number]>, decisions_: Decision[] | undefined): PredicateOutcome | undefined {
  for (let index = 0; index < terms.length; index++) {
    const term = terms[index];
    if (!term.tags.includes("Adverb")) continue;
    if (term.tags.includes("Negative")) continue;
    if (/^(here|there|now|then|today|very|really|quite|extremely|so|too)$/i.test(term.text)) continue;
    const span = spans_[index];
    const start = span?.start ?? clause.indexOf(term.text);
    if (start < 0) continue;
    if (spans.some((idiom) => overlaps(idiom, start, start + term.text.length))) continue;
    let options = lookupOptions(term.text, "r", dictionary);
    let inflector: ((base: string) => string) | undefined;
    // Comparative/superlative adverbs: "faster" -> lookup "fast" -> "slower".
    if (!options.length && /(er|est)$/i.test(term.text) && term.text.length >= 5) {
      const base = term.text.toLowerCase().replace(/est$/, "").replace(/er$/, "");
      options = lookupOptions(base, "r", dictionary);
      if (options.length) {
        inflector = (target: string) => target.replace(/ly$/i, "") +
          (/est$/i.test(term.text) ? "est" : "er");
      }
    }
    if (!options.length) continue;
    // "well before noon" uses "well" as an intensifier, not a quality; keep
    // it and flip the time word instead ("badly before noon" was nonsense).
    if (/^(well|badly)$/i.test(term.text) && /^\s+(before|after|until|past)\b/i.test(clause.slice(start + term.text.length))) continue;
    // A "-ly" adverb needs an adverb opposite: the WordNet lemma lookup can
    // otherwise return an adjective ("genuinely" -> "displeased"), producing
    // broken output like "He was displeased pleased.". Curated overrides are
    // reviewed and exempt ("early" -> "late" is a listed pair).
    if (options[0].source !== "override" && /ly$/i.test(term.text) && !/ly$/i.test(options[0].word)) continue;
    const replacement = inflector ? inflector(options[0].word) : options[0].word;
    decisions_?.push({ word: term.text, action: "flip", detail: `-> ${replacement} (${options[0].source})` });
    return {
      edit: { start, end: start + term.text.length, original: term.text, replacement: matchCase(term.text, replacement), source: sourceOf(options[0]), method: "antonym" },
      confidence: options[0].source === "override" || options[0].source === "direct" ? "high" : "medium",
      alternatives: options.slice(1, 3).map((item) => item.word),
    };
  }
  return undefined;
}

// Predicate and attributive adjectives. All adjective matches flip together so
// "He is tall and strong." becomes "He is short and weak." — a coordinated
// list is one assertion.
function flipAdjectives(doc: ReturnType<typeof nlp>, terms: Term[], spans_: Array<{ text: string; start: number; end: number; tags: string[] }>, clause: string, dictionary: Dictionary, spans: Array<[number, number]>, decisions_: Decision[] | undefined): { edits: Edit[]; confidence: "high" | "medium" | "low"; alternatives: string[] } | undefined {
  const subject = subjectOf(doc);
  const edits: Edit[] = [];
  const alternatives: string[] = [];
  let confidence: "high" | "medium" | "low" = "high";
  for (let index = 0; index < terms.length; index++) {
    const term = terms[index];
    // Compromise can tag the first word of a coordinated adjective list as an
    // adverb ("The room is bright, clean, and warm."); accept it when a comma
    // and a following adjective confirm the list reading, so "bright" flips
    // with its neighbours instead of staying behind.
    const commaListAdjective = term.tags.includes("Adverb") && !term.tags.includes("Adjective") &&
      /^,\s+([a-z]+)\b/i.test(clause.slice(index >= 0 ? clause.indexOf(term.text) + term.text.length : 0)) &&
      nlp(/^,\s+([a-z]+)\b/i.exec(clause.slice(clause.indexOf(term.text) + term.text.length))?.[1] ?? "").has("#Adjective");
    if (!term.tags.includes("Adjective") && !commaListAdjective) continue;
    if (term.tags.includes("ProperNoun")) continue;
    const span = spans_[index];
    const start = span?.start ?? clause.indexOf(term.text);
    if (start < 0) continue;
    if (spans.some((idiom) => overlaps(idiom, start, start + term.text.length))) continue;
    const word = adjectiveLemma(term.text, dictionary);
    if (sideSense(clause, start, start + term.text.length)) continue;
    if (/^(earlier|later)$/.test(word) && start === 0 && /^\s*,/.test(clause.slice(start + term.text.length))) continue;
    if (word === "bright" && PERSON_WORDS.test(headNoun(subject))) continue;
    if (dictionary.blocked.includes(word)) continue;
    const after = clause.slice(start + term.text.length);
    // "Many a student has failed." is a fixed construction; flipping the
    // quantifier inside it gave "Few a student has failed." — negate instead.
    if (/^(many|few)$/i.test(word) && /^\s+a\b/i.test(after)) continue;
    const attributive = terms[index + 1]?.tags.includes("Noun") && !terms[index + 1]?.tags.includes("Pronoun");
    const verb = /(?:ing|ed)$/.test(word) && !attributive ? verbRoot(word, dictionary) : undefined;
    if (verb && lookup(dictionary, verb, "v")[0]?.source === "override") continue;
    const options = adjectiveOptions(word, dictionary);
    if (!options.length) continue;
    const context = contextOpposite(word, attributive ? after : subject, after, options);
    if (!context && (options[0].source === "indirect" || (attributive && options[0].source !== "override"))) continue;
    const chosen = context ?? options[0];
    // "The food went bad." — "bad" after a linking "go/turn" is resultative;
    // flipping it gave "went good". The verb stage negates the clause instead.
    if (/^(bad|good|sour|rotten)$/i.test(word) && /\b(?:went|go|goes|gone|turn|turns|turned)\s+$/i.test(clause.slice(0, start))) continue;
    // The antonym must be adjectival: a verb-only opposite ("correct" ->
    // "falsify") produced "Are these answers falsify?".
    if (nlp(chosen.word).has("#Verb") && !nlp(chosen.word).has("#Adjective")) continue;
    const source: Source = context
      ? (options.find((item) => item.word === chosen.word) ? sourceOf(options.find((item) => item.word === chosen.word)!) : "override")
      : sourceOf(options[0]);
    const replacement = matchCase(term.text, inflectAdjective(term.text, chosen.word, word));
    decisions_?.push({
      word, action: "flip",
      detail: `-> ${replacement} (${context ? "context rule, " : ""}${source})${options.length > 1 ? `; alternatives: ${options.filter((item) => item.word !== chosen.word).slice(0, 2).map((item) => item.word).join(", ")}` : ""}`,
    });
    edits.push({ start, end: start + term.text.length, original: term.text, replacement, source, method: "antonym" });
    const intensifier = spans_[index - 1];
    if (intensifier && /^(VERY|REALLY|QUITE|EXTREMELY|SO|TOO)$/.test(intensifier.text)) {
      edits.push({ ...intensifier, original: intensifier.text, replacement: intensifier.text.toLowerCase(), source, method: "antonym" });
    }
    alternatives.push(...displayAlternatives(options, chosen.word));
    if (source === "wordnet-indirect" || source === "affix") confidence = confidence === "high" ? "medium" : confidence;
    if (context) confidence = confidence === "high" ? "medium" : confidence;
    if (!/^\s*(?:,|and\b|or\b|but\b)/i.test(after)) break;
  }
  if (edits.length) {
    const noun = findNounContextFlip(clause, edits[0], spans, dictionary);
    if (noun) edits.push(noun);
    return { edits, confidence, alternatives: [...new Set(alternatives)].slice(0, 2) };
  }
  // No adjective flip: a copula clause may still flip a non-adjective
  // complement ("The light is on." / "She is inside the house.").
  const complement = flipCopulaComplement(terms, spans_, clause, dictionary, doc, decisions_, /\?\s*$/.test(clause));
  if (complement) return { edits: [complement.edit], confidence: complement.confidence, alternatives: complement.alternatives };
  return undefined;
}

function adjectiveLemma(word: string, dictionary: Dictionary): string {
  const lower = word.toLowerCase();
  const irregular: Record<string, string> = { better: "good", worse: "bad", best: "good", worst: "bad" };
  if (irregular[lower]) return irregular[lower];
  const forms = nlp(lower).adjectives().conjugate()[0] as Record<string, string> | undefined;
  if (forms?.Adjective && lookup(dictionary, forms.Adjective, "a").length) return forms.Adjective;
  if (lookup(dictionary, lower, "a").length) return lower;
  const candidates: string[] = [];
  if (/ier$/.test(lower)) candidates.push(`${lower.slice(0, -3)}y`);
  if (/iest$/.test(lower)) candidates.push(`${lower.slice(0, -4)}y`);
  if (/est$/.test(lower)) {
    const stem = lower.slice(0, -3);
    candidates.push(stem, stem.replace(/([^aeiou])\1$/, "$1"), `${stem}e`);
  }
  if (/er$/.test(lower)) {
    const stem = lower.slice(0, -2);
    candidates.push(stem, stem.replace(/([^aeiou])\1$/, "$1"), `${lower.slice(0, -1)}e`);
  }
  for (const base of candidates) {
    if (base.length < 3) continue;
    if (lookup(dictionary, base, "a").length && [comparative(base), superlative(base)].includes(lower)) return base;
  }
  return lower;
}

function adjectiveOptions(word: string, dictionary: Dictionary): Antonym[] {
  const lemma = adjectiveLemma(word, dictionary);
  const options = lookupOptions(lemma, "a", dictionary);
  if (options.length) return options;
  // Bounded pairs are curated state opposites ("open"/"closed", "dead"/
  // "alive"); affix opposites fill the rest ("fair" -> "unfair") so the
  // complement stage matches the flipAdjectives fallback behaviour.
  const bounded = dictionary.bounded[lemma.toLowerCase()];
  if (bounded) return [{ word: bounded, source: "override" }];
  // affixOpposite always reports the "affix" source; declare it narrowly so
  // the result satisfies Antonym.
  const affix = affixOpposite(lemma, dictionary);
  return affix ? [{ word: affix.word, source: "affix" }] : [];
}

function findNounContextFlip(clause: string, applied: Edit | undefined, spans: Array<[number, number]>, dictionary: Dictionary): Edit | undefined {
  const pattern = new RegExp(`\\b(${[...NOUN_CONTEXT].join("|")})\\b`, "ig");
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(clause))) {
    const start = match.index;
    const end = start + match[0].length;
    if (applied && start < applied.end && applied.start < end) continue;
    // A secondary noun flip only joins a temporal adjective ("The day was
    // long."); otherwise "The night is quiet." would also swap night/day.
    if (applied && !TEMPORAL_ADJECTIVES.has(applied.original.toLowerCase())) continue;
    if (spans.some((span) => overlaps(span, start, end))) continue;
    const options = lookupOptions(match[0], "n", dictionary);
    if (!options.length || options[0].source !== "override") continue;
    return {
      start, end, original: match[0], replacement: matchCase(match[0], pluralizeNoun(match[0], options[0].word)),
      source: "override", method: "antonym",
    };
  }
  return undefined;
}

function flipImperative(doc: ReturnType<typeof nlp>, terms: Term[], clause: string, dictionary: Dictionary, decisions_: Decision[] | undefined, protected_: Array<[number, number]> = []): ClausePart | undefined {
  const verbs = doc.verbs().json() as Verb[];
  if (!verbs.length) return undefined;
  const metadata = verbs[0].verb;
  const main = verbs[0].terms.find((term) => !term.tags.includes("Auxiliary") && !term.tags.includes("Particle")) ?? verbs[0].terms[0];
  if (!main) return undefined;
  if (metadata?.grammar.copula || /^be$/i.test(main.text)) {
    const complement = flipCopulaComplement(terms, termSpans(clause, doc), clause, dictionary, doc, decisions_, false);
    if (complement) {
      const applied = applyEdits(clause, [complement.edit]);
      return { text: applied.text, changed: true, method: "antonym", replacements: applied.replacements, confidence: complement.confidence, alternatives: complement.alternatives };
    }
  } else {
    const predicate = flipPredicate(doc, terms, termSpans(clause, doc), clause, dictionary, decisions_, false, protected_);
    if (predicate) {
      const applied = applyEdits(clause, [predicate.edit]);
      return { text: applied.text, changed: true, method: "antonym", replacements: applied.replacements, confidence: predicate.confidence, alternatives: predicate.alternatives };
    }
  }
  // No predicate/complement flip: give the function-word and noun-pair stages
  // a chance first ("Go upstairs." -> "Go downstairs."); processPositive calls
  // negateImperative as the last resort.
  return undefined;
}

// Last-resort imperative negation (called from processPositive after the
// function-word and noun-pair stages): "Please wait here." -> "Please do not
// wait here." Never negates a span the curated phrase pass already flipped,
// and lowercases the verb ("Do not Go upstairs." was malformed).
function negateImperative(doc: ReturnType<typeof nlp>, clause: string, decisions_: Decision[] | undefined, protected_: Array<[number, number]> = []): ClausePart | undefined {
  const verbs = doc.verbs().json() as Verb[];
  const main = verbs[0]?.terms.find((term) => !term.tags.includes("Auxiliary") && !term.tags.includes("Particle")) ?? verbs[0]?.terms[0];
  if (!main) return undefined;
  const start = clause.indexOf(main.text);
  if (start < 0 || protected_.some((span) => overlaps(span, start, start + main.text.length))) return undefined;
  const lowered = main.text.toLowerCase();
  const negated = `${clause.slice(0, start)}do not ${lowered}${clause.slice(start + main.text.length)}`;
  decisions_?.push({ word: main.text, action: "flip", detail: "-> do not " + lowered + " (negation)" });
  return {
    text: negated, changed: true, method: "negation",
    replacements: [{ original: main.text, replacement: `do not ${lowered}`, source: "negation" }],
    confidence: "medium", alternatives: [],
  };
}

// Rejects compromise negation output that is not valid English, e.g.
// "Prices increased." -> "Do not Prices increased." The word after
// "do/does/did not" must read as a verb.
function negationLooksBroken(result: string): boolean {
  const after = /\b(?:do|does|did|can|could|will|would|should|must|may|might)\s+not\s+([A-Za-z']+)\b/i.exec(result);
  if (after && (!nlp(`I ${after[1]}`).has("#Verb") || nlp(after[1]).has("#PastTense") ||
    nlp(after[1]).has("#Plural"))) return true;
  if (/\bnot\s+(not\s+)/i.test(result)) return true;
  // A trailing "not" after a non-auxiliary word ("Was the decision fair not?")
  // is not English negation; the cue belongs right after the auxiliary.
  const trailing = /\b([A-Za-z']+)\s+not\s*[?.!]*\s*$/.exec(result);
  if (trailing && !nlp(trailing[1]).has("#Auxiliary") && !/^(do|does|did|can|could|will|would|should|must|may|might|have|has|had|is|are|am|was|were)$/i.test(trailing[1])) return true;
  return false;
}

function manualNegate(clause: string): string | undefined {
  const modal = negateModal(clause, undefined);
  if (modal) return modal;
  const be = /\b(is|are|am|was|were|has|have|had)\s+([\p{L}])/iu.exec(clause);
  if (be && be.index !== undefined) {
    return `${clause.slice(0, be.index)}${be[1]} not${clause.slice(be.index + be[1].length)}`;
  }
  const doSupport = /\b(do|does|did)\s+([\p{L}])/iu.exec(clause);
  if (doSupport && doSupport.index !== undefined) {
    return `${clause.slice(0, doSupport.index)}${doSupport[1]} not${clause.slice(doSupport.index + doSupport[1].length)}`;
  }
  // Bare finite verb: rebuild with do-support and the verb's base form
  // ("She smiled." -> "She did not smile."; "He works here." -> "He does not work here.").
  const terms = (nlp(clause).json()[0]?.terms ?? []) as Term[];
  for (let index = 0; index < terms.length; index++) {
    const term = terms[index];
    if (!index || term.tags.includes("Noun")) continue;
    if (term.tags.includes("Auxiliary") || term.tags.includes("Copula")) continue;
    const before = terms.slice(0, index).map((item) => item.text).join(" ");
    const after = terms.slice(index + 1).map((item) => item.text).join(" ");
    const prefix = before ? `${before} ` : "";
    const suffix = after ? ` ${after}` : "";
    if (term.tags.includes("PastTense") || nlp(term.text).has("#PastTense")) {
      const forms = nlp(term.text).verbs().conjugate()[0] as Record<string, string> | undefined;
      const base = typeof forms?.Infinitive === "string" ? forms.Infinitive : undefined;
      if (typeof base === "string" && base.toLowerCase() !== term.text.toLowerCase()) {
        return `${prefix}did not ${base}${suffix}`;
      }
      continue;
    }
    if (term.tags.includes("PresentTense") && /s$/i.test(term.text) && !/ss$/i.test(term.text)) {
      const forms = nlp(term.text).verbs().conjugate()[0] as Record<string, string> | undefined;
      const base = typeof forms?.Infinitive === "string" ? forms.Infinitive : undefined;
      if (typeof base === "string" && base.toLowerCase() !== term.text.toLowerCase()) {
        return `${prefix}does not ${base}${suffix}`;
      }
      continue;
    }
    if (term.tags.includes("Verb") || term.tags.includes("Infinitive")) {
      return `${prefix}do not ${term.text}${suffix}`;
    }
  }
  return undefined;
}

// Semi-modal negation that Compromise renders ungrammatically: "She has to
// leave." -> "She has not to leave." and "He used to smoke." -> "He did not
// used to smoke.". Both need do-support: "does not have to", "did not use to".
function negateSemiModal(clause: string): string | undefined {
  const haveTo = /^(.*?\b)(has|have|had)\s+to\b([\s\S]*)$/i.exec(clause);
  if (haveTo) {
    const doForm = /^(has)$/i.test(haveTo[2]) ? "does" : /^(have)$/i.test(haveTo[2]) ? "do" : "did";
    return `${haveTo[1]}${doForm} not have to${haveTo[3]}`;
  }
  const usedTo = /^(.*?\b)used\s+to\b([\s\S]*)$/i.exec(clause);
  if (usedTo) return `${usedTo[1]}did not use to${usedTo[2]}`;
  return undefined;
}

// Post-flip guard: the rules must never emit malformed English, and broken
// shapes must not carry a high-confidence label. Each pattern below
// reproduced a real broken output before this guard existed; a match holds
// the sentence for review instead.
function outputLooksBroken(text: string): boolean {
  // do-support auxiliary followed by a finite past form: "Do closed the gate."
  const terms = (nlp(text).json()[0]?.terms ?? []) as Term[];
  for (let index = 0; index < terms.length - 1; index++) {
    const term = terms[index];
    if (!/^(do|does|did)$/i.test(term.text) || !term.tags.includes("Auxiliary")) continue;
    const next = terms[index + 1];
    if (next.tags.includes("PastTense") && !next.tags.includes("Adjective") && !next.tags.includes("Noun")) return true;
  }
  if (/\bno\s+of\b/i.test(text)) return true; // "No of the boxes are empty."
  if (/\bto\s+to\b/i.test(text)) return true; // "He has to to school."
  // Dangling semi-modal: the complement was dropped ("He has to." for "does
  // not have to go").
  if (/\b(?:have|has|had|need|needs|ought|used)\s+to\s*[.!?;,]?\s*$/i.test(text)) return true;
  // A negation prefix duplicated its stem: "He was displeased pleased."
  if (/\b(?:dis|un|im|il|ir|in)([a-z]{3,})\s+\1\b/i.test(text)) return true;
  // Compromise's ungrammatical "used to" negation: "did not used to".
  if (/\bdid\s+not\s+used\b/i.test(text) || /\bdidn['\u2019]t\s+used\b/i.test(text)) return true;
  return false;
}

function negateClause(clause: string, spans: Array<[number, number]>, decisions_: Decision[] | undefined): ClausePart | undefined {
  if (spans.length) return undefined;
  const semi = negateSemiModal(clause);
  if (semi) {
    decisions_?.push({ word: "clause", action: "flip", detail: "-> negated semi-modal with do-support (negation)" });
    const result = flipPolarity(semi, NEGATIVE_POLARITY, spans);
    return {
      text: result, changed: true, method: "negation",
      replacements: [textChange(clause, result, "negation")], confidence: "high", alternatives: [],
    };
  }
  const doc = nlp(clause);
  doc.verbs().toLowerCase();
  doc.sentences().toNegative();
  let result = doc.text();
  // Compromise negates "used to" ungrammatically ("did not used to"); the
  // auxiliary spelling is "use to" after do-support.
  result = result.replace(/\b(did not|didn['\u2019]t)\s+used\b/gi, (_match, auxiliary: string) => `${auxiliary} use`);
  if (result === clause || !/\bnot\b|n['\u2019]t\b/i.test(result) || negationLooksBroken(result)) {
    result = manualNegate(clause) ?? result;
  }
  if (result === clause || !/\bnot\b|n['\u2019]t\b/i.test(result) || negationLooksBroken(result)) {
    decisions_?.push({ word: clause, action: "hold", detail: "Negation could not be applied." });
    return undefined;
  }
  result = result.replace(/\bcan not\b/gi, "cannot");
  // Compromise drops the final punctuation on some negations ("The sign says
  // OPEN." -> "The sign does not say OPEN"); restore it. The period may sit
  // right after a word ("OPEN."), so do not require whitespace before it.
  if (/[.!?]$/.test(clause.trimEnd()) && !/[.!?]["'\u2019]?$/.test(result.trimEnd())) {
    result = result.trimEnd().replace(/["'\u2019]?$/, "") + clause.trimEnd().slice(-1);
  }
  result = flipPolarity(result, NEGATIVE_POLARITY, spans);
  const replacements = [textChange(clause, result, "negation")];
  decisions_?.push({ word: "clause", action: "flip", detail: "-> negated (negation)" });
  return {
    text: result, changed: true, method: "negation", replacements, confidence: "high", alternatives: [],
  };
}

function flipClause(clause: string, dictionary: Dictionary, spans: Array<[number, number]>, decisions_: Decision[] | undefined): ClausePart {
  const prefix = /^([\s,;:\u2014\u2013]+)(\S[\s\S]*)$/.exec(clause);
  if (prefix) {
    const part = flipClause(prefix[2], dictionary, idiomSpans(prefix[2], dictionary), decisions_);
    return { ...part, text: prefix[1] + part.text };
  }
  if (spans.length) {
    // ponytail: protect the whole idiom clause; narrow to phrase scope when a tested parser supports it.
    decisions_?.push({ word: clause, action: "hold", detail: "An idiom needs context; clause preserved." });
    return { text: clause, changed: false, reason: "An idiom needs context.", replacements: [], confidence: "low", alternatives: [] };
  }
  // Curated phrase pairs replace first and their spans are protected, so
  // clause stages work on the rest without re-flipping the replacement.
  const phrasePass = applyPhraseMatches(clause, dictionary, spans);
  const working = phrasePass?.text ?? clause;
  const spanList = phrasePass ? [...spans, ...phrasePass.ranges] : spans;
  const mergePhrase = (part: ClausePart): ClausePart => {
    if (!phrasePass) return part;
    if (!part.changed) {
      return { text: working, changed: true, method: "antonym", replacements: phrasePass.replacements, confidence: "high", alternatives: [] };
    }
    return { ...part, replacements: [...phrasePass.replacements, ...part.replacements] };
  };
  const doc = nlp(working);
  const terms = (doc.json()[0]?.terms ?? []) as Term[];
  const verb = (doc.verbs().json() as Verb[])[0];
  const fragment = !hasVerb(terms) || (verb?.verb?.grammar.isInfinitive && !doc.verbs().subjects().found);
  const scopedAdjective = /\b(nothing|nobody|no one)\s+[a-z-]+\s*:/i.test(working);
  if (fragment || scopedAdjective || /^aging\s+(up|down)\b/i.test(working.trim())) {
    const part = fragmentFlip(working, dictionary, spanList, decisions_);
    if (part.changed) return mergePhrase({ ...part, replacements: part.replacements ?? [], confidence: part.confidence ?? "medium", alternatives: part.alternatives ?? [] });
    if (phrasePass) return mergePhrase({ ...part, replacements: [], alternatives: [], confidence: part.confidence ?? "low" });
  }
  // Negation cues inside protected phrase spans do not own the clause:
  // "what it isn't" stays as the phrase replacement wrote it.
  const blanked = blankRanges(working, spanList);
  const negative = (verb?.verb?.negative && !phrasePass) || NEGATION_CUE.test(blanked) || /\bn['\u2019]t\b/i.test(blanked);
  if (negative) return mergePhrase(processNegative(working, dictionary, spanList, decisions_));
  return mergePhrase(processPositive(working, dictionary, spanList, decisions_));
}

function polish(text: string, original: string): string {
  let result = fixArticles(text);
  result = result.replace(/\s{2,}/g, (match) => (match.includes("\n") || match.includes("\t") ? match : " "));
  result = result.replace(/\s+([.,!?;:])/g, "$1");
  const first = result.match(/[\p{L}]/u);
  if (/^\s*[A-Z]/.test(original) && first && first.index !== undefined && first.index === result.search(/\S/)) {
    result = result.replace(/^(\s*)([\p{L}])/u, (_m, space: string, letter: string) => space + letter.toUpperCase());
  }
  return result;
}

function flipSentence(text: string, dictionary: Dictionary, decisions_: Decision[] | undefined): ResultPart {
  const unsupportedScope = /\bnot only\b|\bnot necessarily\b|\banything but\b|\bonly (?:a )?(?:few|little)\b|\bno (?:fewer|less)\s+than\b|\bno (?:less|more)\b|\bfar from\b|\bat least\b|\ball except\b|\b(almost|nearly)\s+(everyone|everybody|all|nobody|no one|no)\b|\b(hardly|scarcely|barely)\s+(?:any\b|\w+\s+(?:anyone|anybody)\b)/i;
  const incomplete = /\b(?:is|are|am|was|were)(?:\s+(?:not|very|really|quite))?\s*[.!?]*$/i;
  const negativeUniversal = /\b(all|every|everyone|everybody)\b.+\bnot\b|\bnot\s+all\b.+\bnot\b/i;
  // Tag questions ("The gate is open, isn't it?"), fronted negative inversion
  // ("Not until Monday did he leave."), extraposition ("It is impossible
  // that..."), sentence-initial "only", and "even if" carry scope the rules
  // cannot resolve; the sentence stays unchanged.
  const tagQuestion = /,\s*(?:[\w']+n['\u2019]t\b|(?:is|are|was|were|do|does|did|can|could|will|would|should|shall|has|have|had)\b(?:\s+not)?)\s+(?:he|she|it|they|we|you|i)\b/i;
  // Fronted negative inversion has the aux-before-subject signature somewhere
  // in the sentence ("Rarely have I seen...", "Not until Monday did he
  // leave"); "hardly anyone came" has the adverb inside the subject phrase
  // and still flips normally.
  const frontedInversion = /^\s*(?:not\s+until|rarely|seldom|hardly|scarcely|under\s+no\s+circumstances|no\s+fewer|no\s+less|never\s+before)\b/i.test(text) &&
    /\b(?:have|has|had|do|does|did|can|could|will|would|should|must)\b\s+(?:he|she|it|they|we|you|i)\b/i.test(text);
  // Comparatives with an embedded clause after "than" ("taller than he
  // thought she would be") need scope analysis.
  const comparativeEmbedded = /\bthan\b[\s\S]*\b(?:thought|expected|believed|assumed|imagined|said)\b/i;
  const extraposition = /^\s*it\s+(?:is|was)\s+[\w-]+\s+that\b/i;
  const conditionalEven = /^\s*even\s+(?:if|though)\b/i;
  const onlySubject = /^\s*only\b/i;
  // A text that is exactly a curated phrase has a reviewed whole-unit
  // opposite ("what it is" -> "what it isn't"); the incomplete-sentence
  // guard does not apply to it.
  const exactPhrase = dictionary.curatedPhrases.includes(text.trim().toLowerCase().replace(/\s+/g, " "));
  // ponytail: conditional scope is held; add explicit conditional rules with reviewed examples.
  if (/^\s*(?:even\s+)?(?:if|unless)\b/i.test(text) || unsupportedScope.test(text) || (incomplete.test(text) && !exactPhrase) || negativeUniversal.test(text) ||
    tagQuestion.test(text) || frontedInversion || extraposition.test(text) || conditionalEven.test(text) || onlySubject.test(text) || comparativeEmbedded.test(text)) {
    decisions_?.push({ word: text, action: "hold", detail: "The scope is ambiguous or the sentence is incomplete." });
    return review(text, "The scope is ambiguous or the sentence is incomplete.");
  }
  const response = /^(yes(?=\s|[,!.?]|$)|no(?=\s*[,!.?]|$))([,!.?]?\s*)/i.exec(text);
  if (response) {
    const replacement = matchCase(response[1], response[1].toLowerCase() === "yes" ? "no" : "yes");
    const rest = text.slice(response[0].length);
    const part = rest ? flipSentence(rest, dictionary, decisions_) : { text: "", changed: false };
    decisions_?.push({ word: response[1], action: "flip", detail: `-> ${replacement} (response word)` });
    return { ...part, text: replacement + response[2] + part.text, changed: true, method: "antonym", replacements: [{ original: response[1], replacement, source: "override" }, ...(part.replacements ?? [])], confidence: part.confidence ?? "high" };
  }
  const base = simplifyDoubleNegation(text);
  if (base !== text) {
    // The prefix pass must not run here: the text was just de-negated, so
    // attaching "un-" would re-negate it ("not not happy" -> "unhappy").
    const paired = fragmentFlip(base, dictionary, idiomSpans(base, dictionary), decisions_);
    const simplified = textChange(text, base, "negation");
    decisions_?.push({ word: simplified.original, action: "flip", detail: `-> ${simplified.replacement || "removed"} (double negation)` });
    if (paired.changed) return { ...paired, replacements: [simplified, ...(paired.replacements ?? [])] };
    return { text: base, changed: true, method: "negation", replacements: [simplified], confidence: "high" };
  }
  if (/["\u201c\u201d]/.test(text)) return review(text, "Quoted text needs context.");
  const suggestion = /^(let['\u2019]s|let us)\s+/i.exec(text);
  if (suggestion) {
    const part = flipSentence(text.slice(suggestion[0].length), dictionary, decisions_);
    return { ...part, text: suggestion[0] + part.text.replace(/^[A-Z]/, (letter) => letter.toLowerCase()) };
  }
  const relative = /\b(that|who|which)\b[\s\S]+\b(?:is|are|am|was|were|has|have|had|will|would|can|could)\b[\s\S]+\b(?:is|are|am|was|were|has|have|had|will|would|can|could)\b/i;
  if (relative.test(text)) return review(text, "An embedded relative clause needs scope analysis.");
  // Any relative/that clause with two or more verbs also needs scope analysis:
  // flipping the inner verb would change the reported or relative content
  // ("The man who knows her is honest.", "She denied that anyone was missing.").
  // Exception: a main-verb reporting clause ("She said that he is happy.") has
  // an established negation behavior covered by regression tests.
  if (/\b(?:that|who|which)\b/i.test(text) && (nlp(text).verbs().json() as Verb[]).length >= 2 && !exactPhrase &&
    !/^\s*[\w']+\s+(?:thinks?|said|says|believes?|claims?|argues?|knows?)\b/i.test(text)) {
    return review(text, "A relative or reported clause with two verbs needs scope analysis.");
  }
  const spans = idiomSpans(text, dictionary);
  const segments = splitClauses(text, spans);
  const parts: ClausePart[] = [];
  const subordinateFirst = SUBORDINATORS.test(text.match(/^\s*([a-z]+)/i)?.[1] ?? "");
  let primaryChanged = false;
  for (const segment of segments) {
    if (!subordinateFirst && primaryChanged && SUBORDINATORS.test(segment.joiner)) {
      parts.push({ text: segment.text, changed: false, replacements: [], confidence: "high", alternatives: [] });
      decisions_?.push({ word: segment.text.trim(), action: "keep", detail: "The main clause already changed; subordinate clause preserved." });
      continue;
    }
    const part = flipClause(segment.text, dictionary, idiomSpans(segment.text, dictionary), decisions_);
    // A lexical opposite in a later clause takes priority over an earlier
    // fallback negation, unless the sentence begins with a subordinator.
    if (!subordinateFirst && part.changed && part.method === "antonym" && parts.length && parts.every((item) => !item.changed || item.method === "negation")) {
      for (let index = 0; index < parts.length; index++) parts[index] = { text: segments[index].text, changed: false, replacements: [], confidence: "high", alternatives: [] };
    }
    parts.push(part);
    if (part.changed && part.method !== "negation") primaryChanged = true;
    if (part.changed && /\b(that|who|which)\b/i.test(segments[parts.length]?.joiner ?? "")) primaryChanged = true;
  }
  const changed = parts.filter((part) => part.changed);
  if (!changed.length) {
    const reason = parts.find((part) => part.reason)?.reason ??
      "No supported opposite was found for this sentence.";
    decisions_?.push({ word: text, action: "hold", detail: reason });
    return review(text, reason);
  }
  const rebuilt = parts.map((part) => part.text).join("");
  // Coordinated opposite verbs split at "and" ("She has bought and sold
  // houses.") merely swap into each other; hold the sentence instead.
  const allReplacements = changed.flatMap((part) => part.replacements);
  for (let i = 0; i < allReplacements.length; i++) {
    for (let j = i + 1; j < allReplacements.length; j++) {
      if (allReplacements[i].replacement.toLowerCase() === allReplacements[j].original.toLowerCase() &&
        allReplacements[j].replacement.toLowerCase() === allReplacements[i].original.toLowerCase()) {
        decisions_?.push({ word: text, action: "hold", detail: "Coordinated opposite verbs swap into each other; held for review." });
        return review(text, "Coordinated opposite verbs swap into each other, so the sentence is held for review.");
      }
    }
  }
  // Never emit malformed English: hold the sentence instead. Broken output
  // with a high-confidence label is worse than an explained hold.
  if (outputLooksBroken(rebuilt)) {
    decisions_?.push({ word: text, action: "hold", detail: "The rules produced malformed English; held for review." });
    return review(text, "The transformation produced malformed English, so the sentence is held for review.");
  }
  const replacements = changed.flatMap((part) => part.replacements);
  const held = parts.filter((part) => part.reason).length;
  const confidence: ResultPart["confidence"] = held > 0 ? "medium" :
    changed.some((part) => part.confidence === "low") ? "low" :
    changed.some((part) => part.confidence === "medium") ? "medium" : "high";
  return {
    text: polish(rebuilt, text), changed: true,
    method: changed[0].method,
    replacements, confidence,
    alternatives: changed.flatMap((part) => part.alternatives).slice(0, 2),
    ...(held ? { reason: `${held} clause${held === 1 ? "" : "s"} needed context and stayed unchanged.` } : {}),
  };
}

// Restricted Damerau-Levenshtein: true when the words are one edit apart
// (substitution, insertion, deletion, or adjacent transposition).
function withinOneEdit(left: string, right: string): boolean {
  if (left === right) return false;
  if (Math.abs(left.length - right.length) > 1) return false;
  if (left.length > right.length) [left, right] = [right, left];
  if (left.length === right.length) {
    const differences: number[] = [];
    for (let index = 0; index < left.length; index++) {
      if (left[index] !== right[index]) differences.push(index);
      if (differences.length > 2) return false;
    }
    return differences.length === 1 || (differences.length === 2 && differences[1] === differences[0] + 1 &&
      left[differences[0]] === right[differences[1]] && left[differences[1]] === right[differences[0]]);
  }
  // left is one character shorter: one insertion into left must produce right.
  let skipped = false;
  let leftIndex = 0;
  for (let rightIndex = 0; rightIndex < right.length; rightIndex++) {
    if (left[leftIndex] === right[rightIndex]) { leftIndex++; continue; }
    if (skipped) return false;
    skipped = true;
  }
  return true;
}

// Typo tolerance: when a token is absent from the dictionary but sits one
// edit away from a known antonym-carrying word, offer the correction instead
// of flipping anything. Plural/singular pairs are excluded: they are not typos.
function typoCandidates(key: string, dictionary: Dictionary): string[] {
  if (!/^[a-z][a-z'-]{2,}$/.test(key)) return [];
  const pool = Object.keys(dictionary.entries);
  const hits: string[] = [];
  for (const candidate of pool) {
    if (!/^[a-z]+$/.test(candidate)) continue;
    if (candidate === `${key}s` || candidate === key.replace(/s$/, "")) continue;
    if (withinOneEdit(key, candidate)) hits.push(candidate);
  }
  // Common words first: a typo is most plausibly a frequent word.
  return hits.sort((left, right) => oppositeRank(dictionary, right) - oppositeRank(dictionary, left)).slice(0, 3);
}

// Plural inputs: offer the singular's antonym inflected back to the plural
// ("problems" -> "solutions"). Irregular pairs are stored in Maps so inherited
// object properties ("__proto__", "constructor") can never be resolved.
const IRREGULAR_NOUN_FORMS: Array<[string, string]> = [
  ["child", "children"], ["man", "men"], ["woman", "women"], ["person", "people"],
  ["foot", "feet"], ["tooth", "teeth"], ["mouse", "mice"], ["goose", "geese"],
  ["ox", "oxen"], ["louse", "lice"], ["wolf", "wolves"], ["knife", "knives"],
  ["wife", "wives"], ["life", "lives"], ["leaf", "leaves"], ["half", "halves"],
  ["self", "selves"], ["loaf", "loaves"], ["thief", "thieves"],
];
const SINGULAR_OF = new Map(IRREGULAR_NOUN_FORMS.map(([singular, plural]) => [plural, singular]));
const PLURAL_OF = new Map(IRREGULAR_NOUN_FORMS);
// Nouns that end in s but have no singular form; stripping the s would find a
// wrong lemma ("news" -> "new" -> "olds").
const INVARIANT_S_NOUNS = /^(news|physics|mathematics|economics|politics|athletics|linguistics|gymnastics|electronics|statistics|billiards|darts|measles|mumps)$/;
function singularize(key: string): string | undefined {
  const lower = key.toLowerCase();
  if (INVARIANT_S_NOUNS.test(lower)) return undefined;
  const irregular = SINGULAR_OF.get(lower);
  if (irregular) return irregular;
  if (/ies$/.test(lower) && lower.length > 4) return `${lower.slice(0, -3)}y`;
  if (/(?:ches|shes|xes|zes|sses|oes)$/.test(lower)) return lower.slice(0, -2);
  if (/s$/.test(lower) && !/ss$/.test(lower) && lower.length > 3) return lower.slice(0, -1);
  return undefined;
}
function pluralizeBase(base: string): string {
  const irregular = PLURAL_OF.get(base.toLowerCase());
  if (irregular) return irregular;
  if (/(?:s|x|z|ch|sh)$/.test(base)) return `${base}es`;
  if (/[^aeiou]y$/.test(base)) return `${base.slice(0, -1)}ies`;
  return `${base}s`;
}

function flipWord(text: string, dictionary: Dictionary, decisions_: Decision[] | undefined): FlipResult {
  const match = text.match(/^(\s*[^\p{L}\p{N}]*)([\p{L}\p{N}][\p{L}\p{N} '\u2019-]*?)([^\p{L}\p{N}]*\s*)$/u);
  if (!match) return { parts: [review(text, "Enter one English word or a dictionary phrase.")], changed: 0, note: "No supported word found." };
  const [, lead, word, trail] = match;
  const key = word.toLowerCase().replace(/\u2019/g, "'");
  decisions_?.push({ word: key, action: "lookup", detail: "Word mode lookup." });
  if (dictionary.blocked.includes(key)) return { parts: [review(text, "This word is blocked from automatic changes.")], changed: 0, note: "This word needs context." };
  const phraseTargets = lookupPhrase(dictionary, key);
  let options = lookup(dictionary, key);
  let plural = false;
  if (!options.length && !key.includes(" ") && !/(?:er|est)$/i.test(key)) {
    const singular = singularize(key);
    if (singular) {
      const singularOptions = lookup(dictionary, singular);
      if (singularOptions.length) {
        plural = true;
        options = singularOptions.map((item) => ({ ...item, word: pluralizeBase(item.word) }));
      }
    }
  }
  if (!options.length && /(?:er|est)$/i.test(key)) {
    const lemma = adjectiveLemma(key, dictionary);
    if (lemma !== key) options = lookup(dictionary, lemma, "a").map((item) => ({ ...item, word: inflectAdjective(key, item.word, lemma) }));
  }
  const candidates: Array<{ word: string; source: Source }> = [
    ...((key.includes(" ") || key.includes("-")) ? phraseTargets ?? [] : []).map((target) => ({
      word: target,
      source: dictionary.curatedPhrases.includes(key) ? "override" as Source
        : dictionary.wiktionaryPhrases.includes(key) ? "wiktionary" as Source
        : "wordnet-direct" as Source,
    })),
    ...options.map((item) => ({ word: item.word, source: sourceOf(item) })),
  ];
  const affix = !candidates.length ? affixOpposite(word, dictionary) : undefined;
  if (affix) candidates.push(affix);
  if (candidates.length && candidates.every((item) => item.source === "wordnet-indirect" || item.source === "affix")) {
    return { parts: [review(text, "Only indirect or prefix-derived relations are listed; they do not establish a reliable opposite.")], changed: 0, note: "No reliable antonym is listed. Try a sentence for context." };
  }
  if (!candidates.length) {
    // Not a known word: offer spelling corrections when the token is one edit
    // away from a dictionary word. Nothing is flipped until the user chooses.
    const lexicon = (nlp.model() as { one: { lexicon: Record<string, unknown> } }).one.lexicon;
    const fixes = Object.hasOwn(dictionary.entries, key) || Object.hasOwn(lexicon, key) ? [] : typoCandidates(key, dictionary);
    if (fixes.length) {
      return {
        parts: [review(text, `Possible typo of "${fixes[0]}".`)], changed: 0,
        note: `Possible typo. Choose a correction to fix the spelling, then flip again; the original stays until you choose.`,
        choices: fixes.map((fix) => ({ label: fix, text: lead + matchCase(word, fix) + trail })),
      };
    }
    return {
      parts: [review(text, "No direct antonym is listed for this word or phrase.")], changed: 0,
      note: "No listed antonym. Try another English word or sentence mode.",
    };
  }
  const override = candidates.filter((item) => item.source === "override");
  const distinct = candidates.filter((item, index) => candidates.findIndex((other) => other.word === item.word) === index);
  // A curated override always names the everyday opposite; otherwise several
  // senses mean the user should choose.
  const preferred = override.length ? override[0] : distinct.length === 1 ? distinct[0] : undefined;
  if (!preferred) {
    return {
      parts: [review(text, "Several senses are possible; choose using the context.")], changed: 0,
      note: "Several meanings are possible. Choose an opposite that fits your context; the original is unchanged until you choose.",
      choices: distinct.slice(0, 6).map((choice) => {
        const shown = plural ? pluralizeBase(choice.word) : choice.word;
        return { label: shown, text: lead + matchCase(word, shown) + trail };
      }),
    };
  }
  // A plural input offers the plural form of the chosen opposite; the option
  // list was already pluralized when the singular was looked up.
  const shown = preferred.word;
  const alternatives = displayAlternatives(distinct, preferred.word, 3);
  decisions_?.push({ word: key, action: "flip", detail: `-> ${shown} (${preferred.source})` });
  return {
    parts: [{
      text: lead + matchCase(word, shown) + trail, changed: true, method: "antonym",
      replacements: [{ original: key, replacement: shown, source: preferred.source }],
      confidence: preferred.source === "override" || preferred.source === "wordnet-direct" ? "high" : "medium",
      alternatives: alternatives,
    }],
    changed: 1,
    note: alternatives.length ? `Common opposite shown. Other listed senses: ${alternatives.join(", ")}. Check the context.` : "Dictionary opposite. Check that it fits your intended meaning.",
  };
}

export function flip(text: string, mode: Mode, dictionary: Dictionary, options: FlipOptions = {}): FlipResult {
  if (typeof text !== "string" || !text.trim() || text.length > 10000) throw new Error("Enter between 1 and 10,000 characters.");
  if (mode !== "word" && mode !== "sentence") throw new Error("Choose word or sentence mode.");
  const decisions_: Decision[] | undefined = options.debug ? [] : undefined;
  if (mode === "word") {
    const result = flipWord(text, dictionary, decisions_);
    result.replacements = result.parts.flatMap((part) => part.replacements ?? []);
    result.confidence = result.parts[0]?.confidence ?? "low";
    result.alternatives = result.parts.flatMap((part) => part.alternatives ?? []);
    if (decisions_) result.decisions = wordDecisions(text, result.parts.map((part) => part.text).join(""), decisions_, result.replacements);
    return result;
  }
  const parts: ResultPart[] = [];
  let offset = 0;
  // Tokenizer offsets handle titles, decimals and quotations; slice the original
  // because rendered tokenizer text can normalize em-dashes and spacing.
  // Preserve the existing single-quote sentence boundary even before lowercase
  // text; masking the closing quote keeps all character offsets unchanged.
  const tokenInput = text.replace(/([.!?])(['\u2019])(?=\s)/g, "$1 ")
    .replace(/\.{3,}(?=\s)/g, (dots) => `${" ".repeat(dots.length - 1)}.`);
  const sentences = nlp.tokenize(tokenInput).json({ offset: true }) as Array<{ offset: { start: number; length: number } }>;
  for (const sentence of sentences) {
    const start = sentence.offset.start;
    const end = start + sentence.offset.length + (/^['\u2019]/.test(text.slice(start + sentence.offset.length)) ? 1 : 0);
    const piece = text.slice(start, end);
    if (start > offset) parts.push({ text: text.slice(offset, start), changed: false });
    const trim = piece.match(/^(\s*)([\s\S]*?)(\s*)$/)!;
    if (!trim[2]) {
      // Pure whitespace between sentences stays verbatim, unlabelled.
      parts.push({ text: piece, changed: false });
      offset = start + piece.length;
      continue;
    }
    let result = flipSentence(trim[2], dictionary, decisions_);
    if (result.changed && result.text === trim[2]) result = review(trim[2], "The rules produced no text change.");
    result.text = trim[1] + result.text + trim[3];
    if (result.changed && trim[2] === trim[2].toUpperCase()) result.text = result.text.toUpperCase();
    parts.push(result);
    offset = start + piece.length;
  }
  if (offset < text.length) parts.push({ text: text.slice(offset), changed: false });
  const changed = parts.filter((part) => part.changed).length;
  const reasons = [...new Set(parts.flatMap((part) => part.reason ? [part.reason] : []))];
  const note = reasons.length ? `No transform available for these parts. Highlighted text was left unchanged. ${reasons.join(" ")} Review context and tone in the changed sentences too.` : "Rule-based suggestions. Review context, idioms and tone; a lexical opposite is not always a logical negation.";
  const result: FlipResult = { parts, changed, note };
  const changedParts = parts.filter((part) => part.changed);
  if (changedParts.length) {
    result.replacements = changedParts.flatMap((part) => part.replacements ?? []);
    result.confidence = changedParts.some((part) => part.confidence === "low") ? "low" :
      changedParts.some((part) => part.confidence === "medium") ? "medium" : "high";
    const alternatives = changedParts.flatMap((part) => part.alternatives ?? []);
    if (alternatives.length) result.alternatives = [...new Set(alternatives)].slice(0, 2);
  } else result.confidence = "low";
  if (decisions_) result.decisions = wordDecisions(text, parts.map((part) => part.text).join(""), decisions_, result.replacements ?? []);
  return result;
}

function wordDecisions(text: string, output: string, decisions: Decision[], replacements: Replacement[]): Decision[] {
  const terms = (nlp(text).json() as Array<{ terms: Term[] }>).flatMap((sentence) => sentence.terms);
  const after = (nlp(output).json() as Array<{ terms: Term[] }>).flatMap((sentence) => sentence.terms.map((term) => term.text));
  // Align occurrences, not just spellings: only the first "happy" changed in
  // "She is happy because he was happy." Substitutions cost one edit.
  const width = after.length + 1;
  const costs = new Uint16Array((terms.length + 1) * width);
  for (let i = 0; i <= terms.length; i++) costs[i * width] = i;
  for (let j = 0; j <= after.length; j++) costs[j] = j;
  for (let i = 1; i <= terms.length; i++) for (let j = 1; j <= after.length; j++) {
    costs[i * width + j] = Math.min(costs[(i - 1) * width + j] + 1, costs[i * width + j - 1] + 1,
      costs[(i - 1) * width + j - 1] + Number(terms[i - 1].text !== after[j - 1]));
  }
  const kept = new Set<number>();
  let i = terms.length, j = after.length;
  while (i || j) {
    if (i && j && costs[i * width + j] === costs[(i - 1) * width + j - 1] + Number(terms[i - 1].text !== after[j - 1])) {
      if (terms[i - 1].text === after[j - 1]) kept.add(i - 1);
      i--; j--;
    } else if (j && costs[i * width + j] === costs[i * width + j - 1] + 1) j--;
    else i--;
  }
  terms.forEach((term, index) => {
    const change = replacements.find((item) => (item.original.toLowerCase().match(/[\p{L}\p{N}'\u2019-]+/gu) ?? []).some((word) => word === term.text.toLowerCase()));
    const detail = kept.has(index) ? "kept by the selected rule" : change
      ? `${change.original} -> ${change.replacement || "removed"} (${change.source})` : "grammar, article, or case adjustment";
    decisions.push({ word: term.text, action: kept.has(index) ? "kept-word" : "replaced-word", detail: `${term.tags.join(", ")}; ${detail}` });
  });
  return decisions;
}
