# Milkdown Vertical Writing — Markdown Test Document

This document is the main content for the Milkdown debug editor. It is intentionally written mostly in English so that Latin text, punctuation, numbers, URLs, and code can be inspected in horizontal and vertical writing modes.

The Japanese and Traditional Chinese sections are kept separate near the end of the document. They are language-specific layout samples, not mixed-language prose.

> Use the controls above to switch between `horizontal-tb`, `vertical-rl`, and `vertical-lr`.
>
> The editor should preserve the document content, selection, cursor, and undo history in every mode.

**一**二三四五六七八九十**一**二三四五六七八九十**一**二三四五六七八九十**一**二三四五六七八九十**一**二三四五六七八九十**一**二三四五六七八九十**一**二三四五六七八九十**一**二三四五六七八九十

---

## 1. Headings and Paragraphs

### A third-level heading

#### A fourth-level heading

##### A fifth-level heading

###### A sixth-level heading

This is a regular paragraph. It contains **strong emphasis**, *ordinary emphasis*, ***strong emphasis with italics***, ~~deleted text~~, and `inline code`. The paragraph also contains numbers such as 2026, mixed punctuation, parentheses (like these), quotation marks “like these”, and a long URL: https://github.com/illusions-lab/milkdown-plugin-vertical-writing.

Markdown paragraphs are separated by blank lines. This second paragraph is deliberately long so that it creates several lines in horizontal writing and several columns in vertical writing. The layout should remain comfortable to read while the editor is being resized.

This line ends with two spaces for a hard line break.  
This is the next line in the same paragraph.

## 2. Links and Images

