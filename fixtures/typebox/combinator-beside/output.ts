import { Type, type Static } from 'typebox'

export const Beside = Type.Object({
  closed: Type.Optional(
    Type.Intersect([
      Type.Object({ b: Type.String() }),
      Type.Intersect(
        [
          Type.Object({ a: Type.Optional(Type.String()) }),
          Type.Object({ b: Type.Optional(Type.Any()) }),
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
  both: Type.Optional(Type.String({ minLength: 2 })),
})

export type Beside = Static<typeof Beside>
