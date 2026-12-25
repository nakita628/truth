# GitHub Actions

Two linters run over these files, both inside `pnpm lint`, the same task the `Lint the
repository` job in `test.yml` runs, so a finding fails locally before it fails CI:

| Tool                                              | Catches                                                                                                   | Where                                                                                      |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| [actionlint](https://github.com/rhysd/actionlint) | invalid keys, broken `${{ }}` expressions, bad `needs` / `steps` references                               | `lint/actionlint.mjs`, the `actionlint` npm package (a WebAssembly build of the Go binary) |
| [zizmor](https://docs.zizmor.sh/)                 | unpinned actions, credential persistence, over-broad permissions, missing concurrency, dangerous triggers | `lint/zizmor.mjs`, the version it pins, through `uvx` (or `pipx`, which the runners have)  |

```bash
pnpm lint:actions   # both; zizmor needs uv (or pipx) installed, and fails rather than skips without it
```

With `GH_TOKEN` set, zizmor also runs its online audits; CI passes the job's read-only token.
shellcheck inside actionlint only runs where the binary is installed, so quote shell variables
regardless (below).

## What the linters expect here

zizmor runs with `persona: pedantic`, its strictest setting, and the repository is clean
at that level. Keep it that way:

- **Every `uses:` is pinned to a full commit SHA** with the tag as a trailing comment
  (`actions/checkout@fbc6f39… # v5`). Renovate's `config:best-practices` keeps the pins
  and the comments current, so never downgrade one back to a tag.
- **`permissions: {}` at the top of every workflow**, and the narrowest set each job
  actually needs on the job itself. An elevated permission carries a **trailing comment
  on its own line** saying what uses it — `contents: write # gh release create writes…`.
  A comment on the line above does not count.
- **Every job has a `name:`, a `timeout-minutes:` and a workflow-level `concurrency:`
  group.** Test cancels superseded runs; the publish chain never cancels a run in
  progress and keeps every waiting one (`queue: max`). A job that calls a reusable
  workflow takes no `timeout-minutes:`; the jobs it calls carry their own.
- **A local reusable workflow is called as `./.github/workflows/<file>`** with
  `# zizmor: ignore[self-repository]`: the `$/` form zizmor asks for is one actionlint
  rejects for a reusable workflow.
- **`persist-credentials: false` on every checkout.** Nothing here pushes with the
  checkout credentials: `release` tags and releases over the API with an explicit
  `GH_TOKEN`, and the two jobs that only talk to that API check nothing out at all.
- **Quote shell variables** — `>> "$GITHUB_OUTPUT"`, not `>> $GITHUB_OUTPUT`. shellcheck
  runs inside actionlint on the runner even though it is absent locally.
- **`${{ vars.* }}` is rejected outright.** `.github/actionlint.yml` declares
  `config-variables: []`, so a configuration variable has to be added to that list before
  it can be used — which is what turns a typo into an error instead of an empty string.
- Bumping actionlint means changing **both** `ACTIONLINT_VERSION` and `ACTIONLINT_SHA256`
  in `test.yml`, from the release page. `.github/actionlint-matcher.json` is the official
  problem matcher and only needs replacing when actionlint changes its output format.

## The release chain

`Test` → `release`, wired with `workflow_run` so an npm release can only come from a commit
whose tests already passed. zizmor flags `workflow_run` as a dangerous trigger by design;
`release.yml` is listed in `.github/zizmor.yml` with the reason it is safe here (empty
top-level permissions, an `if` on `conclusion == 'success'` and `event == 'push'` on every
job that runs for it, or on the `test` job's success in a run started on main, and the publish
and release checkouts pinned to the commit Test passed on). Suppress a finding there, with a reason,
never by widening a rule away.

Nobody approves or merges the release. `merge` merges the Version Packages pull request
with the workflow's token, and GitHub starts no workflow for what that token does except a
`workflow_dispatch`: the merge starts no Test run, and a Test run the token started would
not start `release` when it ended. So `merge` ends with `gh workflow run release.yml --ref
main`, and a run started that way calls `test.yml` (`workflow_call`) in its `test` job before
`publish`. `queue: max` on the concurrency group, a key newer than actionlint's schema (which
`lint/actionlint.mjs` ignores), keeps a run that queues up behind it from cancelling the one
waiting to publish.

`release.yml` is eight jobs, each with only the permissions it needs. The last three are the
Python package's:

| Job              | Does                                                                                                                                                                                                                                                                                                                                     | Permissions                                                                  |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `version`        | `changesets/action`: opens or updates the Version Packages pull request while changesets are pending                                                                                                                                                                                                                                     | `contents: write`, `pull-requests: write`                                    |
| `merge`          | runs nothing but `gh`: reports the checks `main` requires on that pull request (only the Actions bot's own, from `changeset-release/main` in this repository, and only when it changes changesets, versions and changelogs alone), merges it and starts `release` on `main`, so the npm code `version` runs never holds `actions: write` | `actions: write`, `checks: write`, `contents: write`, `pull-requests: write` |
| `test`           | only in a run started on `main`: `test.yml`, on the commit about to be published                                                                                                                                                                                                                                                         | `contents: read`                                                             |
| `publish`        | lists the public packages whose version npm lacks, builds them with Bazel and `pnpm -r publish`es them with provenance, from the `release` environment                                                                                                                                                                                   | `contents: read`, `id-token: write`                                          |
| `github-release` | for each package `publish` released, `gh release create <name>@<version>` on that commit with its CHANGELOG section                                                                                                                                                                                                                      | `contents: write`                                                            |
| `plan-pypi`      | only for a push to `main` that changes `Cargo.toml`, or in a run started on `main`: asks PyPI whether it has the version in `Cargo.toml`                                                                                                                                                                                                 | `contents: read`                                                             |
| `wheels`         | builds a wheel per platform, installs each one its runner can run and writes every Pydantic fixture again with it, and builds the sdist                                                                                                                                                                                                  | `contents: read`                                                             |
| `publish-pypi`   | uploads them through PyPI trusted publishing, from the `pypi` environment; it checks nothing out                                                                                                                                                                                                                                         | `id-token: write`                                                            |

`test` is skipped after an ordinary Test run, so `publish` and `github-release` state their
own `!cancelled()` condition: left to the default `success()`, they would be skipped with it.

The Python package does not go through `workflow_run`. The pull request that bumps its version
has passed Test, so its jobs start with the merge instead of waiting for Test on `main` to say
the same again, and what they add is the one check Test cannot make: that the wheels work.

`wheels` builds with [maturin-action](https://github.com/PyO3/maturin-action), not with Bazel: a
Linux wheel has to be built against an old glibc, in the manylinux container, and macOS and
Windows on their own runners. Intel Macs (`macos-15-intel`) build both macOS wheels, and the one
for Apple silicon is not tried, because they cannot run it: a job for an Apple silicon runner
(`macos-15`, `macos-latest`) starts at once or waits until GitHub cancels it after 15 minutes, and
that held back the first release. `publish-pypi` waits for every platform, so one that fails holds
the release back, and nothing is on PyPI by halves. The Python package gets no tag and no GitHub
release: `schema-truth@<version>` is the npm package's.

The `main: required checks` ruleset requires `Lint the repository`, `Build, type-check and
test` and `Check the pull request title` before a pull request merges. No workflow runs on the
Version Packages pull request, and the Actions token cannot be on a ruleset's bypass list, so
`merge` creates those three check runs on its head commit itself (`REQUIRED_CHECKS` in
`release.yml`; a check added to the ruleset is added there). It does so only after verifying
that the pull request changes nothing but `.changeset/*.md` and each package's `package.json`
and `CHANGELOG.md`; otherwise the job fails and the pull request waits for a person.

A registry or API query that _fails_ stops the run rather than being read as "not published
yet" or "no release yet". Everything else is idempotent: `publish` skips versions already on
npm, `github-release` skips releases that exist and `publish-pypi` skips files already on PyPI,
so re-running the workflow, or starting it on `main` by hand, is safe. The repository settings
the chain relies on are listed under Repository settings in `README.md`.

## Branch cleanup

`delete-closed-branch.yml` deletes the head branch of a pull request closed without being
merged; "Automatically delete head branches" covers merged ones. It sweeps the branches once a
day (and on `workflow_dispatch`) instead of running when a pull request closes:
`pull_request_target` is blocked on public repositories by GitHub's default Actions policy, and
`pull_request` does not run for a pull request with merge conflicts (#638). It checks nothing
out, and leaves alone a fork's branch, the default branch, a protected branch, a branch an open
pull request uses, a branch no pull request was opened from and a branch pushed to after the
close. Do not move it back to `pull_request_target`: that takes an Actions policy that lets
the event run, a write token handed to a run a pull request starts.
