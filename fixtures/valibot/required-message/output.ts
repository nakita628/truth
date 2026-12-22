import * as v from 'valibot'

const TitleSchema = v.pipe(v.string('Enter a title'), v.minCodePoints(1))

export const SurveySchema = v.object(
  {
    title: TitleSchema,
    summary: v.pipe(TitleSchema, v.description('What the survey is about.')),
    body: v.string(),
    note: v.string(),
  },
  (issue) => {
    if (issue.expected === '"title"') return 'Enter a title'
    if (issue.expected === '"summary"') return 'Enter a title'
    if (issue.expected === '"body"') return 'Enter a body'
    const message =
      v.getSpecificMessage(v.object, issue.lang) ??
      v.getSchemaMessage(issue.lang) ??
      v.getGlobalMessage(issue.lang)
    return message === undefined
      ? issue.message
      : typeof message === 'function'
        ? message(issue)
        : message
  },
)

export type Survey = v.InferOutput<typeof SurveySchema>
