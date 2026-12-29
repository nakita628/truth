import { Type, type Static } from 'typebox'

const TagsSchema = Type.Array(Type.String())

export const UntypedSchema = Type.Object({
  sized: Type.Optional(
    Type.Unsafe<any>(
      Type.Union([
        Type.Array(Type.Any(), { minItems: 1, maxItems: 2, uniqueItems: true }),
        Type.String(),
        Type.Number(),
        Type.Boolean(),
        Type.Null(),
        Type.Object({}),
      ]),
    ),
  ),
  listed: Type.Optional(
    Type.Unsafe<any>(
      Type.Union([
        Type.Array(Type.String()),
        Type.String(),
        Type.Number(),
        Type.Boolean(),
        Type.Null(),
        Type.Object({}),
      ]),
    ),
  ),
  short: Type.Optional(
    Type.Unsafe<any>(
      Type.Union([
        Type.Array(Type.Unknown()),
        Type.String({ maxLength: 3 }),
        Type.Number(),
        Type.Boolean(),
        Type.Null(),
        Type.Object({}),
      ]),
    ),
  ),
  positive: Type.Optional(
    Type.Unsafe<any>(
      Type.Union([
        Type.Array(Type.Unknown()),
        Type.String(),
        Type.Number({ exclusiveMinimum: 0 }),
        Type.Boolean(),
        Type.Null(),
        Type.Object({}),
      ]),
    ),
  ),
  mixed: Type.Optional(
    Type.Unsafe<any>(
      Type.Union(
        [
          Type.Array(Type.Any(), { minItems: 1 }),
          Type.String({ minLength: 2 }),
          Type.Number(),
          Type.Boolean(),
          Type.Null(),
          Type.Object({}),
        ],
        { errorMessage: 'Too small' },
      ),
    ),
  ),
  refSized: Type.Optional(
    Type.Intersect([
      TagsSchema,
      Type.Unsafe<unknown>(
        Type.Union([
          Type.Array(Type.Any(), { minItems: 1 }),
          Type.String(),
          Type.Number(),
          Type.Boolean(),
          Type.Null(),
          Type.Object({}),
        ]),
      ),
    ]),
  ),
  bounded: Type.Optional(
    Type.Intersect([
      Type.Array(Type.String()),
      Type.Unsafe<unknown>(
        Type.Union([
          Type.Array(Type.Any(), { maxItems: 1 }),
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

export type Untyped = Static<typeof UntypedSchema>
