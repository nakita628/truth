import { scope, type } from 'arktype'

const $ = scope({
  EvenSchema: 'number.integer % 2',
  LowSchema: 'number.integer <= 2',
  QuerySchema: {
    'level?': () =>
      $.type(
        type('string')
          .pipe((data, ctx) => {
            const value = /^-?(?:0|[1-9]\d*)$/.test(data)
              ? globalThis.Number(data)
              : globalThis.Number.NaN
            return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
          })
          .to('1 | 2 | 3'),
      ).narrow((data: unknown): boolean => !$.type('number.integer <= 2').allows(data)),
    'step?': () =>
      $.type(
        type('string')
          .pipe((data, ctx) => {
            const value = /^-?(?:0|[1-9]\d*)$/.test(data)
              ? globalThis.Number(data)
              : globalThis.Number.NaN
            return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
          })
          .to('1 | 2 | 15'),
      ).narrow(
        (data: unknown): boolean =>
          !$.type('number.integer <= 2').allows(data) || $.type('number.integer % 2').allows(data),
      ),
  },
})

const types = $.export()

export const QuerySchema = types.QuerySchema

export type Query = typeof QuerySchema.infer
