import { Schema } from 'effect'

export const UnionKeys = Schema.Struct({
  mixed: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter(
        (input) =>
          typeof input !== 'object' ||
          input === null ||
          globalThis.Array.isArray(input) ||
          globalThis.Object.keys(input).every((k) => ['b', 'a'].includes(k)),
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
      Schema.makeFilter(
        (input) =>
          typeof input !== 'object' ||
          input === null ||
          globalThis.Array.isArray(input) ||
          (($re0: globalThis.RegExp | undefined) =>
            globalThis.Object.entries(input).every(
              ([k, v]) =>
                !($re0 ??= new globalThis.RegExp('^x')).test(k) ||
                Schema.is(Schema.toEncoded(Schema.String))(v),
            ))(undefined),
      ),
      Schema.makeFilter(
        (input) =>
          typeof input !== 'object' ||
          input === null ||
          globalThis.Array.isArray(input) ||
          (($re0: globalThis.RegExp | undefined) =>
            globalThis.Object.keys(input).every(
              (k) => ['a', 'd'].includes(k) || ($re0 ??= new globalThis.RegExp('^x')).test(k),
            ))(undefined),
      ),
    ).pipe(
      Schema.decodeTo(
        Schema.Union([Schema.Struct({ a: Schema.String }), Schema.Struct({ d: Schema.Number })]),
      ),
    ),
  ),
})

export type UnionKeys = typeof UnionKeys.Type
