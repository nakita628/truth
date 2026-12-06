import { type } from 'arktype'

export const KeyChecks = type({
  'counted?': type({})
    .narrow(
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    )
    .narrow((data) => Object.keys(data).length >= 2),
  'loose?': type({})
    .narrow(
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    )
    .narrow((data) => Object.keys(data).length <= 1),
  'dep?': type({})
    .narrow(
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    )
    .narrow((data) => !Object.hasOwn(data, 'a') || Object.hasOwn(data, 'b')),
  'open?': type({}).narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
  'strings?': type({})
    .narrow(
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    )
    .narrow((data) => Object.keys(data).length >= 1)
    .narrow((data) => Object.values(data).every((value) => type('string').allows(value))),
  'letters?': type({})
    .narrow(
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    )
    .narrow((data) =>
      Object.entries(data).every(
        ([key, value]) => !new RegExp('^\\p{L}+$', 'u').test(key) || type('string').allows(value),
      ),
    )
    .narrow((data) => Object.keys(data).every((key) => new RegExp('^\\p{L}+$', 'u').test(key))),
}).narrow(
  (data, ctx) =>
    (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
)

export type KeyChecks = typeof KeyChecks.infer
