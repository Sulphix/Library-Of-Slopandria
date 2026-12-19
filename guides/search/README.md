# Offline search for Slopandria

The master skill resolves the library from its linked launcher. A search reads the current catalog. It prioritizes exact keys, titles, starter questions and entry phrases. Otherwise it combines inverse document frequency, field weights and cosine similarity. Each topic has a short concept vector and a longer explanation vector. The scorer compares both with the query and uses the stronger match. The browser’s own navigation still uses the lightweight offline index.

## What changes on a new topic

The index is built in memory on demand. New topics automatically get both vectors. Supply aliases in lesson data for reader language. Optional [domain vocabulary](vocabulary.cjs) covers additional descriptions and spelling variants. Keep rare code names in the searchable metadata. Only edit the model when updating the embedding model itself.

The search first checks for multiple supporting words. For an uncertain match it tries one unambiguous single-edit spelling correction on unfamiliar words, including transposed letters. It can fall back to a strong concept match or a partial name. Confidence depends on overlap, score, separation from the runner-up and whether a fallback was used. A high score can still describe the wrong technique. The model uses English word pieces and cannot reliably interpret negation, unusual jargon or long descriptions with several goals.

The model is loaded only for non-exact searches. A missing or unreadable file produces a warning and switches to keyword search. No requests, API keys, native add-ons or persistent search cache are required.

## Model provenance and rebuild

The included `potion.bin` is a quantized derivative of [MinishLab Potion Base 8M](https://huggingface.co/minishlab/potion-base-8M/tree/bf8b056651a2c21b8d2565580b8569da283cab23). See the [MIT license](LICENSE.txt). The conversion preserves its 29,528 word pieces and 256 dimensions. Each row has an independent scale and signed 8-bit values. The encoder normalizes the sum of word piece embeddings after local English preprocessing. Expect differences from the original floating-point implementation.

For a reproducible update of the current file, download `model.safetensors` and `tokenizer.json` from the linked revision to a temporary directory. From the repository root run `node guides/search/pack.cjs <directory>`. The converter checks both input hashes. Expected output SHA-256 is `6c6a653bd5b647384c238742dcb80474682f1742a701f773d5c7d66368075460`.

## Checks

Run `node guides/check-lookup.cjs` for exact matches, semantic-only retrieval, automatic correction, evidence, keyword fallback and live changes. Run `node tests/search/benchmark.cjs` for 110 prompts, each with a keyword variant. The original and fresh files informed vocabulary or ranking. The sealed set was first scored after tuning. Future changes should use additional unseen requests for independent evaluation.
