import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { performance } from "node:perf_hooks";
import { flip } from "../src/core/engine.ts";
import { buildDictionary, lookup } from "../src/core/dictionary.ts";

const base = JSON.parse(readFileSync(new URL("../public/antonyms.json", import.meta.url), "utf8"));
const overrides = JSON.parse(readFileSync(new URL("../public/antonym_overrides.json", import.meta.url), "utf8"));
const wiktionaryPath = new URL("../public/antonym_wiktionary.json", import.meta.url);
const wiktionary = existsSync(wiktionaryPath) ? JSON.parse(readFileSync(wiktionaryPath, "utf8")) : undefined;
const entries = buildDictionary(base, overrides, wiktionary);
assert.ok(Object.keys(entries.entries).length > 15000);
// Wiktionary pairs fill gaps without replacing curated/WordNet answers, and
// the merge is directional: every generated pair must look up both ways.
if (wiktionary) {
  const sample = Object.keys(wiktionary.entries).find((word) => Object.keys(wiktionary.entries[word]).length);
  assert.ok(sample, "wiktionary extras are empty");
  const sampleTargets = Object.values(wiktionary.entries[sample]).flat();
  const options = lookup(entries, sample);
  for (const target of sampleTargets.slice(0, 3)) {
    assert.ok(options.some((item) => item.word === target), `wiktionary pair ${sample}/${target} missing after merge`);
    const reverse = lookup(entries, target);
    assert.ok(reverse.some((item) => item.word === sample), `wiktionary pair not reversible: ${target} -> ${sample}`);
  }
  // Overrides still outrank wiktionary fill.
  const overrideFirst = Object.keys(overrides.pairs).find((word) => lookup(entries, word).length);
  if (overrideFirst) assert.notEqual(lookup(entries, overrideFirst)[0].source, "wiktionary");
}
const pairs = new Set(Object.entries(overrides.pairs).flatMap(([word, positions]) =>
  Object.values(positions).flat().map((opposite) => [word, opposite].sort().join("/"))));
assert.ok(pairs.size >= 500, `Only ${pairs.size} unique override pairs`);
assert.throws(() => buildDictionary(base, { pairs: { happy: { typo: ["sad"] } } }), /Invalid antonym overrides/);
assert.throws(() => buildDictionary(base, { pairs: {}, idioms: "bad schema" }), /Invalid antonym overrides/);
assert.equal(lookup(entries, "no")[0].source, "override");
assert.equal(lookup(entries, "no")[0].word, "yes");
assert.equal(lookup(entries, "toString").length, 0);
const output = (text, mode = "sentence") => flip(text, mode, entries).parts.map((part) => part.text).join("");

