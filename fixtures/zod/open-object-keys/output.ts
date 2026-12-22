import * as z from 'zod'

export const OpenSchema = z.object({
  open: z.looseObject({ a: z.string().exactOptional() }).exactOptional(),
  counted: z
    .looseObject({})
    .refine((val) => globalThis.Object.keys(val).length >= 2)
    .exactOptional(),
  merged: z
    .intersection(z.object({ a: z.string() }), z.looseObject({ b: z.string() }))
    .exactOptional(),
  cond: z
    .looseObject({ a: z.string().exactOptional(), b: z.string().exactOptional() })
    .refine(
      (val) =>
        !z.object({ a: z.literal('x') }).safeParse(val).success ||
        z
          .any()
          .refine(
            (val) =>
              typeof val !== 'object' ||
              val === null ||
              globalThis.Array.isArray(val) ||
              z
                .looseObject({})
                .refine((val) => ['b'].every((key) => globalThis.Object.hasOwn(val, key)))
                .safeParse(val).success,
          )
          .safeParse(val).success,
    )
    .exactOptional(),
})

export type Open = z.infer<typeof OpenSchema>
