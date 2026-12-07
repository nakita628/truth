import { type } from 'arktype'

export const KeyChecks = type({
  'counted?': type({})
    .narrow((data) => Object.keys(data).length >= 2)
    .and(
      type('object').narrow(
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
          ctx.mustBe('an object'),
      ),
    ),
  'loose?': type({})
    .narrow((data) => Object.keys(data).length <= 1)
    .and(
      type('object').narrow(
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
          ctx.mustBe('an object'),
      ),
    ),
  'dep?': type({})
    .narrow((data) => !Object.hasOwn(data, 'a') || Object.hasOwn(data, 'b'))
    .and(
      type('object').narrow(
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
          ctx.mustBe('an object'),
      ),
    ),
  'open?': type({}).and(
    type('object').narrow(
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ),
  ),
  'strings?': type({})
    .narrow((data) => Object.keys(data).length >= 1)
    .narrow((data) => Object.values(data).every((value) => type('string').allows(value)))
    .and(
      type('object').narrow(
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
          ctx.mustBe('an object'),
      ),
    ),
  'letters?': type({})
    .narrow((data) =>
      ((__re0: RegExp | undefined) =>
        Object.entries(data).every(
          ([key, value]) =>
            !(__re0 ??= new RegExp('^\\p{L}+$', 'u')).test(key) || type('string').allows(value),
        ))(undefined),
    )
    .narrow((data) =>
      ((__re0: RegExp | undefined) =>
        Object.keys(data).every((key) => (__re0 ??= new RegExp('^\\p{L}+$', 'u')).test(key)))(
        undefined,
      ),
    )
    .and(
      type('object').narrow(
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
          ctx.mustBe('an object'),
      ),
    ),
}).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type KeyChecks = typeof KeyChecks.infer
