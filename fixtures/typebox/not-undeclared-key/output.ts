import { Type, type Static } from 'typebox'

const LegacySchema = Type.Unsafe<any>(
  Type.Union([
    Type.Object({ legacy: Type.Any() }),
    Type.String(),
    Type.Number(),
    Type.Boolean(),
    Type.Null(),
    Type.Array(Type.Unknown()),
  ]),
)

export const UploadSchema = Type.Object(
  {
    file: Type.Optional(
      Type.Object(
        { path: Type.Optional(Type.String()) },
        {
          not: Type.Unsafe<any>(
            Type.Union([
              Type.Object({ url: Type.Any() }),
              Type.String(),
              Type.Number(),
              Type.Boolean(),
              Type.Null(),
              Type.Array(Type.Unknown()),
            ]),
          ),
        },
      ),
    ),
    range: Type.Optional(
      Type.Object(
        { from: Type.Optional(Type.Integer()), to: Type.Optional(Type.Integer()) },
        {
          not: Type.Unsafe<any>(
            Type.Union([
              Type.Object({}, { minProperties: 3 }),
              Type.String(),
              Type.Number(),
              Type.Boolean(),
              Type.Null(),
              Type.Array(Type.Unknown()),
            ]),
          ),
        },
      ),
    ),
    owner: Type.Optional(
      Type.Object(
        { id: Type.Optional(Type.Integer()) },
        {
          not: Type.Union([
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
            Type.Object({ id: Type.Literal(0) }),
          ]),
        },
      ),
    ),
  },
  { not: LegacySchema },
)

export type Upload = Static<typeof UploadSchema>
