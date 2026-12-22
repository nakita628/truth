import * as z from 'zod'

export const ContactSchema = z.intersection(
  z.looseObject({
    email: z.string().exactOptional(),
    phone: z.string().exactOptional(),
    first: z.string().exactOptional(),
    last: z.string().exactOptional(),
  }),
  z.intersection(
    z.xor([
      z.any().refine(
        (val) =>
          typeof val !== 'object' ||
          val === null ||
          globalThis.Array.isArray(val) ||
          z
            .looseObject({})
            .refine((val) => ['email'].every((key) => globalThis.Object.hasOwn(val, key)))
            .safeParse(val).success,
      ),
      z.any().refine(
        (val) =>
          typeof val !== 'object' ||
          val === null ||
          globalThis.Array.isArray(val) ||
          z
            .looseObject({})
            .refine((val) => ['phone'].every((key) => globalThis.Object.hasOwn(val, key)))
            .safeParse(val).success,
      ),
    ]),
    z.union([
      z.any().refine(
        (val) =>
          typeof val !== 'object' ||
          val === null ||
          globalThis.Array.isArray(val) ||
          z
            .looseObject({})
            .refine((val) => ['first'].every((key) => globalThis.Object.hasOwn(val, key)))
            .safeParse(val).success,
      ),
      z.any().refine(
        (val) =>
          typeof val !== 'object' ||
          val === null ||
          globalThis.Array.isArray(val) ||
          z
            .looseObject({})
            .refine((val) => ['last'].every((key) => globalThis.Object.hasOwn(val, key)))
            .safeParse(val).success,
      ),
    ]),
  ),
)

export type Contact = z.infer<typeof ContactSchema>
