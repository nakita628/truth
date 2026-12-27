import * as z from 'zod'

export const OpenSchema = z.object({
  open: z.looseObject({ a: z.string().exactOptional() }).exactOptional(),
  counted: z
    .looseObject({})
    .check((ctx) => {
      const val = ctx.value
      if (!(globalThis.Object.keys(val).length >= 2)) {
        ctx.issues.push({
          code: 'too_small',
          origin: 'object',
          minimum: 2,
          inclusive: true,
          input: val,
          continue: true,
        })
      }
    })
    .exactOptional(),
  merged: z
    .intersection(z.object({ a: z.string() }), z.looseObject({ b: z.string() }))
    .exactOptional(),
  cond: z
    .looseObject({ a: z.string().exactOptional(), b: z.string().exactOptional() })
    .refine(
      (val) =>
        !z.object({ a: z.literal('x') }).safeParse(val).success ||
        z
          .any()
          .check((ctx) => {
            const val = ctx.value
            if (typeof val !== 'object' || val === null || globalThis.Array.isArray(val)) return
            const result = z
              .looseObject({})
              .refine((val) => ['b'].every((key) => globalThis.Object.hasOwn(val, key)))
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
})

export type Open = z.infer<typeof OpenSchema>
