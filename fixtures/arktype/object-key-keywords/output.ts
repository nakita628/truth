import { type } from 'arktype'

export const KeyChecksSchema = type({
  'counted?': type({})
    .narrow((data) => globalThis.Object.keys(data).length >= 2)
    .and(
      type('object').narrow(
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
          ctx.mustBe('an object'),
      ),
    ),
  'loose?': type({})
    .narrow((data) => globalThis.Object.keys(data).length <= 1)
    .and(
      type('object').narrow(
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
          ctx.mustBe('an object'),
      ),
    ),
  'dep?': type({})
    .narrow((data) => !globalThis.Object.hasOwn(data, 'a') || globalThis.Object.hasOwn(data, 'b'))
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
    .narrow((data) => globalThis.Object.keys(data).length >= 1)
    .narrow((data) => globalThis.Object.values(data).every((value) => type('string').allows(value)))
    .and(
      type('object').narrow(
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
          ctx.mustBe('an object'),
      ),
    ),
  'letters?': type({})
    .narrow((data) =>
      (($re0: globalThis.RegExp | undefined) =>
        globalThis.Object.entries(data).every(
          ([key, value]) =>
            !($re0 ??= new globalThis.RegExp('^\\p{L}+$', 'u')).test(key) ||
            type('string').allows(value),
        ))(undefined),
    )
    .narrow((data) =>
      (($re0: globalThis.RegExp | undefined) =>
        globalThis.Object.keys(data).every((key) =>
          ($re0 ??= new globalThis.RegExp('^\\p{L}+$', 'u')).test(key),
        ))(undefined),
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

export type KeyChecks = typeof KeyChecksSchema.infer
