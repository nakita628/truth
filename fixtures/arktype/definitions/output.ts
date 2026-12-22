import { scope } from 'arktype'

const types = scope({
  CSchema: 'string',
  BSchema: [
    { 'c?': 'CSchema' },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
  ASchema: [
    { 'b?': 'BSchema' },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
}).export()

export const ASchema = types.ASchema

export type A = typeof ASchema.infer
