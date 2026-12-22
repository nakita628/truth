import * as z from 'zod'

export const OwnKeysSchema = z.object({
  dep: z
    .looseObject({ a: z.string().exactOptional() })
    .refine(
      (val) =>
        !globalThis.Object.hasOwn(val, "it's") || globalThis.Object.hasOwn(val, 'back\\slash'),
    )
    .refine(
      (val) =>
        !globalThis.Object.hasOwn(val, 'toString') ||
        z.object({ x: z.int() }).safeParse(val).success,
    )
    .exactOptional(),
  req: z
    .looseObject({})
    .refine((val) => ['toString'].every((key) => globalThis.Object.hasOwn(val, key)))
    .exactOptional(),
})

export type OwnKeys = z.infer<typeof OwnKeysSchema>
