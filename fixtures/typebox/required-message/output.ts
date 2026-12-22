import { Type, type Static } from 'typebox'

const TitleSchema = Type.String({ minLength: 1, errorMessage: { required: 'Enter a title' } })

export const SurveySchema = Type.Object({
  title: TitleSchema,
  summary: Type.Intersect([TitleSchema], { description: 'What the survey is about.' }),
  body: Type.String({ errorMessage: { required: 'Enter a body' } }),
  note: Type.String(),
})

export type Survey = Static<typeof SurveySchema>
