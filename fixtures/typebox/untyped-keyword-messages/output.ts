import { Type, type Static } from 'typebox'

export const KeysSchema = Type.Object({
  bounded: Type.Optional(
    Type.Unsafe<any>(
      Type.Union(
        [
          Type.Object(
            {},
            { minProperties: 1, maxProperties: 2, errorMessage: { minProperties: 'need one' } },
          ),
          Type.String(),
          Type.Number(),
          Type.Boolean(),
          Type.Null(),
          Type.Array(Type.Unknown()),
        ],
        { errorMessage: 'bad keys' },
      ),
    ),
  ),
  dependent: Type.Optional(
    Type.Unsafe<any>(
      Type.Union([
        Type.Object(
          {},
          {
            minProperties: 1,
            dependentRequired: { a: ['b'] },
            errorMessage: { dependentRequired: 'b goes with a' },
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
  conditional: Type.Optional(
    Type.Unsafe<any>(
      Type.Union(
        [
          Type.Object(
            {},
            {
              if: Type.Unsafe<any>(
                Type.Union([
                  Type.Object({ kind: Type.Any() }),
                  Type.String(),
                  Type.Number(),
                  Type.Boolean(),
                  Type.Null(),
                  Type.Array(Type.Unknown()),
                ]),
              ),
              then: Type.Unsafe<any>(
                Type.Union([
                  Type.Object({ name: Type.Any() }),
                  Type.String(),
                  Type.Number(),
                  Type.Boolean(),
                  Type.Null(),
                  Type.Array(Type.Unknown()),
                ]),
              ),
              else: Type.Unsafe<any>(
                Type.Union([
                  Type.Object({}, { maxProperties: 0 }),
                  Type.String(),
                  Type.Number(),
                  Type.Boolean(),
                  Type.Null(),
                  Type.Array(Type.Unknown()),
                ]),
              ),
              errorMessage: { then: 'a kind needs a name' },
            },
          ),
          Type.String(),
          Type.Number(),
          Type.Boolean(),
          Type.Null(),
          Type.Array(Type.Unknown()),
        ],
        { errorMessage: 'bad keys' },
      ),
    ),
  ),
  plain: Type.Optional(
    Type.Unsafe<any>(
      Type.Union(
        [
          Type.Object({}, { minProperties: 1 }),
          Type.String(),
          Type.Number(),
          Type.Boolean(),
          Type.Null(),
          Type.Array(Type.Unknown()),
        ],
        { errorMessage: 'bad keys' },
      ),
    ),
  ),
})

export type Keys = Static<typeof KeysSchema>
