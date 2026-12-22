import { type } from 'arktype'

export const InheritedSchema = type({ constructor: 'unknown', toString: 'unknown' })
  .narrow(
    (data) =>
      globalThis.Object.hasOwn(data, 'toString') && globalThis.Object.hasOwn(data, 'constructor'),
  )
  .and(
    type('object').narrow(
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ),
  )

export type Inherited = typeof InheritedSchema.infer
