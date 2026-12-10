# Changelog

## 2026-12-07 — Policy holds, idiom variants, and last mismatches

- 48 audit review-misses fixed with conservative scope holds: tag questions ("The gate is open, isn't it?"), fronted negative inversion with the aux-before-subject signature ("Rarely have I seen...", "Not until Monday did he leave" — while "hardly anyone came" still flips), extraposition ("It is impossible that..."), sentence-initial "only", "even if", "almost no", comparatives with embedded clauses, and that/relative clauses with two verbs (main-verb reporting clauses keep their established negation behavior, per the regression tests).
- Idiom variant recognition: possessive slots ("pulled his/her/my leg"), subject-pronoun slots in tails ("more than he can chew"), interrupted forms ("spilled all the beans", "kicked the proverbial bucket", "threw him under the bus"), and 16 new entries (cut corners, burn someone's bridges, chip on someone's shoulder, heart of gold, in hot water, between a rock and a hard place, fish to fry, butterflies in someone's stomach, silver spoon in someone's mouth, break the ice, bite the dust, bury the hatchet, give the cold shoulder, see the light, throw under the bus, put all one's eggs in one basket). Article-anchored idioms require the article, so literal uses ("The spilled beans are hot.") still flip.
- Last mismatches: resultative "went bad" negates instead of pairing ("went good"), verb-only antonyms never replace adjectives ("Are these answers falsify?" -> "Are these answers wrong?"), ellipsis ("…") and em-dash boundaries split into flippable clauses ("The door is closed… The room is full."), inverted questions skip the subject noun ("Was the decision fair?" now reaches the complement), and `adjectiveOptions` gains the affix fallback.
- Comparator: 1056/1115 (94.7%) -> 1106/1115 (99.2%); mismatches 6 -> 1 (grammatical negation kept for "Was the decision fair?" — no listed "unfair" relation), review-misses 48 -> 1 ("He said that she might not be ready." keeps the regression-tested negation). `npm test`: 167/167 golden, 269/269 hard checks (18 new regressions); holdout unchanged at 32/39 (82%, not tuned on).

## 2026-12-07 — Follow-up round: 49 mismatches down to 6

- Reproduction of every remaining audit mismatch found systemic causes, all fixed with general rules: adverbs inside verb groups mis-anchored replacements ("She disagree agreed."), gerund nouns treated as finite verbs ("the destroying"), bound units flipping into nonsense ("fixed down", "backed down the files"), the polarity adverb "yet" split as a coordinator ("She has yet did not meet anybody."), imperative casing and fallback ordering ("Do not Go upstairs."), "need not" denegation ("She need leave."), "not yet" frames, "many a" constructions, intensifier "well before", missing sentence-final punctuation, `none → some` verb agreement, `any longer/at all` polarity, reported speech negating the content instead of the reporting verb, and coordinated opposite verbs swapping into each other (now held).
- Sense context extended with reviewed nouns (diamond/glass materials, feather weight, soup/food, weather `fine`, cheese/image `sharp`, glass `clear`, living things for `old`, `thin` → thick) and `deficit ↔ surplus`.
- Comparator: 1016/1115 (91.1%) → 1056/1115 (94.7%); mismatches 49 → 6, all sense-choice differences; zero malformed outputs. `npm test` passes (167/167 golden, 247/247 hard); holdout unchanged at 32/39 (82%) by design (not tuned on it).

## 2026-12-07 — Broken-output prevention, form/context fixes, and curated gap-fill

### Fase 1 — No broken sentences, no lost words (every fix has a regression test)

- Imperative do-support denegation: "Do not open the gate." no longer produces "Do closed the gate." (the bounded pair ran before denegation); it yields "Open the gate.".
- Semi-modal "have to": negation builds do-support ("I have to go." -> "I do not have to go.", never "I have not to go."), and denegation keeps the main verb ("He does not have to go." -> "He has to go.", never "He has to."). Compromise drops the complement of "have to/used to" clauses, so these are denegated manually.
- "used to" spelling and scope: negation is "did not use to" (never "did not used to"), the frame negates as a whole ("We used to talk every day." flips the frame, not "talk" -> "keep quiet"), and an ungrammatical "did not used to" input denegates to "We used to live here." (the "useded" conjugation trap is guarded by an already-past check).
- "Some of" flips to "None of" (never "No of"); plain "Some water" still flips to "No water".
- Irregular comparison: "fewer" -> "more" (never "manier"), "more difficult" instead of "difficulter", lemma-keyed so "The stone is harder." still flips to "softer".
- Adverb opposites stay adverbs: the WordNet lemma lookup no longer maps "genuinely" to the adjective "displeased" ("He was displeased pleased."); curated genuinely/falsely covers the reviewed case.
- Inverted perfect questions: sentence-initial "Has/Have/Had" is the auxiliary even when Compromise tags the participle as a noun ("Had the sun set?" -> "Had the sun risen?", never "Lacked the sun set?"), and questions are never treated as imperatives ("Have the prices dropped?" -> "Have the prices risen?", never "...rose?").
- New `outputLooksBroken` guard: do-support + past form, "No of", "to to", dangling semi-modal "...has to.", prefix-doubled stems, and "did not used" hold the sentence for review instead of emitting malformed English. Broken shapes can no longer carry a high-confidence label — they are holds with reasons.
- Regressions: 30+ new hard-check cases plus hold tests for the idiom variants; 247/247 pass.

### Fase 2 — Word forms and context

- "easier" -> "harder" and "We rose." -> "We fell." (tense hint passed to re-inflection when the isolated word cannot parse as a verb, e.g. "rose" the flower).
- Separated bound particles: "She looked the address up." negates the phrasal unit ("She did not look the address up.") instead of flipping "up" -> "down"; the up/down guard now scans every verb in the clause, not just the neighbouring word.
- Sense context: "The traffic is light." -> heavy (intensity nouns, never "dark"), "The exercise is light." -> strenuous (reviewed substitution).
- Plural word mode: "problems" -> "solutions", "children" -> "adults", "men" -> "women" via a bidirectional irregular map (Maps, so "__proto__"/"constructor" cannot resolve); s-invariant nouns (news, physics) are excluded.
- Verb-headed curated phrases flip as one unit with tense preserved in both directions: "She kept an eye on the door." <-> "She lost track of the door."; pure verb heads only, so "red team" still replaces literally ("blue team", never "blued team"), and the action-list branch no longer re-flips protected spans. Idiom variants without a reviewed opposite ("keep an eye out", "keep your eyes open") stay held.

### Fase 3 — Dictionary and testing

- 200 reviewed coverage gaps from the 1,115-case audit were transcribed into `public/antonym_overrides.json` by `scripts/import_gapfills.mjs` (targets were reference-checked during the audit; verb POS corrected for laud/censure/efface/rescind, satiated moved to adjective). Audit comparator: 793/1115 (71.1%) -> 1016/1115 (91.1%); gaps 209 -> 2; mismatches 65 -> 49, all sense-choice differences, zero malformed outputs in the fresh report.
- `scripts/build_kaikki.mjs` streams a wiktextract (kaikki.org) JSONL dump into `public/antonym_kaikki.json` (same gap-fill schema, sense-level antonyms, single words and multi-word expressions, CC BY-SA attribution documented). The file is optional and absent by default until a curated pass reviews its pairs.
- `tests/holdout_cases.json` + `tests/holdout.check.js` add a holdout set authored after the fixes; the engine was not tuned on it. Measured twice, reported honestly: 28/39 (72%) at first run, then 32/39 (82%) after three malformed-output/frame-distortion fixes discovered by it ("Have the prices rose?", "She pick the book up.", "She has to report late."). Remaining misses are sense-choice or policy questions (hotter vs warmer, loses vs losses, negation vs lexical pair), not broken English; they were deliberately not tuned.
- `npm test` passes: 167/167 golden, 247/247 hard checks, engine regressions, BATS unchanged (56 exact / 23 listed / 14 held / 7 reference mismatches). `npm run build` passes.

## 2026-12-07 — Rule-based opposite engine audit

### Fase 1 — Audit

- Added 167 golden examples across 20 categories, category totals, verbose failures, and strict exit status.
- Baseline: 71/167 (43%). At this continuation: 131/167 (78%); final: 167/167 (100%).
- Corrected one inconsistent expected result: `I like tea` now uses `I do not like tea` consistently. No other golden expected output was changed in this continuation.

### Fase 2 — Dictionary

- Rebuilt from OEWN 2025 XML and NLTK WordNet 3.0: 31,970 entries; 7,278 direct, 40,940 indirect, and 1,150 affix links; 479 phrase entries.
- Added runtime overrides: 506 distinct pairs, 827 headwords, 873 directed choices, 47 curated phrases, 71 idiom forms, 12 bounded entries, and blocked words.
- Fixed priority across parts of speech and duplicate choices; overrides keep their source labels and precede WordNet choices.
- Generator no longer reads its previous output as direct data; writes replace the generated file after validation. Documented the actual installed WordNet version and included its license.
- Override load/schema errors fail visibly and allow retry. Dictionary keys cannot resolve inherited object properties.

### Fase 3 — Sentence rules

- Added context-sensitive adjective/predicate selection, conjugation recovery, phrasal verb heads, bounded negation, prefix simplification, already/yet, additive too/either, questions, imperatives, and selected complex clauses.
- Preserved idiom clauses, conditional/review holds, fragments, action lists, em-dashes, paragraphs, and existing sense selection.
- Statement activity/state verbs prefer grammatical negation; curated predicate antonyms and function-word fallbacks follow explicit priority.
- Known simplifications remain documented: conditional holds, whole-clause idiom protection, ambiguous `put` tense, and limited context rules.

### Fase 4 — Honest diagnostics

- Added actual replacement spans, source labels, high/medium/low confidence, alternatives, and optional per-word decisions.
- Added separately built `/debug.html`, including “kurang yakin” text, safe text rendering, loading/errors, stale-result protection, and JSON inspection.
- Main translator layout, styles, and controls are unchanged. Confidence is a rule label, not a probability.

### Fase 5 — Regression and documentation

- `npm test` now runs the engine suite and golden strict.
- Retained and expanded old regressions: 84 transformations, 88 grammar combinations, 21 held patterns, word safety, dictionary priority/validation, metadata, full passages, and long text.
- Added override-edit instructions without application rebuild and documented policy changes from previously unsupported cases.
- Browser checks cover main UI, responsive/keyboard behavior, copy/swap/cancel, failures/retry, local processing, and diagnostics.
- The golden score measures these reviewed development examples only; unseen English accuracy has not been measured. Remaining weak areas: unlisted idioms, word senses, conditional scope, sarcasm, rare inflections, and POS tagging errors.

## 2026-12-07 — Stress-test round: hard cases, tools, and fixes

### Problems found by the new checks

- Initial hard-suite baseline: 34/89. Obvious failures included `have risen → have fell`, `worser`, `Dr. Dark is happy`, `a many friends`, `picked the package down`, `He right the room`, and `The center answer`.
- Optional Wiktionary gap-fill was not loaded by the golden runner or BATS benchmark, so those scores did not reflect the shipped app.

### Fixes

- Participle-aware re-inflection (`fallen`, `taken`, `risen`, `given`) using Compromise's conjugation metadata, including inverted perfect questions (`Has she risen?`). Do not flip the auxiliary `Has` to `Lacks`.
- Irregular adjective forms (`better/worse`, `best/worst`), degree-word swaps (`more/less`, `most/least`), context for `hard` (question vs material), `old` (person detection via NER), `light` (noun/subject), and duplicated occurrences (no more `sadnd happy`).
- Separated phrasal verbs (`turn the lights off`, `pick the package up`, `take their coats off`) and a guard so `take off` without a clothing object is not flipped to `put on` for an airplane.
- Tokenizer-offset sentence boundaries preserve titles, decimals, quotes, ellipses, emoji, em-dashes, and paragraph spacing; added a relative-clause scope hold.
- Ambiguity guards: `left` as past tense of `leave`, `on the left` as a location, `right` as correct vs directional; weak WordNet indirect/affix-only word lookups now hold with a reason instead of guessing. Curated rare pairs: ephemeral/permanent, loquacious/taciturn, parsimonious/generous (Cambridge/WordNet senses).
- Negation scope holds for multiple negative operators, `no longer → still`, and `already/too/either` polarity in questions. Optional dictionary files are validated before merging.
- Damerau-Levenshtein now accepts true adjacent transpositions (`hapyp → happy`) but not arbitrary two-letter substitutions.

### Results

- `npm test`: engine checks, 167/167 golden, 157/157 hard checks, and BATS report all pass. `npm run build` passes.
- BATS 100 pairs: exact 56, listed 23, held 14, reference mismatches 7 (previously 55/19/18/8). The seven mismatches are sense differences that still need review; the benchmark is report-only.
- Browser suites (UI, release/failure, debug) pass against the rebuilt `dist/`. No AI/API or new dependency was added; the improvements use existing Compromise APIs and the existing dictionary files.

## 2026-12-07 — Tool research and polarity/idiom follow-up

- Reviewed maintainer documentation for Compromise, Kaikki/Wiktextract, wink-nlp, wink-lemmatizer, en-inflectors, LanguageTool's local server, and WordNet/Lesk; decisions and source links are in README. Retained installed Compromise; no new dependency, AI model, runtime API, or dataset download.
- Corrected two faulty hard-suite expectations: `She has already seen someone too.` now yields `She has not seen anyone yet either.`, and `We turned the lights off and left.` yields `We turned the lights on and left.`. All 167 golden expectations remain unchanged in this round.
- Apply all polarity items/occurrences in one clause, including modal denegation and `somewhere/anywhere`, while keeping subjects and degree/choice uses of `too/either`. Preserve comma placement in `yet, either` and prevent bounded adjective swaps from leaving stray `yet/either`.
- Expand first-verb inflections of listed idioms with Compromise and cache the literal regexes by dictionary. Covers `kicks/kicking the bucket`, `spilt/spilling the beans`, `bitten the bullet`, `gone the extra mile`, and `made a long story short`; still holds the matched clause for review.
- Recognize separated phrasal verbs before punctuation/coordination, so `picked the package up and left` becomes `put the package down and left` without changing `left`.
- Verification: `npm test` passes with 167/167 golden and 205/205 hard checks (110 sentence transformations, 31 holds, plus inflection/word/dictionary checks); BATS remains 56 exact, 23 listed, 14 held, 7 reference mismatches. Initial expanded 188-case suite was 162/188; further checks cover subjects, commas, questions, and literal uses. TypeScript/production build and all three browser suites pass against the rebuilt `dist/`; four new cases also pass through the production Web Worker with matching debug replacements.
- Remaining limits: novel/interrupted idioms, sense ambiguity, nested conditions/relatives, sarcasm, and coordinated action scope. Research candidates remain unintegrated until a benchmark demonstrates a benefit.

## 2026-12-07 — Broad 850-case audit (engine unchanged)

- Added `tests/stress.check.js` and `npm run test:stress -- --write-report`: 280 words, 490 sentence targets, 80 conservative review holds, 17 categories. Includes 280 repeated grammar-frame variations; these are not 850 independent lexical examples.
- Reviewed alternate senses/synonyms, corrected non-exhaustive expectations, and added objects to transitive-verb frames before publishing final results. First-pass and reviewed figures are both recorded in `tests/stress-results.md`; no engine/dictionary changes inflated the score.
- Baseline: 501 matching outputs (442 sentences + 59 words), 60 word choices, 68 explained holds, 160 coverage gaps, 49 target mismatches, 12 missed review holds, and no exceptions. A missed hold is a conservative-policy discrepancy, not automatically an invalid English opposite.
- Reproduced 9 successes/failures through the production Web Worker in the browser; no page errors. Existing `npm test` passes: 167 golden, 205 hard checks, engine regressions; BATS remains 56 exact / 23 listed / 14 held / 7 reference mismatches.
- Stress audit is report-only, separate from normal regression tests. `--strict` flags unresolved findings. Full input/expected/actual/confidence/reason tables and SHA-256 input fingerprints are retained for subsequent fixes.

## 2026-12-07 — Stress audit extended to 1,115 inputs (engine unchanged)

- Added 265 distinct mode/input cases: 80 words/phrases, 135 sentence targets, 50 review-policy cases. First 850 inputs/targets and their results remain unchanged; per-batch totals are in the generated report. Total: 27 categories, 360 words, 625 sentence targets, 130 review holds; 280 grammar-frame variations.
- Reviewed valid alternate senses, grammatical denegation, day/night and noon/midnight flips, and quantifier/modifier choices. Additional first-pass results (131 exact, 7 choices, 14 holds, 50 gaps, 27 mismatches, 36 missed holds) are retained as history. Reviewed additional results: 142 exact, 8 choices, 14 holds, 49 gaps, 16 mismatches, 36 missed holds. No engine/dictionary changes were made.
- Final combined baseline: 560/625 sentence targets, 151/360 word targets shown/offered, 82/130 explained holds. Open items: 209 gaps, 65 target mismatches, 48 missed conservative review holds; 0 exceptions. Missed holds do not automatically imply invalid English.
- Confirmed malformed outputs include `Do closed the gate.`, `Stay inside the destroying.`, `No of the boxes are empty.`, `There are manier problems now.`, `We did not used to live here.`, and `He was displeased pleased.` Nine additional production Web Worker samples reproduce successes/failures without page errors.
- `npm test` and JavaScript syntax check pass. Stress `--strict` intentionally exits 1 with 322 unresolved items; this is a baseline audit, not a claim of fixes. SHA-256 fingerprints match the earlier engine/dictionary snapshot.
