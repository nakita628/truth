import { Type, type Static } from 'typebox'

export const NumbersSchema = Type.Array(Type.Any(), {
  contains: Type.Number(),
  minContains: 1,
  maxContains: 3,
})

export type Numbers = Static<typeof NumbersSchema>
