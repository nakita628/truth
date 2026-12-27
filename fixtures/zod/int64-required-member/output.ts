import * as z from 'zod'

const PetSchema = z.object({
  id: z
    .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
    .transform((val) => globalThis.BigInt(val))
    .pipe(z.int64())
    .exactOptional(),
  name: z.string().exactOptional(),
})

export const RequestSchema = z.object({
  first: z
    .unknown()
    .refine(
      (val) =>
        !z
          .any()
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
                      .refine((val) => ['id'].every((key) => globalThis.Object.hasOwn(val, key)))
                      .safeParse(val).success,
                )
                .safeParse(val).success,
          )
          .safeParse(val).success,
    )
    .pipe(
      z.object({
        id: z
          .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
          .transform((val) => globalThis.BigInt(val))
          .pipe(z.int64())
          .exactOptional(),
        name: z.string().exactOptional(),
      }),
    )
    .exactOptional(),
  last: z
    .unknown()
    .refine(
      (val) =>
        !z
          .any()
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
                      .refine((val) => ['id'].every((key) => globalThis.Object.hasOwn(val, key)))
                      .safeParse(val).success,
                )
                .safeParse(val).success,
          )
          .safeParse(val).success,
    )
    .pipe(
      z.object({
        id: z
          .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
          .transform((val) => globalThis.BigInt(val))
          .pipe(z.int64())
          .exactOptional(),
        name: z.string().exactOptional(),
      }),
    )
    .exactOptional(),
  named: z
    .unknown()
    .refine(
      (val) =>
        !z
          .any()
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
                      .refine((val) => ['id'].every((key) => globalThis.Object.hasOwn(val, key)))
                      .safeParse(val).success,
                )
                .safeParse(val).success,
          )
          .safeParse(val).success,
    )
    .pipe(PetSchema)
    .exactOptional(),
  count: z
    .unknown()
    .refine(
      (val) =>
        !z
          .any()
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
                      .refine((val) => globalThis.Object.keys(val).length >= 2)
                      .safeParse(val).success,
                )
                .safeParse(val).success,
          )
          .safeParse(val).success,
    )
    .pipe(PetSchema)
    .exactOptional(),
  either: z
    .unknown()
    .refine(
      (val) =>
        !z
          .any()
          .refine(
            (val) =>
              !z
                .union([
                  z.any().refine(
                    (val) =>
                      typeof val !== 'object' ||
                      val === null ||
                      globalThis.Array.isArray(val) ||
                      z
                        .looseObject({})
                        .refine((val) => ['id'].every((key) => globalThis.Object.hasOwn(val, key)))
                        .safeParse(val).success,
                  ),
                  z.any().refine(
                    (val) =>
                      typeof val !== 'object' ||
                      val === null ||
                      globalThis.Array.isArray(val) ||
                      z
                        .looseObject({})
                        .refine((val) =>
                          ['name'].every((key) => globalThis.Object.hasOwn(val, key)),
                        )
                        .safeParse(val).success,
                  ),
                ])
                .safeParse(val).success,
          )
          .safeParse(val).success,
    )
    .pipe(PetSchema)
    .exactOptional(),
  nested: z
    .unknown()
    .refine(
      (val) =>
        !z
          .any()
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
                      .refine((val) => ['name'].every((key) => globalThis.Object.hasOwn(val, key)))
                      .safeParse(val).success,
                )
                .safeParse(val).success,
          )
          .safeParse(val).success,
    )
    .pipe(
      z
        .unknown()
        .refine(
          (val) =>
            !z
              .any()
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
                          .refine((val) =>
                            ['id'].every((key) => globalThis.Object.hasOwn(val, key)),
                          )
                          .safeParse(val).success,
                    )
                    .safeParse(val).success,
              )
              .safeParse(val).success,
        )
        .pipe(PetSchema),
    )
    .exactOptional(),
})

export type Request = z.infer<typeof RequestSchema>
