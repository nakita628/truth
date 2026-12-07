import { type } from 'arktype'

export const Tagged = type({ name: 'string' })
  .narrow((data) =>
    ((re0) =>
      Object.entries(data).every(([key, value]) => !re0.test(key) || type('string').allows(value)))(
      new RegExp('^x-'),
    ),
  )
  .narrow((data) =>
    ((re0) =>
      Object.entries(data).every(
        ([key, value]) =>
          ['name'].includes(key) || re0.test(key) || type('number.integer').allows(value),
      ))(new RegExp('^x-')),
  )
  .and(
    type('object').narrow(
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ),
  )

export type Tagged = typeof Tagged.infer
