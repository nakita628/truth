import { Schema } from 'effect'

export const Unevaluated = Schema.Struct({
  either: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter(
        (input) =>
          typeof input !== 'object' ||
          input === null ||
          globalThis.Array.isArray(input) ||
          globalThis.Object.keys(input).every((k) => ['a', 'd'].includes(k)),
      ),
    ).pipe(
      Schema.decodeTo(
        Schema.Union([Schema.Struct({ a: Schema.String }), Schema.Struct({ d: Schema.Number })]),
      ),
    ),
  ),
  mixed: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter(
        (input) =>
          typeof input !== 'object' ||
          input === null ||
          globalThis.Array.isArray(input) ||
          globalThis.Object.keys(input).every((k) => ['a'].includes(k)),
      ),
    ).pipe(
      Schema.decodeTo(
        Schema.Union([Schema.String, Schema.Struct({ a: Schema.optionalKey(Schema.String) })]),
      ),
    ),
  ),
  beside: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter(
        (input) =>
          typeof input !== 'object' ||
          input === null ||
          globalThis.Array.isArray(input) ||
          globalThis.Object.keys(input).every((k) => ['b', 'a', 'c'].includes(k)),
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
          Schema.StructWithRest(Schema.Struct({ b: Schema.String }), [
            Schema.Record(Schema.String, Schema.Unknown),
          ]),
        ]).check(
          Schema.makeFilter((input) =>
            Schema.is(
              Schema.Union([
                Schema.String,
                Schema.Number,
                Schema.Boolean,
                Schema.Null,
                Schema.Array(Schema.Unknown),
                Schema.BigInt,
                Schema.StructWithRest(Schema.Struct({ b: Schema.optionalKey(Schema.Unknown) }), [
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
            )(input),
          ),
        ),
      ),
    ),
  ),
})

export type Unevaluated = typeof Unevaluated.Type
