import { type } from 'arktype'

export const Schema = type({ 'children?': 'Schema[]' }).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type Schema = typeof Schema.infer
