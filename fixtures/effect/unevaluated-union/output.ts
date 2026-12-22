import { Schema, SchemaIssue } from 'effect'

export const UnevaluatedSchema = Schema.Struct({
  either: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter((input) => {
        if (typeof input !== 'object' || input === null || globalThis.Array.isArray(input))
          return true
        for (const [k, v] of globalThis.Object.entries(input)) {
          if (!['a', 'd'].includes(k)) {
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
  mixed: Schema.optionalKey(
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
        Schema.Union([Schema.String, Schema.Struct({ a: Schema.optionalKey(Schema.String) })]),
      ),
    ),
  ),
  beside: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter((input) => {
        if (typeof input !== 'object' || input === null || globalThis.Array.isArray(input))
          return true
        for (const [k, v] of globalThis.Object.entries(input)) {
          if (!['b', 'a', 'c'].includes(k)) {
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
          Schema.StructWithRest(Schema.Struct({ b: Schema.String }), [
            Schema.Record(Schema.String, Schema.Unknown),
          ]),
        ]).check(
          Schema.makeFilter((input) =>
            Schema.is(
              Schema.Union([
                Schema.Struct({ a: Schema.String }),
                Schema.Struct({ c: Schema.String }),
              ]),
            )(input),
          ),
        ),
      ),
    ),
  ),
})

export type Unevaluated = typeof UnevaluatedSchema.Type
