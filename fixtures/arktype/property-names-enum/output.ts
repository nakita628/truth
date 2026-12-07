import { type } from 'arktype'

export const Schema = type({
  'none?': type({ 'a?': 'string' })
    .narrow((data) => globalThis.Object.keys(data).length === 0)
    .and(
      type('object').narrow(
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
          ctx.mustBe('an object'),
      ),
    ),
  'mixed?': type({ 'a?': 'string' })
    .narrow((data) => globalThis.Object.keys(data).every((key) => ['a'].includes(key)))
    .and(
      type('object').narrow(
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
          ctx.mustBe('an object'),
      ),
    ),
  'record?': type({ '[string]': 'string' })
    .narrow((data) => globalThis.Object.keys(data).length === 0)
    .and(
      type('object').narrow(
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
          ctx.mustBe('an object'),
      ),
    ),
  'bare?': type({})
    .narrow((data) => globalThis.Object.keys(data).length === 0)
    .and(
      type('object').narrow(
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
          ctx.mustBe('an object'),
      ),
    ),
  'pattern?': type({})
    .narrow((data) =>
      ((re) => globalThis.Object.keys(data).every((key) => re.test(key)))(
        new globalThis.RegExp('^a'),
      ),
    )
    .and(
      type('object').narrow(
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
          ctx.mustBe('an object'),
      ),
    ),
  'open?': type({})
    .narrow((data) =>
      ((re) => globalThis.Object.keys(data).every((key) => re.test(key)))(
        new globalThis.RegExp('^a'),
      ),
    )
    .and(
      type('object').narrow(
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
          ctx.mustBe('an object'),
      ),
    ),
  'both?': type({})
    .narrow(
      (data) =>
        ((re) => globalThis.Object.keys(data).every((key) => re.test(key)))(
          new globalThis.RegExp('^[a-z]+$'),
        ) && globalThis.Object.keys(data).every((key) => ['a', 'B'].includes(key)),
    )
    .and(
      type('object').narrow(
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
          ctx.mustBe('an object'),
      ),
    ),
  'closed?': type({})
    .narrow((data) => globalThis.Object.keys(data).length === 0)
    .and(
      type('object').narrow(
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
          ctx.mustBe('an object'),
      ),
    ),
  'single?': type({})
    .narrow((data) => globalThis.Object.keys(data).every((key) => ['a'].includes(key)))
    .and(
      type('object').narrow(
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
          ctx.mustBe('an object'),
      ),
    ),
  'letters?': type({})
    .narrow((data) =>
      ((re) => globalThis.Object.keys(data).every((key) => re.test(key)))(
        new globalThis.RegExp('^\\p{L}+$', 'u'),
      ),
    )
    .and(
      type('object').narrow(
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
          ctx.mustBe('an object'),
      ),
    ),
  'short?': type({})
    .narrow(
      (data) =>
        globalThis.Object.keys(data).every((key) => globalThis.Array.from(key).length >= 1) &&
        globalThis.Object.keys(data).every((key) => globalThis.Array.from(key).length <= 2),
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

export type Schema = typeof Schema.infer
