# Library Of Slopandria

**[Open the searchable library](index.html)** · Search all guides and jump straight to a topic.

Select the stacked pages icon or **Library Of Slopandria** to return home. On smaller screens, tap the current guide name to switch guides and **Browse topics** to stay within the guide. The magnifying glass, **/** or **Ctrl+K** (**⌘K** on Mac) opens library search. Use the arrow keys and Enter to open a result, or Escape to close. Use your browser’s Back button to return. Open a guide in a new tab to keep a live comparison or skill draft in the original tab.

### Ask Codex with $slopandria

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

### Use this skill

Tune a topic and edit **Skill instructions** to describe your project. Leave the settings option checked to include the current parameters. Select **Use this skill** to preview a reusable Codex skill with the technique, application instructions, verification steps, limits and sources. In desktop Chrome or Edge, select **Install in project**, choose the project root and allow the folder write. The guide creates the skill directory, writes the preview to `.agents/skills/<skill-name>/SKILL.md` and reads it back to verify the result. It asks before replacing a changed skill and skips an identical one. It runs locally. The guide does not retain access to your project.

Choose **Compact skill** for a shorter installable version. On large control panels this keeps the main settings, active edits and differences from a pinned comparison. Use **Full skill** for exact active settings, control hints and sources. **Quick reference** copies or saves a Markdown card with your edited instructions, without settings or installation. Browser changes stay private until you share or install an export.

For browsers without folder access, use **Copy SKILL.md** or **Download SKILL.md** and save the file at the path shown in the preview, such as `.agents/skills/art-direction-cel/SKILL.md` for [Cel shading](guides/art-direction/index.html#cel). In Codex, type `$art-direction-cel` and describe the target. For example, “Apply this to the harbor at dusk and keep the boat silhouettes legible.” The export is a snapshot. Install again to apply later changes. If a new skill does not appear in Codex, restart Codex. See [OpenAI’s guide to skills](https://developers.openai.com/codex/skills/).

### Resume a guide

Open a guide from its title or the guide bar to resume the last topic and reading position. A link to a specific example opens that example. The library saves each topic’s parameters, stars, skill drafts, comparison settings and camera controls automatically where available. Your map seed applies across terrain examples. Use **Reset** to start a topic over or **Clear saved guide** at the bottom to remove one guide’s saved work.

The library works offline. Use the same browser profile and file location. Settings and recent topics live in browser storage on that device. Private browsing, clearing site data or moving the files can remove access to them. Some browsers isolate local files, so the recent list may be limited to the current file. A warning appears if the guide cannot save. The sample form in Waymark, live game inputs outside the Mechanics board and sound playback stay temporary. In Mechanics the current trial can resume with up to 1,000 choices. Illustration keeps the drawing pad across its topics and can restore a sketch of up to 10,000 points.

Start with what you notice. Each guide helps you name it, see why it happens, and ask for a change you can check.

## Library

**[Art styles & visual direction · 122 looks in 12 families](guides/art-direction/index.html)**  
Try a different visual direction on one animated 3D lighthouse scene. Browse rendered thumbnails, change three controls per look, rotate the sun or orbit the camera. Each entry explains why the effect works, where to look, its limits and how to ask for it. Export a skill with your settings or save a PNG. The guide works offline with WebGL 2 and links to online sources.

Start with [Cel shading](guides/art-direction/index.html#cel) and choose **Try a guided comparison**. In **Pixels or voxels?**, rotate the camera and watch the roof. Pixels stay square on the screen. The voxel blocks turn with the house. Or tune [Watercolor](guides/art-direction/index.html#paint-watercolor), choose **Set as Before**, then select **Gouache** in the same tab. Drag the divider over the roof to compare edges.

The original coast uses local Three.js from the game development guide. Some examples change the geometry or materials. Others use image effects to demonstrate selected traits of an artistic tradition. Open [the render checks](guides/art-direction/check.html) to test all styles and slider endpoints after edits.

**[Architecture & building design · 66 topics](guides/architecture/index.html)**  
Explore 22 historic and modern styles plus individual studies of roofs, façades, windows, massing and detail. Mix parts using **More building controls**. Each example exposes 25 settings, with five relevant ones first. Some settings depend on other parts, such as the rise of a sloped roof. These exterior models focus mainly on US examples. Their dimensions illustrate proportions.

Try [Georgian](guides/architecture/index.html#georgian), change the bay count, choose **Set as Before** and switch to [Gothic Revival](guides/architecture/index.html#gothic-revival) in the same tab. Use **Front** to check symmetry, **Roof** to inspect the silhouette, and **Closer** for glazing. Drag to orbit, use arrow keys or hold Shift with the arrows to pan. Save a PNG of the model or split view.

**[UI & UX design · 142 patterns](guides/ui-ux/index.html)**  
Redesign Waymark, a fictional trail finder. Open a walk, save it, compare routes and create a sample plan. Experiment with layout, navigation, search, hierarchy, typography, accessibility, forms and feedback. Loading is simulated. Sample data stays in memory and resets when you restart or change topic.

**[Interaction & intent](guides/ui-ux/index.html#safety-cones)** includes 17 hands-on experiments. Steer into a submenu, press between nearby targets, [snap a marker](guides/ui-ux/index.html#smart-snapping), [draw a sharp turn](guides/ui-ux/index.html#predictive-ink) or [weigh the cost of a suggestion](guides/ui-ux/index.html#suggestion-threshold). **Debug** shows the regions, thresholds and predictions that drive each response. Choose **Set as Before**, change a parameter and **Replay** to compare the same sequence in both views. The guide remembers your settings. Pointer paths are temporary. The example thresholds are starting points to test with your users and devices.

Explore adaptive [navigation rails](guides/ui-ux/index.html#nav-rail), [dialogs](guides/ui-ux/index.html#modal), [accessible autocomplete](guides/ui-ux/index.html#combobox), [mixed-direction text](guides/ui-ux/index.html#bidi), [task dependencies](guides/ui-ux/index.html#task-list), [game captions](guides/ui-ux/index.html#captions) and [layout stability](guides/ui-ux/index.html#layout-shift). The research exercises cover [interview prompts](guides/ui-ux/index.html#interview), [tree testing](guides/ui-ux/index.html#tree-testing), [service blueprints](guides/ui-ux/index.html#service-blueprint), [affinity mapping](guides/ui-ux/index.html#affinity) and [completion funnels](guides/ui-ux/index.html#funnel). The tasks use fictional participants, scenarios and counts. Check the linked guidance and test your own users’ tasks before adopting a preset.

Change **Card minimum** in [Card grid](guides/ui-ux/index.html#cards) until another column fits. For [Error summary](guides/ui-ux/index.html#summary-errors), select an error, fix the two fields and choose **Review plan**. Check where keyboard focus moves. Scroll inside the preview to see the rest of a page.

**[Game AI & NPC behavior · 51 animated topics](guides/game-ai/index.html)**  
Move the coral rover through an overhead garden and inspect what the teal scouts perceive, remember and decide. Try [Field of view](guides/game-ai/index.html#vision), [planning](guides/game-ai/index.html#planning) or [flocking](guides/game-ai/index.html#boids). Click or drag in the scene, or use the arrow keys. Press A to restore the route.

Choose **Same cost, less searching?** in the comparison menu. At the default target and sand cost, [A*](guides/game-ai/index.html#astar) visits 205 cells and [Dijkstra](guides/game-ai/index.html#dijkstra) visits 506. Each route costs 33 in this garden. Move the goal to see how those counts change.

**[Combat system design · 50 playable drills](guides/combat/index.html)**  
Watch a repeatable four-second exchange between two original 3D fighters. Inspect the attack phases, collision regions, stamina, defense, staggers and combo timing. **Play Jade** switches to a continuous round. Focus the arena and use A/D to move, J to attack, K to guard, L to parry and Space to dodge. On-screen buttons work too.

Try [Parry window](guides/combat/index.html#parry). Leave **Defense lead** at 6 frames. Pause just after contact and move the window from 7 to 6. The same action now misses the parry and Ember loses 18 HP. The first parry tick counts as zero. These timings are specific to this training model.

**[Character design & anatomy · 41 studies](guides/character-design/index.html)**

Adjust a fully dressed adult mountain courier in 3D. Choose [Head-to-body ratio](guides/character-design/index.html#proportions), select **Front** and pin the original. Change **Head scale** and compare the chin with the jacket hem. Use **Ink** to inspect the silhouette. [Face planes](guides/character-design/index.html#face-planes) brings the camera in close. The model has 59 adjustable parameters. Extreme combinations can intersect.

**[Game economies & progression · 43 experiments](guides/economy/index.html)**

Run Beacon Bay for up to 500 simulated hours. Drag the chart or change the inspection hour to read both curves. At hour 100, the default [XP curve](guides/economy/index.html#xp-curve) yields 46 ranks versus 100 with a fixed price. In [Guaranteed drop](guides/economy/index.html#pity), inspect hours 19 and 20 to see when the guarantee changes coverage. The results describe this fictional economy.

**[Typography & graphic design · 48 studies](guides/typography/index.html)**

Experiment with a festival poster, letter specimen and reading page. In [Pair kerning](guides/typography/index.html#kerning), keep the size at 100 and change the AV adjustment by 100 units. V and the rest of the line move 10 specimen pixels. Now try the same change in tracking. In [Visual hierarchy](guides/typography/index.html#hierarchy), decide whether you read the date or the event first. Roboto Flex is included locally under the [SIL Open Font License](guides/typography/OFL.txt).

**[Interior design · 45 rooms and details](guides/interiors/index.html)**

Use the same furnished room to compare styles, furniture placement, material, lighting and proportion. Try [Mid-century modern](guides/interiors/index.html#mid-century) and open **More room controls** to explore 50 parameters. In [Circulation strip](guides/interiors/index.html#aisle), choose **Plan** and turn the chair from 90° to 45°. The right margin measures the seating footprint only. It cannot certify an accessible route.

**[Narrative & dialogue systems · 37 playable studies](guides/narrative/index.html)**

Play *The Last Crossing*. In [Delayed branching](guides/narrative/index.html#delayed), warn Mara and continue to departure. Lower the honesty reward from two to one to see the launch close. Use **Undo** or open **Routes** to play the shortest path to each ending. Change rules during a conversation to replay your earlier choices. A route stops at the first unavailable choice. Path counts describe possible sequences, not player probabilities.

### Comparing examples

In the nine guides from Architecture through Narrative, pick a guided comparison or tune a topic, press **Set as Before** and change the settings. Drag the divider or use its arrow keys. **Show both views** reveals both complete frames. **Enlarge** can display them side by side. Animated examples support pause, speed and single-frame stepping. Each topic includes a viewing cue, explanation, limitation, research links and a reusable Codex skill with editable instructions and optional settings. The examples work offline. Architecture, combat, character and interior scenes need WebGL 2.

### Research notes and tests

Each of these 438 topics links to a research note. Related topics share a note so you can test the same idea from several angles. Open **Research notes and tests** near the bottom of each guide to browse by question. Each note includes a practical experiment and links to the evidence behind it. Reading the external sources requires an internet connection.

- [Architecture](guides/architecture/index.html#segmental) · Compare the curve of a segmental arch with a round arch on the same facade. Most style presets focus on US buildings. The notes include international comparisons.
- [UI & UX](guides/ui-ux/index.html#contrast) · On white, change **Text gray** from 118 to 119. Watch the normal-text contrast result change from pass to fail. This tests one color pair.
- [Game AI](guides/game-ai/index.html#astar) · Compare the route cost and number of cells explored by A* and Dijkstra on identical terrain.
- [Combat](guides/combat/index.html#buffer) · Find the last frame when the arena accepts a queued attack. The notes distinguish the training rules from examples in published games.

For maintenance, run `node guides/workbench/check.cjs` to validate the catalogues, research coverage and local links. Run `node guides/workbench/check-claims.cjs` to verify path costs, planning decisions and combat timing. Run `node guides/economy/check.cjs` and `node guides/narrative/check.cjs` to test the simulations and branching story. Append `?check` to each guide’s `index.html` address to test rendered examples and the primary controls in a browser.

**[Terrain & map generation · 123 techniques in 10 chapters](guides/terrain-and-maps/index.html)**  
Explore landforms, drainage, biomes, roads, cities, caves, dungeons, elevation data, streaming and playable map design. Each entry includes an interactive example, an explanation, a tradeoff, research links and skill instructions you can edit. The guide generates its maps offline.

Try [world wrapping](guides/terrain-and-maps/index.html#world-wrapping-and-tiled-noise). Move **Edge matching** to zero, then raise it slowly. Watch the seam in the middle disappear. Drag sliders or use the arrow keys to change **After**. Heavier examples show a quick preview while you drag and finish rendering when you pause.

- **Set as Before** saves your current settings for comparison. Change one slider, then move the divider to see the difference. **Reset controls** restores this lesson’s starting comparison.
- Type a seed or choose **New seed** to try another world with the same settings on each side. **Reset seed** returns to 17.
- Each lesson remembers your changes. Select **Include my map settings in the skill** to export the seed and slider values.

Pick a starting point for your project.

- **An island world** — Try [island falloff](guides/terrain-and-maps/index.html#island-falloff), then [river drainage](guides/terrain-and-maps/index.html#depression-filling), [biomes](guides/terrain-and-maps/index.html#temperature-and-moisture-biomes) and [road routing](guides/terrain-and-maps/index.html#least-cost-paths).
- **A playable dungeon** — Start with [room partitioning](guides/terrain-and-maps/index.html#binary-space-partitioning), then [locks and keys](guides/terrain-and-maps/index.html#locks-keys-and-progression) and [playability checks](guides/terrain-and-maps/index.html#generate-and-test).
- **A real landscape** — Start with [elevation data](guides/terrain-and-maps/index.html#heightmaps-and-dems), then [scale](guides/terrain-and-maps/index.html#coordinate-systems-and-scale), [hillshade](guides/terrain-and-maps/index.html#hillshade-and-shaded-relief) and [map labels](guides/terrain-and-maps/index.html#label-placement).

Some techniques share a visual comparison. Captions and notes identify simplified demonstrations, authored examples and measured path lengths. Run `node guides/terrain-and-maps/check.cjs --sliders` to check the catalog, procedural examples, drainage and slider effects after edits.

**[Game development · 345 entries and 17 worked examples](guides/game-development/index.html)**  
Open the guide in a browser. Search for a symptom like “black shadows” or “jump.” Each page has a live experiment, an explanation, a tradeoff and an editable skill. The examples work offline. Source links open online.

Choose **Live 3D only** to browse the 339 pages with a movable camera. Drag the scene or focus it and use the arrow keys to orbit. **Reset view** restores the original angle while keeping the slider settings. Both takes in a comparison share the camera. Drag the white divider itself to reveal more of either take.

Try [Coyote time](guides/game-development/index.html#jump). Leave **Press after edge** at 75 ms and choose **Set as Before**. Reduce **Coyote time** from 100 ms to 50 ms. The same late press now misses the jump. Pause and move the time slider to inspect the moment the boot leaves the ledge.

- In [bounce light](guides/game-development/index.html#bounce), take **Bounce limit** down to zero. Look underneath the large sphere, then restore the bounces and rotate the camera to see how reflected light reaches the underside.
- Use **Animated examples only** to find motion studies. Play them at quarter speed, pause, or scrub. The saved and current takes share one clock. Switch between a divider and two full views. With reduced motion enabled, animations start paused.
- In [roughness](guides/game-development/index.html#roughness), move the light across the sample and compare the width of the highlight. In [depth of field](guides/game-development/index.html#focus), move focus from the lamp to the sailboat.
- In [sound occlusion](guides/game-development/index.html#sound), press **Play sound** and lower the cutoff while keeping level loss fixed. Hear how a wall can change timbre separately from volume. Stop playback with **Stop sound** or switch lessons.
- Use **Include my live settings in the skill** to save the current slider values.

The guide covers every bullet in [Ziwen’s post](https://x.com/ziwenxu_/status/2132028116604178724). Grouped terms stay together for comparison. “Cloud Shadows” appears in two chapters, for 344 distinct labels.

Choose **Original render pairs only** to browse the 278 entries and 15 worked examples with rendered views. The guide uses 353 original images in 258 distinct pairs. Drag the divider or focus it and use the arrow keys. Select **Before** or **After** for the whole frame. **Enlarge** opens a larger comparison. Escape closes it.

Try [reflection captures](guides/game-development/index.html#reflection-reflection-captures) and select **Render comparison**. Find the round wall lamp, then check whether the reflection sits under it. A misplaced reflection can mean the stored view needs updating even when the floor material is correct.

The guide bundles [Three.js r160](guides/game-development/vendor/LICENSE) for 258 WebGL 2 examples. Another 81 views cast rays on the CPU. If WebGL 2 is unavailable the earlier demonstrations remain usable. The label under the view identifies the active renderer. The remaining 23 pages use timing charts, audio displays or the easing graph.

Related lessons sometimes share a demonstration. The scenes illustrate techniques at a small scale. Captions identify approximations such as the ocean spectrum and temporal reconstruction. The performance chapter uses simulated timings. Profile your own game on its target hardware before making performance decisions.

![A teal vase and oranges against a terracotta wall, lit by sun and reflected light](guides/game-development/images/courtyard.jpg)

### Seven interactive studios

These 241 studies start with why each technique works and where it breaks down. Open **Start with a question** in the topic browser for 77 everyday ways into these subjects. Use a guided comparison to isolate one change, or pin your own settings. The gear comparison swaps both tooth counts.

**[Fashion & costume design · 31 studies](guides/fashion/index.html)**  
Compare pattern cuts, sleeve seams and historical garments. Inspect how four types of armor are joined. [Bias cut](guides/fashion/index.html#bias) · [Sleeves](guides/fashion/index.html#raglan) · [Scale armor](guides/fashion/index.html#scale)

**[Vehicle design · 33 studies](guides/vehicles/index.html)**  
Rotate a 3D body, trace suspension travel and follow torque and power through the drivetrain. [3D body](guides/vehicles/index.html#tumblehome) · [Damping](guides/vehicles/index.html#critical) · [Gearing](guides/vehicles/index.html#gear-reduction)

**[Multiplayer & networking · 30 studies](guides/networking/index.html)**  
Scrub through packet arrivals, inspect rollback frame by frame and test a rewind limit. [Reconciliation](guides/networking/index.html#reconciliation) · [Rollback](guides/networking/index.html#rollback) · [Delivery](guides/networking/index.html#ordered)

**[Music composition · 36 studies](guides/music/index.html)**  
Hear the same phrase in different arrangements. Change the chords, voice leading and rhythm. [Chord builder](guides/music/index.html#progression-builder) · [Instruments](guides/music/index.html#ensemble) · [Rhythm](guides/music/index.html#three-two)

**[Game mechanics & systems design · 30 studies](guides/mechanics/index.html)**  
Replay the same choices under different rules. Test tradeoffs, chain reactions and shared goals. [Planning](guides/mechanics/index.html#opportunity-cost) · [Cascades](guides/mechanics/index.html#cascade) · [Cooperation](guides/mechanics/index.html#coordination)

**[Web design & frontend aesthetics · 42 studies](guides/frontend/index.html)**  
Resize a working storefront. Test grids, color contrast, keyboard states and error recovery. [Subgrid](guides/frontend/index.html#subgrid) · [Contrast](guides/frontend/index.html#text-contrast) · [Tabs](guides/frontend/index.html#manual-tabs)

**[2D illustration techniques · 39 studies](guides/illustration/index.html)**  
Draw a stroke and replay it with different brushes. Compare ink washes, printing surfaces and color layers. [Sketch pad](guides/illustration/index.html#pressure) · [Wash](guides/illustration/index.html#wet-wet) · [Intaglio](guides/illustration/index.html#drypoint)

Networking lets you pause and scrub the clock. In Music, choose **Listen** to play a score or **Compare** to hear Before and After individually. In Mechanics, choices replay after rule changes and across both views of the same game. In Web design, the simulated width can differ from the actual panel width. On the Illustration drawing pad, a real pen can control pressure. Other pointers use a simulated taper. Keyboard users can move with the arrow keys and toggle drawing with Space.

Run `node guides/workbench/check-studios.cjs` to check model behavior and comparison pairs. Open one of the seven guide URLs with `?check` to test rendered samples. The browser check measures drawing changes, real DOM layout, musical events and board states. Some controls are exercised under settings that activate them.

For the optional browser suite, run `python guides/workbench/check-browser.py --channel msedge` with Python Playwright and Edge available. Omit the channel option to use Playwright Chromium. The suite runs offline in temporary browser profiles. It checks layouts, search, comparisons, skill previews, playback, drawing, keyboard input and saved state.


## Bring a new subject

The master skill reads [the current guide definitions](guides/catalog.cjs) directly. Add an item to an existing lesson script, or include a new data script in the guide’s HTML. Use stable lowercase directory and topic IDs with digits, hyphens or underscores. No registration or Markdown mirror is needed.

- For an interactive guide, follow an existing workbench page in `guides/<subject>/index.html`. Reuse its shared navigation, autosave, skill and workbench scripts. Register `window.guide.items`, fields and source links in local data scripts before the renderer. Keep browser-only setup in `guide.js` or `renderer.js`. Use `data-label` on the guide header for an optional short name.
- For a Markdown-only subject, add `guides/<subject>/<topic>.md` following the [outline](guide-template.md). Include a title, Why, Limit, Apply, Check and linked sources. Optional sections include Group, Keywords, Watch and Code. Put a language-tagged fence inside Code. HTML takes precedence in an interactive guide folder.

The offline browser cannot scan local folders. Run `node guides/build-library.cjs --watch` while editing to regenerate its search index on save, then reload open tabs. A one-time `node guides/build-library.cjs` also works. New guides receive a basic home tile automatically. Add an illustrated tile to [the home page](index.html) and describe the guide here.

Check with `node guides/build-library.cjs --check`, `node guides/check-lookup.cjs`, `node guides/check-skills.cjs` and `node guides/check-state.cjs`. With Playwright and Edge, `python guides/check-formats.py --channel msedge` exercises the export dialog offline at phone width.

Send a link, screenshot, question or description. For example, “Why does this room feel like a miniature? Show me which cues cause that and how to ask for a life-size look.”

For a follow-up, point to one detail. “Keep the same camera and light. Show me what changes if only the material gets rougher.”

## A prompt you can adapt

> In [specific situation], I notice [symptom]. I want [observable change] because [goal]. Keep [constraint] unchanged. Show me [comparison or test] so I can tell whether it worked.

[Guide outline](guide-template.md) · [Project instructions](AGENTS.md)

To check the game guide after edits, run `node guides/game-development/check.cjs` for the catalog and 3D coverage and `node guides/game-development/check-labs.cjs` for the fallback drawings. Open [3D rendering checks](guides/game-development/check-3d.html) in a WebGL 2 browser to test actual frames, including changes in camera angle, slider values and animation time.

All still images are included. To regenerate them, run the following from `guides/game-development` with Blender 5.3 on your path. The shadow, gallery and tram examples use custom renderers with Blender’s bundled NumPy.

```powershell
blender --background --factory-startup --python render.py
blender --background --factory-startup --python render.py -- --extras
Get-ChildItem -File -Filter '*_renders.py' | ForEach-Object {
    blender --background --factory-startup --python-exit-code 1 --python $_.FullName
}
```
