import { type } from 'arktype'

export const TaggedSchema = type({ name: 'string' })
  .narrow((data) =>
    (($re0: globalThis.RegExp | undefined) =>
      globalThis.Object.entries(data).every(
        ([key, value]) =>
          !($re0 ??= new globalThis.RegExp('^x-')).test(key) || type('string').allows(value),
      ))(undefined),
  )
  .narrow((data) =>
    (($re0: globalThis.RegExp | undefined) =>
      globalThis.Object.entries(data).every(
        ([key, value]) =>
          ['name'].includes(key) ||
          ($re0 ??= new globalThis.RegExp('^x-')).test(key) ||
          type('number.integer').allows(value),
      ))(undefined),
  )
  .and(
    type('object').narrow(
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ),
  )

export type Tagged = typeof TaggedSchema.infer