- An inline link: [Milkdown](https://milkdown.dev/)
- A link with a title: [ProseMirror](https://prosemirror.net/ "ProseMirror official site")
- An automatic URL: <https://github.com/illusions-lab/milkdown-plugin-vertical-writing>
- An automatic email link: <mailto:hello@example.com>
- A reference-style link: [project documentation][docs]

The image below tests alternative text, image sizing, and a remote asset:

![A paper lantern glowing at night](https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=900)

## 3. Blockquotes

> This is a first-level blockquote.
>
> It contains a second paragraph and **formatted text**.
>
> > This is a nested blockquote.
> >
> > Nested content should remain visually distinct in vertical writing.
>
> - A list item inside a blockquote
> - Another list item inside a blockquote

## 4. Unordered Lists

- The first item
- The second item
  - A nested item
  - Another nested item
    - A deeply nested item
- The third item contains **bold text** and `code`.

## 5. Ordered Lists

1. Prepare the Markdown document.
2. Create the Milkdown editor.
   1. Set the editor root.
   2. Load the CommonMark preset.
3. Apply the vertical writing plugin.
4. Check selection, cursor movement, scrolling, and IME input.

The list below starts at a non-default number:

7. The seventh step
8. The eighth step
9. The ninth step

## 6. Task Lists

- [x] Create a local debug page
- [x] Import the plugin directly from `src/`
- [x] Add horizontal and vertical mode controls
- [ ] Add browser regression tests
- [ ] Verify IME composition in Safari

## 7. Tables

| Syntax | Example | Purpose |
| :--- | :---: | ---: |
| Strong text | `**text**` | Emphasize important content |
| Emphasis | `*text*` | Add a lighter emphasis |
| Link | `[name](url)` | Navigate to another page |
| Inline code | `` `code` `` | Show a short code fragment |
| List | `- item` | Present related items |

Table cells may contain **formatting**, `code`, and [links](https://example.com). The table is included to test wide content, alignment, borders, and horizontal overflow.

## 8. Code Blocks

Inline code looks like this: `writing-mode: vertical-rl;`.

A fenced code block without a language:

```
const writingModes = ['horizontal-tb', 'vertical-rl', 'vertical-lr']
const selectedMode = writingModes[1]
console.log(`Current mode: ${selectedMode}`)
```

A TypeScript code block:

```ts
import { Editor, rootCtx } from '@milkdown/core'
import { verticalWriting } from '../src/index'

const editor = Editor.make()
  .config((ctx) => {
    ctx.set(rootCtx, '#editor')
  })
  .use(verticalWriting({
    mode: 'vertical-rl',
  }))

await editor.create()
```

A shell code block:

```bash
npm install
npm run dev
```

## 9. Escapes, Entities, and Separators

Escaped characters: \\ \\* \\_ \\# \\[ \\] \\( \\) \\! \\| \\>.

HTML entities: &copy; &amp; &lt; &gt; &quot; &#12354;.

Common symbols: © ® ™ § ¶ † ‡ → ← ↑ ↓ ⇄ ✓ ✗ ☆ ★

Punctuation: “quotation marks”, ‘apostrophes’, (parentheses), [brackets], {braces}, /slashes/, — em dashes, … ellipses, and 	 tab-like spacing.

***

## 10. HTML Blocks

<details>
<summary>Click to expand the additional note</summary>

This content is wrapped in an HTML `details` element. It tests how Markdown and raw HTML are rendered together.

</details>

<p>This is an HTML paragraph with <strong>strong text</strong> and <em>emphasized text</em>.</p>

## 11. Long English Reading Sample

Vertical writing is more than rotating an entire editor by ninety degrees. The browser must lay out lines, inline elements, punctuation, numbers, and embedded content according to the selected writing mode. This paragraph is intentionally long enough to produce several columns. It also includes a mixture of short and long words so that the editor can be inspected at different viewport sizes.

A practical editor must keep text editing predictable while the visual direction changes. Users should be able to place the caret between characters, select a range across lines, paste content, delete text, and undo an operation without losing their document. Scrolling should follow the writing direction, and the active selection should remain visible when the viewport is narrow.

Latin text is especially useful for testing vertical writing because words, URLs, numbers, and code fragments may need different treatment from East Asian characters. The following sentence contains a long identifier: `milkdown-plugin-vertical-writing-debug-content`, followed by a URL and a version number, `v0.1.0`, to make wrapping behavior easy to observe.

The editor should also handle ordinary prose with commas, semicolons, colons, quotation marks, question marks, exclamation marks, and full stops. Please resize the browser window, toggle the manuscript grid, edit this paragraph, and compare the result in all three writing modes.

---

# Japanese Test Content

This section is reserved for Japanese layout testing. It is intentionally separated from the English content above.

## 日本語の見出しと段落

これは日本語の縦書きを確認するための文章です。漢字、ひらがな、カタカナ、数字、括弧、句読点を含めています。右から左へ進む行の並び方と、文字が上から下へ流れる方向を確認してください。

春の夜、窓の外から聞こえる風の音を読みながら、エディターの書字方向を切り替えてみましょう。文章を編集し、文字を選択し、削除し、取り消しとやり直しを実行して、カーソルの位置が正しく保たれるか確認できます。

日本語の文章では、「」『』（）【】、。！？：；……——などの記号が重要です。英数字を含まない段落として、句読点と括弧が縦書きで自然に配置されるかをテストします。

### 日本語の箇条書き

- 最初の項目です
- 二番目の項目です
  - 入れ子になった項目です
  - もう一つの項目です
- 最後の項目です

### 日本語の引用

> 縦書きの文章は、行の方向と読み進める順序が横書きとは異なります。
>
> この引用ブロックでも、行間、余白、句読点の位置を確認できます。

### 日本語のコード

```js
const mode = 'vertical-rl'
console.log('日本語の縦書きを確認します')
```

# Traditional Chinese Test Content

This section is reserved for Traditional Chinese layout testing. It is intentionally separated from the English and Japanese content above.

## 繁體中文的標題與段落

這是一段用來測試繁體中文直排的文字。內容包含漢字、全形標點、數字、括號與少量程式碼，請觀察文字欄位由上而下排列，以及欄位由右至左移動時的閱讀順序。

直排不只是將整個編輯器旋轉九十度。標題、段落、引用、列表與程式碼區塊都應該保留原本的結構，游標與選取範圍也必須在切換模式後保持正確。請嘗試編輯這幾段文字，並比較水平書寫與垂直書寫的差異。

繁體中文標點測試：「引號」、『雙層引號』、（圓括號）、【方括號】、《書名號》、，。！？：；……——。這些符號在不同 writing mode 下都應該保持清楚且易讀。

### 繁體中文列表

1. 第一個測試項目
2. 第二個測試項目
   1. 巢狀項目甲
   2. 巢狀項目乙
3. 第三個測試項目

### 繁體中文引用

> 這是一段繁體中文引用，用來檢查引用區塊的邊界、縮排、行距與垂直方向。
>
> 直排模式應該只改變呈現方式，不應該改變文件內容。

### 繁體中文程式碼

```ts
const mode = 'vertical-rl'
const message = '繁體中文直排測試'
console.log(message, mode)
```

---

## Reference Definitions

[docs]: https://github.com/illusions-lab/milkdown-plugin-vertical-writing/tree/main/docs "Project documentation"
