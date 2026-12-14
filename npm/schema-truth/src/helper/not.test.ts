import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../parser/index.js'
import { soleKeyword, valueListLiteral } from './not.js'

describe('valueListLiteral', () => {
  it.concurrent.each<[readonly unknown[], boolean, string]>([
    [[1, 2], false, '[1,2]'],
    [[1, 2], true, '[1n,2n]'],
    [[1e21, 1.5, 'a'], true, '[1000000000000000000000n,1.5,"a"]'],
  ])('valueListLiteral(%o, %o) -> %s', (values, bigint, expected) => {
    expect(valueListLiteral(values, bigint)).toBe(expected)
  })
})

describe('soleKeyword', () => {
  it.concurrent.each<[JSONSchema, string | undefined]>([
    [{ type: 'string' }, 'type'],
    [{ type: 'string', description: 'text', title: 'T' }, 'type'],
    [{ const: 1, 'x-error-message': 'one' }, 'const'],
    [{ type: 'string', maxLength: 1 }, undefined],
    [{ type: 'string', enum: ['a'] }, undefined],
    [{}, undefined],
  ])('soleKeyword(%o) -> %s', (schema, expected) => {
    expect(soleKeyword(schema)).toBe(expected)
  })
})
