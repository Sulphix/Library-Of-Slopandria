# Library Of Slopandria

Help the reader turn something they notice into a clear request for Codex. Accept a plain question, a link, an image or a rough description. The reader can start without knowing the technical term.

## When adding a guide

1. Read the supplied material and identify the question it helps answer. Check technical claims against reliable sources, preferably primary ones. Attribute the original inspiration and link supporting evidence near the relevant explanation. Separate observed results, illustrations, estimates and recommendations.
2. Lead with the effect in everyday language. Name the concept, define it, then explain the cause and why it matters. Distinguish the goal from possible implementations. Include a limit or a case where another approach makes more sense.
3. Show a relevant image with a short cue about where to look. For a change, compare the same example before and after, keeping other variables fixed when possible. For timing, sound or abstract ideas, use a timeline, diagram or demonstration. Label synthetic examples and include accessible descriptions.
4. Translate the lesson into a specific prompt the reader can reuse. Include what should change, what to preserve and how to verify the result. Explain the difference between easily confused terms. Treat suggested settings as starting points.
5. Keep the first pass brief. For a broad source, group examples by recognizable problems, state the scope, and let the reader explore one idea at a time. Avoid pasting a list of keywords into the prompt.

## Project layout

- Check README.md for existing subjects. Add or extend a guide under guides/<subject>/ and update the index with a short description and relative link.
- Use guide-template.md as a flexible outline. Use Markdown for simple entries or an offline HTML guide for interactive comparisons. Keep images and supporting files beside the guide. Match the user's requested format when specified.
- Keep lessons in their existing data scripts or use one file per topic in a Markdown-only guide following guide-template.md. The master Slopandria skill reads these directly. Preserve stable guide/topic keys, settings, source links and plain-language search terms.
- Whenever adding, editing, removing or renaming guides or topics, run `node guides/build-library.cjs` to refresh offline browser search and include the result. Run `node guides/build-library.cjs --check`, `node guides/check-lookup.cjs`, `node guides/check-skills.cjs` and `node guides/check-state.cjs` before finishing.
- Check local links and images. For interactive guides, test the controls, keyboard navigation and a narrow layout. In the reply, give a useful takeaway and link directly to the entry.
