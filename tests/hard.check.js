import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildDictionary, lookup } from "../src/core/dictionary.ts";
import { flip } from "../src/core/engine.ts";

const read = (name) => JSON.parse(readFileSync(new URL(name, import.meta.url), "utf8"));
const base = read("../public/antonyms.json");
const overrides = read("../public/antonym_overrides.json");
const dictionary = buildDictionary(base, overrides, read("../public/antonym_wiktionary.json"));
const cases = [
  ["This solution is better than the previous one.", "This solution is worse than the previous one."],
  ["This is the worst result.", "This is the best result."],
  ["She is happier than her sister.", "She is sadder than her sister."],
  ["This is the happiest child.", "This is the saddest child."],
  ["The question is harder.", "The question is easier."],
  ["The stone is harder.", "The stone is softer."],
  // Imperative do-support denegation: flipping "not open" inside "Do not ..."
  // used to produce the malformed "Do closed the gate."
  ["Do not open the gate.", "Open the gate."],
  ["Don't close the gate.", "Close the gate."],
  ["Please do not forget the address.", "Please forget the address."],
  // Semi-modal "have to": negation needs do-support; denegation must keep the
  // main verb ("He has to." lost "go").
  ["I have to go.", "I do not have to go."],
  ["She has to leave.", "She does not have to leave."],
  ["They had to cooperate.", "They did not have to cooperate."],
  ["He does not have to go.", "He has to go."],
  ["He does not need to wait.", "He needs to wait."],
  // A "have to" frame negates as a whole; lexical flips inside it distort the
  // frame ("She has to report early." -> "She has to report late.").
  ["She has to report early.", "She does not have to report early."],
  // A question is never imperative even when Compromise tags the leading verb
  // as one; the participle keeps its form (never "Have the prices rose?").
  ["Have the prices dropped?", "Have the prices risen?"],
  // Separated "put" in a declarative clause defaults to past ("picked"),
  // while the imperative keeps the base form.
  ["She put the book down.", "She picked the book up."],
  ["Put those boxes down.", "Pick those boxes up."],
  // "used to" frame: negation with "did not use to", never "did not used to",
  // and no lexical flip inside the frame.
  ["We used to live here.", "We did not use to live here."],
  ["He used to smoke.", "He did not use to smoke."],
  ["We used to talk every day.", "We did not use to talk every day."],
  ["We did not used to live here.", "We used to live here."],
  // "Some of" takes "none of", never "No of".
  ["Some of the boxes are empty.", "None of the boxes are empty."],
  ["Some water is clean.", "No water is clean."],
  // Irregular comparison: "manier"/"difficulter" were malformed.
  ["There are fewer problems now.", "There are more problems now."],
  ["This is easier.", "This is harder."],
  // Adverb opposite must stay an adverb; curated pair genuinely/falsely.
  ["He was genuinely pleased.", "He was falsely pleased."],
  // Inverted perfect question: "Had" is the auxiliary, the participle flips.
  ["Had the sun set?", "Had the sun risen?"],
  // Separated particle of a bound unit is not a direction word.
  ["She looked the address up.", "She did not look the address up."],
  ["She looked up the address.", "She did not look up the address."],
  // Irregular past must keep its tense.
  ["We rose.", "We fell."],
  // Intensity sense of "light", not the colour sense.
  ["The traffic is light.", "The traffic is heavy."],
  ["The exercise is light.", "The exercise is strenuous."],
  // Verb-headed curated phrase flips as one unit with tense preserved.
  ["She kept an eye on the door.", "She lost track of the door."],
  ["Keep an eye on the door.", "Lose track of the door."],
  ["She lost track of the door.", "She kept an eye on the door."],
  // A noun-headed colour phrase replaces literally (never "blued team").
  ["The red team won.", "The blue team lost."],
  // Resultative "go bad" negates instead of pairing ("went good" was wrong).
  ["The food went bad.", "The food did not go bad."],
  // A verb-only antonym never replaces an adjective ("falsify" was broken);
  // the complement stage now flips it properly.
  ["Are these answers correct?", "Are these answers wrong?"],
  // Ellipsis and em-dash boundaries split into flippable clauses.
  ["The door is open… The room is empty.", "The door is closed… The room is full."],
  ["The room is empty — absolutely empty.", "The room is full — absolutely full."],
  ["The room is lighter.", "The room is darker."],
  ["The bag is lighter.", "The bag is heavier."],
  ["He is less happy than before.", "He is more happy than before."],
  ["This option is less useful.", "This option is more useful."],
  ["This option is more useful.", "This option is less useful."],
  ["This is the least expensive option.", "This is the most expensive option."],
  ["The old man is here.", "The young man is here."],
  ["He bought a light bag.", "He bought a heavy bag."],
  ["She gave him a cold welcome.", "She gave him a warm welcome."],
  ["Prices have risen.", "Prices have fallen."],
  ["The balloon has fallen.", "The balloon has risen."],
  ["They have given up smoking.", "They have taken up smoking."],
  ["They have taken the money.", "They have given the money."],
  ["The money was given to Alice.", "The money was taken to Alice."],
  ["The door has been opened.", "The door has been closed."],
  ["The door is being opened.", "The door is being closed."],
  ["He had forgotten the password.", "He had remembered the password."],
  ["She has bought a car.", "She has sold a car."],
  ["The sun has risen.", "The sun has set."],
  ["She turned it on.", "She turned it off."],
  ["They turned the lights off.", "They turned the lights on."],
  ["Please turn it off.", "Please turn it on."],
  ["She picked the package up.", "She put the package down."],
  ["He took his coat off.", "He put his coat on."],
  ["They have taken their coats off.", "They have put their coats on."],
  ["She has picked it up.", "She has put it down."],
  ["She switched the fan on.", "She switched the fan off."],
  ["Please plug it in.", "Please unplug it."],
  ["Let's open the door.", "Let's close the door."],
  ["Let us close the door.", "Let us open the door."],
  ["She has a few friends.", "She has many friends."],
  ["There is a little water.", "There is much water."],
  ["She has many friends.", "She has few friends."],
  ["Few students passed.", "Many students passed."],
  ["He is no longer alive.", "He is still alive."],
  ["She no longer works here.", "She still works here."],
  ["She has not bought anything yet.", "She has already bought something."],
  ["Has she not finished yet?", "Has she already finished?"],
  ["Has she not bought anything yet?", "Has she already bought something?"],
  ["I have already seen someone.", "I have not seen anyone yet."],
  ["He does not like tea either.", "He likes tea too."],
  ["Dr. Bright is happy.", "Dr. Bright is sad."],
  ["Ms. Young is old.", "Ms. Young is young."],
  ["The U.S. market is open.", "The U.S. market is closed."],
  ["The price increased from $3.50 to $4.25.", "The price decreased from $3.50 to $4.25."],
  ["Version 2.0 is stable.", "Version 2.0 is unstable."],
  ["The Happy Company is open.", "The Happy Company is closed."],
  ["She looked after the children.", "She did not look after the children."],
  ["He broke the record.", "He did not break the record."],
  ["She kept working.", "She stopped working."],
  ["She is happy if he wins.", "She is sad if he wins."],
  ["I know that she is happy.", "I do not know that she is happy."],
  ["He is not inflammable.", "He is inflammable."],
  ["This is not invaluable.", "This is invaluable."],
  ["The airplane took off.", "The airplane did not take off."],
  ["She took off her coat.", "She put on her coat."],
  ["She is happy... He is sad!", "She is sad... He is happy!"],
  ["He is happy and happy.", "He is sad and sad."],
  ["He is tall and tall.", "He is short and short."],
  ["She is tall, strong and happy.", "She is short, weak and sad."],
  ["He is the best student.", "He is the worst student."],
  ["The bag is the lightest.", "The bag is the heaviest."],
  ["She has already seen someone too.", "She has not seen anyone yet either."],
  ["He left the room.", "He did not leave the room."],
  ["He has left.", "He has not left."],
  ["We turned the lights off and left.", "We turned the lights on and left."],
  ["The door is on the left.", "The door is on the right."],
  ["Is the door on the left?", "Is the door on the right?"],
  ["Turn left at the corner.", "Turn right at the corner."],
  ["He is right.", "He is wrong."],
  ["The right answer.", "The wrong answer."],
  ["She likes someone too.", "She does not like anyone either."],
  ["She likes someone and somebody too.", "She does not like anyone and anybody either."],
  ["She has already bought something for someone too.", "She has not bought anything for anyone yet either."],
  ["She has already gone somewhere too.", "She has not gone anywhere yet either."],
  ["She has not bought anything for anyone yet either.", "She has already bought something for someone too."],
  ["Has she not bought anything for anyone yet either?", "Has she already bought something for someone too?"],
  ["She did not call anyone or anyone else.", "She called someone or someone else."],
  ["She cannot buy anything either.", "She can buy something too."],
  ["She will not see anyone either.", "She will see someone too."],
  ["She will not see anyone yet either.", "She will already see someone too."],
  ["She will not be ready yet.", "She will already be ready."],
  ["She works too hard.", "She does not work too hard."],
  ["She bought either tea or coffee.", "She did not buy either tea or coffee."],
  ["She has already eaten, too.", "She has not eaten yet, either."],
  ["She has not bought anything for anyone yet, either.", "She has already bought something for someone, too."],
  ["Someone works too.", "Someone does not work either."],
  ["Someone likes someone too.", "Someone does not like anyone either."],
  ["She likes someone and someone else too.", "She does not like anyone and anyone else either."],
  ["She gave someone something too.", "She did not give anyone anything either."],
  ["Can she not buy anything for anyone yet either?", "Can she already buy something for someone too?"],
  ["Can someone see someone too?", "Can someone not see anyone either?"],
  ["Does someone like someone too?", "Does someone not like anyone either?"],
  ["The shop is not open yet either.", "The shop is already open too."],
  ["She has already given someone something too.", "She has not given anyone anything yet either."],
  ["She has not given anyone anything yet either.", "She has already given someone something too."],
  ["Some students work too.", "Some students do not work either."],
  ["Somebody helped someone too.", "Somebody did not help anyone either."],
  ["He kicked a ball.", "He did not kick a ball."],
  ["She spilled the water.", "She did not spill the water."],
  ["The spilled beans are hot.", "The spilled beans are cold."],
  ["We picked the package up and left.", "We put the package down and left."],
  ["We switched the fan on and left.", "We switched the fan off and left."],
  ["\ud83d\ude00 Alice is happy. Bob is sad!", "\ud83d\ude00 Alice is sad. Bob is happy!"],
];

