import { appendFileSync, readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'

const root = resolve(new URL('..', import.meta.url).pathname)
const manifestPath = resolve(root, 'package.json')
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
const base = process.env.RELEASE_BASE_SHA

if (!base) throw new Error('RELEASE_BASE_SHA is required')

const changedFiles = execFileSync('git', ['diff', '--name-only', `${base}...HEAD`], {
  cwd: root,
  encoding: 'utf8',
}).trim().split('\n').filter(Boolean)

const publishableChange = changedFiles.some((file) =>
  file === 'package.json'
  || file === 'package-lock.json'
  || file === 'README.md'
  || file === 'LICENSE'
  || file === 'tsup.config.ts'
  || file.startsWith('src/')
  || file.startsWith('scripts/')
  || file === '.github/workflows/release.yml',
)

const output = (name, value) => {
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `${name}=${value}\n`)
}

const releaseAlreadyTagged = execFileSync('git', [
  'tag',
  '--points-at',
  'HEAD',
  '--list',
  `${manifest.name}@*`,
], { cwd: root, encoding: 'utf8' }).trim()

if (releaseAlreadyTagged) {
  output('should_publish', 'false')
  console.log(`Current commit is already released as ${releaseAlreadyTagged}.`)
  process.exit(0)
}

if (!publishableChange) {
  output('should_publish', 'false')
  console.log('No package-affecting changes since the release baseline.')
  process.exit(0)
}

const [major, minor, patch] = manifest.version.split('.')
if (![major, minor, patch].every((part) => /^\d+$/.test(part))) {
  throw new Error(`${manifest.name} must use a stable X.Y.Z release baseline`)
}

const tagPrefix = `${manifest.name}@${major}.${minor}.`
const tags = execFileSync('git', ['tag', '--list', `${tagPrefix}*`], { cwd: root, encoding: 'utf8' })
  .trim()
  .split('\n')
  .filter(Boolean)
  .map((tag) => tag.slice(tagPrefix.length))
  .filter((value) => /^\d+$/.test(value))
  .map(Number)

let publishedPatch = 0
try {
  const version = execFileSync('npm', ['view', manifest.name, 'version'], {
    cwd: root,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  }).trim()
  const published = version.split('.')
  if (published[0] === major && published[1] === minor && /^\d+$/.test(published[2])) {
    publishedPatch = Number(published[2])
  }
} catch {
  // No publication yet is the expected state for the first stable release.
}

const version = `${major}.${minor}.${Math.max(Number(patch), publishedPatch, ...tags, 0) + 1}`
manifest.version = version
writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`)
output('should_publish', 'true')
output('version', version)
console.log(`Prepared ${manifest.name}@${version}`)
