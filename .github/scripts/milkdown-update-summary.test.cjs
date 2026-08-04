const assert = require('node:assert/strict')
const test = require('node:test')

const run = require('./milkdown-update-summary.cjs')
const {
  changelogExcerpt,
  directMilkdownVersions,
  milkdownPath,
  renderSummary,
} = run

const lockfile = (versions) => ({
  packages: {
    '': {
      devDependencies: Object.fromEntries(
        Object.keys(versions).map((name) => [name, '^0.0.0']),
      ),
    },
    ...Object.fromEntries(
      Object.entries(versions).map(([name, version]) => [
        `node_modules/${name}`,
        { version },
      ]),
    ),
  },
})

const fileResponse = (content) => ({
  data: {
    type: 'file',
    encoding: 'base64',
    content: Buffer.from(content).toString('base64'),
  },
})

test('finds direct Milkdown package versions and their upstream changelog paths', () => {
  const versions = directMilkdownVersions(lockfile({
    '@milkdown/core': '7.21.3',
    '@milkdown/preset-commonmark': '7.21.3',
  }))

  assert.deepEqual([...versions], [
    ['@milkdown/core', '7.21.3'],
    ['@milkdown/preset-commonmark', '7.21.3'],
  ])
  assert.equal(milkdownPath('@milkdown/core'), 'packages/core/CHANGELOG.md')
  assert.equal(
    milkdownPath('@milkdown/preset-commonmark'),
    'packages/plugins/preset-commonmark/CHANGELOG.md',
  )
})

test('extracts only changelog sections newer than the installed version', () => {
  const markdown = [
    '# @milkdown/core',
    '',
    '## 8.0.0',
    '',
    'Breaking change.',
    '',
    '## 7.22.0',
    '',
    'Intermediate change.',
    '',
    '## 7.21.3',
    '',
    'Already installed.',
  ].join('\n')

  const excerpt = changelogExcerpt(markdown, '7.21.3', '8.0.0')
  assert.match(excerpt, /Breaking change/)
  assert.match(excerpt, /Intermediate change/)
  assert.doesNotMatch(excerpt, /Already installed/)
})

test('renders version links, a major warning, and embedded upstream notes', async () => {
  const github = {
    rest: {
      repos: {
        getContent: async () => fileResponse([
          '# @milkdown/core',
          '',
          '## 8.0.0',
          '',
          'Migration is required.',
          '',
          '## 7.21.3',
        ].join('\n')),
      },
    },
  }

  const body = await renderSummary({
    github,
    baseLock: lockfile({ '@milkdown/core': '7.21.3' }),
    headLock: lockfile({ '@milkdown/core': '8.0.0' }),
  })

  assert.match(body, /Major update detected/)
  assert.match(body, /`7\.21\.3` → `8\.0\.0`/)
  assert.match(body, /Migration is required/)
  assert.match(body, /compare\/v7\.21\.3\.\.\.v8\.0\.0/)
})

test('maintains the newest summary and closes all older matching Dependabot PRs', async () => {
  const updates = []
  const createdComments = []
  const baseLock = JSON.stringify(lockfile({ '@milkdown/core': '7.21.3' }))
  const headLock = JSON.stringify(lockfile({ '@milkdown/core': '8.0.0' }))

  const listComments = Symbol('listComments')
  const listPulls = Symbol('listPulls')
  const github = {
    rest: {
      repos: {
        getContent: async ({ owner, ref }) => {
          if (owner === 'Milkdown') {
            return fileResponse('# @milkdown/core\n\n## 8.0.0\n\nMajor.\n\n## 7.21.3')
          }
          return fileResponse(ref === 'base-sha' ? baseLock : headLock)
        },
      },
      issues: {
        listComments,
        updateComment: async (input) => updates.push(['comment', input]),
        createComment: async (input) => createdComments.push(input),
      },
      pulls: {
        list: listPulls,
        update: async (input) => updates.push(['pull', input]),
      },
    },
    paginate: async (method) => {
      if (method === listComments) {
        return [{ id: 99, user: { login: 'github-actions[bot]' }, body: '<!-- milkdown-update-summary --> old' }]
      }
      if (method === listPulls) {
        return [
          {
            number: 10,
            created_at: '2026-01-01T00:00:00Z',
            user: { login: 'dependabot[bot]' },
            labels: [{ name: 'milkdown-update' }],
          },
          {
            number: 20,
            created_at: '2026-02-01T00:00:00Z',
            user: { login: 'dependabot[bot]' },
            labels: [{ name: 'milkdown-update' }],
            base: { sha: 'old-base-sha' },
            head: { sha: 'old-head-sha' },
          },
          {
            number: 30,
            created_at: '2026-03-01T00:00:00Z',
            user: { login: 'dependabot[bot]' },
            labels: [{ name: 'milkdown-update' }],
            base: { sha: 'base-sha' },
            head: { sha: 'head-sha' },
          },
          {
            number: 40,
            created_at: '2026-04-01T00:00:00Z',
            user: { login: 'someone-else' },
            labels: [{ name: 'milkdown-update' }],
          },
        ]
      }
      throw new Error('Unexpected pagination method')
    },
  }

  await run({
    github,
    context: {
      repo: { owner: 'illusions-lab', repo: 'milkdown-plugin-vertical-writing' },
      payload: {},
    },
    core: { notice: () => {} },
  })

  assert.equal(updates.filter(([kind]) => kind === 'comment').length, 1)
  assert.deepEqual(
    updates.filter(([kind]) => kind === 'pull').map(([, input]) => input.pull_number),
    [20, 10],
  )
  assert.deepEqual(createdComments.map((comment) => comment.issue_number), [20, 10])
})

test('does nothing when no matching update PR is open', async () => {
  let contentReads = 0
  const listPulls = Symbol('listPulls')
  await run({
    github: {
      rest: {
        pulls: { list: listPulls },
        repos: { getContent: async () => { contentReads += 1 } },
      },
      paginate: async () => [],
    },
    context: { repo: { owner: 'illusions-lab', repo: 'milkdown-plugin-vertical-writing' } },
    core: { notice: () => {} },
  })
  assert.equal(contentReads, 0)
})
