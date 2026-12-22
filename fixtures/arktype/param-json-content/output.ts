import { type } from 'arktype'

export const PayloadSchema = type('unknown').pipe(
  (data) => {
    if (typeof data !== 'string') return data
    try {
      return globalThis.JSON.parse(data)
    } catch {
      return data
    }
  },
  type({ id: 'number.integer', 'tags?': 'string[]' }),
)

export type Payload = typeof PayloadSchema.infer
