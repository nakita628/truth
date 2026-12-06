import * as z from 'zod'

export const Siblings = z.object({
  bare: z
    .intersection(
      z.union([z.string().nullable(), z.looseObject({ a: z.string().exactOptional() })]),
      z.object({}),
    )
    .exactOptional(),
  required: z.intersection(z.looseObject({ a: z.string() }), z.object({})).exactOptional(),
  either: z
    .intersection(
      z.looseObject({}).refine((val) => ['kind'].every((key) => Object.hasOwn(val, key))),
      z.xor([z.object({ a: z.string() }), z.object({ b: z.string() })]),
    )
    .exactOptional(),
})

export type Siblings = z.infer<typeof Siblings>
