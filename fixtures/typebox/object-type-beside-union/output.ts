import { Type, type Static } from 'typebox'

export const LookupSchema = Type.Object({
  key: Type.Optional(
    Type.Intersect([
      Type.Record(Type.String(), Type.Any()),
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
              Type.Object({ slug: Type.Any() }),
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
  maybe: Type.Optional(
    Type.Union([
      Type.Intersect([
        Type.Record(Type.String(), Type.Any()),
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
                Type.Object({ slug: Type.Any() }),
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
      Type.Null(),
    ]),
  ),
  both: Type.Optional(
    Type.Intersect([
      Type.Record(Type.String(), Type.Any()),
      Type.Unsafe<unknown>(
        Type.Intersect([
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
              Type.Object({ slug: Type.Any() }),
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
})

export type Lookup = Static<typeof LookupSchema>
