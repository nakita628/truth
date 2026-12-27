import { Type, type Static } from 'typebox'

const ShortSchema = Type.String({ maxLength: 2 })

export const ParcelSchema = Type.Object({
  code: Type.Optional(
    Type.Intersect([
      Type.Union([Type.String({ minLength: 1 }), Type.Null()]),
      Type.Unsafe<unknown>({
        if: ShortSchema,
        then: Type.Unsafe<any>(
          Type.Union([
            Type.Array(Type.Unknown()),
            Type.String({ pattern: '^x' }),
            Type.Number(),
            Type.Boolean(),
            Type.Null(),
            Type.Object({}),
          ]),
        ),
      }),
    ]),
  ),
  size: Type.Optional(
    Type.Intersect([
      Type.Union([
        Type.Literal("child's"),
        Type.Literal('xs'),
        Type.Literal('s'),
        Type.Literal('large'),
      ]),
      Type.Unsafe<unknown>({ if: ShortSchema, then: Type.String({ pattern: '^x' }) }),
    ]),
  ),
})

export type Parcel = Static<typeof ParcelSchema>
