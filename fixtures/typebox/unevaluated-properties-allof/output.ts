import { Type, type Static } from 'typebox'

const BaseSchema = Type.Object({ meta: Type.Optional(Type.String()) })

export const BucketSchema = Type.Intersect(
  [BaseSchema, Type.Object({ doc_count: Type.Integer() })],
  { unevaluatedProperties: BaseSchema },
)

export type Bucket = Static<typeof BucketSchema>
