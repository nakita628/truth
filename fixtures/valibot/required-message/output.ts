import * as v from 'valibot'

type _Survey = { title: _Title; summary: _Title; body: string; note: string }

type _Title = string

const Title: v.GenericSchema<unknown, _Title> = v.pipe(
  v.string('Enter a title'),
  v.minCodePoints(1),
)

export const Survey: v.GenericSchema<unknown, _Survey> = v.object(
  {
    title: v.lazy(() => Title),
    summary: v.pipe(
      v.lazy(() => Title),
      v.description('What the survey is about.'),
    ),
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

export type SurveyOutput = v.InferOutput<typeof Survey>