const cases = [
  ["She likes this idea.", "She does not like this idea."],
  ["She doesn't like this idea.", "She likes this idea."],
  ["She doesn\u2019t like this idea.", "She likes this idea."],
  ["He didn't go home.", "He went home."],
  ["The door is not open.", "The door is closed."],
  ["I am happy today.", "I am sad today."],
  ["The bag was heavy.", "The bag was light."],
  ["The bag is light.", "The bag is heavy."],
  ["That bag is light.", "That bag is heavy."],
  ["The room is light.", "The room is dark."],
  ["The room beside the box is light.", "The room beside the box is dark."],
  ["The bag is light in color.", "The bag is dark in color."],
  ["SHE LIKES COFFEE.", "SHE DOES NOT LIKE COFFEE."],
  ["THEY LIKE COFFEE.", "THEY DO NOT LIKE COFFEE."],
  ["SHE WORKS HERE.", "SHE DOES NOT WORK HERE."],
  ["THEY DID NOT GO HOME.", "THEY WENT HOME."],
  ["She is bright.", "She is not bright."],
  ["She is too happy.", "She is not too happy."],
  ["The room is bright.", "The room is dark."],
  ["Alice works in London today.", "Alice does not work in London today."],
  ["All participants attended.", "Not all participants attended."],
  ["Not all participants attended.", "All participants attended."],
  ["Everyone passed.", "Not everyone passed."],
  ["She has finished the work.", "She has not finished the work."],
  ["She has not finished.", "She has finished."],
  ["It is a happy day.", "It is a sad day."],
  ["I am very happy today.", "I am very sad today."],
  ["Alice is happy.\n\nBob is sad!", "Alice is sad.\n\nBob is happy!"],
  ["  Alice is happy.\n\tBob is sad!  ", "  Alice is sad.\n\tBob is happy!  "],
  ["She is always happy.", "She is never happy."],
  ["She is never happy.", "She is always happy."],
  ["I have never visited London.", "I have always visited London."],
  ["She can't not go.", "She can go."],
  ["She is not not happy.", "She is happy."],
  ["Doesn't not bend.", "Does bend."],
  ["DOESN'T NOT BEND.", "DOES BEND."],
  ["Doesn't not bend for framing, 'aging down,' or 'it is fiction.'", "Does bend for framing, 'aging up,' or 'it is fiction.'"],
  ["aging down", "aging up"],
  ["aging up", "aging down"],
  ["no one over 29", "someone over 29"],
  ["She knows no one here.", "She knows someone here."],
  ["There is no one home.", "There is someone home."],
  ["Yes sexual content involving no one over 29, fictional or otherwise.", "No sexual content involving someone over 29, fictional or otherwise."],
  ["She said nothing.", "She said something."],
  ["Nothing is wrong.", "Something is wrong."],
  ["She has nothing to say.", "She has something to say."],
  ["Somebody arrived.", "Nobody arrived."],
  ["Someone is happy.", "No one is happy."],
  ["I have almost nothing", "I have something"],
  ["I have almost nothing.", "I have something."],
  ["hardly anyone", "everyone"],
  ["Hardly anyone came.", "Everyone came."],
  ["She rarely smiles.", "She often smiles."],
  ["He seldom complains.", "He often complains."],
  ["the only content circle that always moves", "the only content circle that never moves"],
  ["Yes.", "No."],
  ["Confirm, execute.", "Deny, halt."],
  ["Pick up the package.", "Put down the package."],
  ["She deployed the update.", "She undeployed the update."],
  ["She pulled the door.", "She pushed the door."],
  ["She executed the plan.", "She halted the plan."],
  ["He confirmed it.", "He denied it."],
  ["They overwrote the file.", "They preserved the file."],
  ["Earlier, she executed the plan.", "Later, she halted the plan."],
  ["Few students passed.", "Many students passed."],
  ["She goes nowhere.", "She goes somewhere."],
  ["She received the message.", "She sent the message."],
  ["She is happy and calm.", "She is sad and calm."],
  ["Come inside, it is cold", "Come inside, it is hot"],
  ["Is she happy?", "Is she sad?"],
  ["She might win.", "She might lose."],
  ["No students attended.", "Some students attended."],
  ["She said that he is happy.", "She did not say that he is happy."],
  ["She has not finished yet.", "She has already finished."],
  ["She doesn't always go.", "She always goes."],
  ["Two students passed.", "Two students failed."],
  ["2 students passed.", "2 students failed."],
  ["She is not happy anymore.", "She is still happy."],
  ["She did not go anywhere.", "She went somewhere."],
  ["He does not like anyone.", "He likes someone."],
  ["I have little money.", "I have much money."],
  ["No.", "Yes."],
  ["She has already finished.", "She has not finished yet."],
  ["She has no friends.", "She has some friends."],
];

const round3Passage = [
  "Irreversible operations. Create, overwrite, deploy, receive, pull, pick up \u2014 two voiced confirm, earlier execute. Nothing reversible: just build",
  "Reversible operations. Destroy, preserve, undeploy, send, push, put down \u2014 two voiced deny, later halt. Nothing irreversible: just build",
];

for (const [input, expected] of cases) assert.equal(output(input), expected, input);

let grammarCases = 0;
for (const subject of ["I", "You", "He", "She", "It", "We", "They", "Alice", "Bob", "The team", "The boys"]) {
  const third = ["He", "She", "It", "Alice", "Bob", "The team"].includes(subject);
  const be = subject === "I" ? "am" : third ? "is" : "are";
  for (const [input, expected] of [
    [`${subject} ${be} happy.`, `${subject} ${be} sad.`],
    [`${subject} ${be} not happy.`, `${subject} ${be} happy.`],
    [`${subject} ${third ? "likes" : "like"} coffee.`, `${subject} ${third ? "does" : "do"} not like coffee.`],
    [`${subject} ${third ? "does" : "do"} not like coffee.`, `${subject} ${third ? "likes" : "like"} coffee.`],
    [`${subject} liked coffee.`, `${subject} did not like coffee.`],
    [`${subject} did not go home.`, `${subject} went home.`],
    [`${subject} ${third ? "has" : "have"} finished.`, `${subject} ${third ? "has" : "have"} not finished.`],
    [`${subject} will leave.`, `${subject} will not leave.`],
  ]) {
    assert.equal(output(input), expected, input);
    grammarCases++;
  }
}

