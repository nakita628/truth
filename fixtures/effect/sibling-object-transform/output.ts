import { Schema, SchemaTransformation } from 'effect'

export const TransformedSchema = Schema.Union([
  Schema.Struct({
    ...Schema.Struct({ a: Schema.String }).fields,
    ...Schema.Struct({
      id: Schema.optionalKey(
        Schema.Union([
          Schema.BigInt,
          Schema.Number.check(Schema.isInt()),
          Schema.String.check(Schema.isPattern(/^-?\d+$/)),
        ])
          .pipe(
            Schema.decodeTo(
              Schema.BigInt,
              SchemaTransformation.transform({
                decode: (input) => globalThis.BigInt(input),
                encode: (output) => output,
              }),
            ),
          )
          .check(
            Schema.isBetweenBigInt({
              minimum: -9223372036854775808n,
              maximum: 9223372036854775807n,
            }),
          ),
      ),
    }).fields,
  }),
])

export type Transformed = typeof TransformedSchema.Type
