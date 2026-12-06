import { Effect, Schema } from 'effect'

export const Closed = Schema.Struct({
  box: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter((input) =>
        Schema.is(
          Schema.toEncoded(
            Schema.Union([
              Schema.Unknown.check(
                Schema.makeFilter(
                  (input) => typeof input !== 'object' || input === null || Array.isArray(input),
                ),
              ),
              Schema.Unknown.check(
                Schema.makeFilter(
                  (input) =>
                    typeof input !== 'object' ||
                    input === null ||
                    Array.isArray(input) ||
                    Object.keys(input).every((k) => ['a', 'b'].includes(k)),
                ),
              ).pipe(Schema.decodeTo(Schema.Struct({}))),
            ]),
          ),
        )(input),
      ),
    ).pipe(
      Schema.decodeTo(
        Schema.Union([
          Schema.String,
          Schema.Number,
          Schema.Boolean,
          Schema.Null,
          Schema.Array(Schema.Unknown),
          Schema.BigInt,
          Schema.StructWithRest(
            Schema.Struct({
              a: Schema.optionalKey(Schema.Unknown),
              b: Schema.optionalKey(Schema.Unknown),
            }),
            [Schema.Record(Schema.String, Schema.Unknown)],
          ),
        ]).check(
          Schema.makeFilter((input) =>
            Schema.is(
              Schema.Struct({
                ...Schema.Struct({ a: Schema.optionalKey(Schema.String) }).fields,
                ...Schema.Struct({ b: Schema.optionalKey(Schema.String) }).fields,
              }),
            )(input),
          ),
        ),
      ),
    ),
  ),
  either: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter((input) =>
        Schema.is(
          Schema.toEncoded(
            Schema.Union([
              Schema.Unknown.check(
                Schema.makeFilter(
                  (input) => typeof input !== 'object' || input === null || Array.isArray(input),
                ),
              ),
              Schema.Unknown.check(
                Schema.makeFilter(
                  (input) =>
                    typeof input !== 'object' ||
                    input === null ||
                    Array.isArray(input) ||
                    Object.keys(input).every((k) => ['a'].includes(k)),
                ),
              ).pipe(Schema.decodeTo(Schema.Struct({}))),
            ]),
          ),
        )(input),
      ),
    ).pipe(
      Schema.decodeTo(
        Schema.Union([
          Schema.String,
          Schema.Number,
          Schema.Boolean,
          Schema.Null,
          Schema.Array(Schema.Unknown),
          Schema.BigInt,
          Schema.StructWithRest(Schema.Struct({ a: Schema.optionalKey(Schema.Unknown) }), [
            Schema.Record(Schema.String, Schema.Unknown),
          ]),
        ]).check(
          Schema.makeFilter((input) =>
            Schema.is(
              Schema.Union([
                Schema.String,
                Schema.Struct({ a: Schema.optionalKey(Schema.Number) }),
              ]),
            )(input),
          ),
        ),
      ),
    ),
  ),
  filled: Schema.Unknown.check(
    Schema.makeFilter((input) =>
      Schema.is(
        Schema.toEncoded(
          Schema.Union([
            Schema.Unknown.check(
              Schema.makeFilter(
                (input) => typeof input !== 'object' || input === null || Array.isArray(input),
              ),
            ),
            Schema.Unknown.check(
              Schema.makeFilter(
                (input) =>
                  typeof input !== 'object' ||
                  input === null ||
                  Array.isArray(input) ||
                  Object.keys(input).length === 0,
              ),
            ).pipe(Schema.decodeTo(Schema.Struct({}))),
          ]),
        ),
      )(input),
    ),
  )
    .pipe(Schema.decodeTo(Schema.Struct({})))
    .pipe(Schema.withDecodingDefault(Effect.succeed({}))),
})

export type Closed = typeof Closed.Type
