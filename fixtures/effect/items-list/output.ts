import { Effect, Schema } from 'effect'

export const ListsSchema = Schema.Struct({
  pair: Schema.optionalKey(
    Schema.TupleWithRest(
      Schema.Tuple([
        Schema.optionalKey(Schema.String),
        Schema.optionalKey(Schema.Number.check(Schema.isInt())),
      ]),
      [Schema.Boolean],
    ),
  ),
  open: Schema.optionalKey(
    Schema.TupleWithRest(
      Schema.Tuple([
        Schema.optionalKey(Schema.String),
        Schema.optionalKey(Schema.Number.check(Schema.isInt())),
      ]),
      [Schema.Unknown],
    ),
  ),
  closed: Schema.optionalKey(
    Schema.Tuple([
      Schema.optionalKey(Schema.String),
      Schema.optionalKey(Schema.Number.check(Schema.isInt())),
    ]),
  ),
  rest: Schema.optionalKey(
    Schema.TupleWithRest(Schema.Tuple([Schema.optionalKey(Schema.String)]), [
      Schema.Number.check(Schema.isInt()),
    ]),
  ),
  filled: Schema.TupleWithRest(
    Schema.Tuple([
      Schema.optionalKey(Schema.String),
      Schema.optionalKey(Schema.Number.check(Schema.isInt())),
    ]),
    [Schema.Unknown],
  ).pipe(Schema.withDecodingDefault(Effect.succeed(['a', 1]))),
})

export type Lists = typeof ListsSchema.Type
