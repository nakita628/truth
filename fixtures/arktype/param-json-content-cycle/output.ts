import { scope } from 'arktype'

const types = scope({
  SearchSchema: {
    'filter?': [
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
      'FilterSchema',
    ],
    'q?': 'string',
  },
  FilterSchema: { 'x?': 'string', 'back?': 'SearchSchema' },
}).export()

export const SearchSchema = types.SearchSchema

export type Search = typeof SearchSchema.infer
