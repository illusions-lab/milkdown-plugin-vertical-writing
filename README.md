# @illusions-lab/milkdown-plugin-vertical-writing

Vertical writing support for [Milkdown](https://milkdown.dev/) and ProseMirror-based editors.

> Early development: the public API is being stabilized. See the [roadmap](https://github.com/illusions-lab/milkdown-plugin-vertical-writing/issues) before relying on an unreleased feature.

## Goals

- Provide `vertical-rl` writing for Japanese and East Asian text.
- Support runtime switching between horizontal and vertical modes.
- Keep writing direction independent from document syntax and file formats.
- Provide typography and layout styles that work with Milkdown's editor DOM.

## Planned usage

```ts
import { verticalWriting } from "@illusions-lab/milkdown-plugin-vertical-writing";
import "@illusions-lab/milkdown-plugin-vertical-writing/style.css";

editor.use(verticalWriting({
  mode: "vertical-rl",
  lineLength: 40,
}));
```

The writing mode can be changed after the editor is created without rebuilding it:

```ts
import { changeWritingMode } from "@illusions-lab/milkdown-plugin-vertical-writing";

editor.action(changeWritingMode("vertical-lr"));
```

Limit a line to the advance width of 40 full-width ideographic characters,
or remove the limit at runtime:

```ts
import { changeLineLength } from "@illusions-lab/milkdown-plugin-vertical-writing";

editor.action(changeLineLength(40));
editor.action(changeLineLength(null));
```

The browser may wrap Japanese punctuation earlier or later according to line-breaking
rules. Half-width Latin text and inline Markdown nodes also do not each count as one
full-width character.

The repository includes a debug page with a complete Markdown fixture. Run
`npm run dev` and use its controls to try all three writing modes while keeping
Milkdown's default visual styling.

## Scope

This package owns writing direction, vertical typography, layout CSS, and related editor behavior. It does not parse MDI or Markdown syntax. For MDI document support, use `@illusions-lab/milkdown-plugin-mdi`.

## Development

```bash
npm install
npm test
npm run typecheck

# Start the local Milkdown debug editor (imports src/ directly)
npm run dev
```

## Contributing

Please read [CONTRIBUTING.md](./CONTRIBUTING.md) before opening an issue or pull request.

## License

MIT © Iktahana
