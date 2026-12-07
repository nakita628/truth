import { type } from 'arktype'

export const Tagged = type({ name: 'string' })
  .narrow((data) =>
    ((__re0: RegExp | undefined) =>
      Object.entries(data).every(
        ([key, value]) => !(__re0 ??= new RegExp('^x-')).test(key) || type('string').allows(value),
      ))(undefined),
  )
  .narrow((data) =>
    ((__re0: RegExp | undefined) =>
      Object.entries(data).every(
        ([key, value]) =>
          ['name'].includes(key) ||
          (__re0 ??= new RegExp('^x-')).test(key) ||
          type('number.integer').allows(value),
      ))(undefined),
  )
  .and(
    type('object').narrow(
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ),
  )

export type Tagged = typeof Tagged.infer
