import { Effect, Schema } from 'effect'

export const DefaultedSchema = Schema.Unknown.check(
  Schema.makeFilter((input) =>
    Schema.is(
      Schema.toEncoded(
        Schema.Union([
          Schema.String,
          Schema.Number,
          Schema.Boolean,
          Schema.Null,
          Schema.Array(Schema.Unknown),
          Schema.BigInt,
          Schema.StructWithRest(Schema.Struct({ b: Schema.optionalKey(Schema.String) }), [
            Schema.Record(Schema.String, Schema.Unknown),
          ]),
        ]),
      ),
    )(input),
  ),
).pipe(
  Schema.decodeTo(
    Schema.Union([
      Schema.Struct({ a: Schema.String.pipe(Schema.withDecodingDefault(Effect.succeed('z'))) }),
      Schema.String,
    ]),
  ),
)

export type Defaulted = typeof DefaultedSchema.Type
