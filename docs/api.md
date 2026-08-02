# API

The public API is intentionally small and will be finalized during the initial implementation.

```ts
type WritingMode = "horizontal-tb" | "vertical-rl" | "vertical-lr";

interface VerticalWritingOptions {
  mode?: WritingMode;
  manuscriptGrid?: boolean;
}

declare function verticalWriting(
  options?: VerticalWritingOptions,
): MilkdownPlugin[];
```

Writing mode is presentation state. Applications should own persistence and user preferences.
