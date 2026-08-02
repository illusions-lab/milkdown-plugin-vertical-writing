import { execFileSync } from 'node:child_process'
import { readFileSync, rmSync } from 'node:fs'
import { resolve } from 'node:path'

const root = resolve(new URL('..', import.meta.url).pathname)
const manifest = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'))
const tag = `${manifest.name}@${manifest.version}`

let published = true
try {
  execFileSync('npm', ['view', `${manifest.name}@${manifest.version}`, 'version'], {
    cwd: root,
    stdio: 'ignore',
  })
} catch {
  published = false
}

execFileSync('npm', ['run', 'build'], { cwd: root, stdio: 'inherit' })

const [{ filename }] = JSON.parse(execFileSync('npm', ['pack', '--json', '--ignore-scripts'], {
  cwd: root,
  encoding: 'utf8',
}))

try {
  if (!published) {
    execFileSync('npm', ['publish', filename, '--access', 'public'], {
      cwd: root,
      stdio: 'inherit',
    })
  }

  try {
    execFileSync('git', ['rev-parse', '--verify', '--quiet', `refs/tags/${tag}`], { cwd: root, stdio: 'ignore' })
  } catch {
    execFileSync('git', ['tag', tag], { cwd: root })
    execFileSync('git', ['push', 'origin', tag], { cwd: root, stdio: 'inherit' })
  }

  try {
    execFileSync('gh', ['release', 'view', tag], { cwd: root, stdio: 'ignore' })
  } catch {
    execFileSync('gh', ['release', 'create', tag, filename, '--title', tag, '--generate-notes'], {
      cwd: root,
      stdio: 'inherit',
    })
  }
} finally {
  rmSync(resolve(root, filename), { force: true })
}
