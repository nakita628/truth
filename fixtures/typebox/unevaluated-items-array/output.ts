import { Type, type Static } from 'typebox'

export const OrderSchema = Type.Object({
  lines: Type.Optional(Type.Array(Type.Object({ sku: Type.String() }))),
  none: Type.Optional(Type.Array(Type.Never())),
  closed: Type.Optional(Type.Array(Type.Never())),
  open: Type.Optional(Type.Array(Type.Any())),
  tagged: Type.Optional(
    Type.Array(Type.Union([Type.String(), Type.Number()]), { contains: Type.String() }),
  ),
  evaluated: Type.Optional(
    Type.Intersect([
      Type.Array(Type.Any()),
      Type.Unsafe<unknown>(
        Type.Union([
          Type.Array(Type.String()),
          Type.String(),
          Type.Number(),
          Type.Boolean(),
          Type.Null(),
          Type.Object({}),
        ]),
      ),
    ]),
  ),
})

export type Order = Static<typeof OrderSchema>
