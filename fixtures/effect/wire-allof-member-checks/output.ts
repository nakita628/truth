import { Schema, SchemaTransformation } from 'effect'

export const QuerySchema = Schema.StructWithRest(
  Schema.Struct({
    ...Schema.Struct({
      b: Schema.optionalKey(
        Schema.String.check(Schema.isPattern(/^-?(?:0|[1-9]\d*)$/))
          .pipe(
            Schema.decodeTo(
              Schema.Finite,
              SchemaTransformation.transform({
                decode: (input) => globalThis.Number(input),
                encode: (output) => globalThis.String(output),
              }),
            ),
          )
          .check(Schema.isInt(), Schema.isGreaterThanOrEqualTo(0)),
      ),
    }).fields,
    ...Schema.Struct({
      b: Schema.optionalKey(
        Schema.String.check(Schema.isPattern(/^-?(?:0|[1-9]\d*)$/))
          .pipe(
            Schema.decodeTo(
              Schema.Finite,
              SchemaTransformation.transform({
                decode: (input) => globalThis.Number(input),
                encode: (output) => globalThis.String(output),
              }),
            ),
          )
          .check(Schema.isInt(), Schema.isLessThanOrEqualTo(5)),
      ),
    }).fields,
    ...Schema.Struct({
      b: Schema.optionalKey(
        Schema.String.check(Schema.isPattern(/^-?(?:0|[1-9]\d*)$/))
          .pipe(
            Schema.decodeTo(
              Schema.Finite,
              SchemaTransformation.transform({
                decode: (input) => globalThis.Number(input),
                encode: (output) => globalThis.String(output),
              }),
            ),
          )
          .check(Schema.isInt(), Schema.isGreaterThanOrEqualTo(0))
          .check(
            Schema.makeFilter((input) =>
              Schema.is(
                Schema.String.check(Schema.isPattern(/^-?(?:0|[1-9]\d*)$/))
                  .pipe(
                    Schema.decodeTo(
                      Schema.Finite,
                      SchemaTransformation.transform({
                        decode: (input) => globalThis.Number(input),
                        encode: (output) => globalThis.String(output),
                      }),
                    ),
                  )
                  .check(Schema.isInt(), Schema.isLessThanOrEqualTo(5)),
              )(input),
            ),
          ),
      ),
    }).fields,
  }),
  [Schema.Record(Schema.String, Schema.Unknown)],
).check(Schema.makeFilter((input) => globalThis.Object.keys(input).length >= 1))

export type Query = typeof QuerySchema.Type
