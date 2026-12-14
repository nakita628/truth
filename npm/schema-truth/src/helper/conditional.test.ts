import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../parser/index.js'
import { conditionalOutsideObject } from './conditional.js'

describe('conditionalOutsideObject', () => {
  it.concurrent.each<[JSONSchema]>([
    [{ type: 'string' }],
    [{ type: 'string', if: { maxLength: 1 } }],
    // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
    [{ type: 'string', then: { pattern: '^x$' } }],
    // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
    [{ if: { maxLength: 1 }, then: { pattern: '^x$' } }],
    // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
    [{ type: 'object', if: { required: ['a'] }, then: { required: ['b'] } }],
    // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
    [{ type: ['object', 'null'], if: { required: ['a'] }, then: { required: ['b'] } }],
    // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
    [{ type: 'string', properties: {}, if: { maxLength: 1 }, then: { pattern: '^x$' } }],
  ])('conditionalOutsideObject(%o) -> undefined', (schema) => {
    expect(conditionalOutsideObject(schema)).toBeUndefined()
  })

  it('takes the conditional off the node and reads bare branches with its type', () => {
    expect(
      conditionalOutsideObject({
        type: 'string',
        minLength: 1,
        if: { maxLength: 1 },
        // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
        then: { pattern: '^x$' },
        'x-if-message': 'short means x',
      }),
    ).toStrictEqual({
      rest: { type: 'string', minLength: 1 },
      condition: { type: 'string', maxLength: 1 },
      consequent: { type: 'string', pattern: '^x$' },
      alternative: undefined,
      thenMessage: 'short means x',
      elseMessage: 'short means x',
    })
  })

  it('leaves a branch as written when it names a type, a combinator or the node takes null', () => {
    expect(
      conditionalOutsideObject({
        type: 'integer',
        if: { type: 'number', minimum: 10 },
        // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
        then: { not: { const: 13 } },
        else: { maximum: 3 },
        'x-else-message': 'at most 3',
      }),
    ).toStrictEqual({
      rest: { type: 'integer' },
      condition: { type: 'number', minimum: 10 },
      consequent: { not: { const: 13 } },
      alternative: { type: 'integer', maximum: 3 },
      thenMessage: undefined,
      elseMessage: 'at most 3',
    })
    expect(
      conditionalOutsideObject({
        type: 'string',
        nullable: true,
        if: { maxLength: 1 },
        else: { minLength: 3 },
      }),
    ).toStrictEqual({
      rest: { type: 'string', nullable: true },
      condition: { maxLength: 1 },
      consequent: undefined,
      alternative: { minLength: 3 },
      thenMessage: undefined,
      elseMessage: undefined,
    })
  })
})
