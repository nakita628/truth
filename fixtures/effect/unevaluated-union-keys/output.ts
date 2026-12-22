import { Schema, SchemaIssue } from 'effect'

export const UnionKeysSchema = Schema.Struct({
  mixed: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter((input) => {
        if (typeof input !== 'object' || input === null || globalThis.Array.isArray(input))
          return true
        for (const [k, v] of globalThis.Object.entries(input)) {
          if (!['b', 'a'].includes(k)) {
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
          Schema.StructWithRest(Schema.Struct({ b: Schema.Number }), [
            Schema.Record(Schema.String, Schema.Unknown),
          ]),
        ]).check(
          Schema.makeFilter((input) =>
            Schema.is(
              Schema.Union([
                Schema.String,
                Schema.Struct({ a: Schema.optionalKey(Schema.String) }),
              ]),
            )(input),
          ),
        ),
      ),
    ),
  ),
  patterned: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter((input) => {
        if (typeof input !== 'object' || input === null || globalThis.Array.isArray(input))
          return true
        let $re0: globalThis.RegExp | undefined
        for (const [k, v] of globalThis.Object.entries(input)) {
          if (($re0 ??= new globalThis.RegExp('^x')).test(k)) {
            const result = Schema.decodeUnknownResult(Schema.toEncoded(Schema.String))(v)
            if (result._tag === 'Failure') return { path: [k], issue: result.failure.issue }
          }
        }
        return true
      }),
      Schema.makeFilter((input) => {
        if (typeof input !== 'object' || input === null || globalThis.Array.isArray(input))
          return true
        let $re0: globalThis.RegExp | undefined
        for (const [k, v] of globalThis.Object.entries(input)) {
          if (!(['a', 'd'].includes(k) || ($re0 ??= new globalThis.RegExp('^x')).test(k))) {
            return { path: [k], issue: new SchemaIssue.UnexpectedKey(Schema.Never.ast, v) }
          }
        }
        return true
      }),
    ).pipe(
      Schema.decodeTo(
        Schema.Union([Schema.Struct({ a: Schema.String }), Schema.Struct({ d: Schema.Number })]),
      ),
    ),
  ),
})

export type UnionKeys = typeof UnionKeysSchema.Type
