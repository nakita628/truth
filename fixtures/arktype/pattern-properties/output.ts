import { type } from 'arktype'

export const PatternBagSchema = type({})
  .narrow((data) =>
    (($re0: globalThis.RegExp | undefined) =>
      globalThis.Object.entries(data).every(
        ([key, value]) =>
          !($re0 ??= new globalThis.RegExp('^S:')).test(key) || type('string').allows(value),
      ))(undefined),
  )
  .narrow((data) =>
    (($re0: globalThis.RegExp | undefined) =>
      globalThis.Object.entries(data).every(
        ([key, value]) =>
          !($re0 ??= new globalThis.RegExp('^I:')).test(key) ||
          type('number.integer').allows(value),
      ))(undefined),
  )
  .and(
    type('object').narrow(
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ),
  )

export type PatternBag = typeof PatternBagSchema.infer
