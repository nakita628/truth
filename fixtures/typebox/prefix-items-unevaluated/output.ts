import { Type, type Static } from 'typebox'

export const PairSchema = Type.Array(Type.Unknown(), {
  prefixItems: [Type.String(), Type.Number()],
})

export type Pair = Static<typeof PairSchema>
