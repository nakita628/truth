import { Type, type Static } from 'typebox'

export const BesideSchema = Type.Object({
  closed: Type.Optional(
    Type.Intersect([
      Type.Object({ b: Type.String() }),
      Type.Intersect(
        [
          Type.Object({ a: Type.Optional(Type.String()) }),
          Type.Object({ b: Type.Optional(Type.Unknown()) }),
        ],
        { unevaluatedProperties: false },
      ),
    ]),
  ),
  either: Type.Optional(
    Type.Union([Type.String(), Type.Number()], { errorMessage: 'a string or a number' }),
  ),
  any: Type.Optional(
    Type.Union([Type.String(), Type.Boolean()], { errorMessage: 'a string or a boolean' }),
  ),
})

export type Beside = Static<typeof BesideSchema>
