import { Type, type Static } from 'typebox'

export const NotStringSchema = Type.Any({
  not: Type.String(),
  errorMessage: 'Must not be a string',
})

export type NotString = Static<typeof NotStringSchema>
