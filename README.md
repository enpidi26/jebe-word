# Jebe Word — Opposite Word Translator

Static, browser-based English opposite-word and sentence tool. Visual direction:
light blue-grey canvas, soft white cards, navy buttons, a custom blue SVG mascot,
blue selected controls, text-only navbar branding, and a character favicon. Simple desktop and mobile layouts,
with DM Sans at 14px or larger and medium to bold weights.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:5173. Production build: `npm run build`.
Deploy the `dist/` directory on Cloudflare Pages or another static host. No backend or API keys.
Engine checks: `npm test` (Node 22.18+ for native TypeScript support). Holdout quality check (report-only, cases the engine was not tuned on): `node tests/holdout.check.js`.

## Quality gates

- `npm test` — engine regressions, 167 golden cases (strict), 247 hard checks, BATS benchmark report.
- `npm run test:stress` — the 1,115-case audit as a comparator; `--write-report` regenerates `tests/stress-results.md`.
- `node tests/holdout.check.js` — holdout set authored after the grammar/form fixes; report-only, add `--strict` to gate later.

## What is here

`src/` is split by layer: `src/core/` holds the DOM-free logic (dictionary + engine, also imported by the Node tests), `src/ui/` holds the browser entry points and styles, and `src/worker.ts` is the Web Worker bootstrap.

- `index.html` — semantic page structure, metadata, inline SVG icons
- `src/ui/style.css` — design tokens, layout, responsive rules, reduced-motion support
- `src/ui/main.ts` — word/sentence modes, flip, clear, swap, copy
- `src/core/dictionary.ts` — lazy dictionary loading, validation, and POS-aware lookup
- `src/core/engine.ts` — rule-based clause analysis, context rules, curated phrases, inflection, quantifiers, grammatical negation, idiom protection, a malformed-output guard (`outputLooksBroken`), and structured diagnostics
- `src/worker.ts` — lazy browser Web Worker so paragraph processing does not block the UI
- `public/antonyms.json` — 31,970 lemma entries, 49,368 directed antonym links, and 479 phrase entries from WordNet; this is not every English word
- `public/antonym_overrides.json` — curated pairs across 1,035 headwords (1,289 directed choices, including 200 reviewed coverage-gap pairs transcribed from the 1,115-case audit), 63 phrases, 78 idiom spellings/forms, bounded pairs, and blocked words
- `debug.html` / `src/ui/debug.ts` — separate diagnostics page; the main translator layout is unchanged
- `public/jebe.svg` — lightweight original mascot illustration
- `public/favicon.svg` — character favicon only; the mascot remains in the large card

## Notes

- No backend, no accounts, no uploads.
- **Flip my text** or Ctrl/Cmd + Enter generates a result. Editing resets stale results.
- Word mode prioritizes overrides, then direct WordNet antonyms ranked by lemma frequency, Wiktionary gap-fill, indirect satellite relations, and validated affixes. Multiple senses offer choices; frequency is not a context model.
- Sentence mode handles common adjectives, adverbs, predicates, questions, imperatives, quantifiers, phrasal verbs, and selected complex clauses. It preserves surrounding names, dates, punctuation, em-dashes, and paragraph breaks in covered cases. "Already / not … yet" and "too / either" follow negation rules. Double negation simplifies, and curated bounded pairs allow "not dead" → "alive".
- Curated phrase pairs flip as whole units before clause rules run ("red-team" ↔ "blue-team", "live-fire" ↔ "dry-run", "fake heal" ↔ "real harm", "what it is" ↔ "what it isn't", "loses one circle behind" ↔ "gains one circle forward"). Their spans are protected so clause stages never re-flip a replacement, and the replacements compose with other flips in the same clause. Two-token verb+particle phrases ("put on") stay on the predicate stage so tense inflection is preserved.
- "not a X" scopes over the noun phrase: the negation is dropped and X's antonym replaces it with the matching article ("not a lecture" → "a lecture", "not a happy man" → "a sad man"). When X has no listed opposite, only the negation is removed.
- Word mode offers spelling corrections when a token is one edit away (Damerau-Levenshtein) from dictionary words: "hapy" suggests "happy" without changing anything until you choose. Nothing is flipped silently; plural/singular neighbours are not treated as typos.
- One main change is preferred. Coordinated adjective lists and temporal frames have explicit exceptions. Clauses containing a listed idiom remain unchanged. Conditional sentences beginning with `if` or `unless`, quoted sentences, incomplete clauses, and ambiguous scope patterns are held for review.
- This is rule-based NLP, not a semantic guarantee. Idioms, sarcasm, ambiguous meanings, and incorrect POS analysis can still produce unsuitable results; review every suggestion.
- Language tools and dictionary download on first use. No AI API or neural model. No offline installation/service worker is included.
- UI smoke check: run `npm run preview -- --port 4173` after building, then run `tests/ui.check.js` with Playwright's `browser_run_code_unsafe` filename option. No test dependencies required.

