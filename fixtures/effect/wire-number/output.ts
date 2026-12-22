import { Schema, SchemaTransformation } from 'effect'

export const QuerySchema = Schema.Struct({
  ratio: Schema.optionalKey(
    Schema.String.check(Schema.isPattern(/^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?$/)).pipe(
      Schema.decodeTo(
        Schema.Finite,
        SchemaTransformation.transform({
          decode: (input) => globalThis.Number(input),
          encode: (output) => globalThis.String(output),
        }),
      ),
    ),
  ),
  score: Schema.optionalKey(
    Schema.String.check(Schema.isPattern(/^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?$/))
      .pipe(
        Schema.decodeTo(
          Schema.Finite,
          SchemaTransformation.transform({
            decode: (input) => globalThis.Number(input),
            encode: (output) => globalThis.String(output),
          }),
        ),
      )
      .check(Schema.isGreaterThanOrEqualTo(1)),
  ),
  id: Schema.optionalKey(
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
      .check(Schema.isInt()),
  ),
  count: Schema.optionalKey(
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
      .check(Schema.isInt(), Schema.isLessThanOrEqualTo(9007199254740991)),
  ),
})

export type Query = typeof QuerySchema.Type
