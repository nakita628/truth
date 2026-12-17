import { Type, type Static } from 'typebox'

const Title = Type.String({ minLength: 1, errorMessage: { required: 'Enter a title' } })

export const Survey = Type.Object({
  title: Title,
  summary: Title,
  body: Type.String({ errorMessage: { required: 'Enter a body' } }),
  note: Type.String(),
})

export type Survey = Static<typeof Survey>
