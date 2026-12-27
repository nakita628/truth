import { scope } from 'arktype'

const types = scope({
  Schema: [
    { 'children?': 'Schema[]' },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
}).export()

export const Schema = types.Schema

export type Schema = typeof Schema.infer
