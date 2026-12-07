import { type } from 'arktype'

export const PatternBag = type({})
  .narrow((data) =>
    ((re0) =>
      Object.entries(data).every(([key, value]) => !re0.test(key) || type('string').allows(value)))(
      new RegExp('^S:'),
    ),
  )
  .narrow((data) =>
    ((re0) =>
      Object.entries(data).every(
        ([key, value]) => !re0.test(key) || type('number.integer').allows(value),
      ))(new RegExp('^I:')),
  )
  .and(
    type('object').narrow(
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ),
  )

export type PatternBag = typeof PatternBag.infer
