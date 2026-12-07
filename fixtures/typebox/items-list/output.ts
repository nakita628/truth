import { Type, type Static } from 'typebox'

export const Pair = Type.Tuple([Type.String(), Type.Integer()])

export type Pair = Static<typeof Pair>
