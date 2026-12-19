---
name: slopandria
description: Use the Library Of Slopandria to identify a technique from an effect, screenshot or rough description, compare options, or turn a library lesson into a testable prompt or project change. Covers visual design, game development, UI, sound, simulation and other library guides.
---

# Library Of Slopandria

Resolve `scripts/lookup.cjs` relative to this SKILL.md. Use its absolute path even when working in another project. Run with Node.js. Each call reads the current library checkout.

```sh
node "<skill-folder>/scripts/lookup.cjs" search "menu closes when moving diagonally"
node "<skill-folder>/scripts/lookup.cjs" read ui-ux/safety-cones
```

1. Start with the visible effect or desired behavior. Search a few distinctive words. If the user gave an exact `guide/topic` key, read it directly. For broad exploration, `list` shows subjects and `list <guide>` shows that guide’s keys.
2. Search returns up to three candidates. Read the best match first. Retry with simpler words if needed. If two explanations fit, compare what would distinguish them. Keep guesses separate from observations.
3. Request extra context only as needed. Use `sources <key>` for links, `detail <key>` for demo defaults, cues and evidence, `compare <key> <key>` for differences, or `code <key>` for available examples. Use `root` to resolve the card’s relative link. Avoid loading the entire index or renderer.
4. Explain the effect, why it works and where it fails. Give a specific change, what to preserve and a way to verify it. When asked for implementation, apply it in the user’s target project and test it. Treat demo defaults as starting points. Prefer the user’s supplied settings or tuned skill. The lookup cannot see private browser state.

For a reusable topic skill, `skill <key>` prints a standalone SKILL.md with defaults. The guide’s **Use this skill** exports a tuned snapshot.
