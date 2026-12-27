import * as v from 'valibot'

export const GlyphSchema = v.object({
  one: v.exactOptional(v.pipe(v.string(), v.regex(/^.$/u))),
  few: v.exactOptional(v.pipe(v.string(), v.regex(/^.{1,3}$/u))),
  other: v.exactOptional(v.pipe(v.string(), v.regex(/^[^a]$/u))),
  solid: v.exactOptional(v.pipe(v.string(), v.regex(/^\S$/u))),
  names: v.exactOptional(
    v.pipe(
      v.looseObject({}),
      v.check((input) =>
        ((re) => globalThis.Object.keys(input).every((key) => re.test(key)))(
          new globalThis.RegExp('^.$', 'u'),
        ),
      ),
    ),
  ),
  fields: v.exactOptional(
    v.pipe(
      v.record(v.string(), v.unknown()),
      v.check((input) =>
        (($re0: globalThis.RegExp | undefined) =>
          globalThis.Object.entries(input).every(
            ([key, value]) =>
              !($re0 ??= new globalThis.RegExp('^.$', 'u')).test(key) ||
              v.safeParse(v.string(), value).success,
          ))(undefined),
      ),
    ),
  ),
})

export type Glyph = v.InferOutput<typeof GlyphSchema>
