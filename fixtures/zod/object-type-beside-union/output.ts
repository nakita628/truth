import * as z from 'zod'

export const LookupSchema = z.object({
  key: z
    .intersection(
      z.looseObject({}),
      z.union([
        z.any().check((ctx) => {
          const val = ctx.value
          if (typeof val !== 'object' || val === null || globalThis.Array.isArray(val)) return
          const result = z
            .looseObject({})
            .refine((val) => ['id'].every((key) => globalThis.Object.hasOwn(val, key)))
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
            .refine((val) => ['slug'].every((key) => globalThis.Object.hasOwn(val, key)))
            .safeParse(val)
          if (!result.success) {
            for (const issue of result.error.issues) {
              ctx.issues.push({ ...issue, input: ctx.value, continue: true })
            }
          }
        }),
      ]) as z.ZodType<unknown>,
    )
    .exactOptional(),
  maybe: z
    .intersection(
      z.looseObject({}),
      z.union([
        z.any().check((ctx) => {
          const val = ctx.value
          if (typeof val !== 'object' || val === null || globalThis.Array.isArray(val)) return
          const result = z
            .looseObject({})
            .refine((val) => ['id'].every((key) => globalThis.Object.hasOwn(val, key)))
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
            .refine((val) => ['slug'].every((key) => globalThis.Object.hasOwn(val, key)))
            .safeParse(val)
          if (!result.success) {
            for (const issue of result.error.issues) {
              ctx.issues.push({ ...issue, input: ctx.value, continue: true })
            }
          }
        }),
      ]) as z.ZodType<unknown>,
    )
    .nullable()
    .exactOptional(),
  both: z
    .intersection(
      z.looseObject({}),
      z.intersection(
        z.any().check((ctx) => {
          const val = ctx.value
          if (typeof val !== 'object' || val === null || globalThis.Array.isArray(val)) return
          const result = z
            .looseObject({})
            .refine((val) => ['id'].every((key) => globalThis.Object.hasOwn(val, key)))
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
            .refine((val) => ['slug'].every((key) => globalThis.Object.hasOwn(val, key)))
            .safeParse(val)
          if (!result.success) {
            for (const issue of result.error.issues) {
              ctx.issues.push({ ...issue, input: ctx.value, continue: true })
            }
          }
        }),
      ) as z.ZodType<unknown>,
    )
    .exactOptional(),
})

export type Lookup = z.infer<typeof LookupSchema>
