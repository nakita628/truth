import * as z from 'zod'

export const BatchSchema = z.object({
  payload: z
    .any()
    .refine(
      (val) =>
        typeof val !== 'object' ||
        val === null ||
        globalThis.Array.isArray(val) ||
        z
          .looseObject({})
          .refine((val) => ['id'].every((key) => globalThis.Object.hasOwn(val, key)))
          .safeParse(val).success,
    )
    .refine(
      (val) =>
        !globalThis.Array.isArray(val) || z.array(z.object({ id: z.int() })).safeParse(val).success,
    )
    .exactOptional(),
  tag: z
    .any()
    .refine(
      (val) =>
        typeof val !== 'object' ||
        val === null ||
        globalThis.Array.isArray(val) ||
        z
          .looseObject({})
          .refine((val) => globalThis.Object.keys(val).length >= 1)
          .safeParse(val).success,
    )
    .refine(
      (val) =>
        (typeof val !== 'string' || z.string().min(2).safeParse(val).success) &&
        (typeof val !== 'number' || z.number().max(5).safeParse(val).success),
    )
    .exactOptional(),
  rule: z
    .any()
    .refine(
      (val) => !globalThis.Array.isArray(val) || z.array(z.any()).min(1).safeParse(val).success,
    )
    .refine(
      (val) =>
        !z
          .any()
          .refine(
            (val) =>
              typeof val !== 'object' ||
              val === null ||
              globalThis.Array.isArray(val) ||
              z
                .looseObject({})
                .refine((val) => ['a'].every((key) => globalThis.Object.hasOwn(val, key)))
                .safeParse(val).success,
          )
          .safeParse(val).success ||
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

export type Batch = z.infer<typeof BatchSchema>
