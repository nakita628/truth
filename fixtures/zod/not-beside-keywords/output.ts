import * as z from 'zod'

export const ContactsSchema = z.object({
  contact: z
    .object({ name: z.string() })
    .refine((val) => val !== null)
    .exactOptional(),
  method: z
    .object({
      name: z.string(),
      email: z.string().exactOptional(),
      phone: z.string().exactOptional(),
    })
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
                  ['email', 'phone'].every((key) => globalThis.Object.hasOwn(val, key)),
                )
                .safeParse(val).success,
          )
          .safeParse(val).success,
    )
    .exactOptional(),
  code: z
    .any()
    .refine((val) => typeof val !== 'string' || z.string().min(2).safeParse(val).success)
    .refine((val) => val !== 'ab')
    .exactOptional(),
})

export type Contacts = z.infer<typeof ContactsSchema>
