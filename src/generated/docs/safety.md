---
title: "Safety"
group: "Security"
order: 310
source: "README.md"
---
Klyro assumes your machine and every session on it are yours.
What it guards against is a session that follows instructions injected through content from your tracker or code host, such as a ticket, a review comment or a dependency's code.

- **Workers run in a sandbox.**
  The AI runtime's sandbox (in Claude Code, Seatbelt on macOS and bubblewrap on Linux) lets a worker's commands write only its worktree, the temp folder and the package managers' caches, and reach only the code host and the package registries.
- **Credentials stay out of reach.**
  Deny rules cover SSH, cloud and code host credentials, Klyro's config, decisions and passkeys.
  A few named commands, such as `klyro worker push`, run outside the sandbox with their own sign-in, so the model never sees a token.
  On macOS a worker on Codex, a preview, starts only when a check finds the GitHub sign-in in the Keychain out of its reach; the check has limits, and has passed on a real Codex once, on one Mac ([Let a worker run on Codex](/docs/runtimes/codex/#let-a-worker-run-on-it)).
- **A guard on every session.**
  Hooks refuse merges, approvals, force-pushes, pushes to the default branch, hand-set commit statuses, downloads piped into a shell, and printing the code host's token.
- **Only the clerk merges,** and only what is green, approved by someone other than its author, and settled.
  With `requireSignature` on, a merge needs your passkey-signed answer.
- **`klyro doctor` checks your branch protection.**
  It names each repo whose default branch does not require a pull request, an approval and a status check, or lets admins bypass them.
  To keep a bypass on purpose, press Keep the bypass in System > Health, or run `klyro config set github.acceptedBypass '["owner/repo"]'`.

The full threat model is in [SPEC.md](https://github.com/klyro-sh/klyro/blob/main/SPEC.md#threat-model).
[docs/security/threat-model.md](/docs/security/threat-model/) lists each attack path with its defence and the gaps still open, [docs/security/evidence.md](/docs/security/evidence/) links each defence to the test or setting that proves it, and [SECURITY.md](/docs/report-a-vulnerability/) says how to report a vulnerability.
