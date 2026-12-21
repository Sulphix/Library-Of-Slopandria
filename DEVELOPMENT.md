# Working with Library Of Slopandria

[Getting started](README.md) · [Guide walkthroughs](GUIDES.md) · [Search implementation](guides/search/README.md)

## Search from Codex or the command line

The browser version works as soon as you extract the library. To run the lookup commands below, use Node.js 20 or newer and start in the folder containing `package.json`.

Use the [master skill](.agents/skills/slopandria/SKILL.md) with a rough description, for example “$slopandria My menu closes when I move diagonally toward a submenu. How can I fix it without slowing down intentional switches?” It searches this checkout on every request. It can compare techniques and fetch a single short Markdown card with the cause, limit, proposed change and check.

The repository skill works from this project. For other projects, link the entire `.agents/skills/slopandria` directory into your personal Codex skills folder. Keep the link pointed at this checkout. Only link a trusted copy because the lookup runs local lesson scripts. The browser and basic lookup work offline. For full hybrid search in a fresh checkout, use Node.js 20 or newer and run `npm ci --ignore-scripts` followed by `npm run setup-search` once. Setup downloads and verifies the local encoder and builds the topic index. Later lookups work offline without an API key.

```sh
node guides/lookup.cjs search "My squad falls apart when I turn" --short "squad formation turns"
node guides/lookup.cjs read art-direction/cel
node guides/lookup.cjs compare frontend/auto-fit frontend/auto-fill
node guides/lookup.cjs code frontend/auto-fit
node guides/lookup.cjs evidence networking/reconciliation
node guides/lookup.cjs detail networking/reconciliation
```

The master skill combines your original description and a short paraphrase in one lookup. It searches both with the lightweight and contextual models, then returns one list. The command can also select keywords automatically if you omit `--short`. Results show a stable key, title and confidence. **High** indicates a direct or strongly supported match. **Possible** invites comparison. **Weak** suggests rephrasing before loading a lesson. These are ranking hints, not probabilities. Search retries uncertain queries with spelling corrections or partial matches and can return no result. A new search picks up new topics from disk.

`evidence` returns the research note alone when available. For lessons without a separate note it identifies that gap and returns the source links. `list` shows guides and `list <guide>` shows topic keys. `sources` and `settings` return just that part of a lesson. `detail` includes cues, defaults and research where available. `code` provides selected examples, including studio excerpts that may require local helpers. `skill` writes a standalone skill with demo defaults to standard output. `index` streams one JSON record per topic for other tools. Redirect output to a file if you want a snapshot. All keys use `guide/topic` because different subjects can share a topic name.

The [search implementation](guides/search/README.md) updates its local vector cache from the current lesson files. New topics need no manual aliases or rebuild. Run `npm run test:search` to test automatic updates and `npm run benchmark` to compare full, short and paired queries.

## Add a topic or guide

The master skill reads [the current guide definitions](guides/catalog.cjs) directly. Add an item to an existing lesson script, or include a new data script in the guide’s HTML. Use stable lowercase directory and topic IDs with digits, hyphens or underscores. No registration or Markdown mirror is needed.

- For an interactive guide, follow an existing workbench page in `guides/<subject>/index.html`. Reuse its shared navigation, autosave, skill and workbench scripts. Register `window.guide.items`, fields and source links in local data scripts before the renderer. Keep browser-only setup in `guide.js` or `renderer.js`. Use `data-label` on the guide header for an optional short name.
- For a Markdown-only subject, add `guides/<subject>/<topic>.md` following the [outline](guide-template.md). Include a title, Why, Limit, Apply, Check and linked sources. Optional sections include Group, Keywords, Watch and Code. Put a language-tagged fence inside Code. HTML takes precedence in an interactive guide folder.

The offline browser cannot scan local folders. Run `node guides/build-library.cjs --watch` while editing to regenerate its search index on save, then reload open tabs. A one-time `node guides/build-library.cjs` also works. New guides receive a basic home tile automatically. Add an illustrated tile to [the home page](index.html) and describe the guide in the [README](README.md#whats-in-the-library) and [walkthroughs](GUIDES.md). In [library.js](guides/library.js), add the guide ID to a subject for filtering. Unassigned guides appear under **Other guides**. The optional **Browse new topics** section keeps two snapshots. Copy the old `vr-release` keys to `vr-previous`, add the new keys to `vr-release` and mark only new guide cards with `data-new`. Update the headline totals at the same time. Names, links and counts come from the live catalog.

Check with `node guides/build-library.cjs --check`, `node guides/check-lookup.cjs`, `node guides/check-skills.cjs` and `node guides/check-state.cjs`. With Playwright and Edge, `python guides/check-formats.py --channel msedge` exercises the export dialog offline at phone width.

[Guide outline](guide-template.md) · [Project instructions](AGENTS.md)

## Check individual guides

For maintenance, run `node guides/workbench/check.cjs` to validate the catalogues, research coverage and local links. Run `node guides/workbench/check-claims.cjs` to verify path costs, planning decisions and combat timing. Run `node guides/economy/check.cjs` and `node guides/narrative/check.cjs` to test the simulations and branching story. Append `?check` to each guide’s `index.html` address to test rendered examples and the primary controls in a browser.

Run `node guides/workbench/check-studios.cjs` to check model behavior and comparison pairs. Open one of the studio URLs with `?check` to test rendered samples. The browser check measures drawing changes, real DOM layout, musical events and board states. Some controls are exercised under settings that activate them.

For the optional browser suite, run `python guides/workbench/check-browser.py --channel msedge` with Python Playwright and Edge available. Omit the channel option to use Playwright Chromium. The suite runs offline in temporary browser profiles. It checks layouts, search, comparisons, skill previews, playback, drawing, keyboard input and saved state.

## Game development renders

To check the game guide after edits, run `node guides/game-development/check.cjs` for the catalog and 3D coverage and `node guides/game-development/check-labs.cjs` for the fallback drawings. Open [3D rendering checks](guides/game-development/check-3d.html) in a WebGL 2 browser to test actual frames, including changes in camera angle, slider values and animation time.

All still images are included. To regenerate them, run the following from `guides/game-development` with Blender 5.3 on your path. The shadow, gallery and tram examples use custom renderers with Blender’s bundled NumPy. [The physics comparisons](guides/game-development/physics_renders.py) and [engine comparisons](guides/game-development/engine_renders.py) use Playwright with Edge to capture the actual live WebGL scenes.

```powershell
blender --background --factory-startup --python render.py
blender --background --factory-startup --python render.py -- --extras
Get-ChildItem -File -Filter '*_renders.py' | Where-Object Name -notin @('physics_renders.py','engine_renders.py') | ForEach-Object {
    blender --background --factory-startup --python-exit-code 1 --python $_.FullName
}
python physics_renders.py --channel msedge
python engine_renders.py --channel msedge
```
