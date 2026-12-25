#!/usr/bin/env node
// Lints every workflow under .github/workflows with actionlint, the same checker as the Go
// binary, loaded from the `actionlint` npm package (a WebAssembly build). The npm package ships
// no executable, so this is the command `pnpm lint:actions` runs — on any machine with the
// dependencies installed, without a binary on PATH.
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { createLinter } from 'actionlint'

const WORKFLOWS = '.github/workflows'

// What GitHub has and the pinned actionlint does not know yet: the `concurrency.queue` key, and
// the hosted runners release.yml builds the Python wheels on. The findings are noise until it
// catches up. These are the `-ignore` patterns of the binary; the npm package reads no
// .github/actionlint.yml, so the runners cannot be declared there.
const IGNORED = [
  /unexpected key "queue" for "concurrency"/u,
  /label "(?:macos-15|macos-15-intel|ubuntu-24\.04-arm)" is unknown/u,
]

const lint = await createLinter()

const findings = readdirSync(WORKFLOWS)
  .filter((name) => name.endsWith('.yml') || name.endsWith('.yaml'))
  .toSorted()
  .flatMap((name) => {
    const file = join(WORKFLOWS, name)
    return lint(readFileSync(file, 'utf8'), file)
  })
  .filter((finding) => !IGNORED.some((pattern) => pattern.test(finding.message)))

for (const finding of findings) {
  console.error(
    `${finding.file}:${finding.line}:${finding.column}: ${finding.message} [${finding.kind}]`,
  )
}

if (findings.length > 0) {
  console.error(`\nactionlint: ${findings.length} problem(s) in ${WORKFLOWS}`)
  process.exit(1)
}
