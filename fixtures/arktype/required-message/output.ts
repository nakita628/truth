import { scope, type } from 'arktype'

const types = scope({
  Title: type('string')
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
  Survey: {
    title: 'Title',
    summary: ['Title', '@', 'What the survey is about.'],
    body: type('string').describe('Enter a body'),
    note: 'string',
  },
}).export()

export const Survey = types.Survey

export type Survey = typeof Survey.infer
