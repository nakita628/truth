import { Type, type Static } from 'typebox'

export const BatchSchema = Type.Object({
  lines: Type.Optional(
    Type.Array(Type.Object({ sku: Type.String(), qty: Type.Integer() }), { uniqueItems: true }),
  ),
  grid: Type.Optional(Type.Array(Type.Array(Type.Integer()), { uniqueItems: true })),
  anything: Type.Optional(Type.Array(Type.Any(), { uniqueItems: true })),
  defaults: Type.Optional(
    Type.Array(Type.Object({ qty: Type.Optional(Type.Integer({ default: 1 })) }), {
      uniqueItems: true,
    }),
  ),
  tags: Type.Optional(Type.Array(Type.String(), { uniqueItems: true })),
})

export type Batch = Static<typeof BatchSchema>
