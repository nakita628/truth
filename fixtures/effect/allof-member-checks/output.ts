import { Schema, SchemaTransformation } from 'effect'

export const MergedSchema = Schema.Struct({
  counted: Schema.optionalKey(
    Schema.StructWithRest(
      Schema.Struct({
        ...Schema.Struct({ b: Schema.optionalKey(Schema.String) }).fields,
        ...Schema.Struct({ c: Schema.optionalKey(Schema.Unknown) }).fields,
      }),
      [Schema.Record(Schema.String, Schema.Unknown)],
    ).check(
      Schema.makeFilter((input) => globalThis.Object.keys(input).length >= 2, {
        message: 'two keys',
      }),
    ),
  ),
  required: Schema.optionalKey(
    Schema.StructWithRest(
      Schema.Struct({
        ...Schema.Struct({ a: Schema.optionalKey(Schema.Unknown) }).fields,
        ...Schema.Struct({ c: Schema.optionalKey(Schema.Unknown) }).fields,
      }),
      [Schema.Record(Schema.String, Schema.Unknown)],
    ).check(
      Schema.makeFilter((input) => ['z'].every((key) => globalThis.Object.hasOwn(input, key))),
    ),
  ),
  additional: Schema.optionalKey(
    Schema.StructWithRest(
      Schema.Struct({
        ...Schema.Struct({ b: Schema.optionalKey(Schema.Unknown) }).fields,
        ...Schema.Struct({ c: Schema.optionalKey(Schema.Unknown) }).fields,
      }),
      [Schema.Record(Schema.String, Schema.Unknown)],
    ).check(
      Schema.makeFilter((input) =>
        globalThis.Object.entries(input).every(
          ([key, value]) =>
            ['b'].includes(key) || Schema.is(Schema.toEncoded(Schema.String))(value),
        ),
      ),
    ),
  ),
  nested: Schema.optionalKey(
    Schema.Struct({
      ...Schema.Struct({
        ...Schema.Struct({ b: Schema.optionalKey(Schema.String) }).fields,
        ...Schema.Struct({ b: Schema.optionalKey(Schema.Unknown) }).fields,
      }).fields,
      ...Schema.Struct({ c: Schema.optionalKey(Schema.String) }).fields,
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
  transformed: Schema.optionalKey(
    Schema.Struct({
      ...Schema.Struct({
        b: Schema.optionalKey(
          Schema.Number.check(Schema.isInt(), Schema.isGreaterThanOrEqualTo(0)),
        ),
      }).fields,
      ...Schema.Struct({
        b: Schema.optionalKey(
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
      ...Schema.Struct({
        b: Schema.optionalKey(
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
              Schema.isGreaterThanOrEqualToBigInt(0n),
            ),
        ),
      }).fields,
    }),
  ),
})

export type Merged = typeof MergedSchema.Type
