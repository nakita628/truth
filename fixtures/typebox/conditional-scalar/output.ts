import { Type, type Static } from 'typebox'

export const ConditionalsSchema = Type.Object({
  code: Type.Optional(
    Type.Intersect([
      Type.String(),
      Type.Unsafe<unknown>({
        if: Type.String({ maxLength: 1 }),
        then: Type.String({ pattern: '^x$' }),
      }),
    ]),
  ),
  level: Type.Optional(
    Type.Intersect([
      Type.Integer(),
      Type.Unsafe<unknown>({
        if: Type.Integer({ minimum: 10 }),
        then: Type.Integer({ multipleOf: 5 }),
        else: Type.Integer({ maximum: 3 }),
      }),
    ]),
  ),
  tags: Type.Optional(
    Type.Intersect([
      Type.Array(Type.Number()),
      Type.Unsafe<unknown>({
        if: Type.Array(Type.Any(), { maxItems: 1 }),
        then: Type.Array(Type.Any(), { minItems: 1 }),
      }),
    ]),
  ),
})

export type Conditionals = Static<typeof ConditionalsSchema>
