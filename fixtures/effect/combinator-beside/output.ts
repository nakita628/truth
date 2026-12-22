import { Schema, SchemaIssue } from 'effect'

export const BesideSchema = Schema.Struct({
  closed: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter((input) =>
        Schema.is(
          Schema.toEncoded(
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
            ]),
          ),
        )(input),
      ),
    ).pipe(
      Schema.decodeTo(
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
            Schema.Struct({
              ...Schema.Struct({ a: Schema.optionalKey(Schema.String) }).fields,
              ...Schema.Struct({ b: Schema.String }).fields,
            }),
          ),
        ),
      ),
    ),
  ),
  either: Schema.optionalKey(
    Schema.Union([Schema.String, Schema.Number]).annotate({ message: 'a string or a number' }),
  ),
  any: Schema.optionalKey(
    Schema.Union([Schema.String, Schema.Boolean]).annotate({ message: 'a string or a boolean' }),
  ),
})

export type Beside = typeof BesideSchema.Type
