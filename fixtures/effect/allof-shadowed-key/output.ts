import { Schema } from 'effect'

export const ShadowedSchema = Schema.Struct({
  merged: Schema.optionalKey(
    Schema.Struct({
      ...Schema.Struct({ b: Schema.optionalKey(Schema.String) }).fields,
      ...Schema.Struct({ b: Schema.optionalKey(Schema.Unknown) }).fields,
    }).check(
      Schema.makeFilter((input) =>
        Schema.is(
          Schema.StructWithRest(Schema.Struct({ b: Schema.optionalKey(Schema.String) }), [
            Schema.Record(Schema.String, Schema.Unknown),
          ]),
        )(input),
      ),
    ),
  ),
  beside: Schema.optionalKey(
    Schema.StructWithRest(
      Schema.Struct({
        ...Schema.Struct({ b: Schema.optionalKey(Schema.String) }).fields,
        ...Schema.Struct({ b: Schema.optionalKey(Schema.Unknown) }).fields,
      }),
      [Schema.Record(Schema.String, Schema.Unknown)],
    ).check(
      Schema.makeFilter((input) =>
        Schema.is(
          Schema.StructWithRest(Schema.Struct({ b: Schema.optionalKey(Schema.String) }), [
            Schema.Record(Schema.String, Schema.Unknown),
          ]),
        )(input),
      ),
    ),
  ),
})

export type Shadowed = typeof ShadowedSchema.Type
