import { type } from 'arktype'

export const FallbacksSchema = type({
  'tags?': type('string[]')
    .narrow((data: unknown[], ctx) => data.length >= 1 || ctx.mustBe('bad tags'))
    .narrow((data: unknown[], ctx) => data.length <= 2 || ctx.mustBe('too many tags'))
    .narrow(
      (data: unknown[], ctx) =>
        new globalThis.Set(data).size === data.length || ctx.mustBe('bad tags'),
    )
    .describe('bad tags'),
  'name?': type('string')
    .narrow((data, ctx) => globalThis.Array.from(data).length >= 2 || ctx.mustBe('bad name'))
    .describe('bad name'),
  'code?': type('string').narrow(
    (data, ctx) =>
      globalThis.Array.from(data).length >= 2 ||
      ctx.reject({
        code: 'minLength',
        rule: 2,
        actual: globalThis.String(globalThis.Array.from(data).length),
      }),
  ),
}).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type Fallbacks = typeof FallbacksSchema.infer
