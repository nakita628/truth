import { Schema } from 'effect'

export const ShadowedSchema = Schema.Struct({
  typed: Schema.optionalKey(
    Schema.StructWithRest(Schema.Struct({ a: Schema.optionalKey(Schema.String) }), [
      Schema.Record(Schema.String, Schema.Unknown),
    ]).check(
      Schema.makeFilter((input) =>
        globalThis.Object.entries(input).every(
          ([key, value]) =>
            ['a'].includes(key) || Schema.is(Schema.toEncoded(Schema.String))(value),
        ),
      ),
    ),
  ),
  open: Schema.optionalKey(
    Schema.StructWithRest(Schema.Struct({ a: Schema.optionalKey(Schema.String) }), [
      Schema.Record(Schema.String, Schema.Unknown),
    ]),
  ),
})

export type Shadowed = typeof ShadowedSchema.Type
