import { Schema, SchemaTransformation } from 'effect'

export const QuerySchema = Schema.Struct({
  count: Schema.optionalKey(
    Schema.Union([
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
        .check(Schema.isInt(), Schema.isGreaterThanOrEqualTo(1)),
    ]).check(
      Schema.makeFilter(
        (input) => (typeof input !== 'number' && typeof input !== 'bigint') || input <= 5,
      ),
    ),
  ),
  rank: Schema.optionalKey(
    Schema.Union([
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
        .check(Schema.isInt(), Schema.isGreaterThanOrEqualTo(1)),
      Schema.String.check(
        Schema.isPattern(/^(?:true|1|yes|on|y|enabled|false|0|no|off|n|disabled)$/i),
      ).pipe(
        Schema.decodeTo(
          Schema.Boolean,
          SchemaTransformation.transform({
            decode: (input) => /^(?:true|1|yes|on|y|enabled)$/i.test(input),
            encode: (output) => (output ? 'true' : 'false'),
          }),
        ),
      ),
    ]).check(
      Schema.makeFilter(
        (input) => (typeof input !== 'number' && typeof input !== 'bigint') || input <= 5,
        { message: 'five at most' },
      ),
    ),
  ),
  code: Schema.optionalKey(
    Schema.Union([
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
      Schema.String,
    ]).check(
      Schema.makeFilter(
        (input) => typeof input !== 'string' || globalThis.Array.from(input).length <= 3,
      ),
    ),
  ),
  level: Schema.optionalKey(
    Schema.Union([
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
      Schema.String,
    ]).check(
      Schema.makeFilter(
        (input) => (typeof input !== 'number' && typeof input !== 'bigint') || input <= 5,
      ),
    ),
  ),
})

export type Query = typeof QuerySchema.Type
