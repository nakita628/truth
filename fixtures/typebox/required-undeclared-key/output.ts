import { Type, type Static } from 'typebox'

const CodeSchema = Type.Unsafe<any>(
  Type.Union([
    Type.Object({ code: Type.Any() }),
    Type.String(),
    Type.Number(),
    Type.Boolean(),
    Type.Null(),
    Type.Array(Type.Unknown()),
  ]),
)

const SeqSchema = Type.Object({ seq: Type.Optional(Type.Integer()) })

export const RequestSchema = Type.Object({
  first: Type.Optional(
    Type.Intersect([
      Type.Intersect([
        Type.Object({ seq: Type.Optional(Type.Integer()) }),
        Type.Object({ code: Type.Optional(Type.Any()) }),
      ]),
      Type.Unsafe<unknown>({
        not: Type.Any({
          not: Type.Unsafe<any>(
            Type.Union([
              Type.Object({ code: Type.Any() }),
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
      Type.Intersect([
        Type.Object({ seq: Type.Optional(Type.Integer()) }),
        Type.Object({ code: Type.Optional(Type.Any()) }),
      ]),
      Type.Unsafe<unknown>({
        not: Type.Any({
          not: Type.Unsafe<any>(
            Type.Union([
              Type.Object({ code: Type.Any() }),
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
  named: Type.Optional(Type.Intersect([SeqSchema, CodeSchema])),
  either: Type.Optional(
    Type.Intersect([
      Type.Intersect([
        Type.Object({ seq: Type.Optional(Type.Integer()) }),
        Type.Object({ code: Type.Optional(Type.Any()), name: Type.Optional(Type.Any()) }),
      ]),
      Type.Unsafe<unknown>({
        not: Type.Any({
          not: Type.Union([
            Type.Unsafe<any>(
              Type.Union([
                Type.Object({ code: Type.Any() }),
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
        }),
      }),
    ]),
  ),
})

export type RequestType = Static<typeof RequestSchema>
