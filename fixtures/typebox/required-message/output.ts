import { Type, type Static } from 'typebox'

const Title = Type.String({ minLength: 1, errorMessage: { required: 'Enter a title' } })

export const Survey = Type.Object({
  title: Title,
  summary: Type.Intersect([Title], { description: 'What the survey is about.' }),
  body: Type.String({ errorMessage: { required: 'Enter a body' } }),
  note: Type.String(),
})

export type Survey = Static<typeof Survey>
