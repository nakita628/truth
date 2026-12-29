import { Schema } from 'effect'

export const RequestSchema = Schema.Struct({
  closed: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter((input) => !globalThis.Array.isArray(input) || input.length <= 1, {
        message: 'extra',
      }),
    ).pipe(Schema.decodeTo(Schema.Tuple([Schema.optionalKey(Schema.String)]))),
  ),
  rest: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter(
        (input) =>
          !globalThis.Array.isArray(input) ||
          input.slice(1).every((item) => Schema.is(Schema.toEncoded(Schema.Number))(item)),
        { message: 'extra' },
      ),
    ).pipe(
      Schema.decodeTo(
        Schema.TupleWithRest(Schema.Tuple([Schema.optionalKey(Schema.String)]), [Schema.Number]),
      ),
    ),
  ),
  unevaluated: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter((input) => !globalThis.Array.isArray(input) || input.length <= 1, {
        message: 'extra',
      }),
    ).pipe(Schema.decodeTo(Schema.Tuple([Schema.optionalKey(Schema.String)]))),
  ),
  node: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter((input) => !globalThis.Array.isArray(input) || input.length <= 1, {
        message: 'extra',
      }),
    ).pipe(
      Schema.decodeTo(
        Schema.Tuple([Schema.optionalKey(Schema.String)]).annotate({ message: 'extra' }),
      ),
    ),
  ),
  most: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter((input) => !globalThis.Array.isArray(input) || input.length <= 1, {
        message: 'extra',
      }),
    ).pipe(Schema.decodeTo(Schema.Tuple([Schema.optionalKey(Schema.String)]))),
  ),
})

export type RequestType = typeof RequestSchema.Type
