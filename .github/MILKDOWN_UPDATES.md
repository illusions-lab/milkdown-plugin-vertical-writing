# Reviewing Milkdown updates

Dependabot opens at most one weekly pull request containing all available
Milkdown 7.x minor and patch updates. Milkdown major releases are excluded and
must be evaluated separately.

For the routine update pull request:

1. Read Dependabot's release notes and scan the package-lock diff for packages
   outside `@milkdown/*`.
2. Wait for every required check. The locked dependency set runs the full test
   suite and Chromium, Firefox, and WebKit; the minimum compatible and latest
   7.x sets run the API, package, and Chromium contracts.
3. If every check passes and the diff is expected, approve the pull request and
   squash merge it. If a check fails, fix the same branch or close the update.

Merging to `main` triggers the existing release workflow. It publishes the next
patch only when the merged commit contains package-affecting changes.

Copilot code review or the cloud agent may be requested manually when useful,
but it is not a merge gate because GitHub Copilot Automations are unavailable
for public repositories.
