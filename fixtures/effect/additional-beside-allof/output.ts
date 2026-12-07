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
                  (input) =>
                    typeof input !== 'object' || input === null || globalThis.Array.isArray(input),
                ),
              ),
              Schema.Unknown.check(
                Schema.makeFilter(
                  (input) =>
                    typeof input !== 'object' ||
                    input === null ||
                    globalThis.Array.isArray(input) ||
                    globalThis.Object.keys(input).every((k) => ['a', 'b'].includes(k)),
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
                  (input) =>
                    typeof input !== 'object' || input === null || globalThis.Array.isArray(input),
                ),
              ),
              Schema.Unknown.check(
                Schema.makeFilter(
                  (input) =>
                    typeof input !== 'object' ||
                    input === null ||
                    globalThis.Array.isArray(input) ||
                    globalThis.Object.keys(input).every((k) => ['a'].includes(k)),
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
                (input) =>
                  typeof input !== 'object' || input === null || globalThis.Array.isArray(input),
              ),
            ),
            Schema.Unknown.check(
              Schema.makeFilter(
                (input) =>
                  typeof input !== 'object' ||
                  input === null ||
                  globalThis.Array.isArray(input) ||
                  globalThis.Object.keys(input).length === 0,
              ),
            ).pipe(Schema.decodeTo(Schema.Struct({}))),
          ]),
        ),
      )(input),
    ),
  )
    .pipe(Schema.decodeTo(Schema.Struct({})))
    .pipe(Schema.withDecodingDefault(Effect.succeed({}))),
  messaged: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter(
        (input) =>
          Schema.is(
            Schema.toEncoded(
              Schema.Union([
                Schema.Unknown.check(
                  Schema.makeFilter(
                    (input) =>
                      typeof input !== 'object' ||
                      input === null ||
                      globalThis.Array.isArray(input),
                  ),
                ),
                Schema.Unknown.check(
                  Schema.makeFilter(
                    (input) =>
                      typeof input !== 'object' ||
                      input === null ||
                      globalThis.Array.isArray(input) ||
                      globalThis.Object.keys(input).every((k) => ['a'].includes(k)),
                  ),
                ).pipe(Schema.decodeTo(Schema.Struct({}))),
              ]),
            ),
          )(input),
        { message: 'no extra keys' },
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
            Schema.is(Schema.Struct({ a: Schema.optionalKey(Schema.String) }))(input),
          ),
        ),
      ),
    ),
  ),
  typed: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter((input) =>
        Schema.is(
          Schema.toEncoded(
            Schema.Union([
              Schema.Unknown.check(
                Schema.makeFilter(
                  (input) =>
                    typeof input !== 'object' || input === null || globalThis.Array.isArray(input),
                ),
              ),
              Schema.Unknown.check(
                Schema.makeFilter(
                  (input) =>
                    typeof input !== 'object' ||
                    input === null ||
                    globalThis.Array.isArray(input) ||
                    globalThis.Object.entries(input).every(
                      ([k, v]) =>
                        ['a'].includes(k) || Schema.is(Schema.toEncoded(Schema.Number))(v),
                    ),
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
            Schema.is(Schema.Struct({ a: Schema.optionalKey(Schema.String) }))(input),
          ),
        ),
      ),
    ),
  ),
  maybe: Schema.optionalKey(
    Schema.NullOr(
      Schema.Unknown.check(
        Schema.makeFilter((input) =>
          Schema.is(
            Schema.toEncoded(
              Schema.Union([
                Schema.Unknown.check(
                  Schema.makeFilter(
                    (input) =>
                      typeof input !== 'object' ||
                      input === null ||
                      globalThis.Array.isArray(input),
                  ),
                ),
                Schema.Unknown.check(
                  Schema.makeFilter(
                    (input) =>
                      typeof input !== 'object' ||
                      input === null ||
                      globalThis.Array.isArray(input) ||
                      globalThis.Object.keys(input).every((k) => ['a'].includes(k)),
                  ),
                ).pipe(Schema.decodeTo(Schema.Struct({}))),
              ]),
            ),
          )(input),
        ),
      ).pipe(
        Schema.decodeTo(
          Schema.NullOr(
            Schema.StructWithRest(
              Schema.Struct({
                ...Schema.Struct({ a: Schema.optionalKey(Schema.Unknown) }).fields,
                ...Schema.Struct({ a: Schema.optionalKey(Schema.String) }).fields,
              }),
              [Schema.Record(Schema.String, Schema.Unknown)],
            ),
          ),
        ),
      ),
    ),
  ),
})

export type Closed = typeof Closed.Type
