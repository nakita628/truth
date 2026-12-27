import { Schema } from 'effect'

export const GlyphSchema = Schema.Struct({
  one: Schema.optionalKey(Schema.String.check(Schema.isPattern(/^.$/u))),
  few: Schema.optionalKey(Schema.String.check(Schema.isPattern(/^.{1,3}$/u))),
  other: Schema.optionalKey(Schema.String.check(Schema.isPattern(/^[^a]$/u))),
  solid: Schema.optionalKey(Schema.String.check(Schema.isPattern(/^\S$/u))),
  names: Schema.optionalKey(
    Schema.StructWithRest(Schema.Struct({}), [Schema.Record(Schema.String, Schema.Unknown)]).check(
      Schema.makeFilter((input) =>
        ((re) => globalThis.Object.keys(input).every((key) => re.test(key)))(
          new globalThis.RegExp('^.$', 'u'),
        ),
      ),
    ),
  ),
  fields: Schema.optionalKey(
    Schema.Record(Schema.String, Schema.Unknown).check(
      Schema.makeFilter((input) =>
        (($re0: globalThis.RegExp | undefined) =>
          globalThis.Object.entries(input).every(
            ([key, value]) =>
              !($re0 ??= new globalThis.RegExp('^.$', 'u')).test(key) ||
              Schema.is(Schema.toEncoded(Schema.String))(value),
          ))(undefined),
      ),
    ),
  ),
})

export type Glyph = typeof GlyphSchema.Type
