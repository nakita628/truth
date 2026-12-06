import { scope } from 'arktype'

const types = scope({
  C: 'string',
  B: [
    { 'c?': 'C' },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
  A: [
    { 'b?': 'B' },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
}).export()

export const A = types.A

export type A = typeof A.infer
