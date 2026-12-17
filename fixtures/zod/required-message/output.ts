import * as z from 'zod'

type _Survey = { title: _Title; summary: _Title; body: string; note: string }

type _Title = string

const Title: z.ZodType<_Title> = z
  .string({ error: (issue) => (issue.input === undefined ? 'Enter a title' : undefined) })
  .min(1)

export const Survey: z.ZodType<_Survey> = z.object({
  title: z.lazy(() => Title),
  summary: z.lazy(() => Title).meta({ description: 'What the survey is about.' }),
  body: z.string({ error: (issue) => (issue.input === undefined ? 'Enter a body' : undefined) }),
  note: z.string(),
})

export type Survey = z.infer<typeof Survey>
