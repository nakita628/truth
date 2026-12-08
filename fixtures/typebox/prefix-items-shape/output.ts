import { Type, type Static } from 'typebox'

export const Tuples = Type.Cyclic(
  {
    Node: Type.Array(Type.Never(), { prefixItems: [Type.String(), Type.Ref('Node')] }),
    Tuples: Type.Object({
      open: Type.Optional(
        Type.Array(Type.Unknown(), { prefixItems: [Type.String(), Type.Integer()] }),
      ),
      rest: Type.Optional(Type.Array(Type.Boolean(), { prefixItems: [Type.String()] })),
      closed: Type.Optional(
        Type.Array(Type.Never(), { prefixItems: [Type.String(), Type.Integer()] }),
      ),
      pair: Type.Optional(Type.Tuple([Type.String(), Type.Integer()])),
      atLeast: Type.Optional(
        Type.Array(Type.Unknown(), { prefixItems: [Type.String(), Type.Integer()], minItems: 1 }),
      ),
      long: Type.Optional(
        Type.Array(Type.Unknown(), { prefixItems: [Type.String()], minItems: 2, maxItems: 3 }),
      ),
      tree: Type.Optional(Type.Ref('Node')),
    }),
  },
  'Tuples',
)

export type Tuples = Static<typeof Tuples>
