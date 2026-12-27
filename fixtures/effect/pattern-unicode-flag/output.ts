import { Schema } from 'effect'

export const PatternSchema = Schema.Struct({
  word: Schema.optionalKey(Schema.String.check(Schema.isPattern(/^(pay|details)$/i))),
  phone: Schema.optionalKey(Schema.String.check(Schema.isPattern(/^\d{3}\-\d{4}$/))),
  snake: Schema.optionalKey(Schema.String.check(Schema.isPattern(/^[a-z]+\_[a-z]+$/))),
  mail: Schema.optionalKey(Schema.String.check(Schema.isPattern(/^\w+\@\w+$/))),
  brace: Schema.optionalKey(Schema.String.check(Schema.isPattern(/^{a}$/))),
  square: Schema.optionalKey(Schema.String.check(Schema.isPattern(/^a]$/))),
  headers: Schema.optionalKey(
    Schema.StructWithRest(Schema.Struct({}), [Schema.Record(Schema.String, Schema.Unknown)]).check(
      Schema.makeFilter((input) =>
        ((re) => globalThis.Object.keys(input).every((key) => re.test(key)))(
          new globalThis.RegExp('^x-', 'i'),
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
              !($re0 ??= new globalThis.RegExp('^x\\_')).test(key) ||
              Schema.is(Schema.toEncoded(Schema.String))(value),
          ))(undefined),
      ),
    ),
  ),
})

export type Pattern = typeof PatternSchema.Type