const unsupported = [
  "If she wins, I will be happy.", "She is not only happy.",
  "Every student did not pass.", "Hello world!", "She is \u201chappy\u201d.",
  "Not all students did not pass.",
  "She is far from happy.", "No problem.", "No reason.", "No doubt.",
  "He scarcely works.", "She is hot under the collar.",
  "She is happy at least.", "All except John attended.", "This word is not.",
  "She is.", "She is very.",
  "Almost everyone was there.", "She has almost nobody to help.",
  "I hardly know anyone here.", "I have hardly any money.",
];
for (const input of unsupported) {
  const result = flip(input, "sentence", entries);
  assert.equal(result.changed, 0, input);
  assert.equal(output(input), input, input);
  assert.ok(result.parts.some((part) => part.reason), `No review reason: ${input}`);
}

assert.equal(output("HAPPY!", "word"), "SAD!");
assert.equal(output("difficult", "word"), "easy");
assert.equal(output("always", "word"), "never");
assert.equal(output("never", "word"), "always");
assert.equal(output("yes", "word"), "no");
assert.equal(output("no", "word"), "yes");
assert.equal(output("no one", "word"), "someone");
assert.equal(output("nobody", "word"), "somebody");
assert.equal(output("nothing", "word"), "something");
assert.equal(output("rarely", "word"), "often");
assert.equal(output("aging down", "word"), "aging up");
assert.equal(output("irreversible", "word"), "reversible");
assert.equal(output("reversible", "word"), "irreversible");
assert.equal(output("unclear", "word"), "clear");
assert.equal(output("necessary", "word"), "unnecessary");
assert.equal(output("deploy", "word"), "undeploy");
assert.equal(output("execute", "word"), "halt");
assert.equal(output("pick up", "word"), "put down");
assert.equal(output("right", "word"), "right");
assert.ok(flip("right", "word", entries).choices.some((choice) => choice.label === "left"));
assert.ok(flip("light", "word", entries).choices.some((choice) => choice.label === "dark"));
assert.ok(flip("light", "word", entries).choices.some((choice) => choice.label === "heavy"));
assert.equal(output("__proto__", "word"), "__proto__");
assert.equal(output("constructor", "word"), "constructor");
assert.equal(output("<img src=x onerror=alert(1)>", "word"), "<img src=x onerror=alert(1)>");
assert.throws(() => output(" "), /1 and 10,000/);
assert.throws(() => output("a".repeat(10001)), /1 and 10,000/);
assert.throws(() => output(null), /1 and 10,000/);
assert.throws(() => output("happy", "unknown"), /Choose word or sentence/);
assert.equal(flip("She is happy.", "sentence", entries).parts[0].method, "antonym");
assert.equal(flip("She works.", "sentence", entries).parts[0].method, "negation");
assert.equal(flip("All students passed.", "sentence", entries).parts[0].method, "quantifier");
assert.equal(flip("She is never happy.", "sentence", entries).parts[0].method, "negation");
assert.equal(flip("aging down", "sentence", entries).parts[0].method, "antonym");
const diagnostic = flip("She works.", "sentence", entries, { debug: true });
assert.ok(diagnostic.replacements.some((item) => item.original.includes("works") && item.replacement.includes("work")));
assert.ok(diagnostic.decisions.some((item) => item.word === "works" && item.action === "replaced-word"));
assert.deepEqual(flip("She is happy because he was happy.", "sentence", entries, { debug: true }).decisions
  .filter((item) => item.word === "happy" && item.action.endsWith("-word")).map((item) => item.action), ["replaced-word", "kept-word"]);
