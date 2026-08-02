import { cp, mkdir } from 'node:fs/promises'

await mkdir(new URL('../dist/', import.meta.url), { recursive: true })
await cp(new URL('../src/style.css', import.meta.url), new URL('../dist/style.css', import.meta.url))
