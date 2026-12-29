import { type } from 'arktype'

export const PayloadSchema = type('unknown').pipe(
  (data, ctx) => {
    if (typeof data !== 'string') return data
    try {
      return globalThis.JSON.parse(data)
    } catch {
      return ctx.error('JSON text')
    }
  },
  type({ id: 'number.integer', 'tags?': 'string[]' }),
)

export type Payload = typeof PayloadSchema.infer
