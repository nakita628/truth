import { Type, type Static } from 'typebox'

export const BatchSchema = Type.Object({
  payload: Type.Optional(
    Type.Unsafe<any>(
      Type.Union([
        Type.Object({ id: Type.Any() }),
        Type.String(),
        Type.Number(),
        Type.Boolean(),
        Type.Null(),
        Type.Array(Type.Object({ id: Type.Integer() })),
      ]),
    ),
  ),
  tag: Type.Optional(
    Type.Unsafe<any>(
      Type.Union([
        Type.Object({}, { minProperties: 1 }),
        Type.String({ minLength: 2 }),
        Type.Number({ maximum: 5 }),
        Type.Boolean(),
        Type.Null(),
        Type.Array(Type.Unknown()),
      ]),
    ),
  ),
  rule: Type.Optional(
    Type.Intersect([
      Type.Unsafe<any>(
        Type.Union([
          Type.Array(Type.Any(), { minItems: 1 }),
          Type.String(),
          Type.Number(),
          Type.Boolean(),
          Type.Null(),
          Type.Object({}),
        ]),
      ),
      Type.Unsafe<unknown>({
        if: Type.Unsafe<any>(
          Type.Union([
            Type.Object({ a: Type.Any() }),
            Type.String(),
            Type.Number(),
            Type.Boolean(),
            Type.Null(),
            Type.Array(Type.Unknown()),
          ]),
        ),
        then: Type.Unsafe<any>(
          Type.Union([
            Type.Object({ b: Type.Any() }),
            Type.String(),
            Type.Number(),
            Type.Boolean(),
            Type.Null(),
            Type.Array(Type.Unknown()),
          ]),
        ),
      }),
    ]),
  ),
})

export type Batch = Static<typeof BatchSchema>
