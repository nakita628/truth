import { Schema, SchemaTransformation } from 'effect'

export const SearchSchema = Schema.StructWithRest(
  Schema.Struct({
    page: Schema.optionalKey(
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
    sort: Schema.optionalKey(Schema.String),
  }),
  [Schema.Record(Schema.String, Schema.Unknown)],
)
  .check(
    Schema.makeFilter(
      (input) =>
        !Schema.is(
          Schema.Struct({
            page: Schema.String.check(
              Schema.isPattern(/^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?$/),
            )
              .pipe(
                Schema.decodeTo(
                  Schema.Finite,
                  SchemaTransformation.transform({
                    decode: (input) => globalThis.Number(input),
                    encode: (output) => globalThis.String(output),
                  }),
                ),
              )
              .check(Schema.isGreaterThanOrEqualTo(2)),
          }),
        )(input) ||
        Schema.is(
          Schema.Unknown.check(
            Schema.makeFilter(
              (input) =>
                typeof input !== 'object' ||
                input === null ||
                globalThis.Array.isArray(input) ||
                Schema.is(
                  Schema.StructWithRest(Schema.Struct({}), [
                    Schema.Record(Schema.String, Schema.Unknown),
                  ]).check(
                    Schema.makeFilter((input) =>
                      ['sort'].every((key) => globalThis.Object.hasOwn(input, key)),
                    ),
                  ),
                )(input),
            ),
          ),
        )(input),
    ),
  )
  .check(
    Schema.makeFilter(
      (input) =>
        !Schema.is(
          Schema.Unknown.check(
            Schema.makeFilter(
              (input) =>
                typeof input !== 'object' ||
                input === null ||
                globalThis.Array.isArray(input) ||
                Schema.is(
                  Schema.StructWithRest(Schema.Struct({}), [
                    Schema.Record(Schema.String, Schema.Unknown),
                  ]).check(
                    Schema.makeFilter((input) =>
                      ['cursor', 'page'].every((key) => globalThis.Object.hasOwn(input, key)),
                    ),
                  ),
                )(input),
            ),
          ),
        )(input),
    ),
  )

export type Search = typeof SearchSchema.Type
