import { type } from 'arktype'

export const PatternSchema = type({
  'word?': type('string').and(/^(pay|details)$/i),
  'phone?': type('string').and(/^\d{3}\-\d{4}$/),
  'snake?': type('string').and(/^[a-z]+\_[a-z]+$/),
  'mail?': type('string').and(/^\w+\@\w+$/),
  'brace?': type('string').and(/^{a}$/),
  'square?': type('string').and(/^a]$/),
  'headers?': type({})
    .narrow((data) =>
      ((re) => globalThis.Object.keys(data).every((key) => re.test(key)))(
        new globalThis.RegExp('^x-', 'i'),
      ),
    )
    .and(
      type('object').narrow(
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
          ctx.mustBe('an object'),
      ),
    ),
  'fields?': type({})
    .narrow((data) =>
      (($re0: globalThis.RegExp | undefined) =>
        globalThis.Object.entries(data).every(
          ([key, value]) =>
            !($re0 ??= new globalThis.RegExp('^x\\_')).test(key) || type('string').allows(value),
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

export type Pattern = typeof PatternSchema.infer
