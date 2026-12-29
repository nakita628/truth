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
      z.any().check((ctx) => {
        const val = ctx.value
        if (typeof val !== 'object' || val === null || globalThis.Array.isArray(val)) return
        const result = z
          .looseObject({})
          .refine((val) => ['email'].every((key) => globalThis.Object.hasOwn(val, key)))
          .safeParse(val)
        if (!result.success) {
          for (const issue of result.error.issues) {
            ctx.issues.push({ ...issue, input: ctx.value, continue: true })
          }
        }
      }),
      z.any().check((ctx) => {
        const val = ctx.value
        if (typeof val !== 'object' || val === null || globalThis.Array.isArray(val)) return
        const result = z
          .looseObject({})
          .refine((val) => ['phone'].every((key) => globalThis.Object.hasOwn(val, key)))
          .safeParse(val)
        if (!result.success) {
          for (const issue of result.error.issues) {
            ctx.issues.push({ ...issue, input: ctx.value, continue: true })
          }
        }
      }),
    ]),
    z.union([
      z.any().check((ctx) => {
        const val = ctx.value
        if (typeof val !== 'object' || val === null || globalThis.Array.isArray(val)) return
        const result = z
          .looseObject({})
          .refine((val) => ['first'].every((key) => globalThis.Object.hasOwn(val, key)))
          .safeParse(val)
        if (!result.success) {
          for (const issue of result.error.issues) {
            ctx.issues.push({ ...issue, input: ctx.value, continue: true })
          }
        }
      }),
      z.any().check((ctx) => {
        const val = ctx.value
        if (typeof val !== 'object' || val === null || globalThis.Array.isArray(val)) return
        const result = z
          .looseObject({})
          .refine((val) => ['last'].every((key) => globalThis.Object.hasOwn(val, key)))
          .safeParse(val)
        if (!result.success) {
          for (const issue of result.error.issues) {
            ctx.issues.push({ ...issue, input: ctx.value, continue: true })
          }
        }
      }),
    ]),
  ) as z.ZodType<unknown>,
)

export type Contact = z.infer<typeof ContactSchema>
