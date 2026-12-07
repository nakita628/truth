import { type } from 'arktype'

export const Closed = type({
  'own?': type({ a: 'string' }).and(
    type('object').narrow(
      (data, ctx) =>
        globalThis.Object.keys(data).every((key) => ['a'].includes(key)) ||
        ctx.mustBe('no extra keys'),
    ),
  ),
  'fallback?': type({ a: 'string' }).and(
    type('object').narrow(
      (data, ctx) =>
        globalThis.Object.keys(data).every((key) => ['a'].includes(key)) ||
        ctx.mustBe('a bad object'),
    ),
  ),
  'described?': type({ 'a?': 'string' })
    .and(
      type('object').narrow(
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
          ctx.mustBe('an object'),
      ),
    )
    .describe('an object with a'),
  'requiredExtra?': type({ a: 'string', b: 'unknown' }).and(
    type('object').narrow((data) =>
      globalThis.Object.keys(data).every((key) => ['a'].includes(key)),
    ),
  ),
}).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type Closed = typeof Closed.infer
