import { type } from 'arktype'

export const QuerySchema = type('unknown')
  .pipe((data, ctx) => {
    if (typeof data !== 'string') return data
    try {
      return globalThis.JSON.parse(data)
    } catch {
      return ctx.error('JSON text')
    }
  })
  .to('string')

export type Query = typeof QuerySchema.infer
