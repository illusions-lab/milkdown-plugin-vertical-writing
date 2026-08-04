# Reviewing Milkdown updates

Dependabot opens a weekly pull request containing all available `@milkdown/*`
updates, including major releases. When a replacement pull request is opened,
the repository automation runs after CI (with a daily fallback) and closes
older open Milkdown update pull requests so there is only one current proposal
to review.

For the routine update pull request:

1. Read the generated Milkdown update summary. It shows every direct package
   version change, highlights major updates, and embeds the relevant upstream
   changelog sections. Also scan the package-lock diff for packages outside
   `@milkdown/*`.
2. Wait for every required check. The locked dependency set runs the full test
   suite and Chromium, Firefox, and WebKit; the minimum compatible and latest
   7.x sets run the API, package, and Chromium contracts.
3. If every check passes and the diff is expected, approve the pull request and
   squash merge it. Major updates normally require source, peer-range, test, or
   documentation changes on the same branch before approval. If a check fails,
   fix the same branch or close the update.

Merging to `main` triggers the existing release workflow. It publishes the next
patch only when the merged commit contains package-affecting changes.

Copilot code review or the cloud agent may be requested manually when useful,
but it is not a merge gate because GitHub Copilot Automations are unavailable
for public repositories.
