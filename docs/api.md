# API

The public API is intentionally small. `verticalWriting` returns a Milkdown plugin array, so it can be passed directly to `editor.use`.

```ts
type WritingMode = "horizontal-tb" | "vertical-rl" | "vertical-lr";

interface VerticalWritingOptions {
  mode?: WritingMode;
  lineLength?: number;
}

declare function verticalWriting(
  options?: VerticalWritingOptions,
): MilkdownPlugin[];

declare const writingModeCtx: SliceType<WritingMode, "writingMode">;
declare function changeWritingMode(mode: WritingMode): (ctx: Ctx) => void;
declare const lineLengthCtx: SliceType<number | null, "verticalWritingLineLength">;
declare function changeLineLength(lineLength: number | null): (ctx: Ctx) => void;
```

### Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `mode` | `"horizontal-tb" \| "vertical-rl" \| "vertical-lr"` | `"horizontal-tb"` | CSS writing mode applied to the editor root. |
| `lineLength` | `number` | unrestricted | Maximum line length in full-width ideographic character advances. Must be a positive integer. |

All options are optional. Invalid values passed from JavaScript are rejected when `verticalWriting` is called.

```ts
editor.use(verticalWriting({
  mode: 'vertical-rl',
  lineLength: 40,
}));
```

`lineLength` uses the CSS `ic` unit where supported, with `em` as a fallback.
It constrains the logical inline axis, so it limits line width in horizontal mode
and column height in vertical mode. Japanese line-breaking rules can move
punctuation across the nominal boundary; half-width Latin characters and inline
nodes are measured by their rendered advance rather than counted as one character.
Images are constrained to the same logical inline size: this limits their width
in horizontal mode and their height in vertical mode without forcing a size.

Writing mode is presentation state. Applications should own persistence and user preferences. The plugin does not modify the Markdown document or rebuild the editor when the options are created.

The package stylesheet only provides writing-mode layout behavior and uses
logical CSS properties so it works in `horizontal-tb`, `vertical-rl`, and
`vertical-lr`; visual styling remains with Milkdown and the selected theme.
Import it alongside the plugin:

```ts
import '@illusions-lab/milkdown-plugin-vertical-writing/style.css';
```

All writing modes use `min(72vh, 42rem)` as their default scroll viewport size.
Hosts can override it without replacing the plugin stylesheet:

```css
.milkdown {
  --milkdown-vertical-writing-viewport-size: 36rem;
}
```

## Runtime switching

The plugin supports hot switching after the editor has been created. Use the exported action helpers with `editor.action`; the editor instance and document are preserved.

```ts
import {
  changeLineLength,
  changeWritingMode,
} from '@illusions-lab/milkdown-plugin-vertical-writing';

editor.action(changeWritingMode('vertical-rl'));
editor.action(changeLineLength(40));
editor.action(changeLineLength(null));
```

## Debug page

Run `npm run dev` from the repository to open the local debug editor. It loads
the Markdown fixture from `debug/content.md`, exposes all three writing-mode
buttons, and displays the current state. The
page also links to the [GitHub repository](https://github.com/illusions-lab/milkdown-plugin-vertical-writing)
and the [published documentation](https://illusions-lab.github.io/milkdown-plugin-vertical-writing/).

`writingModeCtx` is also exported for applications that need to read or update the Milkdown context directly.
