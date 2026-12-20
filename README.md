# Library Of Slopandria

**[Open the searchable library](index.html)** · Search 7,688 topics in 44 guides.

[Browse the 5,978 additions](index.html#whats-new) across all 44 guides. Filter by [new guides](index.html#guides/new) or pick a subject on the home page. See the [previous 249 topics](index.html#previous) for the earlier update. Try a [dolly zoom](guides/cinematography/index.html#dolly-zoom) to see the background change while the courier stays nearly the same size, or open [Calendar grid navigation](guides/ui-ux/index.html#calendar-grid) to test a leap year with the keyboard.

Select the stacked pages icon or **Library Of Slopandria** to return home. On smaller screens, tap the current guide name to switch guides and **Browse topics** to stay within the guide. The magnifying glass, **/** or **Ctrl+K** (**⌘K** on Mac) opens library search. Use the arrow keys and Enter to open a result, or Escape to close. Use the guide’s previous and next buttons to move between topics. Browser Back returns to the page you opened the guide from, and Forward reopens the last topic you viewed there. Open a guide in a new tab to keep a live comparison or skill draft in the original tab.

### Find a topic without knowing its name

Try **network switching** in the main search. Use **network switch** for the device or **changing from wifi to cellular** for a handover. Direct results appear first. When words differ, **Related topics** uses a local word-vector model, alternate spellings and word forms. Searches inside a guide can also suggest topics in other guides. Active filters restrict suggestions. The model and index load from two local files on demand, so keep the `guides` folder together.

Open **Search all → Missed searches** to review phrases with no direct results. The list includes searches that returned suggestions. Retry a phrase, export JSON, pause logging or clear the history. It stores up to 100 entries in this browser when you submit or leave a search field. Browsers can isolate storage for individual local files. There is no central collection. If a friend wants to share missed searches, they can review and send their own export.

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

**[Art styles & visual direction · 241 topics](guides/art-direction/index.html)**

Try a different visual direction on one animated 3D lighthouse scene. Browse rendered thumbnails, change three controls per look, rotate the sun or orbit the camera. Each entry explains why the effect works, where to look, its limits and how to ask for it. Export a skill with your settings or save a PNG. The guide works offline with WebGL 2 and links to online sources.

Start with [Cel shading](guides/art-direction/index.html#cel) and choose **Try a guided comparison**. In **Pixels or voxels?**, rotate the camera and watch the roof. Pixels stay square on the screen. The voxel blocks turn with the house. Or tune [Watercolor](guides/art-direction/index.html#paint-watercolor), choose **Set as Before**, then select **Gouache** in the same tab. Drag the divider over the roof to compare edges.

The original coast uses local Three.js from the game development guide. Some examples change the geometry or materials. Others use image effects to demonstrate selected traits of an artistic tradition. Compare the blue shadows in [Cyanotype](guides/art-direction/index.html#cyanotype) with the stitched grid in [Cross-stitch](guides/art-direction/index.html#cross-stitch). Open [the render checks](guides/art-direction/check.html) to test all styles and slider endpoints after edits.

**[Architecture & building design · 206 topics](guides/architecture/index.html)**

Explore historic and modern styles, roofs, façades, windows, massing and detail. Compare the alternating courses of [English bond](guides/architecture/index.html#english-bond) with headers and stretchers sharing a row in [Flemish bond](guides/architecture/index.html#flemish-bond). Mix parts using **More building controls**. Each example exposes 25 settings, with five relevant ones first. Some settings depend on other parts, such as the rise of a sloped roof. These exterior models focus mainly on US examples. Their dimensions illustrate proportions.

Try [Georgian](guides/architecture/index.html#georgian), change the bay count, choose **Set as Before** and switch to [Gothic Revival](guides/architecture/index.html#gothic-revival) in the same tab. Use **Front** to check symmetry, **Roof** to inspect the silhouette, and **Closer** for glazing. Drag to orbit, use arrow keys or hold Shift with the arrows to pan. Save a PNG of the model or split view.

**[UI & UX design · 255 topics](guides/ui-ux/index.html)**

Redesign Waymark, a fictional trail finder. Open a walk, save it, compare routes and create a sample plan. Experiment with layout, navigation, search, hierarchy, typography, accessibility, forms and feedback. Loading is simulated. Sample data stays in memory and resets when you restart or change topic.

**[Interaction & intent](guides/ui-ux/index.html#safety-cones)** includes 17 hands-on experiments. Steer into a submenu, press between nearby targets, [snap a marker](guides/ui-ux/index.html#smart-snapping), [draw a sharp turn](guides/ui-ux/index.html#predictive-ink) or [weigh the cost of a suggestion](guides/ui-ux/index.html#suggestion-threshold). **Debug** shows the regions, thresholds and predictions that drive each response. Choose **Set as Before**, change a parameter and **Replay** to compare the same sequence in both views. The guide remembers your settings. Pointer paths are temporary. The example thresholds are starting points to test with your users and devices.

Explore adaptive [navigation rails](guides/ui-ux/index.html#nav-rail), [dialogs](guides/ui-ux/index.html#modal), [accessible autocomplete](guides/ui-ux/index.html#combobox), [mixed-direction text](guides/ui-ux/index.html#bidi), [task dependencies](guides/ui-ux/index.html#task-list), [game captions](guides/ui-ux/index.html#captions) and [layout stability](guides/ui-ux/index.html#layout-shift). The research exercises cover [interview prompts](guides/ui-ux/index.html#interview), [tree testing](guides/ui-ux/index.html#tree-testing), [service blueprints](guides/ui-ux/index.html#service-blueprint), [affinity mapping](guides/ui-ux/index.html#affinity) and [completion funnels](guides/ui-ux/index.html#funnel). The tasks use fictional participants, scenarios and counts. Check the linked guidance and test your own users’ tasks before adopting a preset.

Change **Card minimum** in [Card grid](guides/ui-ux/index.html#cards) until another column fits. For [Error summary](guides/ui-ux/index.html#summary-errors), select an error, fix the two fields and choose **Review plan**. Check where keyboard focus moves. In [Calendar grid](guides/ui-ux/index.html#calendar-grid), focus January 31, 2028 and press Page Down. Focus moves to February 29 while the saved date stays in January. Scroll inside the preview to see the rest of a page.

**[Game AI & NPC behavior · 152 topics](guides/game-ai/index.html)**

Move the coral rover through an overhead garden and inspect what the teal scouts perceive, remember and decide. Try [Field of view](guides/game-ai/index.html#vision), [planning](guides/game-ai/index.html#planning) or [flocking](guides/game-ai/index.html#boids). Click or drag in the scene, or use the arrow keys. Press A to restore the route.

Choose **Same cost, less searching?** in the comparison menu. At the default target and sand cost, [A*](guides/game-ai/index.html#astar) visits 205 cells and [Dijkstra](guides/game-ai/index.html#dijkstra) visits 506. Each route costs 33 in this garden. Move the goal to see how those counts change. Try [Movement budget](guides/game-ai/index.html#movement-budget) to see every cell reachable in a single turn.

**[Combat system design · 165 topics](guides/combat/index.html)**

Watch a repeatable four-second exchange between two original 3D fighters. Inspect the attack phases, collision regions, stamina, defense, staggers and combo timing. **Play Jade** switches to a continuous round. Focus the arena and use A/D to move, J to attack, K to guard, L to parry and Space to dodge. On-screen buttons work too.

Try [Parry window](guides/combat/index.html#parry). Leave **Defense lead** at 6 frames. Pause just after contact and move the window from 7 to 6. The same action now misses the parry and Ember loses 18 HP. The first parry tick counts as zero. These timings are specific to this training model. In [Tipper](guides/combat/index.html#tipper), vary the starting distance to see which part of the weapon connects.

**[Character design & anatomy · 157 topics](guides/character-design/index.html)**

Adjust a fully dressed adult mountain courier in 3D. Choose [Head-to-body ratio](guides/character-design/index.html#proportions), select **Front** and pin the original. Change **Head scale** and compare the chin with the jacket hem. Use **Ink** to inspect the silhouette. [Face planes](guides/character-design/index.html#face-planes) brings the camera in close. Try [Contrapposto](guides/character-design/index.html#contrapposto) to tilt the pelvis while keeping the feet planted. Use [Turnaround](guides/character-design/index.html#turnaround) to compare the same proportions from several angles. Extreme combinations can intersect.

**[Game economies & progression · 178 topics](guides/economy/index.html)**

Run Beacon Bay for up to 500 simulated hours. Drag the chart or change the inspection hour to read both curves. At hour 100, the default [XP curve](guides/economy/index.html#xp-curve) yields 46 ranks versus 100 with a fixed price. In [Guaranteed drop](guides/economy/index.html#pity), inspect hours 19 and 20 to see when the guarantee changes coverage. In [Second-price auction](guides/economy/index.html#second-price), compare the winning bid with the price paid. The results describe this fictional economy.

**[Typography & graphic design · 158 topics](guides/typography/index.html)**

Experiment with a festival poster, letter specimen and reading page. In [Pair kerning](guides/typography/index.html#kerning), keep the size at 100 and change the AV adjustment by 100 units. V and the rest of the line move 10 specimen pixels. Now try the same change in tracking. In [Visual hierarchy](guides/typography/index.html#hierarchy), decide whether you read the date or the event first. In [Ruby](guides/typography/index.html#ruby), compare a Japanese reading annotation with the characters it explains. The guide bundles [Roboto Flex](guides/typography/OFL.txt) and [Source Serif 4](guides/typography/SourceSerif4-OFL.md) under the SIL Open Font License.

**[Interior design · 161 topics](guides/interiors/index.html)**

Use the same furnished room to compare styles, furniture placement, material, lighting and proportion. Try [Mid-century modern](guides/interiors/index.html#mid-century) and open **More room controls** to explore additional parameters. Compare the board ends in [Herringbone](guides/interiors/index.html#herringbone) and [Chevron](guides/interiors/index.html#chevron). In [Circulation strip](guides/interiors/index.html#aisle), choose **Plan** and turn the chair from 90° to 45°. The right margin measures the seating footprint only. It cannot certify an accessible route.

**[Narrative & dialogue systems · 178 topics](guides/narrative/index.html)**

Play *The Last Crossing*. In [Delayed branching](guides/narrative/index.html#delayed), warn Mara and continue to departure. Lower the honesty reward from two to one to see the launch close. Use **Undo** or open **Routes** to play the shortest path to each ending. Change rules during a conversation to replay your earlier choices. A route stops at the first unavailable choice. Try [Dramatic irony](guides/narrative/index.html#dramatic-irony) and track who knows the secret. Each path counts a possible sequence. Player probabilities would require playtest data.

### Comparing examples

In the nine guides from Architecture through Narrative, pick a guided comparison or tune a topic, press **Set as Before** and change the settings. Drag the divider or use its arrow keys. **Show both views** reveals both complete frames. **Enlarge** can display them side by side. Animated examples support pause, speed and single-frame stepping. Each topic includes a viewing cue, explanation, limitation, research links and a reusable Codex skill with editable instructions and optional settings. The examples work offline. Architecture, combat, character and interior scenes need WebGL 2.

### Research notes and tests

Each topic in these nine guides links to a research note. Related topics share a note so you can test the same idea from several angles. Open **Research notes and tests** near the bottom of each guide to browse by question. Each note includes a practical experiment and links to the evidence behind it. Reading the external sources requires an internet connection.

- [Architecture](guides/architecture/index.html#segmental) · Compare the curve of a segmental arch with a round arch on the same facade. The guide also compares regional styles, building structure and site coverage.
- [UI & UX](guides/ui-ux/index.html#contrast) · On white, change **Text gray** from 118 to 119. Watch the normal-text contrast result change from pass to fail. This tests one color pair.
- [Game AI](guides/game-ai/index.html#astar) · Compare the route cost and number of cells explored by A* and Dijkstra on identical terrain.
- [Combat](guides/combat/index.html#buffer) · Find the last frame when the arena accepts a queued attack. The notes distinguish the training rules from examples in published games.

For maintenance, run `node guides/workbench/check.cjs` to validate the catalogues, research coverage and local links. Run `node guides/workbench/check-claims.cjs` to verify path costs, planning decisions and combat timing. Run `node guides/economy/check.cjs` and `node guides/narrative/check.cjs` to test the simulations and branching story. Append `?check` to each guide’s `index.html` address to test rendered examples and the primary controls in a browser.

**[Terrain & map generation · 265 topics](guides/terrain-and-maps/index.html)**

Explore landforms, drainage, biomes, roads, cities, caves, dungeons, elevation data, streaming and playable map design. Each entry includes an interactive example, an explanation, a tradeoff, research links and skill instructions you can edit. The guide generates its maps offline.

Try [world wrapping](guides/terrain-and-maps/index.html#world-wrapping-and-tiled-noise). Move **Edge matching** to zero, then raise it slowly. Watch the seam in the middle disappear. Drag sliders or use the arrow keys to change **After**. Heavier examples show a quick preview while you drag and finish rendering when you pause.

- **Set as Before** saves your current settings for comparison. Change one slider, then move the divider to see the difference. **Reset controls** restores this lesson’s starting comparison.
- Type a seed or choose **New seed** to try another world with the same settings on each side. **Reset seed** returns to 17.
- Each lesson remembers your changes. Select **Include my map settings in the skill** to export the seed and slider values.

Pick a starting point for your project.

- **An island world** — Try [island falloff](guides/terrain-and-maps/index.html#island-falloff), then [river drainage](guides/terrain-and-maps/index.html#depression-filling), [biomes](guides/terrain-and-maps/index.html#temperature-and-moisture-biomes) and [road routing](guides/terrain-and-maps/index.html#least-cost-paths).
- **A playable dungeon** — Start with [room partitioning](guides/terrain-and-maps/index.html#binary-space-partitioning), then [locks and keys](guides/terrain-and-maps/index.html#locks-keys-and-progression) and [playability checks](guides/terrain-and-maps/index.html#generate-and-test).
- **A real landscape** — Start with [elevation data](guides/terrain-and-maps/index.html#heightmaps-and-dems), then [scale](guides/terrain-and-maps/index.html#coordinate-systems-and-scale), [hillshade](guides/terrain-and-maps/index.html#hillshade-and-shaded-relief) and [map labels](guides/terrain-and-maps/index.html#label-placement). In [Viewshed](guides/terrain-and-maps/index.html#terrain-viewshed), raise the observer to look beyond a ridge.

Some techniques share a visual comparison. Captions and notes identify simplified demonstrations, authored examples and measured path lengths. Run `node guides/terrain-and-maps/check.cjs --sliders` to check the catalog, procedural examples, drainage and slider effects after edits.

**[Game development · 465 topics](guides/game-development/index.html)**

Open the guide in a browser. Search for a symptom like “black shadows” or “jump.” Each page has a live experiment, an explanation, a tradeoff and an editable skill. The examples work offline. Source links open online.

Choose **Live 3D only** to browse the 442 pages with a movable camera. Drag the scene or focus it and use the arrow keys to orbit. **Reset view** restores the original angle while keeping the slider settings. Both takes in a comparison share the camera. Drag the white divider itself to reveal more of either take.

Try [Coyote time](guides/game-development/index.html#jump). Leave **Press after edge** at 75 ms and choose **Set as Before**. Reduce **Coyote time** from 100 ms to 50 ms. The same late press now misses the jump. Pause and move the time slider to inspect the moment the boot leaves the ledge.

- In [bounce light](guides/game-development/index.html#bounce), take **Bounce limit** down to zero. Look underneath the large sphere, then restore the bounces and rotate the camera to see how reflected light reaches the underside.
- Use **Animated examples only** to find motion studies. Play them at quarter speed, pause, or scrub. The saved and current takes share one clock. Switch between a divider and two full views. With reduced motion enabled, animations start paused.
- In [roughness](guides/game-development/index.html#roughness), move the light across the sample and compare the width of the highlight. In [depth of field](guides/game-development/index.html#focus), move focus from the lamp to the sailboat.
- In [sound occlusion](guides/game-development/index.html#sound), press **Play sound** and lower the cutoff while keeping level loss fixed. Hear how a wall can change timbre separately from volume. Stop playback with **Stop sound** or switch lessons.
- Use **Include my live settings in the skill** to save the current slider values.

The first 17 chapters cover all 345 entries in [Ziwen’s post](https://x.com/ziwenxu_/status/2132028116604178724). “Cloud Shadows” appears twice, giving 344 distinct labels in those chapters. Additional chapters cover texture sampling, transforms, scene queries and [engine experiments](guides/game-development/index.html#query). Start with [Physics & collisions](guides/game-development/index.html#collision). Inspect the path of a fast box between physics ticks to see how it can slip through a thin wall.

Choose **Original render pairs only** to browse the 373 entries and 23 worked examples with rendered views. The guide uses 559 original images in 361 distinct pairs. Drag the divider or focus it and use the arrow keys. Select **Before** or **After** for the whole frame. **Enlarge** opens a larger comparison. Escape closes it.

Try [reflection captures](guides/game-development/index.html#reflection-reflection-captures) and select **Render comparison**. Find the round wall lamp, then check whether the reflection sits under it. A misplaced reflection can mean the stored view needs updating even when the floor material is correct.

The guide bundles [Three.js r160](guides/game-development/vendor/LICENSE) for 361 WebGL 2 examples. Another 81 views cast rays on the CPU. If WebGL 2 is unavailable the earlier demonstrations remain usable. The label under the view identifies the active renderer. The remaining 23 pages use timing charts, audio displays or the easing graph.

Related lessons sometimes share a demonstration. The scenes illustrate techniques at a small scale. Captions identify approximations such as the ocean spectrum and temporal reconstruction. The performance chapter uses simulated timings. Profile your own game on its target hardware before making performance decisions.

![A teal vase and oranges against a terracotta wall, lit by sun and reflected light](guides/game-development/images/courtyard.jpg)

### Interactive studios

These studies start with why each technique works and where it breaks down. Open **Start with a question** in the topic browser to find a topic from an everyday problem. Use a guided comparison to isolate one change, or pin your own settings. The gear comparison swaps both tooth counts.

**[Fashion & costume design · 186 topics](guides/fashion/index.html)**

Compare pattern cuts, sleeve seams and historical garments. Inspect how four types of armor are joined. [Bias cut](guides/fashion/index.html#bias) · [Sleeves](guides/fashion/index.html#raglan) · [Scale armor](guides/fashion/index.html#scale) · [Twill](guides/fashion/index.html#twill)

**[Vehicle design · 218 topics](guides/vehicles/index.html)**

Rotate a 3D body, trace suspension travel and follow torque and power through the drivetrain. [3D body](guides/vehicles/index.html#tumblehome) · [Damping](guides/vehicles/index.html#critical) · [Gearing](guides/vehicles/index.html#gear-reduction) · [Breakover angle](guides/vehicles/index.html#breakover)

**[Multiplayer & networking · 169 topics](guides/networking/index.html)**

In [Network switching](guides/networking/index.html#make-before-break), keep the Wi-Fi cutoff fixed and compare starting the new connection early with [moving an existing QUIC connection](guides/networking/index.html#connection-migration). The gap depends on how soon the replacement path is usable. The clocks are illustrative. In [Ethernet switching](guides/networking/index.html#mac-learning), a frame from B teaches the switch which port reaches B. In [Packet switching](guides/networking/index.html#packet-switching), watch a short upload delay a game update on a shared link.

Scrub through packet arrivals, inspect rollback frame by frame and test a rewind limit. [Reconciliation](guides/networking/index.html#reconciliation) · [Rollback](guides/networking/index.html#rollback) · [Delivery](guides/networking/index.html#ordered) · [Clock offset](guides/networking/index.html#offset)

**[Music composition · 230 topics](guides/music/index.html)**

Hear the same phrase in different arrangements. Change the chords, voice leading and rhythm. [Chord builder](guides/music/index.html#progression-builder) · [Instruments](guides/music/index.html#ensemble) · [Rhythm](guides/music/index.html#three-two) · [Canon](guides/music/index.html#canon)

**[Game mechanics & systems design · 167 topics](guides/mechanics/index.html)**

Replay the same choices under different rules. Test tradeoffs, chain reactions and shared goals. [Planning](guides/mechanics/index.html#opportunity-cost) · [Cascades](guides/mechanics/index.html#cascade) · [Cooperation](guides/mechanics/index.html#coordination) · [Shuffle bag](guides/mechanics/index.html#shuffle-bag)

**[Web design & frontend aesthetics · 284 topics](guides/frontend/index.html)**

Resize a working storefront. Test grids, color contrast, keyboard states and error recovery. [Subgrid](guides/frontend/index.html#subgrid) · [Contrast](guides/frontend/index.html#text-contrast) · [Tabs](guides/frontend/index.html#manual-tabs) · [Cascade layers](guides/frontend/index.html#layers)

**[2D illustration techniques · 196 topics](guides/illustration/index.html)**

Draw a stroke and replay it with different brushes. Compare ink washes, printing surfaces and color layers. [Sketch pad](guides/illustration/index.html#pressure) · [Wash](guides/illustration/index.html#wet-wet) · [Intaglio](guides/illustration/index.html#drypoint) · [Two-point perspective](guides/illustration/index.html#two-point)

**[Game testing & QA · 292 topics](guides/game-testing/index.html)**

Replay a missing-key bug, test generated maps and measure frame spikes. Compare automated checks with human playtests. [Reproduce a bug](guides/game-testing/index.html#reproduce) · [Map tests](guides/game-testing/index.html#reachability) · [Playtests](guides/game-testing/index.html#unmoderated) · [Condition coverage](guides/game-testing/index.html#condition-coverage)

**[Cinematography & editing · 170 topics](guides/cinematography/index.html)**

Direct a six-second exchange on a harbor pier. Compare a [dolly in](guides/cinematography/index.html#dolly-in) and a [dolly zoom](guides/cinematography/index.html#dolly-zoom) at the same camera travel. Watch the ferry behind the courier. Try [Crossing the line](guides/cinematography/index.html#cross-line) to see how a cut can reverse screen direction.

In [J-cut](guides/cinematography/index.html#j-cut), select **Enable chimes** and play the default edit. The high chime begins at frame 54 while Mira is still on screen. Teo appears at frame 72. With sound muted, use the numbered **Sound** and **Picture** buttons to pause at each change. The two strips show the same timing. Use the [L-cut](guides/cinematography/index.html#l-cut) to hear Mira’s chime continue after the picture changes. The scene and sounds are synthetic.

Networking lets you pause and scrub the clock. In Music, choose **Listen** to play a score or **Compare** to hear Before and After individually. In Mechanics, choices replay after rule changes and across both views of the same game. In Web design, the simulated width can differ from the actual panel width. On the Illustration drawing pad, a real pen can control pressure. Other pointers use a simulated taper. Keyboard users can move with the arrow keys and toggle drawing with Space.

Run `node guides/workbench/check-studios.cjs` to check model behavior and comparison pairs. Open one of the studio URLs with `?check` to test rendered samples. The browser check measures drawing changes, real DOM layout, musical events and board states. Some controls are exercised under settings that activate them.

For the optional browser suite, run `python guides/workbench/check-browser.py --channel msedge` with Python Playwright and Edge available. Omit the channel option to use Playwright Chromium. The suite runs offline in temporary browser profiles. It checks layouts, search, comparisons, skill previews, playback, drawing, keyboard input and saved state.


### Explore the 23 new guides

[Show the new guides together](index.html#guides/new) or start with a subject. The counts in this directory include the whole guide. [Browse additions by guide](index.html#whats-new) to see just the latest topics.

#### [Game design](index.html#guides/gameplay)

- **[Game camera systems](guides/game-camera/index.html)** · 163 topics. Follow a courier through an orchard and a 3D yard. Tune the framing and test how the camera clears walls. [Camera dead zone](guides/game-camera/index.html#dead-zone) · [Swept sphere probe](guides/game-camera/index.html#sphere-probe)
- **[Player movement & controls](guides/player-movement/index.html)** · 173 topics. Trace a courier’s jump, vary button timing and test how quickly the controls respond to a turn. [Jump height and apex time](guides/player-movement/index.html#apex-time) · [Proportional jump cut](guides/player-movement/index.html#jump-cut)
- **[Level design & encounters](guides/level-design/index.html)** · 140 topics. Walk a route through Glassport, check what the player can see and time a patrol around a blind corner. [Screened reveal](guides/level-design/index.html#screen-reveal) · [Last chance to explore](guides/level-design/index.html#last-chance)
- **[Puzzle design](guides/puzzle-design/index.html)** · 114 topics. Place clues, plan cargo moves and tile trays. Check which choices leave a solution and which allow several. [Viable action](guides/puzzle-design/index.html#viable-action) · [Minimum clue set](guides/puzzle-design/index.html#minimum-clues)
- **[Game accessibility](guides/game-accessibility/index.html)** · 125 topics. Play a rescue mission with switch controls, alternative cues, captions and memory aids. [Row and column scan](guides/game-accessibility/index.html#row-scan) · [Pin a scene to the map](guides/game-accessibility/index.html#memory-map)

#### [Code & testing](index.html#guides/code)

- **[Game programming patterns](guides/game-architecture/index.html)** · 145 topics. Step through a game update and see which objects read old state, miss events or hold stale references. [Double-buffered state](guides/game-architecture/index.html#double-buffer) · [Generational handle](guides/game-architecture/index.html#generational-handle)
- **[Performance & profiling](guides/performance/index.html)** · 113 topics. Follow a frame through the CPU and GPU. Find out why a responsive game can still look uneven. [Render-ahead queue](guides/performance/index.html#render-ahead) · [Sampling aliasing](guides/performance/index.html#sampling-alias)

#### [Art & characters](index.html#guides/arts)

- **[Color science & grading](guides/color/index.html)** · 115 topics. Blend colors, grade a still life and read its scopes. Check how a display or video format changes the result. [Encoded sRGB mixing](guides/color/index.html#srgb-mix) · [Luma waveform](guides/color/index.html#luma-waveform)
- **[Pixel art & sprites](guides/pixel-art/index.html)** · 152 topics. Build a harbor sprite one pixel at a time. Check tile seams, step through an animation and export a sheet. [Silhouette test](guides/pixel-art/index.html#silhouette) · [Row-major sheet](guides/pixel-art/index.html#grid-sheet)
- **[Creature design & locomotion](guides/creature-design/index.html)** · 127 topics. Build a fictional animal, then compare footfalls, swimming waves and wing motion. [Trot](guides/creature-design/index.html#trot) · [Bat wing membrane](guides/creature-design/index.html#bat-wing)
- **[Character animation](guides/animation/index.html)** · 146 topics. Pose a character, step through a jump and compare the arcs traced by hands and feet. [Ballistic hip arc](guides/animation/index.html#ballistic-jump) · [Stride warping](guides/animation/index.html#stride-warp)
- **[3D modeling & topology](guides/modeling/index.html)** · 164 topics. Orbit a mesh, inspect the wireframe and watch how a twist changes the shape of a sleeve. [Redistributed cube sphere](guides/modeling/index.html#cube-sphere) · [Dual-quaternion skinning](guides/modeling/index.html#dual-quaternion-skin)
- **[Procedural patterns & shaders](guides/procedural-art/index.html)** · 100 topics. Build patterns from functions, inspect their seams and see fine lines turn into false shapes. [Periodic lattice](guides/procedural-art/index.html#wrapped-lattice) · [Logarithmic spiral](guides/procedural-art/index.html#log-spiral)
- **[Particle effects & VFX](guides/visual-effects/index.html)** · 176 topics. Scrub an impact from the first flash to the last trail, then change how the sparks move and fade. [Layered impact burst](guides/visual-effects/index.html#impact-stack) · [Shockwave distortion](guides/visual-effects/index.html#shock-distortion)

#### [Worlds & objects](index.html#guides/worlds)

- **[Cartography & map design](guides/cartography/index.html)** · 116 topics. Project a fictional globe, simplify a coastline and place labels. Try rotating a minimap while you travel. [Mercator](guides/cartography/index.html#mercator) · [Track-up minimap](guides/cartography/index.html#track-up)
- **[Urban design & streets](guides/urban-design/index.html)** · 140 topics. Rearrange streets and blocks in a fictional town, compare footprints and see how far people can walk. [Vertical stacking](guides/urban-design/index.html#vertical-stacking) · [Walking isochrone](guides/urban-design/index.html#isochrone)
- **[Plant & foliage design](guides/vegetation/index.html)** · 127 topics. Grow a tree from branches and leaves. Compare crown shapes, grass, bark and ripples of wind. [Pyramidal crown](guides/vegetation/index.html#pyramidal) · [Travelling wind gust](guides/vegetation/index.html#moving-gust)

#### [Interfaces & graphics](index.html#guides/design)

- **[Icons & visual identity](guides/icon-design/index.html)** · 110 topics. Design a ferry service’s mark, test it at small sizes and export the result as an SVG. [Negative-space knockout](guides/icon-design/index.html#negative-space) · [Compact signature](guides/icon-design/index.html#compact-signature)
- **[Data visualization](guides/data-visualization/index.html)** · 157 topics. Change the chart and the grouping on the same ferry data. See how a different mix of trips can reverse a ranking. [Simpson’s paradox](guides/data-visualization/index.html#simpson) · [Brushing and linking](guides/data-visualization/index.html#brushing-linking)

#### [Film & audio](index.html#guides/media)

- **[Photography & optics](guides/photography/index.html)** · 119 topics. Photograph a miniature workshop. Change the angle of view, focus, exposure and flash timing. [Selective focus](guides/photography/index.html#selective-focus) · [Rear-curtain sync](guides/photography/index.html#rear-sync)
- **[Image compositing](guides/compositing/index.html)** · 138 topics. Separate a balloon from its background, inspect edge pixels and combine layers of cloud and light. [Chroma difference key](guides/compositing/index.html#chroma-distance) · [Sorted deep samples](guides/compositing/index.html#deep-point-samples)
- **[Sound design & synthesis](guides/sound-design/index.html)** · 165 topics. Build a sound from scratch. Hear individual changes and follow their traces in the spectrum. [Karplus–Strong pluck](guides/sound-design/index.html#karplus-strong) · [Channel vocoder](guides/sound-design/index.html#vocoder)
- **[Audio mixing & acoustics](guides/audio-mixing/index.html)** · 170 topics. Mix original sounds and listen for changes in depth, clarity and level as you adjust the room or signal chain. [Side-chain ducking](guides/audio-mixing/index.html#sidechain-ducking) · [Output clipping](guides/audio-mixing/index.html#output-clipping)

The lessons use original teaching scenes, simulated inputs and synthetic data. Source links beside each exercise explain the underlying method. Inspect the assumptions before carrying settings across to your own project. For instance, [color mixing](guides/color/index.html#srgb-mix) lets you compare the same black and white endpoints. Set the mix to 50%. Look for `#808080` with encoded channels and `#BCBCBC` with linear light. Both values describe the result in sRGB. Run `node guides/color/check.cjs` to check the arithmetic. The color guide includes [the source for its rendered still life](guides/color/still_life.py).

## Bring a new subject

The master skill reads [the current guide definitions](guides/catalog.cjs) directly. Add an item to an existing lesson script, or include a new data script in the guide’s HTML. Use stable lowercase directory and topic IDs with digits, hyphens or underscores. No registration or Markdown mirror is needed.

- For an interactive guide, follow an existing workbench page in `guides/<subject>/index.html`. Reuse its shared navigation, autosave, skill and workbench scripts. Register `window.guide.items`, fields and source links in local data scripts before the renderer. Keep browser-only setup in `guide.js` or `renderer.js`. Use `data-label` on the guide header for an optional short name.
- For a Markdown-only subject, add `guides/<subject>/<topic>.md` following the [outline](guide-template.md). Include a title, Why, Limit, Apply, Check and linked sources. Optional sections include Group, Keywords, Watch and Code. Put a language-tagged fence inside Code. HTML takes precedence in an interactive guide folder.

The offline browser cannot scan local folders. Run `node guides/build-library.cjs --watch` while editing to regenerate its search index on save, then reload open tabs. A one-time `node guides/build-library.cjs` also works. New guides receive a basic home tile automatically. Add an illustrated tile to [the home page](index.html) and describe the guide here. In [library.js](guides/library.js), add the guide ID to a subject for filtering. Unassigned guides appear under **Other guides**. The optional **Browse new topics** section keeps two snapshots. Copy the old `vr-release` keys to `vr-previous`, add the new keys to `vr-release` and mark only new guide cards with `data-new`. Update the headline totals at the same time. Names, links and counts come from the live catalog.

Check with `node guides/build-library.cjs --check`, `node guides/check-lookup.cjs`, `node guides/check-skills.cjs` and `node guides/check-state.cjs`. With Playwright and Edge, `python guides/check-formats.py --channel msedge` exercises the export dialog offline at phone width.

Send a link, screenshot, question or description. For example, “Why does this room feel like a miniature? Show me which cues cause that and how to ask for a life-size look.”

For a follow-up, point to one detail. “Keep the same camera and light. Show me what changes if only the material gets rougher.”

## A prompt you can adapt

> In [specific situation], I notice [symptom]. I want [observable change] because [goal]. Keep [constraint] unchanged. Show me [comparison or test] so I can tell whether it worked.

[Guide outline](guide-template.md) · [Project instructions](AGENTS.md)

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
