import { Effect, Schema } from 'effect'

export const RequestSchema = Schema.Struct({
  paging: Schema.StructWithRest(Schema.Struct({ page: Schema.Number.check(Schema.isInt()) }), [
    Schema.Record(Schema.String, Schema.Unknown),
  ])
    .check(
      Schema.makeFilter((input) =>
        Schema.is(
          Schema.Union([
            Schema.Struct({ limit: Schema.Number.check(Schema.isInt()) }),
            Schema.Struct({ cursor: Schema.String }),
          ]),
        )(input),
      ),
    )
    .pipe(Schema.withDecodingDefault(Effect.succeed({ page: 1, limit: 10 }))),
  all: Schema.StructWithRest(
    Schema.Struct({
      ...Schema.Struct({ page: Schema.Number.check(Schema.isInt()) }).fields,
      ...Schema.Struct({ limit: Schema.Number.check(Schema.isInt()) }).fields,
    }),
    [Schema.Record(Schema.String, Schema.Unknown)],
  ).pipe(Schema.withDecodingDefault(Effect.succeed({ page: 1, limit: 10 }))),
  members: Schema.Struct({
    ...Schema.Struct({ page: Schema.Number.check(Schema.isInt()) }).fields,
    ...Schema.Struct({ limit: Schema.Number.check(Schema.isInt()) }).fields,
  }).pipe(Schema.withDecodingDefault(Effect.succeed({ page: 1, limit: 10 }))),
  short: Schema.optionalKey(
    Schema.StructWithRest(
      Schema.Struct({
        ...Schema.Struct({ page: Schema.Number.check(Schema.isInt()) }).fields,
        ...Schema.Struct({ limit: Schema.Number.check(Schema.isInt()) }).fields,
      }),
      [Schema.Record(Schema.String, Schema.Unknown)],
    ),
  ),
})

export type RequestType = typeof RequestSchema.Type
