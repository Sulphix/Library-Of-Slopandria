# Library Of Slopandria

Library Of Slopandria is an **offline collection of interactive guides to game development, art, design and sound**. You can start with what you notice, even if you don’t know the technical term.

Why does a jump sometimes feel unresponsive? Why does a submenu close on the way to a link? Try the example, change one setting and see or hear the difference. Each lesson explains why the technique works, where it breaks down and how to ask Codex to apply it to your project.

[Try your first example](#try-your-first-example) · [Browse 44 guides](#whats-in-the-library) · [Use Codex](#use-codex)

## Open the library

1. [Download the ZIP](https://github.com/Sulphix/Library-Of-Slopandria/archive/refs/heads/main.zip) or choose **Code → Download ZIP** on GitHub. If you already cloned the repository, skip to step 3.
2. Extract the entire ZIP. Keep the `guides` folder next to `index.html`.
3. Double-click **`index.html`** in the top-level folder to open it in your browser. GitHub’s file viewer shows the code, so open the copy on your computer.

You can explore all 7,688 topics offline without installing Codex, Node.js or a web server. External research links need an internet connection. Some 3D examples need a browser with WebGL 2.

## Try your first example

Imagine a player running off a ledge and pressing jump a fraction of a second too late. **Coyote time** is the short window when the game still accepts that jump.

1. Press **/** or select **Search all**. Type `coyote time` and open **Coyote time** in **Game development**.
2. Leave **Press after edge** at **75 ms**. Set **Coyote time** to **50 ms** and click **Set as Before**.
3. Raise **Coyote time** to **100 ms**. Choose **Side by side** if you see a divider. Press **Play** if the animation is paused.

![Two frames from the live demo. On the left the character falls between platforms. On the right the same character jumps across the gap.](docs/coyote-time.png)

Watch the orange dot below each scene. It marks the same button press in both runs. On the left it falls outside the green window, so the character drops. On the right the longer window catches it.

If the player presses jump just **before landing**, look up **jump buffering** instead. That technique remembers an early press until the character touches ground.

## Put what you learned into words

A useful request says **what to change, what to keep and how to check it**. You can turn “Make jumping feel better” into a request like this one.

> Allow one jump for 100 ms after walking off a ledge. Keep jump height and gravity unchanged. Test a press at 75 ms and another at 125 ms in separate runs. Only the first should work. Check that jumping normally never grants an extra jump in midair.

The numbers come from this demo. Try them at your game’s movement speed before settling on a value.

## What’s in the library?

Pick a subject on the home page or try one of these searches. Check **Related topics** if the words you used differ from the lesson title.

| Subject | Try searching for | What to watch or listen for |
| --- | --- | --- |
| Game design | Camera dead zone | How far the player can move before the camera follows |
| Code & testing | Network switching | What happens when a player moves from Wi-Fi to cellular |
| Art & characters | Cel shading | How bands of light change the look of a 3D scene |
| Worlds & objects | Island falloff | How the coastline changes while the map seed stays fixed |
| Interfaces & graphics | Safety cones | Why moving diagonally across a menu can close the submenu |
| Film & audio | Side-chain ducking | How one sound makes room for another |

<details>
<summary>All 44 guides by subject</summary>

These links point to the local HTML files. On GitHub, see the [guide walkthroughs](GUIDES.md) for examples you can read here.

**Game design**<br/>
[Mechanics](guides/mechanics/index.html) · [Combat](guides/combat/index.html) · [Game AI](guides/game-ai/index.html) · [Cameras](guides/game-camera/index.html) · [Player movement](guides/player-movement/index.html) · [Level design](guides/level-design/index.html) · [Puzzles](guides/puzzle-design/index.html) · [Accessibility](guides/game-accessibility/index.html) · [Narrative](guides/narrative/index.html) · [Economies](guides/economy/index.html)

**Code & testing**<br/>
[Game development](guides/game-development/index.html) · [Programming patterns](guides/game-architecture/index.html) · [Multiplayer & networking](guides/networking/index.html) · [Performance](guides/performance/index.html) · [Game testing & QA](guides/game-testing/index.html)

**Art & characters**<br/>
[Art direction](guides/art-direction/index.html) · [Illustration](guides/illustration/index.html) · [Color](guides/color/index.html) · [Pixel art](guides/pixel-art/index.html) · [Character design](guides/character-design/index.html) · [Fashion](guides/fashion/index.html) · [Creature design](guides/creature-design/index.html) · [Animation](guides/animation/index.html) · [3D modeling](guides/modeling/index.html) · [Procedural art](guides/procedural-art/index.html) · [Visual effects](guides/visual-effects/index.html)

**Worlds & objects**<br/>
[Terrain & map generation](guides/terrain-and-maps/index.html) · [Cartography](guides/cartography/index.html) · [Architecture](guides/architecture/index.html) · [Interiors](guides/interiors/index.html) · [Urban design](guides/urban-design/index.html) · [Plants](guides/vegetation/index.html) · [Vehicles](guides/vehicles/index.html)

**Interfaces & graphics**<br/>
[UI & UX](guides/ui-ux/index.html) · [Web design](guides/frontend/index.html) · [Typography](guides/typography/index.html) · [Icons & visual identity](guides/icon-design/index.html) · [Data visualization](guides/data-visualization/index.html)

**Film & audio**<br/>
[Cinematography](guides/cinematography/index.html) · [Photography](guides/photography/index.html) · [Compositing](guides/compositing/index.html) · [Music](guides/music/index.html) · [Sound design](guides/sound-design/index.html) · [Audio mixing](guides/audio-mixing/index.html)

</details>

**Coming back later?** Select the library name to return home. Reopen a guide by its title to resume where you left off. The browser saves your settings locally, so keep the files in the same place and use the same browser profile. [More about saved work](GUIDES.md#resume-a-guide)

## Use Codex

A **skill** is a set of instructions Codex can reuse. Choose the option that fits where you are in your project.

### I want help finding the right technique

Open this repository in Codex with Node.js available and ask the built-in [Slopandria skill](.agents/skills/slopandria/SKILL.md) a question.

> $slopandria My menu closes when I move diagonally toward a submenu. How can I keep it open without slowing down intentional switches?

### I want to reuse settings from a demo

1. Adjust the example, edit **Skill instructions** for your project and leave the settings box checked.
2. Select **Use this skill** to review what Codex will receive.
3. In desktop Chrome or Edge, select **Install in project** and choose your project’s top-level folder. If your browser can’t write to folders, choose **Download SKILL.md** and save it at the path shown in the preview.
4. Open that project in Codex and use the skill name from the preview. For the jump example, try `$game-development-jump Apply this to my player controller and test the timing.`

Installing saves instructions. Codex applies them when you ask. If you change the demo later, install the updated skill again.

[More examples and controls](GUIDES.md) · [Skill export options](GUIDES.md#use-this-skill) · [Advanced search and contributing](DEVELOPMENT.md)
