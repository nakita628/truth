import { type } from 'arktype'

export const IdsSchema = ((s) =>
  type('unknown')
    .as<typeof s.inferIn>()
    .pipe(
      (data) => ((data as unknown) === '' ? undefined : data),
      (data, ctx) => {
        if (typeof data !== 'string') return data
        try {
          return globalThis.JSON.parse(data)
        } catch {
          return ctx.error('JSON text')
        }
      },
    )
    .to(s))(type('number.integer[]'))

export type Ids = typeof IdsSchema.infer
