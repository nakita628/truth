import { type } from 'arktype'

export const ProtoSchema = type({
  ['__proto__']: type({ a: 'string' }),
  'opts?': type({}).and(
    type('object').narrow(
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ),
  ),
})
  .narrow((data) => globalThis.Object.hasOwn(data, '__proto__'))
  .and(
    type('object').narrow(
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ),
  )

export type Proto = typeof ProtoSchema.infer
