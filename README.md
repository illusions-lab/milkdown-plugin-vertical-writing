# @illusions-lab/milkdown-plugin-vertical-writing

A presentation-only [Milkdown](https://milkdown.dev/) plugin for horizontal and vertical editor layout.

[![npm version](https://img.shields.io/npm/v/@illusions-lab/milkdown-plugin-vertical-writing)](https://www.npmjs.com/package/@illusions-lab/milkdown-plugin-vertical-writing)

It supports `horizontal-tb`, `vertical-rl`, and `vertical-lr`, runtime mode switching, reading-direction scrolling in vertical modes, and an optional line-length limit. It does not change your Milkdown theme's colours, fonts, borders, or other visual design.

## Install

Install the plugin together with the Milkdown packages used by this minimal example:

```bash
npm install @illusions-lab/milkdown-plugin-vertical-writing @milkdown/core @milkdown/preset-commonmark @milkdown/theme-nord
```

## Quick start

Add an editor mount point to the page:

```html
<div id="editor"></div>
```

Then create Milkdown and explicitly import this package's CSS. The stylesheet is required for the layout behaviour; importing the JavaScript plugin alone is not enough.

```ts
import { Editor, rootCtx, defaultValueCtx } from '@milkdown/core';
import { commonmark } from '@milkdown/preset-commonmark';
import { nord } from '@milkdown/theme-nord';
import { verticalWriting } from '@illusions-lab/milkdown-plugin-vertical-writing';
import '@illusions-lab/milkdown-plugin-vertical-writing/style.css';

await Editor.make()
  .config((ctx) => {
    ctx.set(rootCtx, '#editor');
    ctx.set(defaultValueCtx, '# Hello, Milkdown!');
  })
  .config(nord) // Example theme; choose the theme your application needs.
  .use(commonmark)
  .use(verticalWriting({ mode: 'vertical-rl', lineLength: 40 }))
  .create();
```

## API

```ts
type WritingMode = 'horizontal-tb' | 'vertical-rl' | 'vertical-lr';

verticalWriting({ mode, lineLength });
changeWritingMode(mode);
changeLineLength(number | null);
```

`lineLength` is the maximum advance per line, expressed as full-width ideographic character units. Omit it or pass `null` to leave lines unconstrained. It must be a positive integer when provided.

```ts
import {
  changeLineLength,
  changeWritingMode,
} from '@illusions-lab/milkdown-plugin-vertical-writing';

editor.action(changeWritingMode('vertical-lr'));
editor.action(changeLineLength(40));
editor.action(changeLineLength(null));
```

Changing the writing mode preserves the document, selection, and undo history. The plugin also restores the logical reading position after a mode change.

## Scope and limits

- The plugin only uses CSS logical properties and `writing-mode` to arrange the editor. Your Milkdown theme remains responsible for visual styles.
- It does not parse or support MDI, ruby, or tate-chu-yoko.
- In vertical modes, a normal vertical wheel gesture is mapped to the horizontal reading direction. A nested region that can scroll vertically keeps its own scrolling first.
- With `lineLength` enabled, images receive only a `max-inline-size` constraint. They are not stretched and keep their intrinsic aspect ratio.
- Chromium, Firefox, and Safari are the browser support targets. Validate IME, selection, and other editing behaviour with your own theme and application context.

## Documentation

- [Package on npm](https://www.npmjs.com/package/@illusions-lab/milkdown-plugin-vertical-writing)
- [English guide](https://illusions-lab.github.io/milkdown-plugin-vertical-writing/)
- [日本語ガイド](https://illusions-lab.github.io/milkdown-plugin-vertical-writing/ja/)
- [繁體中文指南](https://illusions-lab.github.io/milkdown-plugin-vertical-writing/zh-tw/)

The documentation includes an interactive Milkdown editor that imports this published package, so you can switch modes and line length before integrating it.

## License

MIT © Iktahana
