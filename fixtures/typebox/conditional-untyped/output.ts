import { Type, type Static } from 'typebox'

export const LimitsSchema = Type.Object({
  amount: Type.Optional(
    Type.Intersect([
      Type.Union([Type.String(), Type.Number()]),
      Type.Intersect([
        Type.Unknown(),
        Type.Unsafe<unknown>({
          if: Type.String(),
          then: Type.Unsafe<any>(
            Type.Union([
              Type.Array(Type.Unknown()),
              Type.String({ pattern: '^[0-9]+$' }),
              Type.Number(),
              Type.Boolean(),
              Type.Null(),
              Type.Object({}),
            ]),
          ),
          else: Type.Unsafe<any>(
            Type.Union([
              Type.Array(Type.Unknown()),
              Type.String(),
              Type.Number({ minimum: 0 }),
              Type.Boolean(),
              Type.Null(),
              Type.Object({}),
            ]),
          ),
          errorMessage: { then: 'digits only', else: 'not below zero' },
        }),
      ]),
    ]),
  ),
  size: Type.Optional(
    Type.Intersect([
      Type.Union([Type.Literal('s'), Type.Literal('xl'), Type.Literal(1), Type.Literal(20)]),
      Type.Unsafe<unknown>({
        if: Type.Number(),
        then: Type.Unsafe<any>(
          Type.Union([
            Type.Array(Type.Unknown()),
            Type.String(),
            Type.Number({ maximum: 9 }),
            Type.Boolean(),
            Type.Null(),
            Type.Object({}),
          ]),
        ),
      }),
    ]),
  ),
  note: Type.Optional(
    Type.Intersect([
      Type.Any(),
      Type.Unsafe<unknown>({
        if: Type.String(),
        then: Type.Unsafe<any>(
          Type.Union([
            Type.Array(Type.Unknown()),
            Type.String({ minLength: 2 }),
            Type.Number(),
            Type.Boolean(),
            Type.Null(),
            Type.Object({}),
          ]),
        ),
      }),
    ]),
  ),
  contact: Type.Optional(
    Type.Intersect([
      Type.Union([Type.String(), Type.Object({ phone: Type.Optional(Type.String()) })]),
      Type.Unsafe<unknown>(
        Type.Union([
          Type.Object(
            {},
            {
              if: Type.Object({}),
              then: Type.Object({
                phone: Type.Unsafe<any>(
                  Type.Union([
                    Type.Array(Type.Unknown()),
                    Type.String({ minLength: 3 }),
                    Type.Number(),
                    Type.Boolean(),
                    Type.Null(),
                    Type.Object({}),
                  ]),
                ),
              }),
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
})

export type Limits = Static<typeof LimitsSchema>
