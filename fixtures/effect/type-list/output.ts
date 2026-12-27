import { Schema } from 'effect'

const NodeSchema = Schema.Union([
  Schema.Struct({ id: Schema.Number.check(Schema.isInt()) }),
  Schema.Array(Schema.Number.check(Schema.isInt())),
])

export const SearchSchema = Schema.Struct({
  tags: Schema.optionalKey(
    Schema.Union([Schema.Array(Schema.String), Schema.String.check(Schema.isMinCodePoints(2))]),
  ),
  owner: Schema.optionalKey(
    Schema.Union([Schema.Struct({ name: Schema.String }), Schema.String, Schema.Null]),
  ),
  limit: Schema.optionalKey(
    Schema.Union([
      Schema.String,
      Schema.Number.check(Schema.isInt(), Schema.isGreaterThanOrEqualTo(1)),
    ]),
  ),
  node: Schema.optionalKey(NodeSchema),
})

export type Search = typeof SearchSchema.Type
