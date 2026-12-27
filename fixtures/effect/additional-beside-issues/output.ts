import { Schema, SchemaIssue } from 'effect'

export const ExtrasSchema = Schema.Struct({
  held: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter((input) => {
        if (typeof input !== 'object' || input === null || globalThis.Array.isArray(input))
          return true
        for (const [k, v] of globalThis.Object.entries(input)) {
          if (!['k'].includes(k)) {
            const result = Schema.decodeUnknownResult(
              Schema.toEncoded(Schema.Number.check(Schema.isInt({ message: 'an integer' }))),
            )(v)
            if (result._tag === 'Failure') return { path: [k], issue: result.failure.issue }
          }
        }
        return true
      }),
    ).pipe(
      Schema.decodeTo(
        Schema.StructWithRest(Schema.Struct({ k: Schema.optionalKey(Schema.String) }), [
          Schema.Record(Schema.String, Schema.Unknown),
        ]).check(
          Schema.makeFilter((input) =>
            Schema.is(
              Schema.Union([
                Schema.Struct({ k: Schema.Literal('x') }),
                Schema.Struct({ k: Schema.Literal('y') }),
              ]),
            )(input),
          ),
        ),
      ),
    ),
  ),
  closed: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter((input) => {
        if (typeof input !== 'object' || input === null || globalThis.Array.isArray(input))
          return true
        for (const k of globalThis.Object.keys(input)) {
          if (!['k'].includes(k)) {
            return { path: [k], issue: 'not this shape' }
          }
        }
        return true
      }),
    ).pipe(
      Schema.decodeTo(
        Schema.StructWithRest(Schema.Struct({ k: Schema.optionalKey(Schema.String) }), [
          Schema.Record(Schema.String, Schema.Unknown),
        ]).check(
          Schema.makeFilter(
            (input) =>
              Schema.is(
                Schema.Union([
                  Schema.Struct({ k: Schema.Literal('x') }),
                  Schema.Struct({ k: Schema.Literal('y') }),
                ]).annotate({ message: 'not this shape' }),
              )(input),
            { message: 'not this shape' },
          ),
        ),
      ),
    ),
  ),
  named: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter((input) => {
        if (typeof input !== 'object' || input === null || globalThis.Array.isArray(input))
          return true
        for (const [k, v] of globalThis.Object.entries(input)) {
          if (!['k'].includes(k)) {
            const result = Schema.decodeUnknownResult(
              Schema.toEncoded(Schema.Number.check(Schema.isInt())),
            )(v)
            if (result._tag === 'Failure') return { path: [k], issue: 'extras are integers' }
          }
        }
        return true
      }),
    ).pipe(
      Schema.decodeTo(
        Schema.StructWithRest(Schema.Struct({ k: Schema.optionalKey(Schema.String) }), [
          Schema.Record(Schema.String, Schema.Unknown),
        ]).check(
          Schema.makeFilter(
            (input) =>
              Schema.is(
                Schema.Union([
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
                              ['k'].every((key) => globalThis.Object.hasOwn(input, key)),
                            ),
                          ),
                        )(input),
                    ),
                  ),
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
                              ['j'].every((key) => globalThis.Object.hasOwn(input, key)),
                            ),
                          ),
                        )(input),
                    ),
                  ),
                ]).annotate({ message: 'not this shape' }),
              )(input),
            { message: 'not this shape' },
          ),
        ),
      ),
    ),
  ),
  untyped: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter((input) => {
        if (typeof input !== 'object' || input === null || globalThis.Array.isArray(input))
          return true
        for (const [k, v] of globalThis.Object.entries(input)) {
          if (!['k'].includes(k)) {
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
          Schema.StructWithRest(Schema.Struct({ k: Schema.optionalKey(Schema.String) }), [
            Schema.Record(Schema.String, Schema.Unknown),
          ]),
        ]).check(
          Schema.makeFilter((input) =>
            Schema.is(Schema.Union([Schema.String, Schema.Record(Schema.String, Schema.Unknown)]))(
              input,
            ),
          ),
        ),
      ),
    ),
  ),
})

export type Extras = typeof ExtrasSchema.Type
