import * as z from 'zod'

export const KeysSchema = z.object({
  bounded: z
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
      { error: 'need one' },
    )
    .refine(
      (val) =>
        typeof val !== 'object' ||
        val === null ||
        globalThis.Array.isArray(val) ||
        z
          .looseObject({})
          .refine((val) => globalThis.Object.keys(val).length <= 2)
          .safeParse(val).success,
      { error: 'bad keys' },
    )
    .exactOptional(),
  dependent: z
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
        typeof val !== 'object' ||
        val === null ||
        globalThis.Array.isArray(val) ||
        z
          .looseObject({})
          .refine(
            (val) => !globalThis.Object.hasOwn(val, 'a') || globalThis.Object.hasOwn(val, 'b'),
          )
          .safeParse(val).success,
      { error: 'b goes with a' },
    )
    .exactOptional(),
  conditional: z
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
                      .refine((val) => ['kind'].every((key) => globalThis.Object.hasOwn(val, key)))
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
                      .refine((val) => ['name'].every((key) => globalThis.Object.hasOwn(val, key)))
                      .safeParse(val).success,
                )
                .safeParse(val).success,
          )
          .safeParse(val).success,
      { error: 'a kind needs a name' },
    )
    .refine(
      (val) =>
        typeof val !== 'object' ||
        val === null ||
        globalThis.Array.isArray(val) ||
        z
          .looseObject({})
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
                      .refine((val) => ['kind'].every((key) => globalThis.Object.hasOwn(val, key)))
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
                      .refine((val) => globalThis.Object.keys(val).length <= 0)
                      .safeParse(val).success,
                )
                .safeParse(val).success,
          )
          .safeParse(val).success,
      { error: 'bad keys' },
    )
    .exactOptional(),
  plain: z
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
      { error: 'bad keys' },
    )
    .exactOptional(),
})

export type Keys = z.infer<typeof KeysSchema>