// An explained hold is the reviewed outcome for genuinely ambiguous scope.
const held = [
  "Nobody said nothing.", "He is not without hope.", "She is anything but happy.",
  "The result is not necessarily good.", "Neither Alice nor Bob is happy.",
  "Only a few students passed.", "The box that was heavy is light.",
  "If she had known, she would have left.", "Unless it rains, we will leave.",
  "She is not only happy but also proud.", "Every student did not pass.",
  "He is no less happy than before.", "She is no more than five years old.",
  // Scope holds: tag questions, fronted inversion, extraposition, "only",
  // comparatives with embedded clauses, and that/relative clauses with two
  // verbs stay unchanged.
  "The gate is open, isn't it?", "He left, didn't he?",
  "Rarely have I seen such a happy child.", "Not until Monday did he leave.",
  "It is impossible that everyone has arrived.", "Only John knows the answer.",
  "She denied that anyone was missing.", "The man who knows her is honest.",
  "She is taller than he thought she would be.",
  // Idiom variants with possessives, inserted words, and pronoun slots are
  // recognized and held (no reviewed whole-unit opposite exists).
  "She pulled his leg.", "He is pulling my leg.", "She threw him under the bus.",
  "He has a chip on his shoulder.", "She spilled all the beans.",
  "He kicked the proverbial bucket.", "She burned her bridges.",
  "They are cutting corners.", "She put all her eggs in one basket.",
  '"She is happy. He is sad. The room is warm."',
  'She said, "The door is open. The room is warm. The bag is heavy."',
  "He kicks the bucket.", "He is kicking the bucket.", "He has kicked the bucket.",
  "She spills the beans.", "She spilt the beans.", "She is spilling the beans.",
  "She has spilled the beans.", "She broke a leg.", "She has broken a leg.",
  "She bites the bullet.", "She has bitten the bullet.",
  "They went the extra mile.", "They have gone the extra mile.",
  "She added fuel to the fire.", "She is adding fuel to the fire.",
  "They had made a long story short.",
];
const words = [
  ["ephemeral", "permanent"], ["loquacious", "taciturn"], ["parsimonious", "generous"],
  ["happier", "sadder"], ["happiest", "saddest"], ["unhappier", "happier"],
];
let passed = 0;
const failures = [];
function check(label, run) {
  try { run(); passed++; } catch (error) { failures.push(`${label}: ${error.message}`); }
}
for (const [input, expected] of cases) check(input, () => {
  const result = flip(input, "sentence", dictionary);
  assert.equal(result.parts.map((part) => part.text).join(""), expected);
  assert.ok(result.changed > 0);
});
for (const [original, target] of [["given", "taken"], ["taken", "given"], ["risen", "fallen"],
  ["fallen", "risen"], ["opened", "closed"], ["bought", "sold"]]) {
  for (const frame of ["She has %s.", "They have %s.", "She had %s.", "They will have %s.",
    "They might have %s.", "Has she %s?", "Have they %s?", "Had she %s?"]) {
    const input = frame.replace("%s", original);
    check(input, () => assert.equal(flip(input, "sentence", dictionary).parts.map((part) => part.text).join(""), frame.replace("%s", target)));
  }
}
for (const [input, expected] of [
  ["problems", "solutions"], ["children", "adults"], ["men", "women"], ["women", "men"],
  ["feet", "heads"], ["failures", "successes"],
]) check(`plural word: ${input}`, () => {
  const result = flip(input, "word", dictionary);
  assert.ok(result.parts[0].text === expected || result.choices?.some((choice) => choice.label === expected),
    `Missing plural opposite: ${expected}`);
});
// Singular-invariant s-nouns and inherited object properties must never be
// treated as plurals ("news" -> "olds").
for (const word of ["news", "physics", "__proto__", "constructor"]) check(`not a plural: ${word}`, () => {
  const result = flip(word, "word", dictionary);
  assert.ok(!/[a-z]{3,}es$|[a-z]{3,}s$/.test(result.parts[0].text.replace(word, "")) || result.parts[0].text === word,
    `Unexpected plural rewrite: ${result.parts[0].text}`);
});
for (const input of held) check(input, () => {
  const result = flip(input, "sentence", dictionary);
  assert.equal(result.parts.map((part) => part.text).join(""), input);
  assert.equal(result.changed, 0);
  assert.ok(result.parts.some((part) => part.reason));
});
// Idiom variants without a reviewed opposite stay held, never mangled
// ("She lost an eye out for cars." was the previous broken output).
for (const input of ["She kept an eye out for cars.", "Keep your eyes open."]) check(`idiom hold: ${input}`, () => {
  const result = flip(input, "sentence", dictionary);
  assert.equal(result.parts.map((part) => part.text).join(""), input);
  assert.equal(result.changed, 0);
});
for (const [input, expected] of words) check(input, () => {
  const result = flip(input, "word", dictionary);
  assert.ok(result.parts[0].text === expected || result.choices?.some((choice) => choice.label === expected), `Missing opposite: ${expected}`);
});
// "inchoate" left the hold list: the 1,115-case audit reviewed it against
// references and its curated pair (developed/mature/complete) is strong
// evidence, so the weak-relation hold no longer applies.
for (const word of ["southeast", "calm"]) check(`word hold: ${word}`, () => {
  const result = flip(word, "word", dictionary);
  assert.equal(result.changed, 0);
  assert.ok(!result.choices?.length, "Weak relations or blocked words should not become guesses/typos");
});
check("transposed spelling", () => {
  assert.ok(flip("hapyp", "word", dictionary).choices?.some((choice) => choice.label === "happy"));
});
check("known word without an antonym is not a typo", () => {
  assert.ok(!flip("sanction", "word", dictionary).choices?.length);
});
for (const extra of [{}, { entries: null, phrases: {} }, { entries: {}, phrases: null },
  { entries: { happy: null }, phrases: {} }, { entries: { happy: { a: [42] } }, phrases: {} }]) {
  check(`optional dictionary validation ${JSON.stringify(extra)}`, () => {
    assert.doesNotThrow(() => buildDictionary(base, overrides, extra));
    assert.equal(lookup(buildDictionary(base, overrides, extra), "happy")[0].word, "sad");
  });
}
console.log(`Hard checks: ${passed}/${passed + failures.length} passed (${cases.length} sentences, ${held.length} scope holds, words and dictionary boundaries).`);
for (const failure of failures) console.error(failure);
if (failures.length && !process.argv.includes("--report")) process.exitCode = 1;
