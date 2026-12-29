import { Schema } from 'effect'

export const RecordSchema = Schema.Struct({
  meta: Schema.optionalKey(Schema.Record(Schema.String, Schema.Unknown)),
  empty: Schema.optionalKey(Schema.Record(Schema.String, Schema.Unknown)),
  maybe: Schema.optionalKey(Schema.NullOr(Schema.Record(Schema.String, Schema.Unknown))),
  list: Schema.optionalKey(Schema.Array(Schema.Record(Schema.String, Schema.Unknown))),
  either: Schema.optionalKey(
    Schema.Union([
      Schema.Record(Schema.String, Schema.Unknown),
      Schema.Number.check(Schema.isInt()),
    ]),
  ),
})

export type RecordType = typeof RecordSchema.Type
