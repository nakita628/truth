import * as z from 'zod'

export const Checked = z.object({
  sized: z
    .intersection(
      z
        .looseObject({ b: z.string().exactOptional() })
        .refine((val) => globalThis.Object.keys(val).length >= 2, { error: 'two keys' }),
      z.object({ c: z.any().exactOptional() }),
    )
    .exactOptional(),
  dependent: z
    .intersection(
      z
        .looseObject({ b: z.string().exactOptional(), c: z.string().exactOptional() })
        .refine((val) => !globalThis.Object.hasOwn(val, 'b') || globalThis.Object.hasOwn(val, 'c')),
      z.object({ d: z.any().exactOptional() }),
    )
    .exactOptional(),
})

export type Checked = z.infer<typeof Checked>
