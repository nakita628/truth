import { scope } from 'arktype'

const $ = scope({
  A: [
    { 'a?': 'string' },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
  B: [
    {
      'list?': () => $.type(['A | B', '[]']).readonly(),
      'one?': () => $.type('A[]').brand('Ids').describe('ids'),
    },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
})

const types = $.export()

export const B = types.B

export type B = typeof B.infer
