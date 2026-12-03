import { Effect, Schema, SchemaTransformation } from 'effect'

export const Closed = Schema.Struct({
  box: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter(
        (input) =>
          typeof input !== 'object' ||
          input === null ||
          Array.isArray(input) ||
          Object.keys(input).every((k) => ['a', 'b'].includes(k)),
      ),
    ).pipe(
      Schema.decodeTo(
        Schema.Struct({
          ...Schema.Struct({ a: Schema.optionalKey(Schema.String) }).fields,
          ...Schema.Struct({ b: Schema.optionalKey(Schema.String) }).fields,
        }),
      ),
    ),
  ),
  either: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter(
        (input) =>
          typeof input !== 'object' ||
          input === null ||
          Array.isArray(input) ||
          Object.keys(input).every((k) => ['a'].includes(k)),
      ),
    ).pipe(
      Schema.decodeTo(
        Schema.Union([Schema.String, Schema.Struct({ a: Schema.optionalKey(Schema.Number) })]),
      ),
    ),
  ),
  filled: Schema.Unknown.check(
    Schema.makeFilter(
      (input) =>
        typeof input !== 'object' ||
        input === null ||
        Array.isArray(input) ||
        Object.keys(input).length === 0,
    ),
  )
    .pipe(Schema.decodeTo(Schema.Struct({})))
    .pipe(Schema.withDecodingDefault(Effect.succeed({}))),
  typed: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter(
        (input) =>
          typeof input !== 'object' ||
          input === null ||
          Array.isArray(input) ||
          Object.entries(input).every(
            ([k, v]) =>
              !new RegExp('^prefix').test(k) || Schema.is(Schema.toEncoded(Schema.Unknown))(v),
          ),
      ),
      Schema.makeFilter(
        (input) =>
          typeof input !== 'object' ||
          input === null ||
          Array.isArray(input) ||
          Object.entries(input).every(
            ([k, v]) =>
              ['named'].includes(k) ||
              new RegExp('^prefix').test(k) ||
              Schema.decodeUnknownOption(
                Schema.Union([
                  Schema.BigInt,
                  Schema.Number.check(Schema.isInt()),
                  Schema.String.check(Schema.isPattern(/^-?\d+$/)),
                ])
                  .pipe(
                    Schema.decodeTo(
                      Schema.BigInt,
                      SchemaTransformation.transform({
                        decode: (input) => BigInt(input),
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
              )(v)._tag === 'Some',
          ),
      ),
    ).pipe(
      Schema.decodeTo(
        Schema.Union([
          Schema.Struct({ branch: Schema.optionalKey(Schema.Unknown) }),
          Schema.String,
        ]),
      ),
    ),
  ),
})

export type Closed = typeof Closed.Type
