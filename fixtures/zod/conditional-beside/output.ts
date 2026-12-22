import * as z from 'zod'

export const ConditionalSchema = z.object({
  one: z
    .intersection(
      z.xor([z.object({})]),
      z.any().refine(
        (val) =>
          typeof val !== 'object' ||
          val === null ||
          globalThis.Array.isArray(val) ||
          z
            .looseObject({})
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
            .safeParse(val).success,
      ),
    )
    .exactOptional(),
  all: z
    .intersection(
      z.object({
        a: z.string().exactOptional(),
        b: z.int().exactOptional(),
        c: z.int().exactOptional(),
      }),
      z.any().refine(
        (val) =>
          typeof val !== 'object' ||
          val === null ||
          globalThis.Array.isArray(val) ||
          z
            .looseObject({})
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
            .refine(
              (val) =>
                z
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
                        .refine((val) => ['c'].every((key) => globalThis.Object.hasOwn(val, key)))
                        .safeParse(val).success,
                  )
                  .safeParse(val).success,
            )
            .safeParse(val).success,
      ),
    )
    .exactOptional(),
  bare: z
    .any()
    .refine(
      (val) =>
        typeof val !== 'object' ||
        val === null ||
        globalThis.Array.isArray(val) ||
        z
          .looseObject({})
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
          .safeParse(val).success,
    )
    .exactOptional(),
})

export type Conditional = z.infer<typeof ConditionalSchema>
