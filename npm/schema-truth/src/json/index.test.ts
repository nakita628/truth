import { describe, expect, it } from 'vite-plus/test'

import { runGenerator, runGeneratorError } from '../testing/index.js'
import { parseJson } from './index.js'

describe('parseJson', () => {
  it('parses an object', async () => {
    await expect(runGenerator(parseJson('{"a":1}'))).resolves.toStrictEqual({ a: 1 })
  })

  it('fails on invalid JSON', async () => {
    const error = await runGeneratorError(parseJson('{'))
    expect(error.message).toBe(
      "Expected property name or '}' in JSON at position 1 (line 1 column 2)",
    )
  })
})
