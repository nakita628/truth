import { Effect, Schema, SchemaIssue } from 'effect'

export const ClosedSchema = Schema.Struct({
  box: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter((input) => {
        if (typeof input !== 'object' || input === null || globalThis.Array.isArray(input))
          return true
        for (const [k, v] of globalThis.Object.entries(input)) {
          if (!['a', 'b'].includes(k)) {
            return { path: [k], issue: new SchemaIssue.UnexpectedKey(Schema.Never.ast, v) }
          }
        }
        return true
      }),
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
      Schema.makeFilter((input) => {
        if (typeof input !== 'object' || input === null || globalThis.Array.isArray(input))
          return true
        for (const [k, v] of globalThis.Object.entries(input)) {
          if (!['a'].includes(k)) {
            return { path: [k], issue: new SchemaIssue.UnexpectedKey(Schema.Never.ast, v) }
          }
        }
        return true
      }),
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
    Schema.makeFilter((input) => {
      if (typeof input !== 'object' || input === null || globalThis.Array.isArray(input))
        return true
      for (const [k, v] of globalThis.Object.entries(input)) {
        return { path: [k], issue: new SchemaIssue.UnexpectedKey(Schema.Never.ast, v) }
      }
      return true
    }),
  )
    .pipe(Schema.decodeTo(Schema.Record(Schema.String, Schema.Unknown)))
    .pipe(Schema.withDecodingDefault(Effect.succeed({}))),
  messaged: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter((input) => {
        if (typeof input !== 'object' || input === null || globalThis.Array.isArray(input))
          return true
        for (const k of globalThis.Object.keys(input)) {
          if (!['a'].includes(k)) {
            return { path: [k], issue: 'no extra keys' }
          }
        }
        return true
      }),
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
      Schema.makeFilter((input) => {
        if (typeof input !== 'object' || input === null || globalThis.Array.isArray(input))
          return true
        for (const [k, v] of globalThis.Object.entries(input)) {
          if (!['a'].includes(k)) {
            const result = Schema.decodeUnknownResult(Schema.toEncoded(Schema.Number))(v)
            if (result._tag === 'Failure') return { path: [k], issue: result.failure.issue }
          }
        }
        return true
      }),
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
        Schema.makeFilter((input) => {
          if (typeof input !== 'object' || input === null || globalThis.Array.isArray(input))
            return true
          for (const [k, v] of globalThis.Object.entries(input)) {
            if (!['a'].includes(k)) {
              return { path: [k], issue: new SchemaIssue.UnexpectedKey(Schema.Never.ast, v) }
            }
          }
          return true
        }),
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

export type Closed = typeof ClosedSchema.Type
