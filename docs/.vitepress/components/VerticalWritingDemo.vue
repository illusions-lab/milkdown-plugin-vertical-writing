<script setup lang="ts">
import { defaultValueCtx, Editor, rootCtx } from '@milkdown/core'
import { commonmark } from '@milkdown/preset-commonmark'
import { nord } from '@milkdown/theme-nord'
import {
  changeLineLength,
  changeWritingMode,
  verticalWriting,
  type WritingMode,
} from '@illusions-lab/milkdown-plugin-vertical-writing'
import '@illusions-lab/milkdown-plugin-vertical-writing/style.css'
import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'

type Locale = 'en' | 'ja' | 'zh-tw'

const props = withDefaults(defineProps<{ locale?: Locale }>(), { locale: 'en' })
const mount = ref<HTMLElement>()
const editor = shallowRef<Editor>()
const mode = ref<WritingMode>('vertical-rl')
const lineLength = ref<number | null>(30)
const error = ref<string>()

const labels = computed(() => ({
  en: {
    title: 'Try it',
    mode: 'Writing mode',
    lineLength: 'Line length',
    unlimited: 'Unlimited',
    characters: 'full-width characters',
    loading: 'Loading editor…',
  },
  ja: {
    title: '試す',
    mode: 'Writing mode',
    lineLength: '行長',
    unlimited: '無制限',
    characters: '全角文字',
    loading: 'エディターを読み込み中…',
  },
  'zh-tw': {
    title: '立即體驗',
    mode: 'Writing mode',
    lineLength: '行長',
    unlimited: '不限制',
    characters: '個全形字元',
    loading: '正在載入編輯器…',
  },
}[props.locale]))

const markdown = `# 鏡地獄
### 江戸川乱歩

「珍らしい話とおっしゃるのですか、それではこんな話はどうでしょう」

　ある時、五、六人の者が、怖い話や、珍奇な話を、次々と語り合っていた時、友だちのＫは最後にこんなふうにはじめた。ほんとうにあったことか、Ｋの作り話なのか、その後、尋ねてみたこともないので、私にはわからぬけれど、いろいろ不思議な物語を聞かされたあとだったのと、ちょうどその日の天候が春の終りに近い頃ころの、いやにドンヨリと曇った日で、空気が、まるで深い水の底のように重おもしく淀よどんで、話すものも、聞くものも、なんとなく気ちがいめいた気分になっていたからでもあったのか、その話は、異様に私の心をうったのである。`

const setMode = (nextMode: WritingMode) => {
  editor.value?.action(changeWritingMode(nextMode))
  mode.value = nextMode
}

const setLineLength = (nextLineLength: number | null) => {
  editor.value?.action(changeLineLength(nextLineLength))
  lineLength.value = nextLineLength
}

onMounted(async () => {
  if (!mount.value) return

  try {
    const instance = Editor.make()
      .config((ctx) => {
        ctx.set(rootCtx, mount.value!)
        ctx.set(defaultValueCtx, markdown)
      })
      .config(nord)
      .use(commonmark)
      .use(verticalWriting({ mode: mode.value, lineLength: lineLength.value }))

    await instance.create()
    editor.value = instance
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : String(cause)
  }
})

onBeforeUnmount(() => {
  void editor.value?.destroy()
})
</script>

<template>
  <section class="vertical-writing-demo">
    <div class="controls">
      <strong>{{ labels.title }}</strong>
      <label>
        {{ labels.mode }}
        <select :value="mode" @change="setMode(($event.target as HTMLSelectElement).value as WritingMode)">
          <option value="horizontal-tb">horizontal-tb</option>
          <option value="vertical-rl">vertical-rl</option>
          <option value="vertical-lr">vertical-lr</option>
        </select>
      </label>
      <label>
        {{ labels.lineLength }}
        <select :value="lineLength === null ? 'null' : String(lineLength)" @change="setLineLength(($event.target as HTMLSelectElement).value === 'null' ? null : Number(($event.target as HTMLSelectElement).value))">
          <option value="null">{{ labels.unlimited }}</option>
          <option value="20">20</option>
          <option value="30">30</option>
          <option value="40">40</option>
        </select>
        <span v-if="lineLength !== null">{{ labels.characters }}</span>
      </label>
    </div>
    <p v-if="error" class="error">{{ error }}</p>
    <div ref="mount" class="editor-mount">
      <p v-if="!error && !editor">{{ labels.loading }}</p>
    </div>
  </section>
</template>

<style scoped>
.vertical-writing-demo {
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  margin: 24px 0;
  overflow: hidden;
}

.controls {
  align-items: center;
  background: var(--vp-c-bg-soft);
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding: 12px 16px;
}

label {
  align-items: center;
  display: flex;
  gap: 6px;
}

select {
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  border-radius: 4px;
  color: var(--vp-c-text-1);
  padding: 4px 6px;
}

.editor-mount {
  min-block-size: 360px;
  padding: 16px;
}

.editor-mount :deep(.milkdown) {
  margin: 0;
}

.error {
  color: var(--vp-c-danger-1);
  padding: 0 16px;
}
</style>
