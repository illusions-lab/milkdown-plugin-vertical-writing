# Writing modes

The initial API is designed around CSS writing modes:

| Mode | Description |
| --- | --- |
| `horizontal-tb` | Standard horizontal writing |
| `vertical-rl` | Vertical lines progressing right to left |
| `vertical-lr` | Vertical lines progressing left to right |

The first release will prioritize `vertical-rl`, including selection, cursor, IME composition, and scrolling behavior in supported browsers.
