# Milkdown Vertical Writing

`@illusions-lab/milkdown-plugin-vertical-writing` 是 [Milkdown](https://milkdown.dev/) 的純排版 plugin，可將既有編輯器排成 `horizontal-tb`、`vertical-rl` 或 `vertical-lr`。

## 提供的功能

- 在三種 writing mode 間即時切換
- 以全形字元推進量指定可選的每行最大長度
- 垂直模式中依閱讀方向處理滾輪捲動
- 切換 writing mode 時保留邏輯捲動位置

## 不提供的功能

- theme 的顏色、字型、border 與其他視覺樣式
- MDI、ruby 或 tate-chu-yoko 的解析或支援
- 編輯器、theme 或 Markdown preset 本身

請從[開始使用](/zh-tw/getting-started)、[Writing modes](/zh-tw/writing-modes) 與 [API](/zh-tw/api) 開始。

## Live demo

此 editor 直接 import 已發布的 npm package。變更 mode 或行長，即可查看實際 layout 行為。

<ClientOnly>
  <VerticalWritingDemo locale="zh-tw" />
</ClientOnly>
