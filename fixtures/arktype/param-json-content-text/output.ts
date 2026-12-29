import { type } from 'arktype'

export const QuerySchema = ((s) =>
  type('unknown')
    .as<typeof s.inferIn>()
    .pipe((data, ctx) => {
      if (typeof data !== 'string') return data
      try {
        return globalThis.JSON.parse(data)
      } catch {
        return ctx.error('JSON text')
      }
    })
    .to(s))(type('string'))

export type Query = typeof QuerySchema.infer
