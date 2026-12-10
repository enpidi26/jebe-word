"""Build the antonym dictionary used by the engine.

Sources, in priority order (highest first):
  o = override   public/antonym_overrides.json, merged at runtime (editable by hand)
  d = direct     OEWN 2025 XML plus Princeton WordNet via NLTK, all POS
  i = indirect   satellite adjectives: similar_tos() head synset antonyms
  f = affix      negation prefixes/suffixes (un-, in-, im-, il-, ir-, dis-, -less/-ful),
                 generated only when both sides are WordNet lemmas of the same POS
                 and a blocklist does not reject the pair

Usage: python scripts/build_dictionary.py path/to/english-wordnet-2025.xml.gz
Only Python's standard library and NLTK (with the wordnet corpus) are needed.
"""

import gzip
import json
import sys
import xml.etree.ElementTree as ET
from collections import defaultdict
from pathlib import Path

from nltk.corpus import wordnet as wn

ROOT = Path(__file__).resolve().parents[1]
DESTINATION = ROOT / "public" / "antonyms.json"

PREFIXES = ["un", "in", "im", "il", "ir"]  # adjective/adverb negation prefixes
VERB_PREFIXES = ["dis"]  # verb negation prefixes
SUFFIXES = [("less", "ful"), ("ful", "less")]  # adjective negation suffix pairs

# Pairs that look like prefix negation but are not: "intense" is not the
# opposite of "tense", "input" is not the opposite of "put".
BLOCKLIST = {
    # look like prefix negation but are not: "intense" is not the opposite of "tense"
    "intense", "internal", "initial", "inland", "input", "import", "impress",
    "increase", "include", "inside", "invite", "inherit", "insist", "inspect",
    "install", "instruct", "instrument", "insult", "insurance", "intact",
    "informal", "incredible", "invisible",
    "unity", "unite", "universe", "university", "unicorn", "uniform", "unify",
    "union", "unique", "unit",
    "disaster", "discipline", "discuss", "disease", "display", "distance",
    "distinct", "distribute", "district", "disturb", "discharge",
}


def lemma_pos_names(pos):
    names = set()
    for ss in wn.all_synsets():
        if ss.pos() == pos:
            for lemma in ss.lemmas():
                names.add(lemma.name().lower())
    return names


