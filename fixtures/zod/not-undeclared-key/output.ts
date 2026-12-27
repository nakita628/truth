import * as z from 'zod'

const LegacySchema = z.any().refine(
  (val) =>
    typeof val !== 'object' ||
    val === null ||
    globalThis.Array.isArray(val) ||
    z
      .looseObject({})
      .refine((val) => ['legacy'].every((key) => globalThis.Object.hasOwn(val, key)))
      .safeParse(val).success,
)

export const UploadSchema = z
  .looseObject({
    file: z
      .looseObject({ path: z.string().exactOptional() })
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
                  .refine((val) => ['url'].every((key) => globalThis.Object.hasOwn(val, key)))
                  .safeParse(val).success,
            )
            .safeParse(val).success,
      )
      .exactOptional(),
    range: z
      .looseObject({ from: z.int().exactOptional(), to: z.int().exactOptional() })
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
                  .refine((val) => globalThis.Object.keys(val).length >= 3)
                  .safeParse(val).success,
            )
            .safeParse(val).success,
      )
      .exactOptional(),
    owner: z
      .looseObject({ id: z.int().exactOptional() })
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
                    .refine((val) => ['name'].every((key) => globalThis.Object.hasOwn(val, key)))
                    .safeParse(val).success,
              ),
              z.object({ id: z.literal(0) }),
            ])
            .safeParse(val).success,
      )
      .exactOptional(),
  })
  .refine((val) => !LegacySchema.safeParse(val).success)

export type Upload = z.infer<typeof UploadSchema>
