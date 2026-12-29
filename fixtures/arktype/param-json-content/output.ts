import { type } from 'arktype'

export const PayloadSchema = ((s) =>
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
    .to(s))(type({ id: 'number.integer', 'tags?': 'string[]' }))

export type Payload = typeof PayloadSchema.infer
