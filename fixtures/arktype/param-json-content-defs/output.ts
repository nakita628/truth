import { scope } from 'arktype'

const types = scope({
  CountSchema: 'number.integer',
  NameSchema: 'string',
  FilterSchema: [
    [
      'unknown',
      '=>',
      (data, ctx) => {
        if (typeof data !== 'string') return data
        try {
          return globalThis.JSON.parse(data)
        } catch {
          return ctx.error('JSON text')
        }
      },
    ],
    '|>',
    [
      { 'name?': 'NameSchema', 'count?': 'CountSchema' },
      '&',
      [
        'object',
        ':',
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
          ctx.mustBe('an object'),
      ],
    ],
  ],
}).export()

export const FilterSchema = types.FilterSchema

export type Filter = typeof FilterSchema.infer
