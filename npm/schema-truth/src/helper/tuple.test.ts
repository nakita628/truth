import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../parser/index.js'
import { tupleShape } from './tuple.js'

const S: JSONSchema = { type: 'string' }
const I: JSONSchema = { type: 'integer' }
const B: JSONSchema = { type: 'boolean' }

describe('tupleShape', () => {
  it.each<[string, JSONSchema, Omit<ReturnType<typeof tupleShape>, 'prefix'>]>([
    [
      'every position may be left out and the rest is open',
      { prefixItems: [S, I] },
      { required: 0, rest: 'open', min: undefined, max: undefined },
    ],
    [
      'items holds the rest',
      { prefixItems: [S], items: B },
      { required: 0, rest: B, min: undefined, max: undefined },
    ],
    [
      'items: false closes it',
      { prefixItems: [S, I], items: false },
      { required: 0, rest: 'closed', min: undefined, max: undefined },
    ],
    [
      'unevaluatedItems holds the rest without items',
      { prefixItems: [S], unevaluatedItems: I },
      { required: 0, rest: I, min: undefined, max: undefined },
    ],
    [
      'items is read ahead of unevaluatedItems',
      { prefixItems: [S], items: true, unevaluatedItems: false },
      { required: 0, rest: 'open', min: undefined, max: undefined },
    ],
    [
      'minItems makes the leading positions required',
      { prefixItems: [S, I], minItems: 1 },
      { required: 1, rest: 'open', min: undefined, max: undefined },
    ],
    [
      'a maxItems no longer than the prefix closes it',
      { prefixItems: [S, I], minItems: 2, maxItems: 2 },
      { required: 2, rest: 'closed', min: undefined, max: undefined },
    ],
    [
      'sizes past the prefix are left to check',
      { prefixItems: [S], minItems: 2, maxItems: 3 },
      { required: 1, rest: 'open', min: 2, max: 3 },
    ],
    [
      'a maxItems shorter than the prefix is left to check',
      { prefixItems: [S, I], maxItems: 1 },
      { required: 0, rest: 'closed', min: undefined, max: 1 },
    ],
    [
      'a closed tuple needs no maxItems check at or past its length',
      { prefixItems: [S], items: false, maxItems: 5 },
      { required: 0, rest: 'closed', min: undefined, max: undefined },
    ],
  ])('%s', (_, schema, expected) => {
    expect(tupleShape(schema)).toStrictEqual({ prefix: schema.prefixItems, ...expected })
  })
})
