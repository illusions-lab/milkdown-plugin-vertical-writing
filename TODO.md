## Goal

Build vertical writing and related editor presentation behavior as a standalone Milkdown plugin for ordinary Markdown documents.

## Roadmap

- [x] Define the public `verticalWriting(options)` API
- [x] Support `horizontal-tb`, `vertical-rl`, and a documented fallback strategy
- [x] Add runtime writing-mode switching without rebuilding the editor
- [x] Move vertical typography and layout styles into the package
- [x] Add styles for headings, lists, blockquotes, code, tables, and empty paragraphs
- [ ] Add optional manuscript-grid styling
- [ ] Verify selection, cursor, IME composition, and deletion behavior
- [ ] Verify horizontal and vertical scrolling behavior in Chromium, Safari, and Firefox
- [ ] Add browser-focused regression tests
- [ ] Add generated declarations and a build pipeline
- [ ] Add package metadata and publish workflow
- [ ] Publish the first stable release

## Acceptance criteria

- Changing writing direction preserves document content, selection, and undo history.
- The package does not own application-specific preferences or file-extension detection.
- CI covers type checking and the supported browser/layout regression matrix.
