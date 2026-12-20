# Offline search for Slopandria

## Setup

From the repository root with Node.js 20 or newer, run the following once per checkout.

```sh
npm ci --ignore-scripts
npm run setup-search
node guides/lookup.cjs search "My team scatters as I turn corners" --short "keep squad formation"
```

Setup downloads the [quantized BGE-small-en-v1.5 encoder and tokenizer](https://huggingface.co/Xenova/bge-small-en-v1.5/tree/ea104dacec62c0de699686887e3f920caeb4f3e3) from a pinned revision, checks SHA-256 and builds a local index. Allow a few minutes on the first run. For an offline install with npm dependencies available locally, use `npm run setup-search -- <folder>` with the verified files named `encoder.onnx` and `encoder.json`. These correspond to `onnx/model_quantized.onnx` and `tokenizer.json` in the pinned revision.

The encoder runs through ONNX Runtime Web in Node using local CPU WebAssembly. Lookup never downloads models or sends queries to a server. If the optional dependencies or encoder are missing, search reports the problem and uses the existing lightweight engine. Exact lookups and all reference commands work without setup. The browser searches offline using the lightweight engine described below.

## How to search

Give the original request and a short paraphrase in one command. The master skill writes the second phrase. Keep words that distinguish similar cases, such as “before landing” versus “after leaving a ledge.” Without `--short` the CLI extracts distinctive words for longer queries. It can only reuse the original vocabulary in that mode.

1. An exact key, title, starter question or entry phrase takes priority. A confident single query or unambiguous single-word correction can skip the contextual pass.
2. The lightweight engine combines keyword weights, spelling variants, existing tags and local Potion word vectors. The contextual engine embeds the text of each question and retrieves the ten nearest lesson vectors by cosine similarity. It uses [BGE’s retrieval instruction](https://huggingface.co/BAAI/bge-small-en-v1.5) on queries and normalized first-token vectors. Inputs are truncated to 256 tokens.
3. [Reciprocal rank fusion](https://cormack.uwaterloo.ca/cormacksigir09-rrf.pdf) sums 1 / (10 + rank) for each appearance of a key across the lists. A strong lightweight match supported by both phrasings keeps first place. Return at most three candidates. The confidence labels are heuristic. Inspect the titles before using a result.
4. A provisional cutoff near 0.659 comes from unrelated examples in the earlier sealed test. Below that level, require agreement between engines or strong agreement across both lightweight searches. In a close tie just below the cutoff, a top lightweight result rated possible or high can also qualify when the same query places it in the encoder’s ten nearest results, within 0.01 of the best score and 0.02 of the cutoff. This fallback returns just that one possible match. Retest on new questions whenever changing the cutoff.

## Browser search

Both the home page and the search dialog in each guide show direct matches immediately. For a miss or a small set of loose matches, the browser can show up to three related topics. A guide's sidebar tries eligible lessons in that guide first. With no relevant local results and no active filters, it offers matches in other guides. A starred-only or render filter applies before the sidebar ranks suggestions.

The first related search loads [the generated model](../search-model.js) and [the generated index](../search-index.js) as local scripts. This works from a file URL without a server or a network request. Together they occupy about 20 MB on disk. A missing file leaves direct search available. [The build code](browser.cjs) packs the local Potion word table, shared language rules, weighted search terms and two quantized vectors per lesson. The browser does not need BGE, Node or npm. The command-line hybrid search additionally uses the contextual BGE encoder when installed.

Run `node guides/build-library.cjs` after lesson edits and include all changed generated files. The watch command rebuilds both topic indexes from the same catalog. Run `node guides/build-library.cjs --check` to detect stale outputs. Run `python guides/check-search.py --channel msedge` with Playwright for offline tests across the library.

### Missed searches

In **Search all**, choose **Missed searches** to review, export, pause or clear the local history. A miss means there were no direct results in that scope. A related result can still resolve the question. The optional JSON export includes the phrase, scope, count, most recent timestamp in milliseconds since the Unix epoch, and suggested keys if ranking finished before the search ended. Each retry runs against the current catalog.

The search dialog and guide fields record at most 100 distinct phrase and scope pairs in browser storage, when the field loses focus, on Enter or Escape, or on leaving the page. Active filters, test mode, very short or long queries, and some likely sensitive strings are excluded. This heuristic cannot detect every sensitive phrase. Review the export before sharing it. Browser restrictions can isolate file URLs or disable storage entirely. No searches are sent to a server. Guide resume data is stored separately and may still include the current sidebar text.

## Live updates

Every CLI search starts with a fresh catalog. The first contextual search after an edit compares topic keys and content hashes with `.slopandria/topics.json`. The indexed fields are title, group, guide, why, apply, limit and comparison cue. A change to sources or controls alone requires no vector refresh. Metadata and references still come from the current files. No aliases are required.

New and changed topics get new vectors. Removed keys are discarded. Vector records are matched by key regardless of catalog ordering. A missing, invalid or incompatible cache gets rebuilt. A temporary file and atomic rename protect concurrent readers. Read-only checkouts can compute updates in memory. An embedding model, preprocessing or format change should invalidate the version in `context.cjs`. The cache holds lesson keys, content hashes and vectors. It never saves user prompts. The model, tokenizer, cache and npm packages are ignored by Git.

## Checks

`npm run test:search` covers both engines, cache reuse, changes, removal, corruption recovery and fallback. `npm run benchmark` compares the previous lightweight engine with the paired search. Use `npm run benchmark -- --auto` to include automatic term extraction, or `node tests/search/benchmark.cjs --json` for machine-readable output. The original, fresh, sealed, exploration and confirmation sets have informed earlier development. Blind and final were separately authored for the original search release. [Expansion](../../tests/search/expansion.txt) adds 43 practice prompts covering all 21 guides. These prompts helped clarify lesson copy, so their scores track regressions. Use a fresh set to estimate performance on unseen questions.

## Model provenance and rebuild

The included `potion.bin` is a quantized derivative of [MinishLab Potion Base 8M](https://huggingface.co/minishlab/potion-base-8M/tree/bf8b056651a2c21b8d2565580b8569da283cab23). See the [MIT license](LICENSE.txt). The conversion preserves its 29,528 word pieces and 256 dimensions. Each row has an independent scale and signed 8-bit values. The encoder normalizes the sum of word piece embeddings after local English preprocessing. Expect differences from the original floating-point implementation.

For a reproducible update of the current file, download `model.safetensors` and `tokenizer.json` from the linked revision to a temporary directory. From the repository root run `node guides/search/pack.cjs <directory>`. The converter checks both input hashes. Expected output SHA-256 is `6c6a653bd5b647384c238742dcb80474682f1742a701f773d5c7d66368075460`.