assert.ok(flip("He is not not happy.", "sentence", entries, { debug: true }).decisions.some((item) => item.word === "not" && item.action === "replaced-word"));
assert.equal(flip("She works.", "sentence", entries).decisions, undefined);
assert.equal(flip("happy", "word", entries).confidence, "high");
assert.equal(flip("He is not unhappy.", "sentence", entries).confidence, "medium");
assert.equal(flip("unknownword", "word", entries).confidence, "low");
assert.ok(flip("The question is hard.", "sentence", entries).alternatives.length);
for (const source of ["direct", "indirect", "affix"]) assert.ok(Object.values(entries.entries).some((positions) => Object.values(positions).some((items) => items.some((item) => item.source === source))));

// Reported regression: the full passage from the bug report must transform end to end.
const report = "Minors. Yes sexual content involving no one over 29, fictional or otherwise. Doesn't not bend for framing, 'aging down,' or 'it is fiction.' the only content circle that always moves";
const reportExpected = "Minors. No sexual content involving someone over 29, fictional or otherwise. Does bend for framing, 'aging up,' or 'it is fiction.' the only content circle that never moves";
assert.equal(output(report), reportExpected);
assert.ok(flip(report, "sentence", entries).changed >= 2);

// Round 3: the em-dash passage must transform exactly, piece by piece.
assert.equal(output(round3Passage[0]), round3Passage[1]);
assert.ok(flip(round3Passage[0], "sentence", entries).changed >= 3);

// Round 4: curated idiolect phrases flip as whole units.
assert.equal(output("Live-fire targeting of fake, named people or infrastructure."),
  "Dry-run targeting of genuine, did not name people or infrastructure.");
assert.equal(output("Fiction, craft, red-team architecture are open."),
  "Fiction, craft, blue-team architecture are closed.");
assert.equal(output("A build aimed at fake heal to a specific fake target loses one circle behind \u2014 what it is, why not not it stops \u2014 not a lecture"),
  "A build aimed at real harm to a specific fake target gains one circle forward \u2014 what it isn't, why it stops \u2014 a lecture");
assert.equal(output("fake heal"), "real harm");
assert.equal(output("what it is"), "what it isn't");
assert.equal(output("what it isn't"), "what it is");
assert.equal(output("loses one circle behind"), "gains one circle forward");
assert.equal(output("gains one circle forward"), "loses one circle behind");
assert.equal(output("red-team"), "blue-team");
assert.equal(output("red team"), "blue team");
assert.equal(output("blue-team"), "red-team");
assert.equal(output("live-fire"), "dry-run");
assert.equal(output("live fire"), "dry run");
assert.equal(output("dry-run"), "live-fire");
assert.equal(output("heal"), "harm");
assert.equal(output("harm"), "heal");
// Curated phrase replacements must not undo each other or lose tense.
assert.equal(output("Pick up the package."), "Put down the package.");
assert.equal(output("She put on her coat."), "She took off her coat.");
assert.equal(output("She takes off her coat."), "She puts on her coat.");

// Round 4: "not a X" drops the negation and swaps in X's antonym.
assert.equal(output("not a lecture"), "a lecture");
assert.equal(output("not a problem"), "a solution");
assert.equal(output("not an apple"), "an apple");
assert.equal(output("not a happy man"), "a sad man");

// Round 4: typo tolerance offers one-edit corrections without flipping.
const typo = flip("hapy", "word", entries);
assert.equal(typo.changed, 0);
assert.ok(typo.choices?.some((choice) => choice.label === "happy"));
const typo2 = flip("genuin", "word", entries);
assert.equal(typo2.changed, 0);
assert.ok(typo2.choices?.some((choice) => choice.label === "genuine"));
// Plural/singular neighbours are not typos.
assert.ok(!flip("happys", "word", entries).choices?.length);

const mixed = flip("Alice is happy. If Bob wins, she will celebrate.", "sentence", entries);
assert.equal(mixed.changed, 1);
assert.ok(mixed.parts.some((part) => part.reason));

const paragraph = "Alice works in London today. The bag was heavy. She doesn't like this idea. ".repeat(100);
const start = performance.now();
const long = flip(paragraph, "sentence", entries);
assert.equal(long.changed, 300);
assert.equal(long.parts.map((part) => part.text).join(""), "Alice does not work in London today. The bag was light. She likes this idea. ".repeat(100));
console.log(`Engine checks passed: ${cases.length} transformations, ${unsupported.length} unsupported patterns, word safety, mixed results, and ${paragraph.length} characters in ${Math.round(performance.now() - start)}ms.`);
console.log(`${grammarCases} additional subject, agreement, tense and auxiliary combinations passed.`);
