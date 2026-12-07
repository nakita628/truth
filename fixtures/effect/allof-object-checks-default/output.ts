import { Effect, Schema } from 'effect'

export const Defaulted = Schema.Unknown.check(
  Schema.makeFilter((input) =>
    Schema.is(
      Schema.toEncoded(
        Schema.StructWithRest(Schema.Struct({}), [
          Schema.Record(Schema.String, Schema.Unknown),
        ]).check(Schema.makeFilter((input) => globalThis.Object.keys(input).length <= 1)),
      ),
    )(input),
  ),
).pipe(
  Schema.decodeTo(
    Schema.StructWithRest(
      Schema.Struct({
        ...Schema.Struct({ b: Schema.optionalKey(Schema.Unknown) }).fields,
        ...Schema.Struct({ c: Schema.String.pipe(Schema.withDecodingDefault(Effect.succeed('d'))) })
          .fields,
      }),
      [Schema.Record(Schema.String, Schema.Unknown)],
    ),
  ),
)

export type Defaulted = typeof Defaulted.Type
