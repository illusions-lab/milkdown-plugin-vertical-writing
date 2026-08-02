## Goal

Extract vertical writing and related editor presentation behavior from the existing Japanese-novel editor integration into a standalone Milkdown plugin.

## Roadmap

- [ ] Define the public `verticalWriting(options)` API
- [ ] Support `horizontal-tb`, `vertical-rl`, and a documented fallback strategy
- [ ] Add runtime writing-mode switching without rebuilding the editor
- [ ] Move vertical typography and layout styles into the package
- [ ] Add styles for headings, lists, blockquotes, code, tables, and empty paragraphs
- [ ] Add ruby and tate-chu-yoko presentation styles without owning their parsing
- [ ] Add optional manuscript-grid styling
- [ ] Verify selection, cursor, IME composition, and deletion behavior
- [ ] Verify horizontal and vertical scrolling behavior in Chromium, Safari, and Firefox
- [ ] Add browser-focused regression tests
- [ ] Add generated declarations and a build pipeline
- [ ] Add package metadata and publish workflow
- [ ] Migrate the illusions app to the standalone package
- [ ] Publish the first stable release

## Acceptance criteria

- The plugin can be used with ordinary Markdown without requiring MDI.
- Changing writing direction preserves document content, selection, and undo history.
- The package does not own application-specific preferences or file-extension detection.
- CI covers type checking and the supported browser/layout regression matrix.
