import { Schema } from 'effect'

export const BatchSchema = Schema.Struct({
  empty: Schema.optionalKey(
    Schema.Array(
      Schema.Union([Schema.Struct({ id: Schema.Number.check(Schema.isInt()) }), Schema.Never]),
    ),
  ),
  always: Schema.optionalKey(
    Schema.Array(
      Schema.Union([Schema.Struct({ id: Schema.Number.check(Schema.isInt()) }), Schema.Never]),
    ),
  ),
  gone: Schema.optionalKey(Schema.Never.annotate({ message: 'gone' })),
  both: Schema.optionalKey(Schema.Never),
  kept: Schema.optionalKey(Schema.Unknown),
})

export type Batch = typeof BatchSchema.Type
