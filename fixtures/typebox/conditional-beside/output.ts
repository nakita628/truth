import { Type, type Static } from 'typebox'

export const ConditionalSchema = Type.Object({
  one: Type.Optional(
    Type.Intersect([
      Type.Union([Type.Object({})]),
      Type.Unsafe<unknown>(
        Type.Union([
          Type.Object(
            {},
            {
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
            },
          ),
          Type.String(),
          Type.Number(),
          Type.Boolean(),
          Type.Null(),
          Type.Array(Type.Unknown()),
        ]),
      ),
    ]),
  ),
  all: Type.Optional(
    Type.Intersect([
      Type.Object({
        a: Type.Optional(Type.String()),
        b: Type.Optional(Type.Integer()),
        c: Type.Optional(Type.Integer()),
      }),
      Type.Unsafe<unknown>(
        Type.Union([
          Type.Object(
            {},
            {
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
              else: Type.Unsafe<any>(
                Type.Union([
                  Type.Object({ c: Type.Any() }),
                  Type.String(),
                  Type.Number(),
                  Type.Boolean(),
                  Type.Null(),
                  Type.Array(Type.Unknown()),
                ]),
              ),
            },
          ),
          Type.String(),
          Type.Number(),
          Type.Boolean(),
          Type.Null(),
          Type.Array(Type.Unknown()),
        ]),
      ),
    ]),
  ),
  bare: Type.Optional(
    Type.Unsafe<any>(
      Type.Union([
        Type.Object(
          {},
          {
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
          },
        ),
        Type.String(),
        Type.Number(),
        Type.Boolean(),
        Type.Null(),
        Type.Array(Type.Unknown()),
      ]),
    ),
  ),
})

export type Conditional = Static<typeof ConditionalSchema>
