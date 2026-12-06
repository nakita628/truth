import { scope, type } from 'arktype'

const $ = scope({
  Tag: type('string').narrow(
    (data, ctx) => [...data].length >= 1 || ctx.mustBe('at least 1 character'),
  ),
  Query: {
    'tags?': [
      ['unknown', '=>', (data) => (data === 'null' ? null : data)],
      '|>',
      [
        [
          'unknown',
          '=>',
          (data) => (data === undefined || data === null || Array.isArray(data) ? data : [data]),
        ],
        '|>',
        'Tag[] | null',
      ],
    ],
    'pick?': (() => {
      let branches: readonly ((data: unknown) => unknown)[] | undefined
      return type('unknown').pipe((data, ctx): unknown => {
        branches ??= [
          $.type([
            [
              'unknown',
              '=>',
              (data) => (data === undefined || Array.isArray(data) ? data : [data]),
            ],
            '|>',
            'Tag[]',
          ]),
          type('string').pipe((data, ctx) => {
            const value = /^-?(?:0|[1-9]\d*)$/.test(data) ? Number(data) : Number.NaN
            return Number.isSafeInteger(value) ? value : ctx.error('an integer')
          }),
        ]
        for (const branch of branches) {
          const out = branch(data)
          if (!(out instanceof type.errors)) return out
        }
        return ctx.error('one of the members')
      })
    })(),
  },
})

const types = $.export()

export const Query = types.Query

export type Query = typeof Query.infer
