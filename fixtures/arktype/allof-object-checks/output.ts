import { type } from 'arktype'

export const Checked = type({
  'sized?': type(
    type({ 'b?': 'string' })
      .narrow((data, ctx) => globalThis.Object.keys(data).length >= 2 || ctx.mustBe('two keys'))
      .and(
        type('object').narrow(
          (data, ctx) =>
            (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
            ctx.mustBe('an object'),
        ),
      ),
  ).and(
    type({ 'c?': 'unknown' }).and(
      type('object').narrow(
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
          ctx.mustBe('an object'),
      ),
    ),
  ),
  'dependent?': type(
    type({ 'b?': 'string', 'c?': 'string' })
      .narrow((data) => !globalThis.Object.hasOwn(data, 'b') || globalThis.Object.hasOwn(data, 'c'))
      .and(
        type('object').narrow(
          (data, ctx) =>
            (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
            ctx.mustBe('an object'),
        ),
      ),
  ).and(
    type({ 'd?': 'unknown' }).and(
      type('object').narrow(
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
          ctx.mustBe('an object'),
      ),
    ),
  ),
}).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type Checked = typeof Checked.infer