## Antonym data

Derived from [Open English WordNet 2025](https://github.com/globalwordnet/english-wordnet/releases/tag/2025-edition) and Princeton WordNet 3.0 via the installed NLTK corpus. Sources are recorded separately: 7,278 direct links, 40,940 indirect satellite links, and 1,150 affix links. These counts are directed and include multiple senses. Source labels survive rebuilding; the generator reads the source XML rather than its previous output. Required licenses are in `public/licenses/`. Compromise uses the MIT license.

To reproduce the data, install NLTK and its WordNet corpus, download `english-wordnet-2025.xml.gz` from that release, then run:

```bash
python -m pip install nltk
python -m nltk.downloader wordnet
python scripts/build_dictionary.py path/to/english-wordnet-2025.xml.gz
```

Python and NLTK are needed only for optional data generation, never in the deployed browser engine. Generated files replace the previous dictionary only after extraction and validation finish.

A third, optional gap-fill file `public/antonym_wiktionary.json` holds 5,806 directed English antonym pairs (4,330 single-word entries, 1,122 phrases) extracted from ConceptNet 5.7 (Wiktionary-sourced edges, symmetry-checked). It is generated with `node scripts/build_sources.mjs path/to/conceptnet-assertions-5.7.0.csv.gz`. These pairs rank below curated overrides and WordNet direct antonyms, so they only fill words the other sources miss — about 2,417 words that previously had no opposite now flip. The app tolerates the file being absent (it is fetched best-effort). Regeneration is offline and deterministic apart from the `generated` timestamp.

### Candidate data and tools for future engine work

External resources and their current integration status:

- **[wiktextract / kaikki.org](https://kaikki.org/dictionary/rawdata.html)** — full Wiktionary as JSONL, including per-sense `antonyms` lists for single words *and multi-word expressions*, plus inflection data. CC BY-SA; attribution required, share-alike applies to derived datasets. **Extraction pipeline added**: `scripts/build_kaikki.mjs` streams a dump into `public/antonym_kaikki.json` (same gap-fill schema as the Wiktionary file). The generated file is not committed yet — a curated review pass must accept its pairs first.
- **[ConceptNet 5.7](https://conceptnet.io)** — **integrated**: `scripts/build_sources.mjs` filters English `/r/Antonym` edges (Wiktionary-sourced) from the assertions dump into `public/antonym_wiktionary.json`, a gap-fill source that ranks below curated overrides and WordNet direct antonyms. CC BY-SA 4.0, attribution in `public/licenses/CONCEPTNET-LICENSE.txt`.
- **[BATS 3.0 antonym subset](https://huggingface.co/datasets/marzena/bats)** — **integrated as benchmark**: `tests/benchmark.check.js` measures exact/listed/hold/wrong rates against 100 gold pairs (L09/L10). Runs as part of `npm test`; report-only, not a pass/fail gate.
- **[OpenGloss relations (Hugging Face)](https://huggingface.co/datasets/mjbommar/opengloss-relations-v1)** — clean English single-word antonym pair list, CC BY 4.0. Easy merge candidate for the overrides pairs file.
- **[IMS Stuttgart antonym/synonym pairs](https://ims.uni-stuttgart.de/en/research/resources/experiment-data/antonym-synonym-dataset)** (EACL 2017) — large cross-POS pair collection; **non-commercial license only**, so not usable in this project as-is.
- **[EVALution 1.0](https://catalog.ldc.upenn.edu/LDC2020T06)** and **[BATS](https://github.com/vecto-ai/word-benchmarks)** — gold-standard antonym pairs for building an automated quality benchmark (measure engine precision instead of hand-written cases only). EVALution is LDC-licensed (fee); BATS is free for research.
- **[wink-nlp](https://winkjs.org/wink-nlp/language-models.html)** (MIT) — POS/NER and negation flags, but requires a pre-trained language model (~1 MB gzipped for the browser model). Not selected for the project's fully rule-based requirement; its negation flags do not generate an opposite sentence.
- **[wink-lemmatizer](https://github.com/winkjs/wink-lemmatizer)** (MIT) — finds base forms of verbs/nouns/adjectives. It does not re-inflect replacements or determine clause scope; not added because installed Compromise covers the inflections needed by the new cases.
- **[en-inflectors](https://github.com/FinNLP/en-inflectors)** (MIT) — dictionary/rule transformations for irregular verbs, nouns, and adjective degrees. Its documentation also describes learned noun-detection regexes. Not added: overlaps Compromise and does not address meaning or negation scope.
- **[LanguageTool local server](https://dev.languagetool.org/http-server)** — the documented self-hosted version runs without cloud AI rules. Useful as a separate grammar audit, not an antonym/meaning engine. Not integrated: requires Java and a local server rather than the current static browser deployment; no text is sent to it.
- **[WordNet + Lesk](https://www.nltk.org/howto/wsd.html)** — dictionary-based sense selection by overlap between context and definitions. A research candidate, not a guaranteed fix: the current generated dictionary flattens senses and omits glosses. Add only after a sense-preserving dataset and an independent context benchmark demonstrate an improvement.
- Rule-based `natural`, `wordpos`, Datamuse API were considered and **not** suitable: Datamuse needs a network API (project is offline/local-only), `natural`'s WordNet needs large data files client-side, `wordpos` is unmaintained.

Research checked 2026-12-07 against the linked maintainer documentation. Current choice: retain [Compromise](https://github.com/spencermountain/compromise) and use its conjugation, subject, and offset APIs. Kaikki/Wiktextract is the next data candidate for sense-specific antonyms, inflections, and idiom tags, imported during data generation rather than downloaded by users. Its current all-language raw dump is 2.9 GB compressed, and the older postprocessed English download is deprecated; do not ship the raw dump. No new tool/data package was installed in this round. Grammar rules were checked against Cambridge's [too/either](https://dictionary.cambridge.org/grammar/british-grammar/also-as-well-or-too) and [already/yet](https://dictionary.cambridge.org/grammar/british-grammar/already-still-or-yet) references.

## Menambah pasangan tanpa mengubah kode

Edit `public/antonym_overrides.json`. Di bagian `pairs`, tambahkan kata dan lawannya. `a` berarti kata sifat, `v` kata kerja, `n` kata benda, `r` kata keterangan, dan `x` kata fungsi/lainnya. Contoh entri:

```json
"careful": { "a": ["careless"] },
"careless": { "a": ["careful"] }
```

Gunakan huruf kecil dan bentuk dasar. Pilihan pertama menjadi prioritas; tambahkan arah balik sendiri bila diperlukan. Jangan membuat kunci kata yang sama dua kali. Pertahankan koma dan kurung JSON. Kesalahan struktur menghentikan pemuatan kamus, sehingga aturan yang rusak tidak dipakai diam-diam.

- `phrases`: pasangan frasa, misalnya `"turn on": ["turn off"]`. Hanya frasa kurasi yang dapat membalik kata kerja frasa dalam kalimat.
- `idioms`: ungkapan yang harus dipertahankan. Untuk idiom yang diawali kata kerja, tambahkan bentuk dasar seperti `kick the bucket`; bentuk `kicks/kicked/kicking the bucket` dikenali melalui konjugasi Compromise. Sisanya masih harus cocok dengan teks entri: variasi kata ganti, sisipan kata, dan idiom yang belum terdaftar belum tercakup.
- `bounded`: pasangan dua keadaan, misalnya `"dead": "alive"`, untuk aturan `not dead` → `alive`. Jangan masukkan pasangan bertingkat seperti hot/cold di sini.
- `blocked`: kata yang dilarang dibalik otomatis, misalnya `"calm"`. Saat ini blok berlaku juga pada pencarian kata tunggal.

Jalankan `node scripts/tidy_overrides.js` untuk merapikan file dan `npm test` untuk memeriksa dampaknya. Tidak perlu mengubah kode atau membangun ulang aplikasi untuk mengganti kamus yang disajikan: saat pengembangan cukup muat ulang halaman; saat produksi unggah JSON yang berubah ke lokasi `antonym_overrides.json` pada situs dan segarkan cache CDN bila ada. Perubahan hanya di folder `public/` tidak otomatis memperbarui salinan lama di `dist/`.

Kebijakan kata kerja tetap berada di `NEGATE_FIRST` dalam `src/core/engine.ts`: pernyataan `like`, `know`, `work`, `go`, `finish`, dan kata sejenis memakai penyangkalan biasa, sementara `open/close` atau `buy/sell` memakai antonim. Menambah pasangan kamus tidak mengesampingkan kebijakan kalimat ini. Pertanyaan punya pengecualian sendiri.

## Hasil, keyakinan, dan debug

Buka `/debug.html` pada server pengembangan atau situs hasil build. Halaman terpisah ini memperlihatkan perubahan sebelum/sesudah, sumber (`override`, `wordnet-direct`, `wordnet-indirect`, `affix`, `negation`), tingkat keyakinan, alternatif, aturan yang dicoba, serta kata yang dipertahankan. Keyakinan sedang/rendah diberi keterangan **kurang yakin**. Ini label aturan, bukan probabilitas keberhasilan. Alternatif kamus belum tentu cocok untuk konteks kalimat.

Pemanggilan mesin: `flip(text, mode, dictionary, { debug: true })`. Tanpa opsi debug, rincian tiap kata tidak dihitung. `parts`, `changed`, dan pilihan arti tetap kompatibel dengan tampilan utama; `replacements`, `confidence`, dan `alternatives` tersedia sebagai data tambahan.

## Pengujian dan batas hasil

```bash
npm test
node tests/golden.check.js --verbose
npm run build
```

Skor kumpulan acuan meningkat dari **71/167 (43%)** pada audit awal menjadi **167/167 (100%)**. Satu ekspektasi diperbaiki agar `I like tea` mengikuti kebijakan penyangkalan yang sama dengan contoh lain; 166 ekspektasi lain dipertahankan. Semua 20 kategori lulus pada kumpulan ini, termasuk idiom yang memang diharapkan tetap sama. Karena contoh-contoh itu digunakan selama pengembangan, **100% ini bukan ukuran akurasi pada seluruh bahasa Inggris**.

Regresi tambahan mencakup 84 transformasi, 88 variasi subjek/waktu/kata bantu, 21 pola yang harus dipertahankan, pilihan arti, masukan berbahaya, format hasil/debug, dan paragraf 7.600 karakter. `npm test` menjalankan regresi ini, **205 pemeriksaan sulit** (`tests/hard.check.js`), golden strict, dan benchmark BATS. Regresi/golden/hard yang tidak cocok membuat proses gagal; BATS hanya melaporkan hasil. Pemeriksaan sulit mencakup perbandingan (`better/worst`), participle (`has fallen`, `was given`), frasa terpisah (`picked the package up`), nama/angka (`Dr. Bright`, `$3.50`), `left/right` yang ambigu, gabungan polarity (`anything/anyone/yet/either`), dan 31 pola yang sengaja ditahan dengan alasan. Putaran terbaru menambah 48 pemeriksaan dan membetulkan dua ekspektasi lama yang keliru (`too yet` dan `did not turn ... and left`).

Benchmark BATS 100 pasangan melaporkan **56 pasangan tepat, 23 pasangan tersedia sebagai pilihan/alternatif, 14 ditahan, dan 7 berbeda dari acuan** (naik dari 55/19/18/8). Tujuh perbedaan itu adalah perbedaan makna yang perlu ditinjau, bukan bukti salah: misalnya `bright` dipilih sebagai `dark` bukan `pale`, dan `introvert` sebagai `extrovert` bukan `extravert`. Alat yang dipakai untuk perbaikan ini sudah ada di proyek: `conjugate()` dan `adjectives().conjugate()` dari Compromise untuk infleksi, `json({ offset: true })` dari `tokenize()` untuk batas kalimat yang aman, dan validasi kamus tambahan. Tidak ada AI, API eksternal, atau dependensi baru.

Kelemahan yang masih ada: arti kata di luar aturan konteks, idiom yang belum terdaftar atau bersisipan, kondisi bertingkat, ironi, analisis kelas kata yang keliru, dan cakupan negasi pada beberapa aksi yang berbagi subjek (`She works and studies`). Idiom yang cocok masih ditahan seluruh klausanya, termasuk penggunaan literal yang tampak sama (`broke a leg`). Kalimat dengan `put` juga ambigu waktunya; frasa deklaratif tanpa kata bantu memakai asumsi lampau (`put on` → `took off`). Kata langka dan bentuk infleksi yang tidak beraturan belum semuanya tercakup. Tambahkan contoh nyata ke pengujian sebelum memperluas aturan.

Pemeriksaan browser tersimpan di `tests/ui.check.js`, `tests/release.check.js`, dan `tests/debug.check.js`; jalankan melalui Playwright `browser_run_code_unsafe` dengan `filename`, sesudah menjalankan preview di port 4173.

Audit luas terpisah: `npm run test:stress -- --write-report` menguji **1.115 input unik** (360 kata, 625 target kalimat, 130 pola review), termasuk 280 variasi tata bahasa. Hasil setelah peninjauan target: **560/625 kalimat cocok (89,6%)**, **151/360 kata menunjukkan target/pilihan (41,9%)**, dan **82/130 pola ditahan dengan alasan (63,1%)**. Ada **322 temuan terbuka**: 209 celah cakupan, 65 hasil berbeda dari target, 48 pola review yang belum ditahan; 0 exception. Tidak semua perbedaan berarti salah secara linguistik: perubahan yang valid tetap bisa melanggar kebijakan penahanan konservatif. Angka ini bukan akurasi bahasa Inggris umum; 280 variasi berasal dari pola berulang dan pilihan kata lain belum semuanya divalidasi.

Baseline 850 kasus pertama tetap **442/490 kalimat, 119/280 kata, 68/80 review**. Tambahan 265 kasus menguji imperatif, kontraksi, kuantifier, modal, adverb, idiom, dan scope. Lihat [seluruh hasil, perbandingan batch, dan contoh salah](tests/stress-results.md), termasuk `Do not open the gate. → Do closed the gate.`, `Some of the boxes… → No of the boxes…`, `fewer → manier`, dan `genuinely pleased → displeased pleased`. Engine/kamus tidak diubah selama pengukuran (fingerprint SHA-256 tercatat); `npm test` tetap lulus, dan sembilan sampel tambahan direproduksi lewat Web Worker produksi di browser tanpa page error. Audit bersifat laporan saja; `--strict` keluar dengan status gagal karena temuan belum diselesaikan.
