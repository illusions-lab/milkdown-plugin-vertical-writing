# API

The public API is intentionally small. `verticalWriting` returns a Milkdown plugin array, so it can be passed directly to `editor.use`.

```ts
type WritingMode = "horizontal-tb" | "vertical-rl" | "vertical-lr";

interface VerticalWritingOptions {
  mode?: WritingMode;
}

declare function verticalWriting(
  options?: VerticalWritingOptions,
): MilkdownPlugin[];

declare const writingModeCtx: SliceType<WritingMode, "writingMode">;
declare function changeWritingMode(mode: WritingMode): (ctx: Ctx) => void;
```

### Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `mode` | `"horizontal-tb" \| "vertical-rl" \| "vertical-lr"` | `"horizontal-tb"` | CSS writing mode applied to the editor root. |

All options are optional. Invalid values passed from JavaScript are rejected when `verticalWriting` is called.

```ts
editor.use(verticalWriting({
  mode: 'vertical-rl',
}));
```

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
import { changeWritingMode } from '@illusions-lab/milkdown-plugin-vertical-writing';

editor.action(changeWritingMode('vertical-rl'));
```

## Debug page

Run `npm run dev` from the repository to open the local debug editor. It loads
the Markdown fixture from `debug/content.md`, exposes all three writing-mode
buttons, and displays the current state. The
page also links to the [GitHub repository](https://github.com/illusions-lab/milkdown-plugin-vertical-writing)
and the [published documentation](https://illusions-lab.github.io/milkdown-plugin-vertical-writing/).

`writingModeCtx` is also exported for applications that need to read or update the Milkdown context directly.
