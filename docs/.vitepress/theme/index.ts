import DefaultTheme from 'vitepress/theme'
import { defineAsyncComponent } from 'vue'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    if (!import.meta.env.SSR) {
      app.component(
        'VerticalWritingDemo',
        defineAsyncComponent(() => import('../components/VerticalWritingDemo.vue')),
      )
    }
  },
}
