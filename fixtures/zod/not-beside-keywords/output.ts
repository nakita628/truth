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
          .check((ctx) => {
            const val = ctx.value
            if (typeof val !== 'object' || val === null || globalThis.Array.isArray(val)) return
            const result = z
              .looseObject({})
              .refine((val) =>
                ['email', 'phone'].every((key) => globalThis.Object.hasOwn(val, key)),
              )
              .safeParse(val)
            if (!result.success) {
              for (const issue of result.error.issues) {
                ctx.issues.push({ ...issue, input: ctx.value, continue: true })
              }
            }
          })
          .safeParse(val).success,
    )
    .exactOptional(),
  code: z
    .any()
    .check((ctx) => {
      const val = ctx.value
      if (typeof val !== 'string') return
      const result = z.string().min(2).safeParse(val)
      if (!result.success) {
        for (const issue of result.error.issues) {
          ctx.issues.push({ ...issue, input: ctx.value, continue: true })
        }
      }
    })
    .refine((val) => val !== 'ab')
    .exactOptional(),
})

export type Contacts = z.infer<typeof ContactsSchema>
