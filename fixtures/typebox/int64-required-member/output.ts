import { Type, type Static } from 'typebox'

const PetSchema = Type.Object({
  id: Type.Optional(Type.Integer()),
  name: Type.Optional(Type.String()),
})

export const RequestSchema = Type.Object({
  first: Type.Optional(
    Type.Intersect([
      Type.Object({ id: Type.Optional(Type.Integer()), name: Type.Optional(Type.String()) }),
      Type.Unsafe<unknown>({
        not: Type.Any({
          not: Type.Unsafe<any>(
            Type.Union([
              Type.Object({ id: Type.Any() }),
              Type.String(),
              Type.Number(),
              Type.Boolean(),
              Type.Null(),
              Type.Array(Type.Unknown()),
            ]),
          ),
        }),
      }),
    ]),
  ),
  last: Type.Optional(
    Type.Intersect([
      Type.Object({ id: Type.Optional(Type.Integer()), name: Type.Optional(Type.String()) }),
      Type.Unsafe<unknown>({
        not: Type.Any({
          not: Type.Unsafe<any>(
            Type.Union([
              Type.Object({ id: Type.Any() }),
              Type.String(),
              Type.Number(),
              Type.Boolean(),
              Type.Null(),
              Type.Array(Type.Unknown()),
            ]),
          ),
        }),
      }),
    ]),
  ),
  named: Type.Optional(
    Type.Intersect([
      PetSchema,
      Type.Unsafe<unknown>(
        Type.Union([
          Type.Object({ id: Type.Any() }),
          Type.String(),
          Type.Number(),
          Type.Boolean(),
          Type.Null(),
          Type.Array(Type.Unknown()),
        ]),
      ),
    ]),
  ),
  count: Type.Optional(
    Type.Intersect([
      PetSchema,
      Type.Unsafe<unknown>(
        Type.Union([
          Type.Object({}, { minProperties: 2 }),
          Type.String(),
          Type.Number(),
          Type.Boolean(),
          Type.Null(),
          Type.Array(Type.Unknown()),
        ]),
      ),
    ]),
  ),
  either: Type.Optional(
    Type.Intersect([
      PetSchema,
      Type.Unsafe<unknown>(
        Type.Union([
          Type.Unsafe<any>(
            Type.Union([
              Type.Object({ id: Type.Any() }),
              Type.String(),
              Type.Number(),
              Type.Boolean(),
              Type.Null(),
              Type.Array(Type.Unknown()),
            ]),
          ),
          Type.Unsafe<any>(
            Type.Union([
              Type.Object({ name: Type.Any() }),
              Type.String(),
              Type.Number(),
              Type.Boolean(),
              Type.Null(),
              Type.Array(Type.Unknown()),
            ]),
          ),
        ]),
      ),
    ]),
  ),
  nested: Type.Optional(
    Type.Intersect([
      Type.Intersect([
        PetSchema,
        Type.Unsafe<unknown>(
          Type.Union([
            Type.Object({ id: Type.Any() }),
            Type.String(),
            Type.Number(),
            Type.Boolean(),
            Type.Null(),
            Type.Array(Type.Unknown()),
          ]),
        ),
      ]),
      Type.Unsafe<unknown>(
        Type.Union([
          Type.Object({ name: Type.Any() }),
          Type.String(),
          Type.Number(),
          Type.Boolean(),
          Type.Null(),
          Type.Array(Type.Unknown()),
        ]),
      ),
    ]),
  ),
})

export type RequestType = Static<typeof RequestSchema>
