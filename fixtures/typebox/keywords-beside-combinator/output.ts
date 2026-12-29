import { Type, type Static } from 'typebox'

const IdSchema = Type.Integer()

const NameSchema = Type.String()

export const ProfileSchema = Type.Object({
  nickname: Type.Optional(
    Type.Intersect([
      NameSchema,
      Type.Unsafe<unknown>(
        Type.Union([
          Type.Array(Type.Unknown()),
          Type.String({ maxLength: 3 }),
          Type.Number(),
          Type.Boolean(),
          Type.Null(),
          Type.Object({}),
        ]),
      ),
    ]),
  ),
  code: Type.Optional(
    Type.Intersect([
      Type.Union([Type.String(), Type.Null()]),
      Type.Unsafe<unknown>(
        Type.Union([
          Type.Array(Type.Unknown()),
          Type.String({ minLength: 3 }),
          Type.Number(),
          Type.Boolean(),
          Type.Null(),
          Type.Object({}),
        ]),
      ),
    ]),
  ),
  count: Type.Optional(
    Type.Intersect([
      Type.Union([Type.Number(), Type.Null()]),
      Type.Unsafe<unknown>(
        Type.Union([
          Type.Array(Type.Unknown()),
          Type.String(),
          Type.Number({ maximum: 3 }),
          Type.Boolean(),
          Type.Null(),
          Type.Object({}),
        ]),
      ),
    ]),
  ),
  list: Type.Optional(
    Type.Intersect([
      Type.Union([Type.Array(Type.Any()), Type.Null()]),
      Type.Unsafe<unknown>(
        Type.Union([
          Type.Array(Type.String(), { minItems: 2 }),
          Type.String(),
          Type.Number(),
          Type.Boolean(),
          Type.Null(),
          Type.Object({}),
        ]),
      ),
    ]),
  ),
  unit: Type.Optional(
    Type.Intersect([
      Type.String(),
      Type.Union([Type.Literal('a'), Type.Literal('b')]),
      Type.Unsafe<unknown>(
        Type.Union([
          Type.Unsafe<any>(
            Type.Union([
              Type.Array(Type.Unknown()),
              Type.String({ minLength: 1 }),
              Type.Number(),
              Type.Boolean(),
              Type.Null(),
              Type.Object({}),
            ]),
          ),
          Type.Unsafe<any>(
            Type.Union([
              Type.Array(Type.Unknown()),
              Type.String({ maxLength: 0 }),
              Type.Number(),
              Type.Boolean(),
              Type.Null(),
              Type.Object({}),
            ]),
          ),
        ]),
      ),
    ]),
  ),
  kind: Type.Optional(Type.Intersect([Type.Literal('a'), Type.String()])),
  owner: Type.Optional(
    Type.Intersect([
      Type.Union([IdSchema, Type.Array(Type.Any())]),
      Type.Unsafe<unknown>(
        Type.Union([
          Type.Array(Type.Any(), { minItems: 2 }),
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

export type Profile = Static<typeof ProfileSchema>
