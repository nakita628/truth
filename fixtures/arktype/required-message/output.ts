import { scope, type } from 'arktype'

const types = scope({
  TitleSchema: type('string')
    .narrow(
      (data, ctx) =>
        globalThis.Array.from(data).length >= 1 ||
        ctx.reject({
          code: 'minLength',
          rule: 1,
          actual: globalThis.String(globalThis.Array.from(data).length),
        }),
    )
    .describe('Enter a title'),
  SurveySchema: {
    title: 'TitleSchema',
    summary: ['TitleSchema', '@', 'What the survey is about.'],
    body: type('string').describe('Enter a body'),
    note: 'string',
  },
}).export()

export const SurveySchema = types.SurveySchema

export type Survey = typeof SurveySchema.infer
