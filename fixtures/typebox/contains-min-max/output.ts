import { Type, type Static } from 'typebox'

export const NumbersSchema = Type.Array(Type.Any())

export type Numbers = Static<typeof NumbersSchema>
