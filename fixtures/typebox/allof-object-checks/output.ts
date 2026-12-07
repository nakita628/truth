import { Type, type Static } from 'typebox'

export const Checked = Type.Object({
  sized: Type.Optional(
    Type.Intersect([
      Type.Object(
        { b: Type.Optional(Type.String()) },
        { minProperties: 2, errorMessage: { minProperties: 'two keys' } },
      ),
      Type.Object({ c: Type.Optional(Type.Any()) }),
    ]),
  ),
  dependent: Type.Optional(
    Type.Intersect([
      Type.Object(
        { b: Type.Optional(Type.String()), c: Type.Optional(Type.String()) },
        { dependentRequired: { b: ['c'] } },
      ),
      Type.Object({ d: Type.Optional(Type.Any()) }),
    ]),
  ),
})

export type Checked = Static<typeof Checked>
