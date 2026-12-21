import { describe, expect, it } from 'vite-plus/test'

import { runGenerator, runGeneratorError } from '../testing/index.js'
import { fmt } from './index.js'

describe('fmt', () => {
  it('formats TypeScript code', async () => {
    await expect(runGenerator(fmt('const x=1'))).resolves.toBe('const x = 1\n')
  })

  it('formats with default options (no semi, single quote)', async () => {
    await expect(runGenerator(fmt('const x = "hello";'))).resolves.toBe("const x = 'hello'\n")
  })

  it('formats multi-line code', async () => {
    await expect(runGenerator(fmt('const a=1\nconst b=2'))).resolves.toBe(
      'const a = 1\nconst b = 2\n',
    )
  })

  it('fails in the error channel for invalid code', async () => {
    const error = await runGeneratorError(fmt('const x = {'))
    expect(error.message).toBe('Expected `}` but found `EOF`')
  })

  it('formats with default printWidth (no wrap at 100)', async () => {
    await expect(runGenerator(fmt('const obj = { aaaa: 1, bbbb: 2, cccc: 3 }'))).resolves.toBe(
      'const obj = { aaaa: 1, bbbb: 2, cccc: 3 }\n',
    )
  })
})

// Every option reaches oxfmt through one argument, so one option and the empty object are
// enough to show it arrives; the options themselves are oxfmt's to test.
describe('fmt with a config', () => {
  it('formats with the option the config gives', async () => {
    await expect(runGenerator(fmt("const x = 'hello'", { semi: true }))).resolves.toBe(
      "const x = 'hello';\n",
    )
  })

  // A caller usually sets one option. Losing the merge with the defaults would turn the
  // single quotes and the missing semicolons of every generated file back with it.
  it('keeps the other defaults beside the option the config gives', async () => {
    await expect(
      runGenerator(
        fmt('const pair = ["aaaaaaaaaa", "bbbbbbbbbb", "cccccccccc"];', { printWidth: 30 }),
      ),
    ).resolves.toBe("const pair = [\n  'aaaaaaaaaa',\n  'bbbbbbbbbb',\n  'cccccccccc',\n]\n")
  })

  it('formats with the defaults for an empty config', async () => {
    await expect(runGenerator(fmt('const x = "hello";', {}))).resolves.toBe("const x = 'hello'\n")
  })
})
