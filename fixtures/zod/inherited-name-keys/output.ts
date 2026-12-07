import * as z from 'zod'

export const Names = z.object({
  named: z
    .preprocess(
      (val) =>
        typeof val === 'object' && val !== null && !Array.isArray(val)
          ? Object.assign(Object.create(null), val)
          : val,
      z.object({ constructor: z.string().exactOptional(), toString: z.string().exactOptional() }),
    )
    .exactOptional(),
  closed: z
    .preprocess(
      (val) =>
        typeof val === 'object' && val !== null && !Array.isArray(val)
          ? Object.assign(Object.create(null), val)
          : val,
      z.strictObject({ ['__proto__']: z.string().exactOptional(), a: z.string().exactOptional() }),
    )
    .exactOptional(),
})

export type Names = z.infer<typeof Names>
