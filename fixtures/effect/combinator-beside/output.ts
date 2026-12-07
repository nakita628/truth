import { Schema } from 'effect'

export const Beside = Schema.Struct({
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
          Schema.makeFilter(
            (input) =>
              typeof input !== 'object' ||
              input === null ||
              globalThis.Array.isArray(input) ||
              globalThis.Object.keys(input).every((k) => ['b', 'a'].includes(k)),
          ),
        ).pipe(Schema.decodeTo(Schema.Struct({ a: Schema.optionalKey(Schema.String) }))),
      ),
    ),
  ),
  either: Schema.optionalKey(
    Schema.Union([Schema.String, Schema.Number]).annotate({ message: 'a string or a number' }),
  ),
  any: Schema.optionalKey(
    Schema.Union([Schema.String, Schema.Boolean]).annotate({ message: 'a string or a boolean' }),
  ),
  both: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter(
        (input) =>
          Schema.is(
            Schema.String.check(
              Schema.makeFilter((input) => [...input].length >= 2, {
                expected: 'a string of at least 2 characters',
              }),
            ),
          )(input),
        { message: 'two characters or more' },
      ),
    ).pipe(
      Schema.decodeTo(
        Schema.String.check(
          Schema.makeFilter((input) => [...input].length >= 2, {
            expected: 'a string of at least 2 characters',
          }),
        ),
      ),
    ),
  ),
})

export type Beside = typeof Beside.Type
