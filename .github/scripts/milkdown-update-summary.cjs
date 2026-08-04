const COMMENT_MARKER = '<!-- milkdown-update-summary -->'
const COMMENT_LIMIT = 60_000
const CHANGELOG_LIMIT = 14_000

const milkdownPath = (packageName) => {
  const name = packageName.replace('@milkdown/', '')
  return ['core', 'ctx'].includes(name)
    ? `packages/${name}/CHANGELOG.md`
    : `packages/plugins/${name}/CHANGELOG.md`
}

const directMilkdownVersions = (lockfile) => {
  const root = lockfile.packages?.[''] ?? {}
  const declared = {
    ...(root.dependencies ?? {}),
    ...(root.devDependencies ?? {}),
    ...(root.peerDependencies ?? {}),
  }

  return new Map(Object.keys(declared)
    .filter((name) => name.startsWith('@milkdown/'))
    .sort()
    .map((name) => [name, lockfile.packages?.[`node_modules/${name}`]?.version ?? null]))
}

const versionMajor = (version) => Number.parseInt(version?.match(/^(\d+)/)?.[1] ?? '', 10)

const changelogExcerpt = (markdown, previousVersion, nextVersion) => {
  const heading = (version) => new RegExp(`^## ${version.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`, 'm')
  const start = markdown.search(heading(nextVersion))
  if (start < 0) return null

  const remainder = markdown.slice(start)
  const previous = remainder.search(heading(previousVersion))
  const excerpt = (previous > 0 ? remainder.slice(0, previous) : remainder).trim()
  if (excerpt.length <= CHANGELOG_LIMIT) return excerpt
  return `${excerpt.slice(0, CHANGELOG_LIMIT)}\n\n_Excerpt truncated; use the full changelog link below._`
}

const readRepositoryFile = async (github, owner, repo, filePath, ref) => {
  const response = await github.rest.repos.getContent({ owner, repo, path: filePath, ref })
  if (Array.isArray(response.data) || response.data.type !== 'file') {
    throw new Error(`${filePath} at ${ref} is not a file`)
  }
  return Buffer.from(response.data.content, response.data.encoding).toString('utf8')
}

const renderSummary = async ({ github, baseLock, headLock }) => {
  const before = directMilkdownVersions(baseLock)
  const after = directMilkdownVersions(headLock)
  const changes = [...new Set([...before.keys(), ...after.keys()])]
    .sort()
    .map((name) => ({ name, before: before.get(name), after: after.get(name) }))
    .filter((change) => change.before !== change.after)

  const majorChanges = changes.filter((change) =>
    change.before && change.after && versionMajor(change.before) !== versionMajor(change.after))

  const lines = [
    COMMENT_MARKER,
    '## Milkdown update summary',
    '',
    '_Automatically refreshed from the pull request lockfiles and the upstream Milkdown changelog._',
    '',
  ]

  if (majorChanges.length > 0) {
    lines.push(
      `> [!WARNING]`,
      `> Major update detected in ${majorChanges.map((change) => `\`${change.name}\``).join(', ')}. Review migration requirements, peer ranges, source, tests, and documentation before approval.`,
      '',
    )
  }

  if (changes.length === 0) {
    lines.push('No direct `@milkdown/*` version change was found in `package-lock.json`.')
    return lines.join('\n')
  }

  lines.push('| Package | Version | Upstream |', '| --- | --- | --- |')
  for (const change of changes) {
    const filePath = milkdownPath(change.name)
    const tag = change.after ? `v${change.after}` : 'main'
    const changelog = `https://github.com/Milkdown/milkdown/blob/${tag}/${filePath}`
    const compare = change.before && change.after
      ? `https://github.com/Milkdown/milkdown/compare/v${change.before}...v${change.after}`
      : 'https://github.com/Milkdown/milkdown/releases'
    lines.push(`| \`${change.name}\` | \`${change.before ?? 'not installed'}\` → \`${change.after ?? 'removed'}\` | [changelog](${changelog}) · [compare](${compare}) |`)
  }

  const ranges = new Map()
  for (const change of changes.filter((change) => change.before && change.after)) {
    const key = `${change.before}...${change.after}`
    const group = ranges.get(key) ?? []
    group.push(change)
    ranges.set(key, group)
  }

  for (const group of ranges.values()) {
    const representative = group.find((change) => change.name === '@milkdown/core') ?? group[0]
    const filePath = milkdownPath(representative.name)
    let excerpt = null
    try {
      const markdown = await readRepositoryFile(
        github,
        'Milkdown',
        'milkdown',
        filePath,
        `v${representative.after}`,
      )
      excerpt = changelogExcerpt(markdown, representative.before, representative.after)
    } catch {
      // A release can briefly precede its changelog tag becoming available.
    }

    lines.push('', `<details${majorChanges.some((change) => group.includes(change)) ? ' open' : ''}>`)
    lines.push(`<summary>Changelog ${representative.before} → ${representative.after} (${group.map((change) => change.name).join(', ')})</summary>`, '')
    lines.push(excerpt ?? '_The tagged changelog was unavailable; use the changelog and compare links above._')
    lines.push('', '</details>')
  }

  const body = lines.join('\n')
  return body.length <= COMMENT_LIMIT
    ? body
    : `${body.slice(0, COMMENT_LIMIT)}\n\n_Summary truncated at the GitHub comment limit._`
}

const run = async ({ github, context, core }) => {
  const { owner, repo } = context.repo
  const openPulls = await github.paginate(github.rest.pulls.list, {
    owner,
    repo,
    state: 'open',
    base: 'main',
    per_page: 100,
  })
  const milkdownPulls = openPulls
    .filter((candidate) =>
      candidate.user?.login === 'dependabot[bot]' &&
      candidate.labels.some((label) => label.name === 'milkdown-update'))
    .sort((left, right) => new Date(right.created_at) - new Date(left.created_at))

  const [pr, ...superseded] = milkdownPulls
  if (!pr) {
    core.notice('No open Dependabot Milkdown update PR needs maintenance')
    return
  }

  const [baseText, headText] = await Promise.all([
    readRepositoryFile(github, owner, repo, 'package-lock.json', pr.base.sha),
    readRepositoryFile(github, owner, repo, 'package-lock.json', pr.head.sha),
  ])
  const body = await renderSummary({
    github,
    baseLock: JSON.parse(baseText),
    headLock: JSON.parse(headText),
  })

  const comments = await github.paginate(github.rest.issues.listComments, {
    owner,
    repo,
    issue_number: pr.number,
    per_page: 100,
  })
  const existing = comments.find((comment) =>
    comment.user?.login === 'github-actions[bot]' && comment.body?.includes(COMMENT_MARKER))
  if (existing) {
    await github.rest.issues.updateComment({ owner, repo, comment_id: existing.id, body })
  } else {
    await github.rest.issues.createComment({ owner, repo, issue_number: pr.number, body })
  }

  for (const older of superseded) {
    await github.rest.issues.createComment({
      owner,
      repo,
      issue_number: older.number,
      body: `Superseded by #${pr.number}, which contains the newer grouped Milkdown update.`,
    })
    await github.rest.pulls.update({ owner, repo, pull_number: older.number, state: 'closed' })
    core.notice(`Closed superseded Milkdown update PR #${older.number}`)
  }

  core.notice(`Updated Milkdown changelog summary on PR #${pr.number}`)
}

module.exports = run
module.exports.changelogExcerpt = changelogExcerpt
module.exports.directMilkdownVersions = directMilkdownVersions
module.exports.milkdownPath = milkdownPath
module.exports.renderSummary = renderSummary
