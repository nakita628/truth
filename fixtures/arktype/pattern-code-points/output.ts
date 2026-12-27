import { type } from 'arktype'

export const GlyphSchema = type({
  'one?': type('string').and(/^.$/u),
  'few?': type('string').and(/^.{1,3}$/u),
  'other?': type('string').and(/^[^a]$/u),
  'solid?': type('string').and(/^\S$/u),
  'names?': type({})
    .narrow((data) =>
      ((re) => globalThis.Object.keys(data).every((key) => re.test(key)))(
        new globalThis.RegExp('^.$', 'u'),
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
            !($re0 ??= new globalThis.RegExp('^.$', 'u')).test(key) || type('string').allows(value),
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

export type Glyph = typeof GlyphSchema.infer
