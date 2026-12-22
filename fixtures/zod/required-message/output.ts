import * as z from 'zod'

const TitleSchema = z
  .string({ error: (issue) => (issue.input === undefined ? 'Enter a title' : undefined) })
  .min(1)

export const SurveySchema = z.object({
  title: TitleSchema,
  summary: TitleSchema.meta({ description: 'What the survey is about.' }),
  body: z.string({ error: (issue) => (issue.input === undefined ? 'Enter a body' : undefined) }),
  note: z.string(),
})

export type Survey = z.infer<typeof SurveySchema>
