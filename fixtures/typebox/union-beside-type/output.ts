import { Type, type Static } from 'typebox'

export const BesideSchema = Type.Object({
  batch: Type.Optional(
    Type.Intersect([
      Type.Array(Type.Object({ sku: Type.String() }), { minItems: 1 }),
      Type.Unsafe<unknown>(
        Type.Union([
          Type.Unsafe<any>(
            Type.Union([
              Type.Array(Type.Any(), { maxItems: 1 }),
              Type.String(),
              Type.Number(),
              Type.Boolean(),
              Type.Null(),
              Type.Object({}),
            ]),
          ),
          Type.Unsafe<any>(
            Type.Union([
              Type.Array(Type.Any(), { minItems: 3 }),
              Type.String(),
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
  code: Type.Optional(
    Type.Intersect([
      Type.String({ errorMessage: 'a code' }),
      Type.Unsafe<unknown>(
        Type.Union(
          [
            Type.Unsafe<any>(
              Type.Union([
                Type.Array(Type.Unknown()),
                Type.String({ maxLength: 1 }),
                Type.Number(),
                Type.Boolean(),
                Type.Null(),
                Type.Object({}),
              ]),
            ),
            Type.Unsafe<any>(
              Type.Union([
                Type.Array(Type.Unknown()),
                Type.String({ minLength: 3 }),
                Type.Number(),
                Type.Boolean(),
                Type.Null(),
                Type.Object({}),
              ]),
            ),
          ],
          { errorMessage: 'a code' },
        ),
      ),
    ]),
  ),
  level: Type.Optional(
    Type.Intersect([
      Type.Integer(),
      Type.Unsafe<unknown>(
        Type.Union([
          Type.Unsafe<any>(
            Type.Union([
              Type.Array(Type.Unknown()),
              Type.String(),
              Type.Number({ minimum: 10 }),
              Type.Boolean(),
              Type.Null(),
              Type.Object({}),
            ]),
          ),
          Type.Unsafe<any>(
            Type.Union([
              Type.Array(Type.Unknown()),
              Type.String(),
              Type.Number({ maximum: 0 }),
              Type.Boolean(),
              Type.Null(),
              Type.Object({}),
            ]),
          ),
        ]),
      ),
    ]),
  ),
  label: Type.Optional(
    Type.Intersect([Type.Union([Type.Literal('cover'), Type.Boolean()]), Type.String()]),
  ),
  kind: Type.Optional(Type.Union([Type.Literal('a'), Type.Literal('b')])),
})

export type Beside = Static<typeof BesideSchema>
