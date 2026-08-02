import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const root = resolve(new URL('..', import.meta.url).pathname)
const packageName = '@illusions-lab/milkdown-plugin-vertical-writing'
const requiredFiles = new Set([
  'LICENSE',
  'README.md',
  'dist/index.d.ts',
  'dist/index.js',
  'dist/style.css',
  'package.json',
])

execFileSync('npm', ['run', 'build'], { cwd: root, stdio: 'inherit' })

const pack = JSON.parse(execFileSync('npm', ['pack', '--json', '--ignore-scripts'], {
  cwd: root,
  encoding: 'utf8',
}))[0]
const tarball = join(root, pack.filename)
const packagedFiles = new Set(pack.files.map(({ path }) => path))

try {
  for (const file of requiredFiles) {
    assert(packagedFiles.has(file), `npm tarball is missing ${file}`)
  }

  const consumer = mkdtempSync(join(tmpdir(), 'milkdown-vertical-writing-package-'))
  try {
    execFileSync('npm', ['install', '--ignore-scripts', '--no-package-lock', tarball], {
      cwd: consumer,
      stdio: 'inherit',
    })
    execFileSync(process.execPath, [
      '--input-type=module',
      '--eval',
      `const pkg = await import('${packageName}');
       if (typeof pkg.verticalWriting !== 'function' || typeof pkg.changeWritingMode !== 'function') {
         throw new Error('Published entry point does not expose the public API')
       }`,
    ], { cwd: consumer, stdio: 'inherit' })
  } finally {
    rmSync(consumer, { force: true, recursive: true })
  }
} finally {
  rmSync(tarball, { force: true })
}

console.log('Package tarball contains the public artifacts and imports as a consumer dependency.')
