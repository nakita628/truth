import * as z from 'zod'

export const Defaulted = z.intersection(
  z
    .looseObject({ b: z.any().exactOptional() })
    .refine((val) => globalThis.Object.keys(val).length <= 1),
  z.object({ c: z.string().default('d').exactOptional() }),
)

export type Defaulted = z.infer<typeof Defaulted>
