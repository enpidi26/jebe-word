# Broad stress audit — rule-based English opposites

Run: 2026-12-08T01:53:02.639Z. 1115 unique mode/input cases, 11.48s. Engine and dictionary unchanged for this audit.

Words: 360. Sentence transformations: 625. Expected review holds: 130.

Includes 280 generated grammar variations; these are not independent lexical examples. 22 literal overlaps with the existing golden and hard/engine sentence arrays (other old cases may overlap too).

Initial targets preceded the first run. Review then expanded valid synonyms/senses and grammatical negations, accepted either tense of bare `put`, and supplied objects in transitive verb frames. Engine/dictionary were not changed to improve the score. Accepted targets are not exhaustive; mismatches need review. This authored audit is not an estimate of unseen-English accuracy.

Word success means at least one accepted target was shown/offered, not that every choice was verified. Technical words include conventional contrast pairs (client/server, numerator/denominator), which are not all strict lexical antonyms. Grammar frames test form preservation more than rich context.

- `exact`: output equals one accepted target and reports a change.
- `choice`: a requested word opposite is offered without auto-changing the input.
- `review-ok`: a risky sentence stays unchanged with an explanation; not a successful translation.
- `alternative-review`: auto-output misses the targets although a target appears in alternatives; not counted as correct.
- `gap`: no accepted output/choice; includes unsupported inflections and missing entries.
- `mismatch`: automatic output differs from all accepted targets; requires review.
- `review-miss`: an expected review hold was changed or lacks an explanation. This violates the conservative hold policy, not necessarily English meaning (e.g. negating an idiom can be valid).
- `error`: exception or malformed result.

| Category | Total | Exact | Choice | Review OK | Alternative/review | Gap | Mismatch | Missed review | Error |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| word-rare | 140 | 114 | 26 | 0 | 0 | 0 | 0 | 0 | 0 |
| word-technical | 60 | 40 | 20 | 0 | 0 | 0 | 0 | 0 | 0 |
| word-prefix-traps | 20 | 14 | 6 | 0 | 0 | 0 | 0 | 0 | 0 |
| word-inflections | 40 | 33 | 7 | 0 | 0 | 0 | 0 | 0 | 0 |
| word-phrases | 20 | 19 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| sense-context | 50 | 50 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| negation-scope | 30 | 30 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| polarity-position | 20 | 20 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| questions | 20 | 19 | 0 | 0 | 0 | 0 | 1 | 0 | 0 |
| phrasal-attachment | 25 | 24 | 0 | 0 | 0 | 1 | 0 | 0 | 0 |
| comparatives | 20 | 19 | 0 | 0 | 0 | 1 | 0 | 0 | 0 |
| format-names | 25 | 25 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| complex-coordination | 20 | 17 | 0 | 0 | 0 | 3 | 0 | 0 | 0 |
| verb-grammar-frames | 240 | 240 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| adjective-grammar-frames | 40 | 40 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| scope-review | 40 | 0 | 0 | 40 | 0 | 0 | 0 | 0 | 0 |
| idiom-review | 40 | 0 | 0 | 40 | 0 | 0 | 0 | 0 | 0 |
| word-additional-rare | 50 | 47 | 3 | 0 | 0 | 0 | 0 | 0 | 0 |
| word-additional-forms | 30 | 24 | 6 | 0 | 0 | 0 | 0 | 0 | 0 |
| imperatives | 25 | 24 | 0 | 0 | 0 | 1 | 0 | 0 | 0 |
| contractions | 25 | 25 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| quantifiers | 25 | 25 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| modal-scope | 25 | 25 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| adverb-sense | 20 | 19 | 0 | 0 | 0 | 1 | 0 | 0 | 0 |
| format-additional | 15 | 15 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| additional-scope-review | 30 | 0 | 0 | 29 | 0 | 0 | 0 | 1 | 0 |
| additional-idiom-review | 20 | 0 | 0 | 20 | 0 | 0 | 0 | 0 | 0 |
| TOTAL | 1115 | 908 | 69 | 129 | 0 | 7 | 1 | 1 | 0 |

Sentence targets matched: 617/625. Word target shown/offered: 360/360. Safe review holds: 129/130.

Overall contract met (includes safe holds): 1106/1115 (99.2%).

| Batch | Total | Exact | Choice | Review OK | Alternative/review | Gap | Mismatch | Missed review | Error |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| First baseline | 850 | 704 | 60 | 80 | 0 | 5 | 1 | 0 | 0 |
| Additional cases | 265 | 204 | 9 | 49 | 0 | 2 | 0 | 1 | 0 |

## Review notes and confirmed examples

