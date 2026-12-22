import * as z from 'zod'

export const SiblingsSchema = z.object({
  bare: z
    .intersection(
      z.union([
        z.string(),
        z.number(),
        z.boolean(),
        z.null(),
        z.array(z.any()),
        z.bigint(),
        z.looseObject({ a: z.string().exactOptional() }),
      ]),
      z.object({}),
    )
    .exactOptional(),
  required: z.intersection(z.looseObject({ a: z.string() }), z.object({})).exactOptional(),
  numberOrObject: z
    .intersection(
      z.union([
        z.string(),
        z.number(),
        z.boolean(),
        z.null(),
        z.array(z.any()),
        z.bigint(),
        z.looseObject({ a: z.string().exactOptional() }),
      ]),
      z.union([z.number(), z.object({})]),
    )
    .exactOptional(),
  stringOrObject: z
    .intersection(
      z.union([
        z.string(),
        z.number(),
        z.boolean(),
        z.null(),
        z.array(z.any()),
        z.bigint(),
        z.looseObject({ a: z.string().exactOptional() }),
      ]),
      z.union([z.string(), z.object({})]),
    )
    .exactOptional(),
  either: z
    .intersection(
      z
        .looseObject({})
        .refine((val) => ['kind'].every((key) => globalThis.Object.hasOwn(val, key))),
      z.xor([z.object({ a: z.string() }), z.object({ b: z.string() })]),
    )
    .exactOptional(),
})

export type Siblings = z.infer<typeof SiblingsSchema>
