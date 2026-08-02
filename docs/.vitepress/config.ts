import { defineConfig } from "vitepress";

export default defineConfig({
  lang: "en-US",
  title: "Milkdown Vertical Writing",
  description: "Vertical writing support for Milkdown",
  base: "/milkdown-plugin-vertical-writing/",
  cleanUrls: true,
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
