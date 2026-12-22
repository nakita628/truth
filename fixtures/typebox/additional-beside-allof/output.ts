import { Type, type Static } from 'typebox'

export const ClosedSchema = Type.Object({
  box: Type.Optional(
    Type.Intersect([
      Type.Intersect([
        Type.Object({ a: Type.Optional(Type.Any()), b: Type.Optional(Type.Any()) }),
        Type.Intersect([
          Type.Object({ a: Type.Optional(Type.String()) }),
          Type.Object({ b: Type.Optional(Type.String()) }),
        ]),
      ]),
      Type.Union([
        Type.Object(
          { a: Type.Optional(Type.Any()), b: Type.Optional(Type.Any()) },
          { additionalProperties: false },
        ),
        Type.String(),
        Type.Number(),
        Type.Boolean(),
        Type.Null(),
        Type.Array(Type.Any()),
      ]),
    ]),
  ),
  either: Type.Optional(
    Type.Intersect([
      Type.Intersect([
        Type.Union([
          Type.String(),
          Type.Number(),
          Type.Boolean(),
          Type.Null(),
          Type.Array(Type.Any()),
          Type.BigInt(),
          Type.Object({ a: Type.Optional(Type.Any()) }),
        ]),
        Type.Union([Type.String(), Type.Object({ a: Type.Optional(Type.Number()) })]),
      ]),
      Type.Union([
        Type.Object({ a: Type.Optional(Type.Any()) }, { additionalProperties: false }),
        Type.String(),
        Type.Number(),
        Type.Boolean(),
        Type.Null(),
        Type.Array(Type.Any()),
      ]),
    ]),
  ),
  filled: Type.Optional(
    Type.Intersect(
      [
        Type.Object({}),
        Type.Union([
          Type.Object({}, { additionalProperties: false }),
          Type.String(),
          Type.Number(),
          Type.Boolean(),
          Type.Null(),
          Type.Array(Type.Any()),
        ]),
      ],
      { default: {} },
    ),
  ),
})

export type Closed = Static<typeof ClosedSchema>
