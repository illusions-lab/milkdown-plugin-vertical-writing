# Milkdown Vertical Writing

`@illusions-lab/milkdown-plugin-vertical-writing` は、既存の [Milkdown](https://milkdown.dev/) エディターを `horizontal-tb`、`vertical-rl`、`vertical-lr` で組版する、表示専用のプラグインです。

## 提供する機能

- 3 つの writing mode の実行時切替
- 全角文字の送り量による任意の行長制限
- 縦書き時に読む方向へ追従するホイールスクロール
- writing mode 切替時の論理的なスクロール位置の保持

## 提供しない機能

- テーマの色、フォント、border、その他の見た目のスタイル
- MDI、ruby、tate-chu-yoko の解析またはサポート
- エディター、テーマ、Markdown preset 自体

[はじめに](/ja/getting-started)、[Writing modes](/ja/writing-modes)、[API](/ja/api) を参照してください。

## Live demo

このエディターは公開済み npm package を import しています。mode と行長を変更して、実際の layout を確認できます。

<ClientOnly>
  <VerticalWritingDemo locale="ja" />
</ClientOnly>
