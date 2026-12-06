import { type } from 'arktype'

export const Inherited = type({ constructor: 'unknown', toString: 'unknown' })
  .narrow((data) => Object.hasOwn(data, 'toString') && Object.hasOwn(data, 'constructor'))
  .and(
    type('object').narrow(
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ),
  )

export type Inherited = typeof Inherited.infer
