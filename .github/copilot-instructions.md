# Copilot instructions

## Milkdown compatibility updates

- This package currently supports Milkdown 7.x with a public peer dependency floor of `^7.5.1`.
- Milkdown `7.5.1` through `7.5.7` were not published; use `7.5.8` for the minimum-version compatibility run without changing the declared peer floor.
- Dependabot may propose any Milkdown version, including a new major. Do not widen or replace the peer dependency range unless the requested work is explicitly a human-reviewed major update; in that case, update source, tests, and documentation together and preserve older-major support when feasible.
- Keep fixes narrowly scoped to the Dependabot Milkdown update. Do not change release workflows, repository security settings, or dependency-update policy.
- Preserve the vertical-writing DOM contract: Milkdown's resolved root receives `milkdown-vertical-writing`, `data-writing-mode`, optional `data-line-length`, and `--milkdown-vertical-writing-line-length`. Hot switching must preserve the ProseMirror DOM and document content. Teardown must restore the root's prior class, attributes, and custom property.
- Preserve logical scroll progress across writing-mode changes. Vertical wheel input may map to the horizontal block axis, but a nested vertical scroller that can consume the gesture must retain it.
- Update README and the English, Japanese, and Traditional Chinese documentation when a user-visible API or behavior changes.

When manually asked to review or fix a Milkdown update, run:

```text
npm run check
npm run build
npm run test:package
npm run docs:build
npm run test:browser -- --project=chromium
```

Report concrete compatibility risks and keep any proposed fix on the pull-request branch. Copilot review is advisory in this public repository: do not add machine approval markers and do not merge the pull request. A maintainer makes the final decision after every required GitHub check for the current head commit succeeds.
