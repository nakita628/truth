import * as z from 'zod'

export const Proto = z.preprocess(
  (val) =>
    typeof val === 'object' && val !== null && !Array.isArray(val)
      ? Object.assign(Object.create(null), val)
      : val,
  z.object({
    ['__proto__']: z.object({ a: z.string() }),
    opts: z
      .looseObject({})
      .default({ ['__proto__']: { x: 1 } })
      .exactOptional(),
  }),
)

export type Proto = z.infer<typeof Proto>
