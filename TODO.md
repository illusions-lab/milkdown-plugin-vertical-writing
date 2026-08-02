## Goal

Build vertical writing and related editor presentation behavior as a standalone Milkdown plugin for ordinary Markdown documents.

## Roadmap

- [x] Define the public `verticalWriting(options)` API
- [x] Support `horizontal-tb`, `vertical-rl`, and `vertical-lr`
- [x] Add runtime writing-mode switching without rebuilding the editor
- [x] Move vertical typography and layout styles into the package
- [x] Keep the core stylesheet limited to writing-mode layout behavior
- [x] Support a configurable line length in ideographic character units
- [x] Document npm installation, explicit CSS import, API, scope, and browser integration limits
- [ ] Verify selection, cursor, IME composition, and deletion behaviour in supported browsers
- [ ] Verify horizontal and vertical scrolling behaviour in Chromium, Safari, and Firefox
- [ ] Add browser-focused regression tests
- [ ] Add generated declarations and a build pipeline
- [ ] Add package metadata and publish workflow
- [ ] Publish the first stable release

## Acceptance criteria

- Changing writing direction preserves document content, selection, and undo history.
- The package does not own application-specific preferences or file-extension detection.
- CI covers type checking and the supported browser/layout regression matrix.
