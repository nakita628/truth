import * as z from 'zod'

export const LookupSchema = z.object({
  key: z
    .intersection(
      z.looseObject({}),
      z.union([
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
              .refine((val) => ['slug'].every((key) => globalThis.Object.hasOwn(val, key)))
              .safeParse(val).success,
        ),
      ]),
    )
    .exactOptional(),
  maybe: z
    .intersection(
      z.looseObject({}),
      z.union([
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
              .refine((val) => ['slug'].every((key) => globalThis.Object.hasOwn(val, key)))
              .safeParse(val).success,
        ),
      ]),
    )
    .nullable()
    .exactOptional(),
  both: z
    .intersection(
      z.looseObject({}),
      z.intersection(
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
              .refine((val) => ['slug'].every((key) => globalThis.Object.hasOwn(val, key)))
              .safeParse(val).success,
        ),
      ),
    )
    .exactOptional(),
})

export type Lookup = z.infer<typeof LookupSchema>
