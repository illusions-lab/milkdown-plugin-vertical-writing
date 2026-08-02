# API

The public API is intentionally small. `verticalWriting` returns a Milkdown plugin array, so it can be passed directly to `editor.use`.

```ts
type WritingMode = "horizontal-tb" | "vertical-rl" | "vertical-lr";

interface VerticalWritingOptions {
  mode?: WritingMode;
  manuscriptGrid?: boolean;
}

declare function verticalWriting(
  options?: VerticalWritingOptions,
): MilkdownPlugin[];

declare const writingModeCtx: SliceType<WritingMode, "writingMode">;
declare const manuscriptGridCtx: SliceType<boolean, "manuscriptGrid">;
declare function changeWritingMode(mode: WritingMode): (ctx: Ctx) => void;
declare function changeManuscriptGrid(enabled: boolean): (ctx: Ctx) => void;
```

### Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `mode` | `"horizontal-tb" \| "vertical-rl" \| "vertical-lr"` | `"horizontal-tb"` | CSS writing mode applied to the editor root. |
| `manuscriptGrid` | `boolean` | `false` | Enables the manuscript-grid presentation class. |

All options are optional. Invalid values passed from JavaScript are rejected when `verticalWriting` is called.

```ts
editor.use(verticalWriting({
  mode: 'vertical-rl',
  manuscriptGrid: true,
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

## Runtime switching

The plugin supports hot switching after the editor has been created. Use the exported action helpers with `editor.action`; the editor instance and document are preserved.

```ts
import {
  changeManuscriptGrid,
  changeWritingMode,
} from '@illusions-lab/milkdown-plugin-vertical-writing';

editor.action(changeWritingMode('vertical-rl'));
editor.action(changeManuscriptGrid(true));
```

## Debug page

Run `npm run dev` from the repository to open the local debug editor. It loads
the Markdown fixture from `debug/content.md`, exposes all three writing-mode
buttons, and displays the current state. The
page also links to the [GitHub repository](https://github.com/illusions-lab/milkdown-plugin-vertical-writing)
and the [published documentation](https://illusions-lab.github.io/milkdown-plugin-vertical-writing/).

`writingModeCtx` and `manuscriptGridCtx` are also exported for applications that need to read or update the Milkdown context directly.
