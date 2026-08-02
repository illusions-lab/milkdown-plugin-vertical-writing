import { defaultValueCtx, Editor, rootCtx } from '@milkdown/core'
import { commonmark } from '@milkdown/preset-commonmark'
import { nord } from '@milkdown/theme-nord'
import { setWritingMode, verticalWriting, type WritingMode } from '../src/index'
import markdown from './content.md?raw'
import '../src/style.css'
import './style.css'

const root = document.querySelector<HTMLElement>('#editor')
if (!root) throw new Error('Editor root not found')

const editor = Editor.make()
  .config((ctx) => {
    ctx.set(rootCtx, root)
    ctx.set(defaultValueCtx, markdown)
  })
  .config(nord)
  .use(commonmark)
  .use(verticalWriting({ mode: 'vertical-rl' }))

editor.create().then(() => {

const updateMode = (mode: WritingMode) => {
  setWritingMode(root, mode)
  document.querySelectorAll<HTMLButtonElement>('[data-mode]').forEach((button) => {
    button.dataset.active = String(button.dataset.mode === mode)
  })
}

document.querySelectorAll<HTMLButtonElement>('[data-mode]').forEach((button) => {
  button.addEventListener('click', () => updateMode(button.dataset.mode as WritingMode))
})

document.querySelector<HTMLInputElement>('#grid')?.addEventListener('change', (event) => {
  root.dataset.manuscriptGrid = String((event.target as HTMLInputElement).checked)
})

updateMode('vertical-rl')
})
