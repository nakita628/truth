import { type } from 'arktype'

export const Proto = type({
  ['__proto__']: type({ a: 'string' }),
  opts: [
    type({}).and(
      type('object').narrow(
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
          ctx.mustBe('an object'),
      ),
    ),
    '=',
    () => ({ ['__proto__']: { x: 1 } }),
  ],
})
  .narrow((data) => globalThis.Object.hasOwn(data, '__proto__'))
  .and(
    type('object').narrow(
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ),
  )

export type Proto = typeof Proto.infer
