import { defineConfig } from "vitepress";

export default defineConfig({
  lang: "en-US",
  title: "Milkdown Vertical Writing",
  description: "Vertical writing support for Milkdown",
  base: "/milkdown-plugin-vertical-writing/",
  cleanUrls: true,
  locales: {
    root: { label: "English", lang: "en-US" },
    ja: {
      label: "日本語",
      lang: "ja-JP",
      link: "/ja/",
      themeConfig: {
        nav: [
          { text: "ガイド", link: "/ja/" },
          { text: "GitHub", link: "https://github.com/illusions-lab/milkdown-plugin-vertical-writing" },
        ],
        sidebar: [
          { text: "概要", link: "/ja/" },
          { text: "はじめに", link: "/ja/getting-started" },
          { text: "Writing modes", link: "/ja/writing-modes" },
          { text: "API", link: "/ja/api" },
        ],
        editLink: { pattern: "https://github.com/illusions-lab/milkdown-plugin-vertical-writing/edit/main/docs/:path", text: "このページを GitHub で編集" },
      },
    },
    "zh-tw": {
      label: "繁體中文",
      lang: "zh-TW",
      link: "/zh-tw/",
      themeConfig: {
        nav: [
          { text: "指南", link: "/zh-tw/" },
          { text: "GitHub", link: "https://github.com/illusions-lab/milkdown-plugin-vertical-writing" },
        ],
        sidebar: [
          { text: "簡介", link: "/zh-tw/" },
          { text: "開始使用", link: "/zh-tw/getting-started" },
          { text: "Writing modes", link: "/zh-tw/writing-modes" },
          { text: "API", link: "/zh-tw/api" },
        ],
        editLink: { pattern: "https://github.com/illusions-lab/milkdown-plugin-vertical-writing/edit/main/docs/:path", text: "在 GitHub 編輯此頁" },
      },
    },
  },
  themeConfig: {
    nav: [
      { text: "Guide", link: "/" },
      { text: "GitHub", link: "https://github.com/illusions-lab/milkdown-plugin-vertical-writing" },
    ],
    sidebar: [
      { text: "Introduction", link: "/" },
      { text: "Getting Started", link: "/getting-started" },
      { text: "Writing Modes", link: "/writing-modes" },
      { text: "API", link: "/api" },
      { text: "Contributing", link: "/contributing" },
    ],
    socialLinks: [{ icon: "github", link: "https://github.com/illusions-lab/milkdown-plugin-vertical-writing" }],
    footer: { message: "Released under the MIT License.", copyright: "Copyright © 2026 Iktahana" },
  },
});