- Word targets expanded for adroit/maladroit, austere/indulgent, capricious/predictable, docile/stubborn, iconoclast/iconodule, thin/fat, and sold/unsold. These are valid alternate senses; they must not be reported as proven engine errors.
- Sentence targets expanded for dark future, quiet shirt, loose schedule, vague explanation, alternative question word order, depart/leave, come/go, cool/cold, lift/raise, and grammatical negation of fragile. Expanded targets do not waive lost words or punctuation.
- Strong reproduction examples: easier → difficulter; He does not have to go. → He has to.; Had the sun set? → Lacked the sun set?; She looked the address up. → She looked the address down.; We rose. → We fall. These need engine work after this baseline audit.
- Reviewed references: [maladroit](https://www.merriam-webster.com/thesaurus/maladroit), [austere](https://www.merriam-webster.com/thesaurus/austere), [capricious](https://www.merriam-webster.com/thesaurus/capricious), [docile](https://www.merriam-webster.com/thesaurus/docile), [iconodule](https://www.merriam-webster.com/dictionary/iconodule), [fat](https://www.merriam-webster.com/dictionary/fat), [sold](https://dictionary.cambridge.org/dictionary/english/sold). No external service processed test inputs.
- First-pass results before target review/frame corrections: 475 exact, 56 choices, 68 safe holds, 2 target alternatives, 164 gaps, 73 mismatches, 12 missed review holds. The reviewed results above supersede those counts; no engine fix occurred between these runs.
- The first 850 inputs/targets are preserved. Additional-batch targets preceded its first run; review accepted servility/arrogance, counterfeit/mala fide, unready, plain denegation of empty/full, opened/open, day/night, noon/midnight, quantifier polarity, help/hinder, and occasional/often. First-pass additional results: 131 exact, 7 choices, 14 holds, 50 gaps, 27 mismatches, 36 missed holds. No engine/dictionary changes occurred between runs.
- Review holds are a conservative policy check, not a semantic proof: some changes in tag questions, relative clauses, or reported speech are valid. Malformed outputs such as `Do closed the gate.`, `No of the boxes are empty.`, `There are manier problems now.`, and `He was displeased pleased.` are stronger evidence than a mere target mismatch.
- Additional review references: [servile/arrogant](https://www.merriam-webster.com/thesaurus/servile), [bona fide](https://dictionary.cambridge.org/us/thesaurus/bona-fide), [unready](https://dictionary.cambridge.org/us/dictionary/english/unready).

## Reproduction

`npm run test:stress -- --write-report` regenerates this report. `--strict` exits nonzero for unresolved items; default mode only reports them and is separate from `npm test`.

Node v24.20.0. SHA-256 fingerprints of measured inputs:

- src/engine.ts: f30ccaa7fa822fa339b39079be761a3a4c773e70fd73974b1027c87dca9e69fd
- public/antonyms.json: 8e2239b9f496b744eaa4c641fbd4dad8986d8383ee19fa0e182e001f17125f95
- public/antonym_overrides.json: ea9a35dafe92b5856683dbd601e8ea3f32dae69ef80f479a7a4c4290fc09bf7e
- public/antonym_wiktionary.json: 967802110975835a65cf7e7797e75c844dfe84062d270030a81d236e7530b53d

## Items needing review

| Category/status | Input | Accepted target(s) | Actual | Choices / alternatives | Confidence / reason |
|---|---|---|---|---|---|
| questions / mismatch | Was the decision fair? | Was the decision unfair? | Was not the decision fair? |  | high |
| phrasal-attachment / gap | He got over the illness. | He did not get over the illness. | He got over the illness. |  | low: This sentence pattern is not supported. |
| comparatives / gap | The trip is farther than expected. | The trip is nearer than expected. | The trip is farther than expected. |  | low: The scope is ambiguous or the sentence is incomplete. |
| complex-coordination / gap | The door is open and the window is closed. | The door is closed and the window is open. OR The door is closed and the window is closed. | The door is open and the window is closed. |  | low: Coordinated opposite verbs swap into each other, so the sentence is held for review. |
| complex-coordination / gap | She opened the box and he closed the door. | She closed the box and he opened the door. OR She closed the box and he closed the door. | She opened the box and he closed the door. |  | low: Coordinated opposite verbs swap into each other, so the sentence is held for review. |
| complex-coordination / gap | She has bought and sold houses. | She has not bought and sold houses. OR She has sold and sold houses. | She has bought and sold houses. |  | low: Coordinated opposite verbs swap into each other, so the sentence is held for review. |
| imperatives / gap | Keep the window open. | Keep the window closed. OR Do not keep the window open. | Keep the window open. |  | low: An idiom needs context. |
| adverb-sense / gap | He hardly smiled. | He smiled broadly. OR He often smiled. OR He smiled. | He hardly smiled. |  | low: This negation pattern could not be safely removed. |
| additional-scope-review / review-miss | He said that she might not be ready. | He said that she might not be ready. | He did not say that she might not be ready. |  | high |

## Matching outputs, offered choices, and safe holds

| Category/status | Input | Accepted target(s) | Actual | Choices / alternatives | Confidence / reason |
|---|---|---|---|---|---|
| word-rare / choice | abstemious | gluttonous OR intemperate | abstemious | gluttonous, greedy, crapulent, crapulous, edacious, esurient | low: Several senses are possible; choose using the context. |
| word-rare / exact | abstruse | clear OR obvious OR simple | clear | obvious, simple | high |
| word-rare / exact | acerbic | sweet OR mild OR kind | sweet | mild, kind | high |
| word-rare / exact | acrimonious | amicable OR harmonious | amicable | harmonious | high |
| word-rare / choice | adroit | clumsy OR maladroit OR inept | adroit | maladroit, handless, heavy-handed, inept, bumbling, bungling | low: Several senses are possible; choose using the context. |
| word-rare / exact | alacrity | reluctance OR apathy | reluctance | apathy | high |
| word-rare / exact | altruistic | selfish OR egoistic | selfish | egoistic | high |
| word-rare / exact | ameliorate | worsen OR deteriorate | worsen | deteriorate | high |
| word-rare / exact | anachronistic | modern OR contemporary | modern | contemporary | high |
| word-rare / exact | anomalous | normal OR typical | normal | typical | high |
| word-rare / exact | antipathy | sympathy OR affinity | sympathy |  | medium |
| word-rare / exact | apocryphal | authentic OR genuine | authentic | genuine | high |
| word-rare / exact | arduous | easy OR effortless | easy | effortless | high |
| word-rare / exact | ascetic | hedonistic OR self-indulgent | hedonistic | self-indulgent | high |
| word-rare / exact | assiduous | lazy OR indolent OR negligent | lazy | indolent, negligent | high |
| word-rare / choice | austere | luxurious OR lavish OR indulgent OR ornate | austere | overwrought, fancy, indulgent, gluttonous | low: Several senses are possible; choose using the context. |
| word-rare / exact | avaricious | generous OR unselfish | generous | unselfish | high |
| word-rare / exact | banal | original OR novel | original | novel | high |
| word-rare / exact | belligerent | peaceful OR pacific | peaceful | pacific | high |
| word-rare / exact | benevolent | malevolent | malevolent |  | high |
| word-rare / exact | boisterous | quiet OR restrained | quiet | restrained | high |
| word-rare / exact | brevity | verbosity OR lengthiness | verbosity | lengthiness | high |
| word-rare / exact | cacophony | euphony OR harmony | euphony |  | medium |
| word-rare / choice | capricious | consistent OR steadfast OR predictable | capricious | conscientious, rigorous, predictable, nonarbitrary | low: Several senses are possible; choose using the context. |
| word-rare / exact | clandestine | overt OR open | overt | open | high |
| word-rare / exact | clemency | severity OR harshness OR mercilessness | severity | harshness, mercilessness | high |
| word-rare / exact | cogent | unconvincing OR unpersuasive | unconvincing | unpersuasive | high |
| word-rare / exact | complacent | concerned OR dissatisfied | concerned | dissatisfied | high |
| word-rare / choice | conciliatory | antagonistic OR provocative | conciliatory | antagonistic, alienating | low: Several senses are possible; choose using the context. |
| word-rare / choice | conspicuous | inconspicuous | conspicuous | inconspicuous, obscure, concealed, unnoticeable | low: Several senses are possible; choose using the context. |
| word-rare / choice | convergent | divergent | convergent | divergent, branching, radiating | low: Several senses are possible; choose using the context. |
| word-rare / choice | credulous | skeptical OR sceptical OR incredulous | credulous | incredulous, sophisticated, skeptical, disbelieving, sceptical, unbelieving | low: Several senses are possible; choose using the context. |
| word-rare / exact | culpable | innocent OR blameless | innocent | blameless | high |
| word-rare / exact | dearth | abundance OR plenty | abundance | plenty | high |
| word-rare / exact | debilitate | strengthen OR invigorate | strengthen | invigorate | high |
| word-rare / choice | decorous | indecorous OR improper | decorous | indecorous, improper | low: Several senses are possible; choose using the context. |
| word-rare / exact | deference | defiance OR disrespect | defiance | disrespect | high |
| word-rare / exact | deleterious | beneficial OR salutary | beneficial | salutary | high |
| word-rare / exact | despondent | hopeful OR elated OR cheerful | hopeful | elated, cheerful | high |
| word-rare / choice | diffident | confident OR self-assured | diffident | confident, positive, assured, self-confident, overconfident, reassured | low: Several senses are possible; choose using the context. |
| word-rare / exact | dilatory | prompt OR expeditious | prompt | expeditious | high |
| word-rare / exact | disparate | similar OR homogeneous | similar | homogeneous | high |
| word-rare / choice | docile | defiant OR recalcitrant OR unruly OR stubborn | docile | stubborn, perverse, wild, determined, persistent, dogged | low: Several senses are possible; choose using the context. |
| word-rare / exact | ebullient | depressed OR subdued | depressed | subdued | high |
| word-rare / exact | efficacious | inefficacious OR ineffective | inefficacious |  | high |
| word-rare / exact | equanimity | agitation OR anxiety | agitation | anxiety | high |
| word-rare / choice | equivocal | unequivocal | equivocal | unequivocal, univocal, absolute, conclusive, straightforward, unquestionable | low: Several senses are possible; choose using the context. |
| word-rare / exact | erudite | ignorant OR unlearned | ignorant | unlearned | high |
| word-rare / exact | evanescent | permanent OR enduring | permanent | enduring | high |
| word-rare / exact | exacerbate | alleviate OR ameliorate | alleviate | ameliorate | high |
| word-rare / exact | exculpate | inculpate OR incriminate | inculpate | incriminate | high |
| word-rare / exact | exonerate | incriminate OR convict | incriminate | convict | high |
| word-rare / exact | expedite | delay OR hinder | delay | hinder | high |
| word-rare / choice | explicit | implicit | explicit | implicit, silent, inherent, underlying, figurative, implicit in | low: Several senses are possible; choose using the context. |
| word-rare / exact | fastidious | sloppy OR careless OR unfastidious | unfastidious |  | high |
| word-rare / exact | fecund | barren OR infertile | barren | infertile | high |
| word-rare / choice | frugal | extravagant OR wasteful | frugal | prodigal, spendthrift, wasteful | low: Several senses are possible; choose using the context. |
| word-rare / exact | furtive | open OR overt | open | overt | high |
| word-rare / exact | garrulous | taciturn OR reticent | taciturn | reticent | high |
| word-rare / choice | gregarious | unsociable OR solitary | gregarious | ungregarious, solitary, caespitose, cespitose, nongregarious, nonsocial | low: Several senses are possible; choose using the context. |
| word-rare / exact | guileless | deceitful OR cunning OR artful | deceitful | cunning, artful, guileful | high |
| word-rare / exact | hackneyed | original OR novel | original | novel | high |
| word-rare / exact | hegemony | subordination OR subservience | subordination | subservience | high |
| word-rare / choice | heterogeneous | homogeneous | heterogeneous | homogeneous, uniform, solid, consistent, homogenised, homogenized | low: Several senses are possible; choose using the context. |
| word-rare / exact | hubris | humility OR modesty | humility | modesty | high |
| word-rare / exact | iconoclast | conformist OR traditionalist OR iconodule | iconodule |  | medium |
| word-rare / exact | immutable | mutable OR changeable | mutable |  | high |
| word-rare / exact | impecunious | wealthy OR affluent | wealthy | affluent | high |
| word-rare / exact | imperious | humble OR submissive | humble | submissive | high |
| word-rare / choice | implacable | placable OR forgiving | implacable | placable, appeasable, conciliable, mitigable | low: Several senses are possible; choose using the context. |
| word-rare / exact | inadvertent | intentional OR deliberate OR advertent | intentional | deliberate, advertent | high |
| word-rare / exact | incipient | mature OR developed | mature | developed | high |
| word-rare / choice | indigent | wealthy OR affluent | indigent | affluent, rich | low: Several senses are possible; choose using the context. |
| word-rare / exact | indolent | industrious OR diligent | industrious | diligent | high |
| word-rare / exact | inert | active OR reactive | active | reactive | high |
| word-rare / choice | ingenuous | disingenuous OR worldly | ingenuous | disingenuous, sophisticated, twisted, distorted, misrepresented, perverted | low: Several senses are possible; choose using the context. |
| word-rare / exact | inimical | friendly OR favorable OR favourable | friendly | favorable, favourable | high |
| word-rare / exact | insipid | flavorful OR flavoursome OR interesting | flavorful | flavoursome, interesting | high |
| word-rare / exact | intransigent | flexible OR compliant | flexible | compliant | high |
| word-rare / exact | inveterate | occasional OR unconfirmed | occasional | unconfirmed | high |
| word-rare / exact | irascible | good-natured OR placid OR easygoing | good-natured | placid, easygoing | high |
| word-rare / exact | laconic | verbose OR wordy | verbose | wordy | high |
| word-rare / exact | languid | energetic OR vigorous | energetic | vigorous | high |
| word-rare / exact | lassitude | vigor OR vigour OR energy | vigor | vigour, energy | high |
| word-rare / exact | laud | condemn OR criticize OR criticise | condemn | criticize, criticise | high |
| word-rare / exact | lucid | obscure OR confused OR unclear | obscure | confused, unclear | high |
| word-rare / exact | magnanimous | petty OR mean OR vindictive | petty | mean, vindictive | high |
| word-rare / exact | malleable | rigid OR unyielding | rigid | unyielding | high |
| word-rare / exact | mendacious | truthful OR honest | truthful | honest | high |
| word-rare / exact | mercurial | stable OR constant | stable | constant | high |
| word-rare / exact | meticulous | careless OR sloppy | careless | sloppy | high |
| word-rare / exact | munificent | stingy OR parsimonious | stingy | parsimonious | high |
| word-rare / exact | nebulous | clear OR definite | clear | definite | high |
| word-rare / exact | obdurate | yielding OR compliant | yielding | compliant | high |
| word-rare / exact | obsequious | assertive OR defiant | assertive | defiant | high |
| word-rare / exact | opaque | transparent | transparent | clear | high |
| word-rare / choice | ostentatious | unostentatious OR modest | ostentatious | unostentatious, quiet, restrained, tasteful | low: Several senses are possible; choose using the context. |
| word-rare / exact | paucity | abundance OR plenty | abundance | plenty | high |
| word-rare / exact | pellucid | opaque OR unclear | opaque | unclear | high |
| word-rare / exact | penurious | generous OR affluent | generous | affluent | high |
| word-rare / exact | perfunctory | thorough OR careful | thorough | careful | high |
| word-rare / exact | pernicious | beneficial OR salutary | beneficial | salutary | high |
| word-rare / exact | perspicacious | obtuse OR unperceptive | obtuse | unperceptive | high |
| word-rare / exact | phlegmatic | excitable OR emotional | excitable | emotional | high |
| word-rare / exact | placate | provoke OR antagonize OR antagonise | provoke | antagonize, antagonise | high |
| word-rare / choice | plausible | implausible | plausible | implausible, sincere, unlikely, unconvincing, improbable, unbelievable | low: Several senses are possible; choose using the context. |
| word-rare / exact | poignant | unmoving OR unemotional | unmoving | unemotional | high |
| word-rare / choice | precocious | backward OR retarded | precocious | retarded, simple, late, backward, idiotic, imbecile | low: Several senses are possible; choose using the context. |
| word-rare / exact | profligate | frugal OR thrifty | frugal | thrifty | high |
| word-rare / choice | prolix | concise OR terse | prolix | concise, brief, summary, crisp, compact, cryptic | low: Several senses are possible; choose using the context. |
| word-rare / choice | propitious | unpropitious OR unfavorable OR unfavourable | propitious | unpropitious, ominous, ill, thunderous, inauspicious | low: Several senses are possible; choose using the context. |
| word-rare / exact | pugnacious | peaceful OR pacific | peaceful | pacific | high |
| word-rare / exact | querulous | contented OR uncomplaining | contented | uncomplaining | high |
| word-rare / exact | quiescent | active OR restless | active | restless | high |
| word-rare / exact | recalcitrant | compliant OR obedient | compliant | obedient | high |
| word-rare / exact | recondite | simple OR obvious OR accessible | simple | obvious, accessible | high |
| word-rare / exact | reticent | talkative OR communicative | talkative | communicative | high |
| word-rare / exact | sagacious | foolish OR unwise | foolish | unwise | high |
| word-rare / exact | salubrious | insalubrious OR unhealthy | insalubrious | unhealthy | high |
| word-rare / exact | sanguine | pessimistic OR despondent | pessimistic | despondent | high |
| word-rare / choice | scrupulous | unscrupulous | scrupulous | unscrupulous, careless | low: Several senses are possible; choose using the context. |
| word-rare / exact | serendipitous | unfortunate OR unlucky | unfortunate | unlucky | high |
| word-rare / exact | solicitous | unconcerned OR inattentive | unconcerned | inattentive | high |
| word-rare / exact | soporific | stimulating OR invigorating | stimulating | invigorating | high |
| word-rare / exact | spurious | genuine OR authentic | genuine | authentic | high |
| word-rare / exact | stolid | emotional OR expressive | emotional | expressive | high |
| word-rare / exact | surreptitious | open OR overt | open | overt | high |
| word-rare / exact | tacit | explicit OR express | explicit | express | high |
| word-rare / exact | temerity | caution OR timidity | caution | timidity | high |
| word-rare / exact | tenacious | yielding OR irresolute | yielding | irresolute | high |
| word-rare / exact | torpid | active OR energetic | active | energetic | high |
| word-rare / exact | truculent | gentle OR peaceful | gentle | peaceful | high |
| word-rare / exact | ubiquitous | rare OR scarce | rare | scarce | high |
| word-rare / exact | vacillate | decide OR resolve | decide | resolve | high |
| word-rare / exact | venerate | despise OR disrespect | despise | disrespect | high |
| word-rare / choice | verbose | concise OR terse | verbose | terse, concise | low: Several senses are possible; choose using the context. |
| word-rare / exact | vindicate | incriminate OR condemn | incriminate | condemn | high |
| word-rare / exact | vitriolic | mild OR kind | mild | kind | high |
| word-rare / exact | vociferous | quiet OR silent | quiet | silent | high |
| word-rare / exact | zealous | apathetic OR indifferent | apathetic | indifferent | high |
| word-technical / exact | endothermic | exothermic | exothermic |  | high |
| word-technical / exact | endogenous | exogenous | exogenous |  | high |
| word-technical / choice | afferent | efferent | afferent | efferent, motor, corticofugal, centrifugal, corticifugal, corticoefferent | low: Several senses are possible; choose using the context. |
| word-technical / choice | centripetal | centrifugal | centripetal | centrifugal, decentralizing, efferent, outward-developing, outward-moving | low: Several senses are possible; choose using the context. |
| word-technical / choice | anabolic | catabolic | anabolic | catabolic, destructive-metabolic, energy-releasing | low: Several senses are possible; choose using the context. |
| word-technical / exact | aerobic | anaerobic | anaerobic |  | high |
| word-technical / exact | hydrophilic | hydrophobic | hydrophobic |  | high |
| word-technical / choice | isotropic | anisotropic | isotropic | anisotropic, aeolotropic, eolotropic | low: Several senses are possible; choose using the context. |
| word-technical / choice | synchronous | asynchronous | synchronous | asynchronous, serial, allochronic, anachronic, anachronistic, anachronous | low: Several senses are possible; choose using the context. |
| word-technical / choice | convex | concave | convex | concave, acetabular, biconcave, boat-shaped, bowl-shaped, bursiform | low: Several senses are possible; choose using the context. |
| word-technical / exact | converge | diverge | diverge |  | high |
| word-technical / exact | conduction | insulation | insulation |  | high |
| word-technical / exact | conductive | nonconductive OR insulating | nonconductive |  | high |
| word-technical / choice | soluble | insoluble | soluble | insoluble, insolvable, non-water-soluble, unresolvable, unsoluble, unsolvable | low: Several senses are possible; choose using the context. |
| word-technical / choice | miscible | immiscible | miscible | immiscible, incompatible | low: Several senses are possible; choose using the context. |
| word-technical / choice | volatile | nonvolatile OR stable | volatile | nonvolatile, constant, stable, unchangeable | low: Several senses are possible; choose using the context. |
| word-technical / exact | reversible | irreversible | irreversible | nonreversible | high |
| word-technical / exact | symmetric | asymmetric OR nonsymmetric | asymmetric | nonsymmetric | high |
| word-technical / exact | finite | infinite | infinite | unlimited, everlasting | high |
| word-technical / exact | discrete | continuous | continuous |  | high |
| word-technical / exact | rational | irrational | irrational |  | high |
| word-technical / exact | numerator | denominator | denominator |  | high |
| word-technical / exact | dividend | divisor | divisor |  | high |
| word-technical / exact | induction | deduction | deduction |  | high |
| word-technical / exact | encryption | decryption | decryption |  | medium |
| word-technical / choice | compression | decompression | compression | decompression, rarefaction | low: Several senses are possible; choose using the context. |
| word-technical / exact | compile | decompile | decompile |  | high |
| word-technical / exact | encode | decode | decode |  | high |
| word-technical / exact | serialize | deserialize | deserialize |  | high |
| word-technical / exact | mutable | immutable | immutable |  | high |
| word-technical / exact | deterministic | nondeterministic OR stochastic | nondeterministic | stochastic | high |
| word-technical / exact | lossless | lossy | lossy |  | high |
| word-technical / exact | upstream | downstream | downstream |  | high |
| word-technical / exact | client | server | server |  | medium |
| word-technical / exact | ingress | egress | egress |  | high |
| word-technical / exact | horizontal | vertical | vertical | inclined | high |
| word-technical / exact | proximal | distal | distal |  | high |
| word-technical / choice | anterior | posterior | anterior | posterior, back, subsequent, hinder, caudal, hind | low: Several senses are possible; choose using the context. |
| word-technical / choice | dorsal | ventral | dorsal | ventral, dorsoventral | low: Several senses are possible; choose using the context. |
| word-technical / exact | superior | inferior | inferior |  | high |
| word-technical / exact | bilateral | unilateral | unilateral |  | high |
| word-technical / exact | hyperglycemia | hypoglycemia | hypoglycemia |  | high |
| word-technical / exact | hypertension | hypotension | hypotension |  | high |
| word-technical / choice | benign | malignant | benign | malign, malignant, unkind, cancerous | low: Several senses are possible; choose using the context. |
| word-technical / choice | symptomatic | asymptomatic | symptomatic | asymptomatic, uncharacteristic | low: Several senses are possible; choose using the context. |
| word-technical / choice | sterile | fertile OR nonsterile | sterile | fertile, rank, creative, septic, fecund, impregnable | low: Several senses are possible; choose using the context. |
| word-technical / exact | elastic | inelastic | inelastic |  | high |
| word-technical / choice | inflation | deflation | inflation | deflation, disinflation | low: Several senses are possible; choose using the context. |
| word-technical / exact | appreciation | depreciation | depreciation |  | high |
| word-technical / choice | solvent | insolvent | solvent | insolvent, bankrupt, belly-up | low: Several senses are possible; choose using the context. |
| word-technical / exact | liquidity | illiquidity | illiquidity |  | high |
| word-technical / exact | surplus | deficit | deficit | lack | high |
| word-technical / exact | import | export | export |  | high |
| word-technical / choice | wholesale | retail | wholesale | retail, discriminate | low: Several senses are possible; choose using the context. |
| word-technical / exact | creditor | debtor | debtor |  | high |
| word-technical / exact | plaintiff | defendant | defendant |  | high |
| word-technical / exact | acquit | convict | convict |  | high |
| word-technical / choice | lawful | unlawful | lawful | unlawful, irregular, illegal, outlaw, illegitimate, lawless | low: Several senses are possible; choose using the context. |
| word-technical / choice | legitimate | illegitimate | legitimate | illegitimate, base, illegal, invalid, unlawful, adulterine | low: Several senses are possible; choose using the context. |
| word-technical / exact | voluntary | involuntary | involuntary | unvoluntary | high |
| word-prefix-traps / exact | inflammable | nonflammable OR noninflammable | nonflammable | noninflammable, flammable | high |
| word-prefix-traps / exact | flammable | nonflammable OR noninflammable | nonflammable |  | high |
| word-prefix-traps / exact | invaluable | worthless OR valueless | worthless | valueless, valuable | high |
| word-prefix-traps / choice | valuable | worthless OR valueless | valuable | worthless, negligible, senseless, no-account, sorry, unworthy | low: Several senses are possible; choose using the context. |
| word-prefix-traps / choice | infallible | fallible | infallible | fallible, faultful, weak, unreliable, errant, erring | low: Several senses are possible; choose using the context. |
| word-prefix-traps / exact | infamous | honorable OR honourable OR reputable | honorable | honourable, reputable, famous | high |
| word-prefix-traps / exact | disinterested | biased OR interested OR partial | biased | interested, partial | high |
| word-prefix-traps / exact | uninterested | interested | interested |  | high |
| word-prefix-traps / exact | unassuming | arrogant OR pretentious OR assuming | arrogant | pretentious, assuming | high |
| word-prefix-traps / exact | unflappable | excitable OR flappable | excitable | flappable | high |
| word-prefix-traps / exact | nonplussed | unperturbed OR unfazed OR composed | unperturbed | unfazed, composed | high |
| word-prefix-traps / choice | inimitable | imitable | inimitable | commonplace, imitable, reproducible | low: Several senses are possible; choose using the context. |
| word-prefix-traps / exact | ineffable | expressible OR effable | expressible | effable | high |
| word-prefix-traps / choice | inexorable | lenient OR yielding OR flexible | inexorable | exorable, flexible, placable | low: Several senses are possible; choose using the context. |
| word-prefix-traps / exact | imperturbable | excitable OR perturbable | excitable | perturbable | high |
| word-prefix-traps / choice | irreverent | reverent | irreverent | reverent, awful, respectful, awed, adoring, pious | low: Several senses are possible; choose using the context. |
| word-prefix-traps / exact | iridescent | dull OR colorless OR colourless | dull | colorless, colourless | high |
| word-prefix-traps / exact | disheveled | tidy OR neat OR kempt | tidy | neat, kempt | high |
| word-prefix-traps / choice | unwieldy | manageable OR wieldy | unwieldy | wieldy, practical, graceful | low: Several senses are possible; choose using the context. |
| word-prefix-traps / exact | disgruntled | contented OR satisfied OR gruntled | contented | satisfied, gruntled | high |
| word-inflections / choice | better | worse | better | worse, worsen, minor, inadvisable, worsened | low: Several senses are possible; choose using the context. |
| word-inflections / choice | best | worst | best | worst, last, bottom, inadvisable, last-place, lowest | low: Several senses are possible; choose using the context. |
| word-inflections / choice | worse | better | worse | better, improved, amended, finer, fitter, healthier | low: Several senses are possible; choose using the context. |
| word-inflections / choice | worst | best | worst | best, first, champion, optimum, optimal, foremost | low: Several senses are possible; choose using the context. |
| word-inflections / exact | taller | shorter | shorter |  | high |
| word-inflections / exact | tallest | shortest | shortest |  | high |
| word-inflections / exact | heavier | lighter | lighter |  | high |
| word-inflections / exact | heaviest | lightest | lightest |  | high |
| word-inflections / exact | easier | harder | harder |  | high |
| word-inflections / exact | easiest | hardest | hardest |  | high |
| word-inflections / exact | brighter | darker OR dimmer | darker | duller | high |
| word-inflections / exact | brightest | darkest OR dimmest | darkest | dullest | high |
| word-inflections / choice | warmer | colder | warmer | cooler, further, colder, more comfortable, duller, caller | low: Several senses are possible; choose using the context. |
| word-inflections / choice | warmest | coldest | warmest | coolest, furthest, coldest, most comfortable, dullest, callerest | low: Several senses are possible; choose using the context. |
| word-inflections / exact | thinner | thicker OR fatter | fatter | thicker, fuller | high |
| word-inflections / exact | thinnest | thickest OR fattest | fattest | thickest, fullest | high |
| word-inflections / exact | wetter | drier | drier |  | high |
| word-inflections / exact | wettest | driest | driest |  | high |
| word-inflections / exact | bigger | smaller | smaller |  | high |
| word-inflections / exact | biggest | smallest | smallest | least | high |
| word-inflections / exact | farther | nearer | nearer |  | high |
| word-inflections / exact | farthest | nearest | nearest |  | high |
| word-inflections / exact | earlier | later | later |  | high |
| word-inflections / exact | earliest | latest | latest |  | high |
| word-inflections / exact | noisier | quieter OR more silent | quieter |  | high |
| word-inflections / exact | noisiest | quietest OR most silent | quietest |  | high |
| word-inflections / exact | fewer | more | more |  | high |
| word-inflections / exact | fewest | most | most |  | high |
| word-inflections / exact | bought | sold | sold |  | high |
| word-inflections / exact | sold | bought OR unsold | unsold |  | high |
| word-inflections / exact | forgotten | remembered | remembered |  | high |
| word-inflections / exact | remembered | forgotten | forgotten |  | high |
| word-inflections / exact | risen | fallen | fallen |  | high |
| word-inflections / exact | fallen | risen | risen |  | high |
| word-inflections / exact | accepted | rejected | rejected |  | high |
| word-inflections / exact | rejected | accepted | accepted |  | high |
| word-inflections / exact | opened | closed | closed |  | high |
| word-inflections / choice | closed | opened | closed | open, wide, gaping, opened, agape, receptive | low: Several senses are possible; choose using the context. |
| word-inflections / exact | winning | losing | losing |  | high |
| word-inflections / exact | losing | winning | winning |  | high |
| word-phrases / exact | in favor of | against | against |  | high |
| word-phrases / exact | at ease | ill at ease OR uneasy | ill at ease | uneasy | high |
| word-phrases / exact | in advance | afterward OR afterwards OR in arrears | afterward | afterwards, in arrears | high |
| word-phrases / exact | on purpose | by accident OR accidentally | by accident | accidentally | high |
| word-phrases / exact | by accident | on purpose OR intentionally | on purpose | intentionally | high |
| word-phrases / exact | in public | in private OR privately | in private |  | medium |
| word-phrases / exact | in private | in public OR publicly | in public |  | medium |
| word-phrases / exact | at most | at least | at least |  | high |
| word-phrases / exact | at least | at most | at most |  | high |
| word-phrases / exact | more or less | exactly OR precisely | exactly | precisely | high |
| word-phrases / exact | well-known | unknown OR little-known | unknown | little-known | high |
| word-phrases / exact | short-term | long-term | long-term |  | high |
| word-phrases / exact | high-risk | low-risk | low-risk |  | high |
| word-phrases / choice | full-time | part-time | full-time | part-time, half-time, temporary, irregular, odd-job, underemployed | low: Several senses are possible; choose using the context. |
| word-phrases / exact | state-of-the-art | outdated OR obsolete | outdated | obsolete | high |
| word-phrases / exact | up-to-date | out-of-date OR outdated | out-of-date | outdated | high |
| word-phrases / exact | open-minded | closed-minded | closed-minded |  | high |
| word-phrases / exact | selfless | selfish OR egoistic | selfish | egoistic | high |
| word-phrases / exact | above board | underhanded OR dishonest | underhanded | dishonest | high |
| word-phrases / exact | inside out | outside in OR right side out | outside in | right side out | high |
| sense-context / exact | The fabric is light. | The fabric is heavy. OR The fabric is dark. | The fabric is dark. | heavy | high |
| sense-context / exact | The suitcase feels light. | The suitcase feels heavy. OR The suitcase does not feel light. | The suitcase feels heavy. | dark | medium |
| sense-context / exact | The feather is light. | The feather is heavy. | The feather is heavy. | dark | medium |
| sense-context / exact | The paint is light. | The paint is dark. | The paint is dark. | heavy | high |
| sense-context / exact | The soup is light. | The soup is heavy. OR The soup is rich. OR The soup is not light. | The soup is heavy. | dark | medium |
| sense-context / exact | The traffic is light. | The traffic is heavy. | The traffic is heavy. | dark | medium |
| sense-context / exact | The exercise is light. | The exercise is strenuous. OR The exercise is not light. | The exercise is strenuous. | dark, heavy | medium |
| sense-context / exact | The screen is bright. | The screen is dark. OR The screen is dim. | The screen is dark. | dull | medium |
| sense-context / exact | The student is bright. | The student is dull. OR The student is not bright. | The student is not bright. |  | high |
| sense-context / exact | The future is bright. | The future is bleak. OR The future is dark. OR The future is not bright. | The future is dark. | dull | medium |
| sense-context / exact | The orange is sweet. | The orange is sour. OR The orange is bitter. | The orange is bitter. | dry, sour | high |
| sense-context / exact | The child is sweet. | The child is unkind. OR The child is not sweet. | The child is unkind. | bitter, dry | medium |
| sense-context / exact | The metal is hard. | The metal is soft. | The metal is soft. | easy | medium |
| sense-context / exact | The assignment is hard. | The assignment is easy. | The assignment is easy. | soft | medium |
| sense-context / exact | The diamond is hard. | The diamond is soft. | The diamond is soft. | easy | medium |
| sense-context / exact | The decision was hard. | The decision was easy. | The decision was easy. | soft | high |
| sense-context / exact | The answer is right. | The answer is wrong. | The answer is wrong. | center, left | medium |
| sense-context / exact | The right hand is clean. | The right hand is dirty. | The right hand is dirty. | unclean | high |
| sense-context / exact | The sign is on the right. | The sign is on the left. | The sign is on the left. |  | high |
| sense-context / exact | She is right about the result. | She is wrong about the result. | She is wrong about the result. | center, left | medium |
| sense-context / exact | There are three tickets left. | There are not three tickets left. OR There are no tickets left. | There are not three tickets left. |  | high |
| sense-context / exact | The food went bad. | The food did not go bad. OR The food became fresh. | The food did not go bad. |  | high |
| sense-context / exact | The weather is fine. | The weather is bad. OR The weather is not fine. | The weather is bad. | coarse | medium |
| sense-context / exact | The sand is fine. | The sand is coarse. | The sand is coarse. |  | high |
| sense-context / exact | The thread is fine. | The thread is coarse. OR The thread is thick. | The thread is coarse. |  | high |
| sense-context / exact | The response was cool. | The response was warm. OR The response was not cool. | The response was warm. |  | high |
| sense-context / exact | The water is cool. | The water is warm. OR The water is hot. | The water is warm. |  | high |
| sense-context / exact | The music is loud. | The music is quiet. OR The music is soft. | The music is quiet. | soft | high |
| sense-context / exact | The shirt is loud. | The shirt is muted. OR The shirt is subdued. OR The shirt is quiet. OR The shirt is not loud. | The shirt is quiet. | soft | high |
| sense-context / exact | The river is shallow. | The river is deep. | The river is deep. |  | high |
| sense-context / exact | The argument is shallow. | The argument is deep. OR The argument is profound. | The argument is deep. |  | high |
| sense-context / exact | The tea is weak. | The tea is strong. | The tea is strong. |  | high |
| sense-context / exact | The password is weak. | The password is strong. | The password is strong. |  | high |
| sense-context / exact | The beam is weak. | The beam is strong. | The beam is strong. |  | high |
| sense-context / exact | The case is strong. | The case is weak. | The case is weak. |  | high |
| sense-context / exact | The cheese is sharp. | The cheese is mild. OR The cheese is not sharp. | The cheese is mild. | blunt, natural | medium |
| sense-context / exact | The knife is sharp. | The knife is blunt. OR The knife is dull. | The knife is blunt. | natural, flat | high |
| sense-context / exact | The image is sharp. | The image is blurry. OR The image is blurred. OR The image is not sharp. | The image is blurry. | blunt, natural | medium |
| sense-context / exact | The schedule is tight. | The schedule is relaxed. OR The schedule is flexible. OR The schedule is loose. OR The schedule is not tight. | The schedule is loose. | leaky | high |
| sense-context / exact | The lid is tight. | The lid is loose. | The lid is loose. | leaky | high |
| sense-context / exact | The clothes are tight. | The clothes are loose. | The clothes are loose. | leaky | high |
| sense-context / exact | The old oak is healthy. | The old oak is unhealthy. OR The young oak is healthy. | The young oak is healthy. | new | medium |
| sense-context / exact | The old software is stable. | The new software is stable. OR The old software is unstable. | The new software is stable. | young | medium |
| sense-context / exact | Her cold reply was brief. | Her warm reply was brief. OR Her cold reply was long. | Her warm reply was brief. | hot | medium |
| sense-context / exact | The room is dark in color. | The room is light in color. | The room is light in color. |  | high |
| sense-context / exact | The speaker is short. | The speaker is tall. OR The speaker is long. OR The speaker is not short. | The speaker is long. | tall | medium |
| sense-context / exact | The cable is short. | The cable is long. | The cable is long. | tall | medium |
| sense-context / exact | The lecture is short. | The lecture is long. | The lecture is long. | tall | medium |
| sense-context / exact | The glass is clear. | The glass is opaque. OR The glass is cloudy. | The glass is cloudy. | vague, opaque | medium |
| sense-context / exact | The explanation is clear. | The explanation is unclear. OR The explanation is confusing. OR The explanation is vague. | The explanation is vague. | cloudy, opaque | high |
| negation-scope / exact | She is not entirely happy. | She is entirely happy. | She is entirely happy. |  | high |
| negation-scope / exact | The answer is not completely correct. | The answer is completely correct. | The answer is completely correct. |  | high |
| negation-scope / exact | They are not particularly friendly. | They are particularly friendly. | They are particularly friendly. |  | high |
| negation-scope / exact | He is not very tall. | He is very tall. | He is very tall. |  | high |
| negation-scope / exact | It is not always easy. | It is always easy. | It is always easy. |  | high |
| negation-scope / exact | She does not really know the answer. | She really knows the answer. | She really knows the answer. |  | high |
| negation-scope / exact | He did not quietly leave. | He quietly left. | He quietly left. |  | high |
| negation-scope / exact | They have not all arrived. | They have all arrived. | They have all arrived. |  | high |
| negation-scope / exact | None of the doors is open. | Some of the doors are open. OR At least one of the doors is open. | Some of the doors are open. |  | high |
| negation-scope / exact | No child was absent. | Some child was absent. OR Some children were absent. | Some child was absent. |  | medium |
| negation-scope / exact | There were no errors. | There were some errors. | There were some errors. |  | medium |
| negation-scope / exact | No information was available. | Some information was available. | Some information was available. |  | medium |
| negation-scope / exact | Nobody has ever called. | Somebody has called. OR Somebody has already called. | Somebody has already called. |  | high |
| negation-scope / exact | She has never been late. | She has always been late. | She has always been late. |  | high |
| negation-scope / exact | He cannot have forgotten. | He can have forgotten. | He can have forgotten. |  | high |
| negation-scope / exact | She could not have seen anyone. | She could have seen someone. | She could have seen someone. |  | high |
| negation-scope / exact | They would not have bought anything. | They would have bought something. | They would have bought something. |  | high |
| negation-scope / exact | We should not have gone anywhere. | We should have gone somewhere. | We should have gone somewhere. |  | high |
| negation-scope / exact | He might not have told anybody. | He might have told somebody. | He might have told somebody. |  | high |
| negation-scope / exact | She has not been working here. | She has been working here. | She has been working here. |  | high |
| negation-scope / exact | He had not been sleeping. | He had been sleeping. | He had been sleeping. |  | high |
| negation-scope / exact | The doors have not been closed. | The doors have been closed. OR The doors have been opened. | The doors have been closed. |  | high |
| negation-scope / exact | The parcel was not delivered. | The parcel was delivered. | The parcel was delivered. |  | high |
| negation-scope / exact | They were not being watched. | They were being watched. | They were being watched. |  | high |
| negation-scope / exact | She need not leave. | She needs to leave. OR She must leave. | She needs to leave. |  | high |
| negation-scope / exact | He does not have to go. | He has to go. OR He must go. | He has to go. |  | high |
| negation-scope / exact | We do not need to wait. | We need to wait. | We need to wait. |  | high |
| negation-scope / exact | She no longer remembers anything. | She still remembers something. | She still remembers something. |  | high |
| negation-scope / exact | He is no longer afraid of anyone. | He is still afraid of someone. | He is still afraid of someone. |  | high |
| negation-scope / exact | They no longer live anywhere nearby. | They still live somewhere nearby. | They still live somewhere nearby. |  | high |
| polarity-position / exact | She has already read something. | She has not read anything yet. | She has not read anything yet. |  | high |
| polarity-position / exact | They have already written to somebody. | They have not written to anybody yet. | They have not written to anybody yet. |  | high |
| polarity-position / exact | He had already gone somewhere. | He had not gone anywhere yet. | He had not gone anywhere yet. |  | high |
| polarity-position / exact | She has already sent someone something. | She has not sent anyone anything yet. | She has not sent anyone anything yet. |  | high |
| polarity-position / exact | We have already told somebody something too. | We have not told anybody anything yet either. | We have not told anybody anything yet either. |  | high |
| polarity-position / exact | Has she already read something? | Has she not read anything yet? OR Has she not already read anything? OR Has she not yet read anything? | Has she not yet read anything? |  | high |
| polarity-position / exact | Have they not arrived yet? | Have they already arrived? | Have they already arrived? |  | high |
| polarity-position / exact | Had he not spoken to anybody yet? | Had he already spoken to somebody? | Had he already spoken to somebody? |  | high |
| polarity-position / exact | She has not yet met anybody. | She has already met somebody. | She has already met somebody. |  | high |
| polarity-position / exact | They have not sent anything yet, either. | They have already sent something, too. | They have already sent something, too. |  | high |
| polarity-position / exact | He is not here anymore. | He is still here. OR He is here still. | He is still here. |  | high |
| polarity-position / exact | She does not work here any longer. | She still works here. OR She works here still. | She works here still. |  | high |
| polarity-position / exact | They do not live there any more. | They still live there. OR They live there still. | They live there still. |  | high |
| polarity-position / exact | She likes coffee, too. | She does not like coffee, either. | She does not like coffee, either. |  | high |
| polarity-position / exact | Some people have already seen something. | Some people have not seen anything yet. | Some people have not seen anything yet. |  | high |
| polarity-position / exact | Somebody has already told someone. | Somebody has not told anyone yet. | Somebody has not told anyone yet. |  | high |
| polarity-position / exact | She is too tired to work. | She is not too tired to work. | She is not too tired to work. |  | high |
| polarity-position / exact | The bag is too heavy to carry. | The bag is not too heavy to carry. | The bag is not too heavy to carry. |  | high |
| polarity-position / exact | He also likes coffee. | He does not like coffee either. OR He also does not like coffee. | He also does not like coffee. |  | high |
| polarity-position / exact | He has not seen anyone at all. | He has seen someone. | He has seen someone. |  | high |
| questions / exact | Is the heavy box open? | Is the light box open? OR Is the heavy box closed? | Is the light box open? |  | high |
| questions / exact | Are these answers correct? | Are these answers incorrect? OR Are these answers wrong? OR Are these answers not correct? | Are these answers wrong? | incorrect | high |
| questions / exact | Were the children awake? | Were the children asleep? | Were the children asleep? |  | high |
| questions / exact | Has the temperature risen? | Has the temperature fallen? | Has the temperature fallen? | set | high |
| questions / exact | Had the sun set? | Had the sun risen? | Had the sun risen? |  | medium |
| questions / exact | Will the door remain open? | Will the door remain closed? OR Will the door not remain open? | Will the door remain closed? | shut, unopen | high |
| questions / exact | Can she open the window? | Can she close the window? | Can she close the window? | shut | high |
| questions / exact | Could they accept the offer? | Could they reject the offer? | Could they reject the offer? | refuse | high |
| questions / exact | Should we include this section? | Should we exclude this section? | Should we exclude this section? |  | high |
| questions / exact | Would he remember the name? | Would he forget the name? | Would he forget the name? |  | high |
| questions / exact | Does she agree with you? | Does she disagree with you? OR Does she not agree with you? | Does she disagree with you? |  | high |
| questions / exact | Did they buy the house? | Did they sell the house? | Did they sell the house? |  | high |
| questions / exact | Do they know the answer? | Do they not know the answer? | Do they not know the answer? |  | high |
| questions / exact | Why is the door open? | Why is the door closed? OR Why is the door not open? | Why is the door closed? | shut, unopen | high |
| questions / exact | When did she arrive? | When did she leave? OR When did she depart? OR When did she not arrive? | When did she depart? | leave | high |
| questions / exact | Where did he go? | Where did he not go? OR Where did he come? | Where did he come? |  | high |
| questions / exact | Who opened the window? | Who closed the window? | Who closed the window? | shut | high |
| questions / exact | Which bag is heavier? | Which bag is lighter? | Which bag is lighter? |  | high |
| questions / exact | How quickly did she respond? | How slowly did she respond? OR How quickly did she not respond? | How slowly did she respond? |  | high |
| phrasal-attachment / exact | He turned the old radio off. | He turned the old radio on. | He turned the old radio on. |  | medium |
| phrasal-attachment / exact | They have switched their bedroom lights off. | They have switched their bedroom lights on. | They have switched their bedroom lights on. |  | medium |
| phrasal-attachment / exact | She picked both packages up. | She put both packages down. | She put both packages down. |  | medium |
| phrasal-attachment / exact | They picked two boxes up. | They put two boxes down. | They put two boxes down. |  | medium |
| phrasal-attachment / exact | He picked Alice up. | He put Alice down. OR He did not pick Alice up. | He did not pick Alice up. |  | high |
| phrasal-attachment / exact | She picked the package up carefully. | She put the package down carefully. OR She picked the package up carelessly. | She picked the package up carelessly. |  | high |
| phrasal-attachment / exact | She turned the lights off before leaving. | She turned the lights on before leaving. | She turned the lights on before leaving. |  | medium |
| phrasal-attachment / exact | Please switch the heater on now. | Please switch the heater off now. | Please switch the heater off now. |  | medium |
| phrasal-attachment / exact | She has taken her jacket off. | She has put her jacket on. | She has put her jacket on. |  | medium |
| phrasal-attachment / exact | She took off her shoes. | She put on her shoes. | She put on her shoes. |  | high |
| phrasal-attachment / exact | The rocket has taken off. | The rocket has not taken off. | The rocket has not taken off. |  | high |
| phrasal-attachment / exact | His career took off. | His career did not take off. | His career did not take off. |  | high |
| phrasal-attachment / exact | She looked up the address. | She did not look up the address. | She did not look up the address. |  | high |
| phrasal-attachment / exact | She looked the address up. | She did not look the address up. | She did not look the address up. |  | high |
| phrasal-attachment / exact | He put off the meeting. | He did not put off the meeting. OR He does not put off the meeting. | He does not put off the meeting. |  | high |
| phrasal-attachment / exact | He put the meeting off. | He did not put the meeting off. OR He does not put the meeting off. | He does not put the meeting off. |  | high |
| phrasal-attachment / exact | They called off the match. | They did not call off the match. | They did not call off the match. |  | high |
| phrasal-attachment / exact | They called the match off. | They did not call the match off. | They did not call the match off. |  | high |
| phrasal-attachment / exact | She ran into an old friend. | She did not run into an old friend. OR She ran into a young friend. | She ran into a young friend. | new | medium |
| phrasal-attachment / exact | She broke down in tears. | She did not break down in tears. | She did not break down in tears. |  | high |
| phrasal-attachment / exact | The engine broke down. | The engine did not break down. | The engine did not break down. |  | high |
| phrasal-attachment / exact | She is looking after the baby. | She is not looking after the baby. | She is not looking after the baby. |  | high |
| phrasal-attachment / exact | He has given up. | He has taken up. OR He has not given up. | He has taken up. |  | high |
| phrasal-attachment / exact | They backed up the files. | They did not back up the files. | They did not back up the files. |  | high |
| comparatives / exact | The towel is wetter than before. | The towel is drier than before. | The towel is drier than before. |  | high |
| comparatives / exact | This is the wettest towel. | This is the driest towel. | This is the driest towel. |  | high |
| comparatives / exact | The wall is thinner than that one. | The wall is thicker than that one. | The wall is thicker than that one. | fat, full | medium |
| comparatives / exact | This is the thinnest wall. | This is the thickest wall. | This is the thickest wall. | fat, full | medium |
| comparatives / exact | The road is wider here. | The road is narrower here. | The road is narrower here. |  | high |
| comparatives / exact | This is the narrowest road. | This is the widest road. | This is the widest road. |  | high |
| comparatives / exact | The nearest station is open. | The farthest station is open. OR The nearest station is closed. | The nearest station is closed. | shut, unopen | high |
| comparatives / exact | This option is more expensive. | This option is less expensive. | This option is less expensive. |  | high |
| comparatives / exact | This approach is the least efficient. | This approach is the most efficient. | This approach is the most efficient. |  | high |
| comparatives / exact | She runs faster than I do. | She runs slower than I do. | She runs slower than I do. |  | high |
| comparatives / exact | He arrived earlier than she did. | He arrived later than she did. | He arrived later than she did. |  | high |
| comparatives / exact | They worked more carefully. | They worked less carefully. | They worked less carefully. |  | high |
| comparatives / exact | She sings better now. | She sings worse now. | She sings worse now. | evil | high |
| comparatives / exact | He behaved worse yesterday. | He behaved better yesterday. | He behaved better yesterday. |  | high |
| comparatives / exact | The answer is less clear now. | The answer is more clear now. | The answer is more clear now. |  | high |
| comparatives / exact | The room is the brightest. | The room is the darkest. OR The room is the dimmest. | The room is the darkest. | dull | medium |
| comparatives / exact | The bag is the heaviest of all. | The bag is the lightest of all. | The bag is the lightest of all. |  | high |
| comparatives / exact | The stronger team won. | The weaker team won. OR The stronger team lost. | The weaker team won. |  | high |
| comparatives / exact | The smaller box is empty. | The bigger box is empty. OR The smaller box is full. | The bigger box is empty. | large | high |
| format-names / exact | Prof. Good is unhappy. | Prof. Good is happy. | Prof. Good is happy. |  | high |
| format-names / exact | Dr. Small is tall. | Dr. Small is short. | Dr. Small is short. |  | high |
| format-names / exact | Mr. Long is short. | Mr. Long is tall. | Mr. Long is tall. | long | medium |
| format-names / exact | Mrs. Light is sad. | Mrs. Light is happy. | Mrs. Light is happy. | glad | high |
| format-names / exact | Ms. White is happy. | Ms. White is sad. | Ms. White is sad. | unhappy | high |
| format-names / exact | St. John's door is open. | St. John's door is closed. | St. John's door is closed. | shut, unopen | high |
| format-names / exact | The ACME Corp. office is empty. | The ACME Corp. office is full. | The ACME Corp. office is full. |  | high |
| format-names / exact | The temperature is 3.5 degrees and rising. | The temperature is 3.5 degrees and falling. OR The temperature is not 3.5 degrees and rising. | The temperature is 3.5 degrees and falling. | set | high |
| format-names / exact | The $12.75 ticket is cheap. | The $12.75 ticket is expensive. | The $12.75 ticket is expensive. |  | high |
| format-names / exact | Build v3.14.2 is stable. | Build v3.14.2 is unstable. | Build v3.14.2 is unstable. |  | high |
| format-names / exact | At 09:30, the door was open. | At 09:30, the door was closed. | At 09:30, the door was closed. | shut, unopen | high |
| format-names / exact | On 2026-12-07, the shop was open. | On 2026-12-07, the shop was closed. | On 2026-12-07, the shop was closed. | shut, unopen | high |
| format-names / exact | The room is happy-looking. | The room is sad-looking. OR The room is not happy-looking. | The room is sad-looking. | unhappy | high |
| format-names / exact | The door is OPEN! | The door is CLOSED! | The door is CLOSED! | shut, unopen | high |
| format-names / exact | Is Alice HAPPY? | Is Alice SAD? | Is Alice SAD? | unhappy | high |
| format-names / exact | Alice is happy.\r\n\r\nThe door is open. | Alice is sad.\r\n\r\nThe door is closed. | Alice is sad.\r\n\r\nThe door is closed. | unhappy, shut, unopen | high |
| format-names / exact |   The room is empty.\n	The box is full.   |   The room is full.\n	The box is empty.   |   The room is full.\n	The box is empty.   | thin | high |
| format-names / exact | 😀 The door is open! | 😀 The door is closed! | 😀 The door is closed! | shut, unopen | high |
| format-names / exact | The door is open… The room is empty. | The door is closed… The room is full. | The door is closed… The room is full. | shut, unopen | high |
| format-names / exact | The door is open; the room is empty. | The door is closed; the room is full. | The door is closed; the room is full. | shut, unopen | high |
| format-names / exact | The door (beside the window) is open. | The door (beside the window) is closed. | The door (beside the window) is closed. | shut, unopen | high |
| format-names / exact | The box [ID: X-42] is full. | The box [ID: X-42] is empty. | The box [ID: X-42] is empty. | thin | high |
| format-names / exact | The room is empty — absolutely empty. | The room is full — absolutely full. | The room is full — absolutely full. |  | high |
| format-names / exact | An honest person arrived. | A dishonest person arrived. OR An honest person did not arrive. | A dishonest person arrived. |  | high |
| format-names / exact | A useful tool is available. | A useless tool is available. OR A useful tool is unavailable. | A useless tool is available. |  | high |
| complex-coordination / exact | The door is open because the room is hot. | The door is closed because the room is hot. | The door is closed because the room is hot. | shut, unopen | high |
| complex-coordination / exact | The room is empty although the door is open. | The room is full although the door is open. | The room is full although the door is open. |  | high |
| complex-coordination / exact | The box is heavy when it is full. | The box is light when it is full. | The box is light when it is full. |  | high |
| complex-coordination / exact | She knows that the door is open. | She does not know that the door is open. | She does not know that the door is open. |  | high |
| complex-coordination / exact | He thinks the answer is correct. | He does not think the answer is correct. | He does not think the answer is correct. |  | high |
| complex-coordination / exact | She said the room was empty. | She did not say the room was empty. | She did not say the room was empty. |  | high |
| complex-coordination / exact | She worked and studied. | She did not work and study. OR She did not work and did not study. | She did not work and did not study. |  | high |
| complex-coordination / exact | He smiled and waved. | He did not smile and wave. OR He did not smile and did not wave. | He did not smile and did not wave. |  | high |
| complex-coordination / exact | She opened the door and left. | She closed the door and left. | She closed the door and left. | shut | high |
| complex-coordination / exact | He is honest but careless. | He is dishonest but careful. | He is dishonest but careful. |  | high |
| complex-coordination / exact | The room is bright, clean, and warm. | The room is dark, dirty, and cold. OR The room is dim, dirty, and cold. OR The room is dark, dirty, and cool. | The room is dark, dirty, and cool. | dull, unclean | medium |
| complex-coordination / exact | The bag is heavy, old, and dirty. | The bag is light, new, and clean. | The bag is light, new, and clean. | young | medium |
| complex-coordination / exact | Both doors are open. | Both doors are closed. OR Not both doors are open. | Both doors are closed. | shut, unopen | high |
| complex-coordination / exact | Either door is open. | Either door is closed. OR Neither door is open. OR Either door is not open. | Either door is not open. |  | high |
| complex-coordination / exact | She left before he arrived. | She left after he arrived. OR She did not leave before he arrived. | She left after he arrived. |  | high |
| complex-coordination / exact | She stayed inside while it rained. | She stayed outside while it rained. OR She did not stay inside while it rained. | She stayed outside while it rained. |  | high |
| complex-coordination / exact | Although it rained, the room was warm. | Although it rained, the room was cold. OR Although it did not rain, the room was cold. OR Although it rained, the room was cool. OR Although it did not rain, the room was cool. | Although it did not rain, the room was cool. |  | high |
| verb-grammar-frames / exact | They increase the price. | They decrease the price. | They decrease the price. |  | high |
| verb-grammar-frames / exact | He increases the price. | He decreases the price. | He decreases the price. |  | high |
| verb-grammar-frames / exact | We increased the price. | We decreased the price. | We decreased the price. |  | high |
| verb-grammar-frames / exact | They are increasing the price. | They are decreasing the price. | They are decreasing the price. |  | medium |
| verb-grammar-frames / exact | He has increased the price. | He has decreased the price. | He has decreased the price. |  | high |
| verb-grammar-frames / exact | Will they increase the price? | Will they decrease the price? | Will they decrease the price? |  | high |
| verb-grammar-frames / exact | Had they increased the price? | Had they decreased the price? | Had they decreased the price? |  | high |
| verb-grammar-frames / exact | They will have increased the price. | They will have decreased the price. | They will have decreased the price. |  | high |
| verb-grammar-frames / exact | They decrease the price. | They increase the price. | They increase the price. |  | high |
| verb-grammar-frames / exact | He decreases the price. | He increases the price. | He increases the price. |  | high |
| verb-grammar-frames / exact | We decreased the price. | We increased the price. | We increased the price. |  | high |
| verb-grammar-frames / exact | They are decreasing the price. | They are increasing the price. | They are increasing the price. |  | medium |
| verb-grammar-frames / exact | He has decreased the price. | He has increased the price. | He has increased the price. |  | high |
| verb-grammar-frames / exact | Will they decrease the price? | Will they increase the price? | Will they increase the price? |  | high |
| verb-grammar-frames / exact | Had they decreased the price? | Had they increased the price? | Had they increased the price? |  | high |
| verb-grammar-frames / exact | They will have decreased the price. | They will have increased the price. | They will have increased the price. |  | high |
| verb-grammar-frames / exact | They expand the business. | They contract the business. | They contract the business. |  | high |
| verb-grammar-frames / exact | He expands the business. | He contracts the business. | He contracts the business. |  | high |
| verb-grammar-frames / exact | We expanded the business. | We contracted the business. | We contracted the business. |  | high |
| verb-grammar-frames / exact | They are expanding the business. | They are contracting the business. | They are contracting the business. |  | high |
| verb-grammar-frames / exact | He has expanded the business. | He has contracted the business. | He has contracted the business. |  | high |
| verb-grammar-frames / exact | Will they expand the business? | Will they contract the business? | Will they contract the business? |  | high |
| verb-grammar-frames / exact | Had they expanded the business? | Had they contracted the business? | Had they contracted the business? |  | high |
| verb-grammar-frames / exact | They will have expanded the business. | They will have contracted the business. | They will have contracted the business. |  | high |
| verb-grammar-frames / exact | They contract the business. | They expand the business. | They expand the business. |  | high |
| verb-grammar-frames / exact | He contracts the business. | He expands the business. | He expands the business. |  | high |
| verb-grammar-frames / exact | We contracted the business. | We expanded the business. | We expanded the business. |  | high |
| verb-grammar-frames / exact | They are contracting the business. | They are expanding the business. | They are expanding the business. |  | high |
| verb-grammar-frames / exact | He has contracted the business. | He has expanded the business. | He has expanded the business. |  | high |
| verb-grammar-frames / exact | Will they contract the business? | Will they expand the business? | Will they expand the business? |  | high |
| verb-grammar-frames / exact | Had they contracted the business? | Had they expanded the business? | Had they expanded the business? |  | high |
| verb-grammar-frames / exact | They will have contracted the business. | They will have expanded the business. | They will have expanded the business. |  | high |
| verb-grammar-frames / exact | They rise. | They fall. | They fall. | set | high |
| verb-grammar-frames / exact | He rises. | He falls. | He falls. | set | high |
| verb-grammar-frames / exact | We rose. | We fell. | We fell. | set | high |
| verb-grammar-frames / exact | They are rising. | They are falling. | They are falling. | set | high |
| verb-grammar-frames / exact | He has risen. | He has fallen. | He has fallen. | set | high |
| verb-grammar-frames / exact | Will they rise? | Will they fall? | Will they fall? | set | high |
| verb-grammar-frames / exact | Had they risen? | Had they fallen? | Had they fallen? | set | high |
| verb-grammar-frames / exact | They will have risen. | They will have fallen. | They will have fallen. | set | high |
| verb-grammar-frames / exact | They fall. | They rise. | They rise. |  | high |
| verb-grammar-frames / exact | He falls. | He rises. | He rises. |  | high |
| verb-grammar-frames / exact | We fell. | We rose. | We rose. |  | high |
| verb-grammar-frames / exact | They are falling. | They are rising. | They are rising. |  | high |
| verb-grammar-frames / exact | He has fallen. | He has risen. | He has risen. |  | high |
| verb-grammar-frames / exact | Will they fall? | Will they rise? | Will they rise? |  | high |
| verb-grammar-frames / exact | Had they fallen? | Had they risen? | Had they risen? |  | high |
| verb-grammar-frames / exact | They will have fallen. | They will have risen. | They will have risen. |  | high |
| verb-grammar-frames / exact | They buy the painting. | They sell the painting. | They sell the painting. |  | high |
| verb-grammar-frames / exact | He buys the painting. | He sells the painting. | He sells the painting. |  | high |
| verb-grammar-frames / exact | We bought the painting. | We sold the painting. | We sold the painting. |  | high |
| verb-grammar-frames / exact | They are buying the painting. | They are selling the painting. | They are selling the painting. |  | high |
| verb-grammar-frames / exact | He has bought the painting. | He has sold the painting. | He has sold the painting. |  | high |
| verb-grammar-frames / exact | Will they buy the painting? | Will they sell the painting? | Will they sell the painting? |  | high |
| verb-grammar-frames / exact | Had they bought the painting? | Had they sold the painting? | Had they sold the painting? |  | high |
| verb-grammar-frames / exact | They will have bought the painting. | They will have sold the painting. | They will have sold the painting. |  | high |
| verb-grammar-frames / exact | They sell the painting. | They buy the painting. | They buy the painting. |  | high |
| verb-grammar-frames / exact | He sells the painting. | He buys the painting. | He buys the painting. |  | high |
| verb-grammar-frames / exact | We sold the painting. | We bought the painting. | We bought the painting. |  | high |
| verb-grammar-frames / exact | They are selling the painting. | They are buying the painting. | They are buying the painting. |  | high |
| verb-grammar-frames / exact | He has sold the painting. | He has bought the painting. | He has bought the painting. |  | high |
| verb-grammar-frames / exact | Will they sell the painting? | Will they buy the painting? | Will they buy the painting? |  | high |
| verb-grammar-frames / exact | Had they sold the painting? | Had they bought the painting? | Had they bought the painting? |  | high |
| verb-grammar-frames / exact | They will have sold the painting. | They will have bought the painting. | They will have bought the painting. |  | high |
| verb-grammar-frames / exact | They remember the password. | They forget the password. | They forget the password. |  | high |
| verb-grammar-frames / exact | He remembers the password. | He forgets the password. | He forgets the password. |  | high |
| verb-grammar-frames / exact | We remembered the password. | We forgot the password. | We forgot the password. |  | high |
| verb-grammar-frames / exact | They are remembering the password. | They are forgetting the password. | They are forgetting the password. |  | high |
| verb-grammar-frames / exact | He has remembered the password. | He has forgotten the password. | He has forgotten the password. |  | high |
| verb-grammar-frames / exact | Will they remember the password? | Will they forget the password? | Will they forget the password? |  | high |
| verb-grammar-frames / exact | Had they remembered the password? | Had they forgotten the password? | Had they forgotten the password? |  | high |
| verb-grammar-frames / exact | They will have remembered the password. | They will have forgotten the password. | They will have forgotten the password. |  | high |
| verb-grammar-frames / exact | They forget the password. | They remember the password. | They remember the password. | mind | high |
| verb-grammar-frames / exact | He forgets the password. | He remembers the password. | He remembers the password. | mind | high |
| verb-grammar-frames / exact | We forgot the password. | We remembered the password. | We remembered the password. | mind | high |
| verb-grammar-frames / exact | They are forgetting the password. | They are remembering the password. | They are remembering the password. | mind | high |
| verb-grammar-frames / exact | He has forgotten the password. | He has remembered the password. | He has remembered the password. | mind | high |
| verb-grammar-frames / exact | Will they forget the password? | Will they remember the password? | Will they remember the password? | mind | high |
| verb-grammar-frames / exact | Had they forgotten the password? | Had they remembered the password? | Had they remembered the password? | mind | high |
| verb-grammar-frames / exact | They will have forgotten the password. | They will have remembered the password. | They will have remembered the password. | mind | high |
| verb-grammar-frames / exact | They accept the offer. | They reject the offer. | They reject the offer. | refuse | high |
| verb-grammar-frames / exact | He accepts the offer. | He rejects the offer. | He rejects the offer. | refuse | high |
| verb-grammar-frames / exact | We accepted the offer. | We rejected the offer. | We rejected the offer. | refuse | high |
| verb-grammar-frames / exact | They are accepting the offer. | They are rejecting the offer. | They are rejecting the offer. | refuse | high |
| verb-grammar-frames / exact | He has accepted the offer. | He has rejected the offer. | He has rejected the offer. | refuse | high |
| verb-grammar-frames / exact | Will they accept the offer? | Will they reject the offer? | Will they reject the offer? | refuse | high |
| verb-grammar-frames / exact | Had they accepted the offer? | Had they rejected the offer? | Had they rejected the offer? | refuse | high |
| verb-grammar-frames / exact | They will have accepted the offer. | They will have rejected the offer. | They will have rejected the offer. | refuse | high |
| verb-grammar-frames / exact | They reject the offer. | They accept the offer. | They accept the offer. | admit | high |
| verb-grammar-frames / exact | He rejects the offer. | He accepts the offer. | He accepts the offer. | admit | high |
| verb-grammar-frames / exact | We rejected the offer. | We accepted the offer. | We accepted the offer. | admit | high |
| verb-grammar-frames / exact | They are rejecting the offer. | They are accepting the offer. | They are accepting the offer. | admit | high |
| verb-grammar-frames / exact | He has rejected the offer. | He has accepted the offer. | He has accepted the offer. | admit | high |
| verb-grammar-frames / exact | Will they reject the offer? | Will they accept the offer? | Will they accept the offer? | admit | high |
| verb-grammar-frames / exact | Had they rejected the offer? | Had they accepted the offer? | Had they accepted the offer? | admit | high |
| verb-grammar-frames / exact | They will have rejected the offer. | They will have accepted the offer. | They will have accepted the offer. | admit | high |
| verb-grammar-frames / exact | They include the appendix. | They exclude the appendix. | They exclude the appendix. |  | high |
| verb-grammar-frames / exact | He includes the appendix. | He excludes the appendix. | He excludes the appendix. |  | high |
| verb-grammar-frames / exact | We included the appendix. | We excluded the appendix. | We excluded the appendix. |  | high |
| verb-grammar-frames / exact | They are including the appendix. | They are excluding the appendix. | They are excluding the appendix. |  | high |
| verb-grammar-frames / exact | He has included the appendix. | He has excluded the appendix. | He has excluded the appendix. |  | high |
| verb-grammar-frames / exact | Will they include the appendix? | Will they exclude the appendix? | Will they exclude the appendix? |  | high |
| verb-grammar-frames / exact | Had they included the appendix? | Had they excluded the appendix? | Had they excluded the appendix? |  | high |
| verb-grammar-frames / exact | They will have included the appendix. | They will have excluded the appendix. | They will have excluded the appendix. |  | high |
| verb-grammar-frames / exact | They exclude the appendix. | They include the appendix. | They include the appendix. | admit | high |
| verb-grammar-frames / exact | He excludes the appendix. | He includes the appendix. | He includes the appendix. | admit | high |
| verb-grammar-frames / exact | We excluded the appendix. | We included the appendix. | We included the appendix. | admit | high |
| verb-grammar-frames / exact | They are excluding the appendix. | They are including the appendix. | They are including the appendix. | admit | high |
| verb-grammar-frames / exact | He has excluded the appendix. | He has included the appendix. | He has included the appendix. | admit | high |
| verb-grammar-frames / exact | Will they exclude the appendix? | Will they include the appendix? | Will they include the appendix? | admit | high |
| verb-grammar-frames / exact | Had they excluded the appendix? | Had they included the appendix? | Had they included the appendix? | admit | high |
| verb-grammar-frames / exact | They will have excluded the appendix. | They will have included the appendix. | They will have included the appendix. | admit | high |
| verb-grammar-frames / exact | They win the match. | They lose the match. | They lose the match. |  | high |
| verb-grammar-frames / exact | He wins the match. | He loses the match. | He loses the match. |  | high |
| verb-grammar-frames / exact | We won the match. | We lost the match. | We lost the match. |  | high |
| verb-grammar-frames / exact | They are winning the match. | They are losing the match. | They are losing the match. |  | high |
| verb-grammar-frames / exact | He has won the match. | He has lost the match. | He has lost the match. |  | high |
| verb-grammar-frames / exact | Will they win the match? | Will they lose the match? | Will they lose the match? |  | high |
| verb-grammar-frames / exact | Had they won the match? | Had they lost the match? | Had they lost the match? |  | high |
| verb-grammar-frames / exact | They will have won the match. | They will have lost the match. | They will have lost the match. |  | high |
| verb-grammar-frames / exact | They lose the match. | They win the match. | They win the match. | find, keep | high |
| verb-grammar-frames / exact | He loses the match. | He wins the match. | He wins the match. | find, keep | high |
| verb-grammar-frames / exact | We lost the match. | We won the match. | We won the match. | find, keep | high |
| verb-grammar-frames / exact | They are losing the match. | They are winning the match. | They are winning the match. | find, keep | high |
| verb-grammar-frames / exact | He has lost the match. | He has won the match. | He has won the match. | find, keep | high |
| verb-grammar-frames / exact | Will they lose the match? | Will they win the match? | Will they win the match? | find, keep | high |
| verb-grammar-frames / exact | Had they lost the match? | Had they won the match? | Had they won the match? | find, keep | high |
| verb-grammar-frames / exact | They will have lost the match. | They will have won the match. | They will have won the match. | find, keep | high |
| verb-grammar-frames / exact | They enter the building. | They exit the building. | They exit the building. | leave, drop out | high |
| verb-grammar-frames / exact | He enters the building. | He exits the building. | He exits the building. | leave, drop out | high |
| verb-grammar-frames / exact | We entered the building. | We exited the building. | We exited the building. | leave, drop out | high |
| verb-grammar-frames / exact | They are entering the building. | They are exiting the building. | They are exiting the building. | leave, drop out | high |
| verb-grammar-frames / exact | He has entered the building. | He has exited the building. | He has exited the building. | leave, drop out | high |
| verb-grammar-frames / exact | Will they enter the building? | Will they exit the building? | Will they exit the building? | leave, drop out | high |
| verb-grammar-frames / exact | Had they entered the building? | Had they exited the building? | Had they exited the building? | leave, drop out | high |
| verb-grammar-frames / exact | They will have entered the building. | They will have exited the building. | They will have exited the building. | leave, drop out | high |
| verb-grammar-frames / exact | They exit the building. | They enter the building. | They enter the building. |  | high |
| verb-grammar-frames / exact | He exits the building. | He enters the building. | He enters the building. |  | high |
| verb-grammar-frames / exact | We exited the building. | We entered the building. | We entered the building. |  | high |
| verb-grammar-frames / exact | They are exiting the building. | They are entering the building. | They are entering the building. |  | high |
| verb-grammar-frames / exact | He has exited the building. | He has entered the building. | He has entered the building. |  | high |
| verb-grammar-frames / exact | Will they exit the building? | Will they enter the building? | Will they enter the building? |  | high |
| verb-grammar-frames / exact | Had they exited the building? | Had they entered the building? | Had they entered the building? |  | high |
| verb-grammar-frames / exact | They will have exited the building. | They will have entered the building. | They will have entered the building. |  | high |
| verb-grammar-frames / exact | They build the bridge. | They destroy the bridge. | They destroy the bridge. |  | high |
| verb-grammar-frames / exact | He builds the bridge. | He destroys the bridge. | He destroys the bridge. |  | high |
| verb-grammar-frames / exact | We built the bridge. | We destroyed the bridge. | We destroyed the bridge. |  | high |
| verb-grammar-frames / exact | They are building the bridge. | They are destroying the bridge. | They are destroying the bridge. |  | high |
| verb-grammar-frames / exact | He has built the bridge. | He has destroyed the bridge. | He has destroyed the bridge. |  | high |
| verb-grammar-frames / exact | Will they build the bridge? | Will they destroy the bridge? | Will they destroy the bridge? |  | high |
| verb-grammar-frames / exact | Had they built the bridge? | Had they destroyed the bridge? | Had they destroyed the bridge? |  | high |
| verb-grammar-frames / exact | They will have built the bridge. | They will have destroyed the bridge. | They will have destroyed the bridge. |  | high |
| verb-grammar-frames / exact | They destroy the bridge. | They build the bridge. | They build the bridge. | create | high |
| verb-grammar-frames / exact | He destroys the bridge. | He builds the bridge. | He builds the bridge. | create | high |
| verb-grammar-frames / exact | We destroyed the bridge. | We built the bridge. | We built the bridge. | create | high |
| verb-grammar-frames / exact | They are destroying the bridge. | They are building the bridge. | They are building the bridge. | create | high |
| verb-grammar-frames / exact | He has destroyed the bridge. | He has built the bridge. | He has built the bridge. | create | high |
| verb-grammar-frames / exact | Will they destroy the bridge? | Will they build the bridge? | Will they build the bridge? | create | high |
| verb-grammar-frames / exact | Had they destroyed the bridge? | Had they built the bridge? | Had they built the bridge? | create | high |
| verb-grammar-frames / exact | They will have destroyed the bridge. | They will have built the bridge. | They will have built the bridge. | create | high |
| verb-grammar-frames / exact | They raise the flag. | They lower the flag. | They lower the flag. | level | high |
| verb-grammar-frames / exact | He raises the flag. | He lowers the flag. | He lowers the flag. | level | high |
| verb-grammar-frames / exact | We raised the flag. | We lowered the flag. | We lowered the flag. | level | high |
| verb-grammar-frames / exact | They are raising the flag. | They are lowering the flag. | They are lowering the flag. | level | high |
| verb-grammar-frames / exact | He has raised the flag. | He has lowered the flag. | He has lowered the flag. | level | high |
| verb-grammar-frames / exact | Will they raise the flag? | Will they lower the flag? | Will they lower the flag? | level | high |
| verb-grammar-frames / exact | Had they raised the flag? | Had they lowered the flag? | Had they lowered the flag? | level | high |
| verb-grammar-frames / exact | They will have raised the flag. | They will have lowered the flag. | They will have lowered the flag. | level | high |
| verb-grammar-frames / exact | They lower the flag. | They raise the flag. OR They lift the flag. | They lift the flag. | raise | high |
| verb-grammar-frames / exact | He lowers the flag. | He raises the flag. OR He lifts the flag. | He lifts the flag. | raise | high |
| verb-grammar-frames / exact | We lowered the flag. | We raised the flag. OR We lifted the flag. | We lifted the flag. | raise | high |
| verb-grammar-frames / exact | They are lowering the flag. | They are raising the flag. OR They are lifting the flag. | They are lifting the flag. | raise | high |
| verb-grammar-frames / exact | He has lowered the flag. | He has raised the flag. OR He has lifted the flag. | He has lifted the flag. | raise | high |
| verb-grammar-frames / exact | Will they lower the flag? | Will they raise the flag? OR Will they lift the flag? | Will they lift the flag? | raise | high |
| verb-grammar-frames / exact | Had they lowered the flag? | Had they raised the flag? OR Had they lifted the flag? | Had they lifted the flag? | raise | high |
| verb-grammar-frames / exact | They will have lowered the flag. | They will have raised the flag. OR They will have lifted the flag. | They will have lifted the flag. | raise | high |
| verb-grammar-frames / exact | They connect the cable. | They disconnect the cable. | They disconnect the cable. |  | high |
| verb-grammar-frames / exact | He connects the cable. | He disconnects the cable. | He disconnects the cable. |  | high |
| verb-grammar-frames / exact | We connected the cable. | We disconnected the cable. | We disconnected the cable. |  | high |
| verb-grammar-frames / exact | They are connecting the cable. | They are disconnecting the cable. | They are disconnecting the cable. |  | high |
| verb-grammar-frames / exact | He has connected the cable. | He has disconnected the cable. | He has disconnected the cable. |  | high |
| verb-grammar-frames / exact | Will they connect the cable? | Will they disconnect the cable? | Will they disconnect the cable? |  | high |
| verb-grammar-frames / exact | Had they connected the cable? | Had they disconnected the cable? | Had they disconnected the cable? |  | high |
| verb-grammar-frames / exact | They will have connected the cable. | They will have disconnected the cable. | They will have disconnected the cable. |  | high |
| verb-grammar-frames / exact | They disconnect the cable. | They connect the cable. | They connect the cable. |  | high |
| verb-grammar-frames / exact | He disconnects the cable. | He connects the cable. | He connects the cable. |  | high |
| verb-grammar-frames / exact | We disconnected the cable. | We connected the cable. | We connected the cable. |  | high |
| verb-grammar-frames / exact | They are disconnecting the cable. | They are connecting the cable. | They are connecting the cable. |  | high |
| verb-grammar-frames / exact | He has disconnected the cable. | He has connected the cable. | He has connected the cable. |  | high |
| verb-grammar-frames / exact | Will they disconnect the cable? | Will they connect the cable? | Will they connect the cable? |  | high |
| verb-grammar-frames / exact | Had they disconnected the cable? | Had they connected the cable? | Had they connected the cable? |  | high |
| verb-grammar-frames / exact | They will have disconnected the cable. | They will have connected the cable. | They will have connected the cable. |  | high |
| verb-grammar-frames / exact | They strengthen the support. | They weaken the support. | They weaken the support. |  | high |
| verb-grammar-frames / exact | He strengthens the support. | He weakens the support. | He weakens the support. |  | high |
| verb-grammar-frames / exact | We strengthened the support. | We weakened the support. | We weakened the support. |  | high |
| verb-grammar-frames / exact | They are strengthening the support. | They are weakening the support. | They are weakening the support. |  | high |
| verb-grammar-frames / exact | He has strengthened the support. | He has weakened the support. | He has weakened the support. |  | high |
| verb-grammar-frames / exact | Will they strengthen the support? | Will they weaken the support? | Will they weaken the support? |  | high |
| verb-grammar-frames / exact | Had they strengthened the support? | Had they weakened the support? | Had they weakened the support? |  | high |
| verb-grammar-frames / exact | They will have strengthened the support. | They will have weakened the support. | They will have weakened the support. |  | high |
| verb-grammar-frames / exact | They weaken the support. | They strengthen the support. | They strengthen the support. |  | high |
| verb-grammar-frames / exact | He weakens the support. | He strengthens the support. | He strengthens the support. |  | high |
| verb-grammar-frames / exact | We weakened the support. | We strengthened the support. | We strengthened the support. |  | high |
| verb-grammar-frames / exact | They are weakening the support. | They are strengthening the support. | They are strengthening the support. |  | high |
| verb-grammar-frames / exact | He has weakened the support. | He has strengthened the support. | He has strengthened the support. |  | high |
| verb-grammar-frames / exact | Will they weaken the support? | Will they strengthen the support? | Will they strengthen the support? |  | high |
| verb-grammar-frames / exact | Had they weakened the support? | Had they strengthened the support? | Had they strengthened the support? |  | high |
| verb-grammar-frames / exact | They will have weakened the support. | They will have strengthened the support. | They will have strengthened the support. |  | high |
| verb-grammar-frames / exact | They appear. | They disappear. | They disappear. |  | high |
| verb-grammar-frames / exact | He appears. | He disappears. | He disappears. |  | high |
| verb-grammar-frames / exact | We appeared. | We disappeared. | We disappeared. |  | high |
| verb-grammar-frames / exact | They are appearing. | They are disappearing. | They are disappearing. |  | high |
| verb-grammar-frames / exact | He has appeared. | He has disappeared. | He has disappeared. |  | high |
| verb-grammar-frames / exact | Will they appear? | Will they disappear? | Will they disappear? |  | high |
| verb-grammar-frames / exact | Had they appeared? | Had they disappeared? | Had they disappeared? |  | high |
| verb-grammar-frames / exact | They will have appeared. | They will have disappeared. | They will have disappeared. |  | high |
| verb-grammar-frames / exact | They disappear. | They appear. | They appear. |  | high |
| verb-grammar-frames / exact | He disappears. | He appears. | He appears. |  | high |
| verb-grammar-frames / exact | We disappeared. | We appeared. | We appeared. |  | high |
| verb-grammar-frames / exact | They are disappearing. | They are appearing. | They are appearing. |  | high |
| verb-grammar-frames / exact | He has disappeared. | He has appeared. | He has appeared. |  | high |
| verb-grammar-frames / exact | Will they disappear? | Will they appear? | Will they appear? |  | high |
| verb-grammar-frames / exact | Had they disappeared? | Had they appeared? | Had they appeared? |  | high |
| verb-grammar-frames / exact | They will have disappeared. | They will have appeared. | They will have appeared. |  | high |
| verb-grammar-frames / exact | They attach the label. | They detach the label. | They detach the label. |  | high |
| verb-grammar-frames / exact | He attaches the label. | He detaches the label. | He detaches the label. |  | high |
| verb-grammar-frames / exact | We attached the label. | We detached the label. | We detached the label. |  | high |
| verb-grammar-frames / exact | They are attaching the label. | They are detaching the label. | They are detaching the label. |  | high |
| verb-grammar-frames / exact | He has attached the label. | He has detached the label. | He has detached the label. |  | high |
| verb-grammar-frames / exact | Will they attach the label? | Will they detach the label? | Will they detach the label? |  | high |
| verb-grammar-frames / exact | Had they attached the label? | Had they detached the label? | Had they detached the label? |  | high |
| verb-grammar-frames / exact | They will have attached the label. | They will have detached the label. | They will have detached the label. |  | high |
| verb-grammar-frames / exact | They detach the label. | They attach the label. | They attach the label. |  | high |
| verb-grammar-frames / exact | He detaches the label. | He attaches the label. | He attaches the label. |  | high |
| verb-grammar-frames / exact | We detached the label. | We attached the label. | We attached the label. |  | high |
| verb-grammar-frames / exact | They are detaching the label. | They are attaching the label. | They are attaching the label. |  | high |
| verb-grammar-frames / exact | He has detached the label. | He has attached the label. | He has attached the label. |  | high |
| verb-grammar-frames / exact | Will they detach the label? | Will they attach the label? | Will they attach the label? |  | high |
| verb-grammar-frames / exact | Had they detached the label? | Had they attached the label? | Had they attached the label? |  | high |
| verb-grammar-frames / exact | They will have detached the label. | They will have attached the label. | They will have attached the label. |  | high |
| adjective-grammar-frames / exact | The result is transparent. | The result is opaque. OR The result is not transparent. | The result is opaque. |  | high |
| adjective-grammar-frames / exact | The results were transparent. | The results were opaque. OR The results were not transparent. | The results were opaque. |  | high |
| adjective-grammar-frames / exact | Is the result transparent? | Is the result opaque? OR Is the result not transparent? | Is the result opaque? |  | high |
| adjective-grammar-frames / exact | The result seems transparent. | The result seems opaque. OR The result does not seem transparent. | The result seems opaque. |  | high |
| adjective-grammar-frames / exact | The result is scarce. | The result is abundant. OR The result is not scarce. | The result is abundant. |  | high |
| adjective-grammar-frames / exact | The results were scarce. | The results were abundant. OR The results were not scarce. | The results were abundant. |  | high |
| adjective-grammar-frames / exact | Is the result scarce? | Is the result abundant? OR Is the result not scarce? | Is the result abundant? |  | high |
| adjective-grammar-frames / exact | The result seems scarce. | The result seems abundant. OR The result does not seem scarce. | The result seems abundant. |  | high |
| adjective-grammar-frames / exact | The result is rigid. | The result is flexible. OR The result is not rigid. | The result is flexible. | nonrigid | high |
| adjective-grammar-frames / exact | The results were rigid. | The results were flexible. OR The results were not rigid. | The results were flexible. | nonrigid | high |
| adjective-grammar-frames / exact | Is the result rigid? | Is the result flexible? OR Is the result not rigid? | Is the result flexible? | nonrigid | high |
| adjective-grammar-frames / exact | The result seems rigid. | The result seems flexible. OR The result does not seem rigid. | The result seems flexible. | nonrigid | high |
| adjective-grammar-frames / exact | The result is humble. | The result is arrogant. OR The result is not humble. | The result is arrogant. | proud | high |
| adjective-grammar-frames / exact | The results were humble. | The results were arrogant. OR The results were not humble. | The results were arrogant. | proud | high |
| adjective-grammar-frames / exact | Is the result humble? | Is the result arrogant? OR Is the result not humble? | Is the result arrogant? | proud | high |
| adjective-grammar-frames / exact | The result seems humble. | The result seems arrogant. OR The result does not seem humble. | The result seems arrogant. | proud | high |
| adjective-grammar-frames / exact | The result is genuine. | The result is fake. OR The result is not genuine. | The result is fake. | counterfeit | high |
| adjective-grammar-frames / exact | The results were genuine. | The results were fake. OR The results were not genuine. | The results were fake. | counterfeit | high |
| adjective-grammar-frames / exact | Is the result genuine? | Is the result fake? OR Is the result not genuine? | Is the result fake? | counterfeit | high |
| adjective-grammar-frames / exact | The result seems genuine. | The result seems fake. OR The result does not seem genuine. | The result seems fake. | counterfeit | high |
| adjective-grammar-frames / exact | The result is permanent. | The result is temporary. OR The result is not permanent. | The result is temporary. | ephemeral, impermanent | high |
| adjective-grammar-frames / exact | The results were permanent. | The results were temporary. OR The results were not permanent. | The results were temporary. | ephemeral, impermanent | high |
| adjective-grammar-frames / exact | Is the result permanent? | Is the result temporary? OR Is the result not permanent? | Is the result temporary? | ephemeral, impermanent | high |
| adjective-grammar-frames / exact | The result seems permanent. | The result seems temporary. OR The result does not seem permanent. | The result seems temporary. | ephemeral, impermanent | high |
| adjective-grammar-frames / exact | The result is fragile. | The result is sturdy. OR The result is not fragile. | The result is not fragile. |  | high |
| adjective-grammar-frames / exact | The results were fragile. | The results were sturdy. OR The results were not fragile. | The results were not fragile. |  | high |
| adjective-grammar-frames / exact | Is the result fragile? | Is the result sturdy? OR Is the result not fragile? | Is the result not fragile? |  | high |
| adjective-grammar-frames / exact | The result seems fragile. | The result seems sturdy. OR The result does not seem fragile. | The result does not seem fragile. |  | high |
| adjective-grammar-frames / exact | The result is optimistic. | The result is pessimistic. OR The result is not optimistic. | The result is pessimistic. |  | high |
| adjective-grammar-frames / exact | The results were optimistic. | The results were pessimistic. OR The results were not optimistic. | The results were pessimistic. |  | high |
| adjective-grammar-frames / exact | Is the result optimistic? | Is the result pessimistic? OR Is the result not optimistic? | Is the result pessimistic? |  | high |
| adjective-grammar-frames / exact | The result seems optimistic. | The result seems pessimistic. OR The result does not seem optimistic. | The result seems pessimistic. |  | high |
| adjective-grammar-frames / exact | The result is tolerant. | The result is intolerant. OR The result is not tolerant. | The result is intolerant. |  | high |
| adjective-grammar-frames / exact | The results were tolerant. | The results were intolerant. OR The results were not tolerant. | The results were intolerant. |  | high |
| adjective-grammar-frames / exact | Is the result tolerant? | Is the result intolerant? OR Is the result not tolerant? | Is the result intolerant? |  | high |
| adjective-grammar-frames / exact | The result seems tolerant. | The result seems intolerant. OR The result does not seem tolerant. | The result seems intolerant. |  | high |
| adjective-grammar-frames / exact | The result is coherent. | The result is incoherent. OR The result is not coherent. | The result is incoherent. |  | high |
| adjective-grammar-frames / exact | The results were coherent. | The results were incoherent. OR The results were not coherent. | The results were incoherent. |  | high |
| adjective-grammar-frames / exact | Is the result coherent? | Is the result incoherent? OR Is the result not coherent? | Is the result incoherent? |  | high |
| adjective-grammar-frames / exact | The result seems coherent. | The result seems incoherent. OR The result does not seem coherent. | The result seems incoherent. |  | high |
| scope-review / review-ok | If the door is open, close it. | If the door is open, close it. | If the door is open, close it. |  | low: The scope is ambiguous or the sentence is incomplete. |
| scope-review / review-ok | Unless the room is warm, turn the heater on. | Unless the room is warm, turn the heater on. | Unless the room is warm, turn the heater on. |  | low: The scope is ambiguous or the sentence is incomplete. |
| scope-review / review-ok | If she had not left, he would be happy. | If she had not left, he would be happy. | If she had not left, he would be happy. |  | low: The scope is ambiguous or the sentence is incomplete. |
| scope-review / review-ok | If it rains and she stays, we will leave. | If it rains and she stays, we will leave. | If it rains and she stays, we will leave. |  | low: The scope is ambiguous or the sentence is incomplete. |
| scope-review / review-ok | Unless he knows that she is ready, he will wait. | Unless he knows that she is ready, he will wait. | Unless he knows that she is ready, he will wait. |  | low: The scope is ambiguous or the sentence is incomplete. |
| scope-review / review-ok | If he were taller, he could reach it. | If he were taller, he could reach it. | If he were taller, he could reach it. |  | low: The scope is ambiguous or the sentence is incomplete. |
| scope-review / review-ok | The result is not necessarily correct. | The result is not necessarily correct. | The result is not necessarily correct. |  | low: The scope is ambiguous or the sentence is incomplete. |
| scope-review / review-ok | The door is not always not open. | The door is not always not open. | The door is not always not open. |  | low: Multiple negative operators need context. |
| scope-review / review-ok | Every student has not finished. | Every student has not finished. | Every student has not finished. |  | low: The scope is ambiguous or the sentence is incomplete. |
| scope-review / review-ok | All the children did not leave. | All the children did not leave. | All the children did not leave. |  | low: The scope is ambiguous or the sentence is incomplete. |
| scope-review / review-ok | Not all the children did not leave. | Not all the children did not leave. | Not all the children did not leave. |  | low: The scope is ambiguous or the sentence is incomplete. |
| scope-review / review-ok | Neither the door nor the window is open. | Neither the door nor the window is open. | Neither the door nor the window is open. |  | low: This negation pattern could not be safely removed. |
| scope-review / review-ok | She never said nothing. | She never said nothing. | She never said nothing. |  | low: Multiple negative operators need context. |
| scope-review / review-ok | He cannot do nothing. | He cannot do nothing. | He cannot do nothing. |  | low: Multiple negative operators need context. |
| scope-review / review-ok | Nobody has not arrived. | Nobody has not arrived. | Nobody has not arrived. |  | low: Multiple negative operators need context. |
| scope-review / review-ok | She is not without patience. | She is not without patience. | She is not without patience. |  | low: Multiple negative operators need context. |
| scope-review / review-ok | He was hardly ever unhappy. | He was hardly ever unhappy. | He was hardly ever unhappy. |  | low: This negation pattern could not be safely removed. |
| scope-review / review-ok | She is anything but honest. | She is anything but honest. | She is anything but honest. |  | low: The scope is ambiguous or the sentence is incomplete. |
| scope-review / review-ok | The task is far from easy. | The task is far from easy. | The task is far from easy. |  | low: The scope is ambiguous or the sentence is incomplete. |
| scope-review / review-ok | Only a little water remained. | Only a little water remained. | Only a little water remained. |  | low: The scope is ambiguous or the sentence is incomplete. |
| scope-review / review-ok | Only a few doors are open. | Only a few doors are open. | Only a few doors are open. |  | low: The scope is ambiguous or the sentence is incomplete. |
| scope-review / review-ok | Almost everybody has left. | Almost everybody has left. | Almost everybody has left. |  | low: The scope is ambiguous or the sentence is incomplete. |
| scope-review / review-ok | Nearly all the doors were closed. | Nearly all the doors were closed. | Nearly all the doors were closed. |  | low: The scope is ambiguous or the sentence is incomplete. |
| scope-review / review-ok | All except Mary agreed. | All except Mary agreed. | All except Mary agreed. |  | low: The scope is ambiguous or the sentence is incomplete. |
| scope-review / review-ok | He is no more than ten years old. | He is no more than ten years old. | He is no more than ten years old. |  | low: The scope is ambiguous or the sentence is incomplete. |
| scope-review / review-ok | She is no less clever than her sister. | She is no less clever than her sister. | She is no less clever than her sister. |  | low: The scope is ambiguous or the sentence is incomplete. |
| scope-review / review-ok | The room is at least warm. | The room is at least warm. | The room is at least warm. |  | low: The scope is ambiguous or the sentence is incomplete. |
| scope-review / review-ok | He is not only kind but also generous. | He is not only kind but also generous. | He is not only kind but also generous. |  | low: The scope is ambiguous or the sentence is incomplete. |
| scope-review / review-ok | The door that was open is closed. | The door that was open is closed. | The door that was open is closed. |  | low: An embedded relative clause needs scope analysis. |
| scope-review / review-ok | The woman who is tall is happy. | The woman who is tall is happy. | The woman who is tall is happy. |  | low: An embedded relative clause needs scope analysis. |
| scope-review / review-ok | The box which was empty is now full. | The box which was empty is now full. | The box which was empty is now full. |  | low: An embedded relative clause needs scope analysis. |
| scope-review / review-ok | The man who knows her is honest. | The man who knows her is honest. | The man who knows her is honest. |  | low: A relative or reported clause with two verbs needs scope analysis. |
| scope-review / review-ok | She said, "I am happy." | She said, "I am happy." | She said, "I am happy." |  | low: Quoted text needs context. |
| scope-review / review-ok | "The door is open," he said. | "The door is open," he said. | "The door is open," he said. |  | low: Quoted text needs context. |
| scope-review / review-ok | He wrote, "The room is warm. The door is open." | He wrote, "The room is warm. The door is open." | He wrote, "The room is warm. The door is open." |  | low: Quoted text needs context. |
| scope-review / review-ok | She is “happy” today. | She is “happy” today. | She is “happy” today. |  | low: Quoted text needs context. |
| scope-review / review-ok | The result is. | The result is. | The result is. |  | low: The scope is ambiguous or the sentence is incomplete. |
| scope-review / review-ok | The doors are not. | The doors are not. | The doors are not. |  | low: The scope is ambiguous or the sentence is incomplete. |
| scope-review / review-ok | They were quite. | They were quite. | They were quite. |  | low: The scope is ambiguous or the sentence is incomplete. |
| scope-review / review-ok | He is really. | He is really. | He is really. |  | low: The scope is ambiguous or the sentence is incomplete. |
| idiom-review / review-ok | He bites off more than he can chew. | He bites off more than he can chew. | He bites off more than he can chew. |  | low: An idiom needs context. |
| idiom-review / review-ok | She pulled his leg. | She pulled his leg. | She pulled his leg. |  | low: An idiom needs context. |
| idiom-review / review-ok | They pulled her leg. | They pulled her leg. | They pulled her leg. |  | low: An idiom needs context. |
| idiom-review / review-ok | He is pulling my leg. | He is pulling my leg. | He is pulling my leg. |  | low: An idiom needs context. |
| idiom-review / review-ok | She let the cat out of the bag. | She let the cat out of the bag. | She let the cat out of the bag. |  | low: An idiom needs context. |
| idiom-review / review-ok | They have let the cat out of the bag. | They have let the cat out of the bag. | They have let the cat out of the bag. |  | low: An idiom needs context. |
| idiom-review / review-ok | She burns the midnight oil. | She burns the midnight oil. | She burns the midnight oil. |  | low: An idiom needs context. |
| idiom-review / review-ok | They burned the midnight oil. | They burned the midnight oil. | They burned the midnight oil. |  | low: An idiom needs context. |
| idiom-review / review-ok | He has burned the midnight oil. | He has burned the midnight oil. | He has burned the midnight oil. |  | low: An idiom needs context. |
| idiom-review / review-ok | She cut corners. | She cut corners. | She cut corners. |  | low: An idiom needs context. |
| idiom-review / review-ok | They are cutting corners. | They are cutting corners. | They are cutting corners. |  | low: An idiom needs context. |
| idiom-review / review-ok | He has cut corners. | He has cut corners. | He has cut corners. |  | low: An idiom needs context. |
| idiom-review / review-ok | She hit the nail on the head. | She hit the nail on the head. | She hit the nail on the head. |  | low: An idiom needs context. |
| idiom-review / review-ok | They have hit the nail on the head. | They have hit the nail on the head. | They have hit the nail on the head. |  | low: An idiom needs context. |
| idiom-review / review-ok | He calls it a day. | He calls it a day. | He calls it a day. |  | low: An idiom needs context. |
| idiom-review / review-ok | She called it a day. | She called it a day. | She called it a day. |  | low: An idiom needs context. |
| idiom-review / review-ok | They have called it a day. | They have called it a day. | They have called it a day. |  | low: An idiom needs context. |
| idiom-review / review-ok | She goes the extra mile. | She goes the extra mile. | She goes the extra mile. |  | low: An idiom needs context. |
| idiom-review / review-ok | He went the extra mile yesterday. | He went the extra mile yesterday. | He went the extra mile yesterday. |  | low: An idiom needs context. |
| idiom-review / review-ok | He saved for a rainy day. | He saved for a rainy day. | He saved for a rainy day. |  | low: An idiom needs context. |
| idiom-review / review-ok | They are saving for a rainy day. | They are saving for a rainy day. | They are saving for a rainy day. |  | low: An idiom needs context. |
| idiom-review / review-ok | She leaves no stone unturned. | She leaves no stone unturned. | She leaves no stone unturned. |  | low: An idiom needs context. |
| idiom-review / review-ok | They left no stone unturned. | They left no stone unturned. | They left no stone unturned. |  | low: An idiom needs context. |
| idiom-review / review-ok | It costs an arm and a leg. | It costs an arm and a leg. | It costs an arm and a leg. |  | low: An idiom needs context. |
| idiom-review / review-ok | It cost an arm and a leg. | It cost an arm and a leg. | It cost an arm and a leg. |  | low: An idiom needs context. |
| idiom-review / review-ok | She got off on the wrong foot. | She got off on the wrong foot. | She got off on the wrong foot. |  | low: An idiom needs context. |
| idiom-review / review-ok | He gets off on the wrong foot. | He gets off on the wrong foot. | He gets off on the wrong foot. |  | low: An idiom needs context. |
| idiom-review / review-ok | She is under the weather today. | She is under the weather today. | She is under the weather today. |  | low: An idiom needs context. |
| idiom-review / review-ok | They were on thin ice. | They were on thin ice. | They were on thin ice. |  | low: An idiom needs context. |
| idiom-review / review-ok | He was off the hook. | He was off the hook. | He was off the hook. |  | low: An idiom needs context. |
| idiom-review / review-ok | She jumps on the bandwagon. | She jumps on the bandwagon. | She jumps on the bandwagon. |  | low: An idiom needs context. |
| idiom-review / review-ok | They jumped on the bandwagon. | They jumped on the bandwagon. | They jumped on the bandwagon. |  | low: An idiom needs context. |
| idiom-review / review-ok | He sat on the fence. | He sat on the fence. | He sat on the fence. |  | low: An idiom needs context. |
| idiom-review / review-ok | They are sitting on the fence. | They are sitting on the fence. | They are sitting on the fence. |  | low: An idiom needs context. |
| idiom-review / review-ok | She threw him under the bus. | She threw him under the bus. | She threw him under the bus. |  | low: An idiom needs context. |
| idiom-review / review-ok | They throw her under the bus. | They throw her under the bus. | They throw her under the bus. |  | low: An idiom needs context. |
| idiom-review / review-ok | He has a chip on his shoulder. | He has a chip on his shoulder. | He has a chip on his shoulder. |  | low: An idiom needs context. |
| idiom-review / review-ok | She spilled all the beans. | She spilled all the beans. | She spilled all the beans. |  | low: An idiom needs context. |
| idiom-review / review-ok | He kicked the proverbial bucket. | He kicked the proverbial bucket. | He kicked the proverbial bucket. |  | low: An idiom needs context. |
| idiom-review / review-ok | She broke the ice. | She broke the ice. | She broke the ice. |  | low: An idiom needs context. |
| word-additional-rare / exact | accrete | erode OR diminish | erode | diminish | high |
| word-additional-rare / exact | acquiesce | resist OR dissent OR protest | resist | dissent, protest | high |
| word-additional-rare / exact | adversity | prosperity OR good fortune | prosperity |  | high |
| word-additional-rare / exact | aggrandize | diminish OR belittle | diminish | belittle | high |
| word-additional-rare / exact | ambivalent | decisive OR certain OR unambivalent | decisive | certain, unambivalent | high |
| word-additional-rare / exact | amelioration | deterioration OR worsening | deterioration |  | medium |
| word-additional-rare / exact | anachronism | modernity OR innovation | modernity | innovation | high |
| word-additional-rare / exact | antithetical | similar OR compatible | similar | compatible | high |
| word-additional-rare / exact | approbation | disapprobation OR disapproval | disapprobation |  | high |
| word-additional-rare / exact | arrogance | humility OR modesty OR servility | servility |  | medium |
| word-additional-rare / exact | avarice | generosity OR liberality | generosity | liberality | high |
| word-additional-rare / exact | candor | dishonesty OR deceit OR disingenuousness | dishonesty | deceit, disingenuousness | high |
| word-additional-rare / exact | censure | praise OR commend OR commendation | praise | commend, approval | high |
| word-additional-rare / exact | coalesce | separate OR disperse | separate | disperse | high |
| word-additional-rare / exact | comity | hostility OR discord | hostility | discord | high |
| word-additional-rare / exact | concord | discord OR disagreement | discord | disagreement | high |
| word-additional-rare / exact | constrict | dilate OR expand | dilate | expand | high |
| word-additional-rare / exact | contiguous | noncontiguous OR separate | noncontiguous | separate | high |
| word-additional-rare / exact | convivial | unfriendly OR unsociable | unfriendly | unsociable | high |
| word-additional-rare / exact | decelerate | accelerate | accelerate |  | high |
| word-additional-rare / exact | demure | bold OR immodest | bold | immodest | high |
| word-additional-rare / exact | desiccate | moisten OR hydrate | moisten | hydrate | high |
| word-additional-rare / exact | dissonance | consonance OR harmony | harmony |  | high |
| word-additional-rare / exact | efface | restore OR emphasize OR preserve | restore | emphasize, preserve | high |
| word-additional-rare / exact | emaciated | obese OR fat OR plump | obese | fat, plump | high |
| word-additional-rare / exact | enervate | energize OR invigorate OR strengthen | energize | invigorate, strengthen | high |
| word-additional-rare / exact | ephemeral | permanent OR lasting | permanent |  | high |
| word-additional-rare / exact | euphemism | dysphemism | dysphemism |  | high |
| word-additional-rare / exact | exacerbation | alleviation OR improvement | alleviation | improvement | high |
| word-additional-rare / exact | extol | criticize OR condemn OR decry | criticize | condemn, decry | high |
| word-additional-rare / exact | fortitude | cowardice OR weakness | cowardice | weakness | high |
| word-additional-rare / exact | imminent | distant OR remote | distant | remote | high |
| word-additional-rare / exact | impetuous | cautious OR deliberate | cautious | deliberate | high |
| word-additional-rare / exact | impoverish | enrich | enrich |  | high |
| word-additional-rare / exact | inchoate | developed OR mature OR complete | developed | mature, complete | high |
| word-additional-rare / exact | insouciant | concerned OR anxious | concerned | anxious | high |
| word-additional-rare / exact | invigorate | enervate OR weaken OR debilitate | enervate | weaken, debilitate | high |
| word-additional-rare / choice | irresolute | resolute OR determined | irresolute | resolute, firm, steady, determined, desperate, stout | low: Several senses are possible; choose using the context. |
| word-additional-rare / exact | jejune | interesting OR sophisticated OR mature | interesting | sophisticated, mature | high |
| word-additional-rare / exact | lenient | strict OR severe | strict | severe | high |
| word-additional-rare / choice | misanthropic | philanthropic OR sociable | misanthropic | philanthropic, good-natured, trustful | low: Several senses are possible; choose using the context. |
| word-additional-rare / choice | nascent | mature OR dying | nascent | dying, last, moribund | low: Several senses are possible; choose using the context. |
| word-additional-rare / exact | obfuscate | clarify OR elucidate | clarify |  | high |
| word-additional-rare / exact | opprobrium | praise OR approval OR approbation | praise | approval, approbation | high |
| word-additional-rare / exact | perpetual | temporary OR intermittent | temporary | intermittent | high |
| word-additional-rare / exact | probity | dishonesty OR corruption | dishonesty | corruption | high |
| word-additional-rare / exact | rectitude | dishonesty OR immorality | dishonesty | immorality | high |
| word-additional-rare / exact | rescind | enact OR institute OR ratify | enact | institute, ratify | high |
| word-additional-rare / exact | satiated | hungry OR unsatisfied | hungry | unsatisfied | high |
| word-additional-rare / exact | turgid | concise OR plain OR deflated | concise | plain, deflated | high |
| word-additional-forms / exact | disloyally | loyally | loyally |  | high |
| word-additional-forms / exact | unwillingly | willingly | willingly |  | high |
| word-additional-forms / exact | inaccurately | accurately | accurately |  | high |
| word-additional-forms / choice | infrequently | frequently | infrequently | frequently, often | low: Several senses are possible; choose using the context. |
| word-additional-forms / exact | inefficiently | efficiently | efficiently |  | high |
| word-additional-forms / exact | illegally | legally | legally |  | high |
| word-additional-forms / exact | asymmetrically | symmetrically | symmetrically |  | high |
| word-additional-forms / exact | irresponsibly | responsibly | responsibly |  | high |
| word-additional-forms / exact | implicitly | explicitly | explicitly |  | high |
| word-additional-forms / exact | involuntarily | voluntarily | voluntarily |  | high |
| word-additional-forms / exact | deficits | surpluses OR surplus | surpluses | leads | high |
| word-additional-forms / exact | victories | defeats OR losses | defeats |  | high |
| word-additional-forms / exact | failures | successes OR success | successes |  | high |
| word-additional-forms / exact | entrances | exits | exits |  | high |
| word-additional-forms / exact | imports | exports | exports |  | high |
| word-additional-forms / exact | increases | decreases | decreases |  | high |
| word-additional-forms / choice | decreased | increased | decreased | increased, raised, magnified, exaggerated, hyperbolic, accrued | low: Several senses are possible; choose using the context. |
| word-additional-forms / exact | expanding | contracting | contracting |  | high |
| word-additional-forms / exact | contracted | expanded | expanded |  | high |
| word-additional-forms / exact | forgot | remembered | remembered |  | high |
| word-additional-forms / choice | nearer | farther OR further | nearer | further, righter, colder, more distant, more natural, more faraway | low: Several senses are possible; choose using the context. |
| word-additional-forms / choice | nearest | farthest OR furthest | nearest | furthest, rightest, coldest, most distant, furtherest, most natural | low: Several senses are possible; choose using the context. |
| word-additional-forms / exact | drier | wetter | wetter | sweeter, phlegmier | high |
| word-additional-forms / exact | driest | wettest | wettest | sweetest, phlegmiest | high |
| word-additional-forms / exact | more careful | less careful | less careful |  | high |
| word-additional-forms / exact | least useful | most useful | most useful |  | high |
| word-additional-forms / exact | ill-informed | well-informed OR informed | well-informed | informed | high |
| word-additional-forms / choice | ill-advised | well-advised OR advisable | ill-advised | well-advised, considered | low: Several senses are possible; choose using the context. |
| word-additional-forms / choice | bona fide | bogus OR fake OR spurious OR counterfeit OR mala fide | bona fide | mala fide, counterfeit, insincere | low: Several senses are possible; choose using the context. |
| word-additional-forms / exact | de jure | de facto | de facto |  | high |
| imperatives / exact | Please open the gate. | Please close the gate. | Please close the gate. | shut | high |
| imperatives / exact | Close both windows. | Open both windows. | Open both windows. | disclose | high |
| imperatives / exact | Do not open the gate. | Open the gate. | Open the gate. |  | high |
| imperatives / exact | Don't close the gate. | Close the gate. | Close the gate. |  | high |
| imperatives / exact | Please do not forget the address. | Please forget the address. | Please forget the address. |  | high |
| imperatives / exact | Never touch the red button. | Always touch the red button. OR Touch the red button. | Always touch the red button. |  | high |
| imperatives / exact | Be honest with me. | Be dishonest with me. OR Do not be honest with me. | Be dishonest with me. |  | high |
| imperatives / exact | Do not be rude. | Be rude. | Be rude. |  | high |
| imperatives / exact | Don't be late. | Be late. | Be late. |  | high |
| imperatives / exact | Stay inside the building. | Stay outside the building. OR Do not stay inside the building. | Stay outside the building. |  | high |
| imperatives / exact | Leave the door closed. | Leave the door open. OR Leave the door opened. OR Do not leave the door closed. | Leave the door opened. |  | medium |
| imperatives / exact | Remember to lock the door. | Forget to lock the door. OR Do not remember to lock the door. | Forget to lock the door. |  | high |
| imperatives / exact | Let us begin the meeting. | Let us end the meeting. OR Let us not begin the meeting. | Let us end the meeting. |  | high |
| imperatives / exact | Let's stop the music. | Let's start the music. OR Let's not stop the music. | Let's start the music. | continue | high |
| imperatives / exact | Please wait for Alice. | Please do not wait for Alice. | Please do not wait for Alice. |  | medium |
| imperatives / exact | Turn the kitchen lights off, please. | Turn the kitchen lights on, please. | Turn the kitchen lights on, please. |  | medium |
| imperatives / exact | Put those boxes down. | Pick those boxes up. OR Pick up those boxes. | Pick those boxes up. |  | medium |
| imperatives / exact | Do not pick the box up. | Pick the box up. | Pick the box up. |  | high |
| imperatives / exact | Take your gloves off. | Put your gloves on. | Put your gloves on. |  | medium |
| imperatives / exact | Please put your glasses on. | Please take your glasses off. | Please take your glasses off. |  | medium |
| imperatives / exact | Speak more slowly. | Speak less slowly. | Speak less slowly. |  | high |
| imperatives / exact | Work less carefully. | Work more carefully. | Work more carefully. |  | high |
| imperatives / exact | Go upstairs. | Go downstairs. OR Do not go upstairs. | Go downstairs. |  | high |
| imperatives / exact | Come forward. | Come backward. OR Do not come forward. | Come backward. |  | high |
| contractions / exact | I'm ready. | I'm not ready. OR I am not ready. OR I'm unready. OR I am unready. | I'm unready. |  | high |
| contractions / exact | I'm not ready. | I'm ready. OR I am ready. | I'm ready. |  | high |
| contractions / exact | You're wrong. | You're right. OR You are right. | You're right. |  | high |
| contractions / exact | We're not alone. | We're alone. OR We are alone. | We're alone. |  | high |
| contractions / exact | They're inside. | They're outside. OR They are outside. | They're outside. |  | high |
| contractions / exact | It isn't empty. | It is full. OR It's full. OR It is empty. OR It's empty. | It is empty. |  | high |
| contractions / exact | It wasn't full. | It was empty. OR It was full. | It was full. |  | high |
| contractions / exact | They weren't awake. | They were asleep. | They were asleep. |  | high |
| contractions / exact | She hasn't sold the car. | She has sold the car. OR She's sold the car. | She has sold the car. |  | high |
| contractions / exact | We haven't forgotten the code. | We have forgotten the code. OR We've forgotten the code. | We have forgotten the code. |  | high |
| contractions / exact | He hadn't arrived. | He had arrived. OR He'd arrived. | He had arrived. |  | high |
| contractions / exact | They won't wait for us. | They will wait for us. | They will wait for us. |  | high |
| contractions / exact | She wouldn't tell anybody. | She would tell somebody. | She would tell somebody. |  | high |
| contractions / exact | He shouldn't have told anyone. | He should have told someone. | He should have told someone. |  | high |
| contractions / exact | They couldn't have found anything. | They could have found something. | They could have found something. |  | high |
| contractions / exact | We mustn't enter the room. | We must enter the room. | We must enter the room. |  | high |
| contractions / exact | He can't swim. | He can swim. | He can swim. |  | high |
| contractions / exact | She's happy. | She's sad. OR She is sad. | She's sad. | unhappy | high |
| contractions / exact | She's bought a ticket. | She's sold a ticket. OR She has sold a ticket. | She's sold a ticket. |  | high |
| contractions / exact | He'd forgotten my name. | He'd remembered my name. OR He had remembered my name. | He'd remembered my name. | mind | high |
| contractions / exact | He'd remember my name. | He'd forget my name. OR He would forget my name. | He'd forget my name. |  | high |
| contractions / exact | You'll find the answer. | You'll lose the answer. OR You will lose the answer. OR You will not find the answer. | You'll lose the answer. |  | high |
| contractions / exact | She doesn’t know anybody. | She knows somebody. | She knows somebody. |  | high |
| contractions / exact | They haven’t finished yet, either. | They have already finished, too. | They have already finished, too. |  | high |
| contractions / exact | He won’t see anyone. | He will see someone. | He will see someone. |  | high |
| quantifiers / exact | Every door is open. | Not every door is open. OR Every door is closed. | Not every door is open. |  | high |
| quantifiers / exact | All doors are closed. | Not all doors are closed. OR All doors are open. | Not all doors are closed. |  | high |
| quantifiers / exact | Everyone has a key. | Not everyone has a key. | Not everyone has a key. |  | high |
| quantifiers / exact | Everybody was present. | Somebody was absent. OR Nobody was present. OR Not everybody was present. | Nobody was present. |  | high |
| quantifiers / exact | Everything is ready. | Nothing is ready. OR Not everything is ready. | Nothing is ready. |  | high |
| quantifiers / exact | Everywhere is quiet. | Nowhere is quiet. OR Everywhere is loud. | Nowhere is quiet. |  | high |
| quantifiers / exact | Not every door is open. | Every door is open. | Every door is open. |  | high |
| quantifiers / exact | None of the water is clean. | Some of the water is clean. | Some of the water is clean. |  | high |
| quantifiers / exact | None of the children were ready. | Some of the children were ready. | Some of the children were ready. |  | high |
| quantifiers / exact | There is little hope. | There is much hope. | There is much hope. |  | high |
| quantifiers / exact | There is a little hope. | There is much hope. | There is much hope. |  | high |
| quantifiers / exact | There are a few errors. | There are many errors. | There are many errors. |  | high |
| quantifiers / exact | There are many errors. | There are few errors. OR There are a few errors. | There are few errors. |  | high |
| quantifiers / exact | There is much evidence. | There is little evidence. | There is little evidence. |  | high |
| quantifiers / exact | Some of the boxes are empty. | None of the boxes are empty. OR No boxes are empty. OR Some of the boxes are full. | None of the boxes are empty. |  | high |
| quantifiers / exact | Most doors are open. | Few doors are open. OR Most doors are closed. OR Not most doors are open. | Most doors are closed. | shut, unopen | high |
| quantifiers / exact | Several people agreed. | Several people disagreed. OR Few people agreed. OR Several people did not agree. | Several people disagreed. |  | high |
| quantifiers / exact | Many a student has failed. | Few students have failed. OR Many a student has passed. OR Not many a student has failed. | Many a student has passed. | succeed, manage | high |
| quantifiers / exact | There are fewer problems now. | There are more problems now. OR There are not fewer problems now. | There are more problems now. |  | high |
| quantifiers / exact | There is less water now. | There is more water now. OR There is not less water now. | There is more water now. |  | high |
| quantifiers / exact | She visits every day. | She does not visit every day. OR She visits no day. OR She visits every night. | She visits every night. |  | high |
| quantifiers / exact | He visits on some days. | He visits on no days. OR He does not visit on any days. | He visits on no days. |  | high |
| quantifiers / exact | There are no seats available. | There are some seats available. | There are some seats available. |  | medium |
| quantifiers / exact | No one was injured. | Someone was injured. OR Somebody was injured. | Someone was injured. |  | high |
| quantifiers / exact | There is not enough food. | There is enough food. | There is enough food. |  | high |
| modal-scope / exact | She must leave at noon. | She must not leave at noon. OR She must leave at midnight. | She must leave at midnight. |  | high |
| modal-scope / exact | He should know the answer. | He should not know the answer. | He should not know the answer. |  | high |
| modal-scope / exact | They may stay here. | They may not stay here. | They may not stay here. |  | high |
| modal-scope / exact | We might see somebody. | We might not see anybody. OR We might see nobody. | We might see nobody. |  | high |
| modal-scope / exact | She could have seen someone. | She could not have seen anyone. OR She could have seen no one. | She could have seen no one. |  | high |
| modal-scope / exact | He would have gone somewhere. | He would not have gone anywhere. | He would not have gone anywhere. |  | high |
| modal-scope / exact | They will have finished the job. | They will not have finished the job. | They will not have finished the job. |  | high |
| modal-scope / exact | She should be working. | She should not be working. | She should not be working. |  | high |
| modal-scope / exact | He must have been sleeping. | He must not have been sleeping. | He must not have been sleeping. |  | high |
| modal-scope / exact | We might have been watched. | We might not have been watched. | We might not have been watched. |  | high |
| modal-scope / exact | The gate can be opened. | The gate can be closed. OR The gate cannot be opened. | The gate can be closed. | shut | high |
| modal-scope / exact | The offer should have been accepted. | The offer should have been rejected. OR The offer should not have been accepted. | The offer should have been rejected. | refuse | high |
| modal-scope / exact | She cannot be honest. | She can be honest. | She can be honest. |  | high |
| modal-scope / exact | He must not be late. | He must be late. | He must be late. |  | high |
| modal-scope / exact | They may not have finished. | They may have finished. | They may have finished. |  | high |
| modal-scope / exact | The letter should not have been sent. | The letter should have been sent. | The letter should have been sent. |  | high |
| modal-scope / exact | She has to leave. | She does not have to leave. | She does not have to leave. |  | high |
| modal-scope / exact | He needs to work. | He does not need to work. | He does not need to work. |  | high |
| modal-scope / exact | They need not come. | They need to come. OR They must come. | They need to come. |  | high |
| modal-scope / exact | She ought to go. | She ought not to go. OR She should not go. | She ought not to go. |  | high |
| modal-scope / exact | He ought not to leave. | He ought to leave. | He ought to leave. |  | high |
| modal-scope / exact | We used to live here. | We did not use to live here. OR We used not to live here. | We did not use to live here. |  | high |
| modal-scope / exact | She is able to swim. | She is unable to swim. OR She is not able to swim. | She is unable to swim. |  | high |
| modal-scope / exact | He is allowed to enter. | He is not allowed to enter. OR He is forbidden to enter. | He is forbidden to enter. | deny, disallow | high |
| modal-scope / exact | They are willing to help. | They are unwilling to help. OR They are not willing to help. OR They are willing to hinder. | They are unwilling to help. |  | high |
| adverb-sense / exact | She works hard. | She does not work hard. OR She works lazily. | She does not work hard. |  | high |
| adverb-sense / exact | He arrived late yesterday. | He arrived early yesterday. | He arrived early yesterday. |  | high |
| adverb-sense / exact | She speaks softly. | She speaks loudly. OR She does not speak softly. | She speaks loudly. |  | high |
| adverb-sense / exact | He moved quietly. | He moved noisily. OR He moved loudly. OR He did not move quietly. | He moved loudly. | noisily, unquietly | high |
| adverb-sense / exact | They replied politely. | They replied rudely. OR They replied impolitely. | They replied rudely. | impolitely | high |
| adverb-sense / exact | She behaved responsibly. | She behaved irresponsibly. | She behaved irresponsibly. |  | high |
| adverb-sense / exact | He acted legally. | He acted illegally. | He acted illegally. |  | high |
| adverb-sense / exact | They worked efficiently. | They worked inefficiently. | They worked inefficiently. |  | high |
| adverb-sense / exact | The engine runs smoothly. | The engine runs roughly. OR The engine does not run smoothly. | The engine does not run smoothly. |  | high |
| adverb-sense / exact | She spoke frankly. | She spoke evasively. OR She spoke dishonestly. OR She did not speak frankly. | She did not speak frankly. |  | high |
| adverb-sense / exact | He was genuinely pleased. | He was falsely pleased. OR He was not genuinely pleased. OR He was genuinely displeased. | He was falsely pleased. |  | high |
| adverb-sense / exact | They deliberately waited. | They accidentally waited. OR They unintentionally waited. OR They did not deliberately wait. | They accidentally waited. |  | high |
| adverb-sense / exact | She completely agreed. | She completely disagreed. OR She did not completely agree. | She completely disagreed. |  | high |
| adverb-sense / exact | He partially agreed. | He partially disagreed. OR He did not partially agree. | He partially disagreed. |  | high |
| adverb-sense / exact | The results differ significantly. | The results differ insignificantly. OR The results do not differ significantly. | The results differ insignificantly. |  | high |
| adverb-sense / exact | She frequently travels. | She infrequently travels. OR She rarely travels. | She rarely travels. | infrequently | high |
| adverb-sense / exact | They occasionally visit. | They never visit. OR They regularly visit. OR They often visit. | They often visit. |  | high |
| adverb-sense / exact | She arrived well before noon. | She arrived well after noon. OR She did not arrive well before noon. | She arrived well after noon. |  | high |
| adverb-sense / exact | He is very nearly ready. | He is not very nearly ready. OR He is very nearly unready. | He is very nearly unready. |  | high |
| format-additional / exact | Dr. Black works here. | Dr. Black does not work here. | Dr. Black does not work here. |  | high |
| format-additional / exact | The U.K. office is closed. | The U.K. office is open. | The U.K. office is open. |  | high |
| format-additional / exact | E.g. the door is open. | E.g. the door is closed. | E.g. the door is closed. | shut, unopen | high |
| format-additional / exact | The shop is open at 5 p.m. | The shop is closed at 5 p.m. | The shop is closed at 5 p.m. | shut, unopen | high |
| format-additional / exact | The 1,250.50-dollar bill is large. | The 1,250.50-dollar bill is small. OR The 1,250.50-dollar bill is little. | The 1,250.50-dollar bill is small. |  | high |
| format-additional / exact | Item #42 is unavailable. | Item #42 is available. | Item #42 is available. |  | high |
| format-additional / exact | Version 10.2.1 is unstable! | Version 10.2.1 is stable! | Version 10.2.1 is stable! |  | high |
| format-additional / exact | Alice	was	happy. | Alice	was	sad. | Alice	was	sad. | unhappy | high |
| format-additional / exact | The  door is open. | The  door is closed. OR The door is closed. | The door is closed. | shut, unopen | high |
| format-additional / exact | 	The door is open.\r\nThe room is full.	 | 	The door is closed.\r\nThe room is empty.	 | 	The door is closed.\r\nThe room is empty.	 | shut, unopen, thin | high |
| format-additional / exact | The door is open?! | The door is closed?! | The door is closed?! | shut, unopen | high |
| format-additional / exact | She is happy🙂. | She is sad🙂. | She is sad🙂. | unhappy | high |
| format-additional / exact | (The door is open.) | (The door is closed.) | (The door is closed.) | shut, unopen | high |
| format-additional / exact | [The room is empty.] | [The room is full.] | [The room is full.] |  | high |
| format-additional / exact | The sign says OPEN. | The sign does not say OPEN. | The sign does not say OPEN. |  | high |
| additional-scope-review / review-ok | The gate is open, isn't it? | The gate is open, isn't it? | The gate is open, isn't it? |  | low: The scope is ambiguous or the sentence is incomplete. |
| additional-scope-review / review-ok | She is happy, is she not? | She is happy, is she not? | She is happy, is she not? |  | low: The scope is ambiguous or the sentence is incomplete. |
| additional-scope-review / review-ok | He left, didn't he? | He left, didn't he? | He left, didn't he? |  | low: The scope is ambiguous or the sentence is incomplete. |
| additional-scope-review / review-ok | You cannot leave, can you? | You cannot leave, can you? | You cannot leave, can you? |  | low: The scope is ambiguous or the sentence is incomplete. |
| additional-scope-review / review-ok | Let us go, shall we? | Let us go, shall we? | Let us go, shall we? |  | low: The scope is ambiguous or the sentence is incomplete. |
| additional-scope-review / review-ok | She isn't unhappy, is she? | She isn't unhappy, is she? | She isn't unhappy, is she? |  | low: The scope is ambiguous or the sentence is incomplete. |
| additional-scope-review / review-ok | She denied that anyone was missing. | She denied that anyone was missing. | She denied that anyone was missing. |  | low: A relative or reported clause with two verbs needs scope analysis. |
| additional-scope-review / review-ok | He failed to notice that the door was open. | He failed to notice that the door was open. | He failed to notice that the door was open. |  | low: A relative or reported clause with two verbs needs scope analysis. |
| additional-scope-review / review-ok | He avoided saying that the room was warm. | He avoided saying that the room was warm. | He avoided saying that the room was warm. |  | low: A relative or reported clause with two verbs needs scope analysis. |
| additional-scope-review / review-ok | She refused to say that he was right. | She refused to say that he was right. | She refused to say that he was right. |  | low: A relative or reported clause with two verbs needs scope analysis. |
| additional-scope-review / review-ok | It is impossible that everyone has arrived. | It is impossible that everyone has arrived. | It is impossible that everyone has arrived. |  | low: The scope is ambiguous or the sentence is incomplete. |
| additional-scope-review / review-ok | It is unlikely that nobody has left. | It is unlikely that nobody has left. | It is unlikely that nobody has left. |  | low: The scope is ambiguous or the sentence is incomplete. |
| additional-scope-review / review-ok | No fewer than five children attended. | No fewer than five children attended. | No fewer than five children attended. |  | low: The scope is ambiguous or the sentence is incomplete. |
| additional-scope-review / review-ok | No more than three errors remain. | No more than three errors remain. | No more than three errors remain. |  | low: The scope is ambiguous or the sentence is incomplete. |
| additional-scope-review / review-ok | Not many children were absent. | Not many children were absent. | Not many children were absent. |  | low: This negation pattern could not be safely removed. |
| additional-scope-review / review-ok | Hardly any information is available. | Hardly any information is available. | Hardly any information is available. |  | low: The scope is ambiguous or the sentence is incomplete. |
| additional-scope-review / review-ok | Scarcely anyone has not finished. | Scarcely anyone has not finished. | Scarcely anyone has not finished. |  | low: Multiple negative operators need context. |
| additional-scope-review / review-ok | She has almost no money left. | She has almost no money left. | She has almost no money left. |  | low: The scope is ambiguous or the sentence is incomplete. |
| additional-scope-review / review-ok | Not a single student was absent. | Not a single student was absent. | Not a single student was absent. |  | low: This negation pattern could not be safely removed. |
| additional-scope-review / review-ok | Only John knows the answer. | Only John knows the answer. | Only John knows the answer. |  | low: The scope is ambiguous or the sentence is incomplete. |
| additional-scope-review / review-ok | The teacher who taught Alice smiled. | The teacher who taught Alice smiled. | The teacher who taught Alice smiled. |  | low: A relative or reported clause with two verbs needs scope analysis. |
| additional-scope-review / review-ok | The book that Mary bought was expensive. | The book that Mary bought was expensive. | The book that Mary bought was expensive. |  | low: A relative or reported clause with two verbs needs scope analysis. |
| additional-scope-review / review-ok | She is taller than he thought she would be. | She is taller than he thought she would be. | She is taller than he thought she would be. |  | low: The scope is ambiguous or the sentence is incomplete. |
| additional-scope-review / review-ok | If necessary, open the door. | If necessary, open the door. | If necessary, open the door. |  | low: The scope is ambiguous or the sentence is incomplete. |
| additional-scope-review / review-ok | Unless otherwise stated, the door stays open. | Unless otherwise stated, the door stays open. | Unless otherwise stated, the door stays open. |  | low: The scope is ambiguous or the sentence is incomplete. |
| additional-scope-review / review-ok | Even if the room is empty, wait outside. | Even if the room is empty, wait outside. | Even if the room is empty, wait outside. |  | low: The scope is ambiguous or the sentence is incomplete. |
| additional-scope-review / review-ok | Not until Monday did he leave. | Not until Monday did he leave. | Not until Monday did he leave. |  | low: The scope is ambiguous or the sentence is incomplete. |
| additional-scope-review / review-ok | Under no circumstances should you open it. | Under no circumstances should you open it. | Under no circumstances should you open it. |  | low: The scope is ambiguous or the sentence is incomplete. |
| additional-scope-review / review-ok | Rarely have I seen such a happy child. | Rarely have I seen such a happy child. | Rarely have I seen such a happy child. |  | low: The scope is ambiguous or the sentence is incomplete. |
| additional-idiom-review / review-ok | The project is a piece of cake. | The project is a piece of cake. | The project is a piece of cake. |  | low: An idiom needs context. |
| additional-idiom-review / review-ok | She is walking on thin ice. | She is walking on thin ice. | She is walking on thin ice. |  | low: An idiom needs context. |
| additional-idiom-review / review-ok | He has the best of both worlds. | He has the best of both worlds. | He has the best of both worlds. |  | low: An idiom needs context. |
| additional-idiom-review / review-ok | They were barking up the wrong tree. | They were barking up the wrong tree. | They were barking up the wrong tree. |  | low: An idiom needs context. |
| additional-idiom-review / review-ok | She had butterflies in her stomach. | She had butterflies in her stomach. | She had butterflies in her stomach. |  | low: An idiom needs context. |
| additional-idiom-review / review-ok | He was born with a silver spoon in his mouth. | He was born with a silver spoon in his mouth. | He was born with a silver spoon in his mouth. |  | low: An idiom needs context. |
| additional-idiom-review / review-ok | She burned her bridges. | She burned her bridges. | She burned her bridges. |  | low: An idiom needs context. |
| additional-idiom-review / review-ok | He has bitten the dust. | He has bitten the dust. | He has bitten the dust. |  | low: An idiom needs context. |
| additional-idiom-review / review-ok | They buried the hatchet. | They buried the hatchet. | They buried the hatchet. |  | low: An idiom needs context. |
| additional-idiom-review / review-ok | She gave him the cold shoulder. | She gave him the cold shoulder. | She gave him the cold shoulder. |  | low: An idiom needs context. |
| additional-idiom-review / review-ok | He has a heart of gold. | He has a heart of gold. | He has a heart of gold. |  | low: An idiom needs context. |
| additional-idiom-review / review-ok | They saw the light. | They saw the light. | They saw the light. |  | low: An idiom needs context. |
| additional-idiom-review / review-ok | She put all her eggs in one basket. | She put all her eggs in one basket. | She put all her eggs in one basket. |  | low: An idiom needs context. |
| additional-idiom-review / review-ok | He is skating on thin ice. | He is skating on thin ice. | He is skating on thin ice. |  | low: An idiom needs context. |
| additional-idiom-review / review-ok | They are in hot water. | They are in hot water. | They are in hot water. |  | low: An idiom needs context. |
| additional-idiom-review / review-ok | She is between a rock and a hard place. | She is between a rock and a hard place. | She is between a rock and a hard place. |  | low: An idiom needs context. |
| additional-idiom-review / review-ok | He has bigger fish to fry. | He has bigger fish to fry. | He has bigger fish to fry. |  | low: An idiom needs context. |
| additional-idiom-review / review-ok | They beat around the bush. | They beat around the bush. | They beat around the bush. |  | low: An idiom needs context. |
| additional-idiom-review / review-ok | She takes it with a grain of salt. | She takes it with a grain of salt. | She takes it with a grain of salt. |  | low: An idiom needs context. |
| additional-idiom-review / review-ok | The news was out of the blue. | The news was out of the blue. | The news was out of the blue. |  | low: An idiom needs context. |

## Literal overlaps with earlier tests

- sentence: The traffic is light.
- sentence: The exercise is light.
- sentence: The food went bad.
- sentence: He does not have to go.
- sentence: Are these answers correct?
- sentence: Had the sun set?
- sentence: She looked up the address.
- sentence: She looked the address up.
- sentence: The door is open… The room is empty.
- sentence: The room is empty — absolutely empty.
- sentence: We rose.
- sentence: Do not open the gate.
- sentence: Don't close the gate.
- sentence: Please do not forget the address.
- sentence: Don't be late.
- sentence: Put those boxes down.
- sentence: Everything is ready.
- sentence: Some of the boxes are empty.
- sentence: There are fewer problems now.
- sentence: She has to leave.
- sentence: We used to live here.
- sentence: He was genuinely pleased.
