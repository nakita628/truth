import { Schema } from 'effect'

export const Astral = Schema.Struct({
  text: Schema.optionalKey(Schema.String.check(Schema.isPattern(/^[😀-😂]+$/u))),
  keys: Schema.optionalKey(
    Schema.StructWithRest(Schema.Struct({}), [Schema.Record(Schema.String, Schema.Unknown)]).check(
      Schema.makeFilter((input) =>
        ((re) => Object.keys(input).every((key) => re.test(key)))(new RegExp('^[😀-😂]+$', 'u')),
      ),
    ),
  ),
})

export type Astral = typeof Astral.Type