def build():
    # Read source XML, never the previous output: rebuilding must not promote
    # indirect/affix pairs to direct or retain obsolete generated pairs.
    entries = defaultdict(lambda: defaultdict(dict))  # word -> pos -> opposite -> source
    senses = {}
    relations = []
    path = Path(sys.argv[1])
    with (gzip.open(path, "rb") if path.suffix == ".gz" else path.open("rb")) as source:
        for _, element in ET.iterparse(source, events=("end",)):
            if element.tag != "LexicalEntry":
                continue
            lemma = element.find("Lemma")
            word = lemma.attrib["writtenForm"].lower().replace("_", " ")
            pos = lemma.attrib["partOfSpeech"].replace("s", "a")
            for sense in element.findall("Sense"):
                senses[sense.attrib["id"]] = (word, pos)
                relations.extend((sense.attrib["id"], relation.attrib["target"])
                                 for relation in sense.findall("SenseRelation")
                                 if relation.attrib.get("relType") == "antonym")
            element.clear()
    for source, target in relations:
        word, pos = senses[source]
        opposite, other_pos = senses[target]
        if word != opposite:
            entries[word][pos][opposite] = "d"
            entries[opposite][other_pos][word] = "d"

    # ---- direct: NLTK WordNet, all POS --------------------------------------
    counts = defaultdict(int)
    for ss in wn.all_synsets():
        for lemma in ss.lemmas():
            name = lemma.name().lower().replace("_", " ")
            if lemma.count() > counts[name]:
                counts[name] = lemma.count()
            for antonym in lemma.antonyms():
                other = antonym.name().lower().replace("_", " ")
                if name == other:
                    continue
                for source, target in ((name, other), (other, name)):
                    pos = "a" if ss.pos() in ("a", "s") else ss.pos()
                    entries[source][pos].setdefault(target, "d")

    # ---- indirect: satellite adjectives via similar_tos() --------------------
    for ss in wn.all_synsets():
        if ss.pos() != "s":
            continue
        for lemma in ss.lemmas():
            name = lemma.name().lower().replace("_", " ")
            for head in ss.similar_tos():
                for head_lemma in head.lemmas():
                    for antonym in head_lemma.antonyms():
                        other = antonym.name().lower().replace("_", " ")
                        if name == other:
                            continue
                        entries[name]["a"].setdefault(other, "i")
                        pos = "a" if antonym.synset().pos() in ("a", "s") else antonym.synset().pos()
                        entries[other][pos].setdefault(name, "i")

    # ---- affix: negation prefixes and suffixes, WordNet-validated ------------
    words_by_pos = {pos: lemma_pos_names(pos) for pos in ("a", "s", "r", "v")}
    adjective_words = words_by_pos["a"] | words_by_pos["s"]
    for word in sorted(adjective_words):
        if word in BLOCKLIST or "_" in word:
            continue
        has_antonym = bool(entries[word].get("a"))
        for prefix in sorted(PREFIXES, key=len, reverse=True):
            if word.startswith(prefix) and len(word) - len(prefix) >= 3:
                base = word[len(prefix):]
                if base in adjective_words and base not in BLOCKLIST:
                    entries[word]["a"].setdefault(base, "f")
                    if not has_antonym:
                        entries[base]["a"].setdefault(word, "f")
                    break
        for suffix, opposite_suffix in SUFFIXES:
            if word.endswith(suffix) and len(word) - len(suffix) >= 3:
                base = word[: -len(suffix)] + opposite_suffix
                if base in adjective_words and base not in BLOCKLIST:
                    entries[word]["a"].setdefault(base, "f")
                    if not has_antonym:
                        entries[base]["a"].setdefault(word, "f")
    for word in sorted(words_by_pos["v"]):
        if word in BLOCKLIST or "_" in word:
            continue
        has_antonym = bool(entries[word].get("v"))
        for prefix in VERB_PREFIXES:
            if word.startswith(prefix) and len(word) - len(prefix) >= 3:
                base = word[len(prefix):]
                if base in words_by_pos["v"] and base not in BLOCKLIST:
                    entries[word]["v"].setdefault(base, "f")
                    if not has_antonym:
                        entries[base]["v"].setdefault(word, "f")

    # ---- phrases: multiword WordNet lemmas with direct antonyms --------------
    phrases = defaultdict(set)
    for ss in wn.all_synsets():
        for lemma in ss.lemmas():
            name = lemma.name().lower()
            if "_" in name:
                phrase = name.replace("_", " ")
                for antonym in lemma.antonyms():
                    phrases[phrase].add(antonym.name().lower().replace("_", " "))
                    phrases[antonym.name().lower().replace("_", " ")].add(phrase)

    data = {
        "source": f"Open English WordNet 2025 (direct), Princeton WordNet {wn.get_version()} via NLTK (direct, indirect, affix)",
        "license": "CC-BY-4.0 and WordNet License; see /licenses/",
        "entries": {
            word: {
                pos: [[opposite, source] for opposite, source in sorted(opposites.items(),
                      key=lambda item: ({"d": 0, "i": 1, "f": 2}[item[1]],
                                        -counts.get(item[0], 0), item[0]))]
                for pos, opposites in sorted(groups.items())
            }
            for word, groups in sorted(entries.items())
        },
        "phrases": {phrase: sorted(targets) for phrase, targets in sorted(phrases.items())},
        "counts": {word: count for word, count in sorted(counts.items()) if count > 0},
    }
    assert len(data["entries"]) > 15000, "Unexpectedly small result"
    assert ["ugly", "d"] in data["entries"]["beautiful"]["a"], "Missing direct pair"
    temporary = DESTINATION.with_suffix(".tmp")
    temporary.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    temporary.replace(DESTINATION)
    total_pairs = sum(len(poss[p]) for poss in data["entries"].values() for p in poss)
    print(f"words: {len(data['entries']):,}; pairs: {total_pairs:,}; phrases: {len(data['phrases']):,}; "
          f"counts: {len(data['counts']):,}; size: {DESTINATION.stat().st_size:,} bytes")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    build()
