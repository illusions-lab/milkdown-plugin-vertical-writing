# Getting started

## Installation

```bash
npm install @illusions-lab/milkdown-plugin-vertical-writing
```

## Register the plugin

```ts
import { verticalWriting } from "@illusions-lab/milkdown-plugin-vertical-writing";
import "@illusions-lab/milkdown-plugin-vertical-writing/style.css";

editor.use(verticalWriting({
  mode: "vertical-rl",
}));
```

The plugin should be usable with ordinary Markdown. It does not require the MDI plugin.
