import * as z from 'zod'

export const BatchSchema = z.object({
  payload: z
    .any()
    .check((ctx) => {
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
    })
    .check((ctx) => {
      const val = ctx.value
      if (!globalThis.Array.isArray(val)) return
      const result = z.array(z.object({ id: z.int() })).safeParse(val)
      if (!result.success) {
        for (const issue of result.error.issues) {
          ctx.issues.push({ ...issue, input: ctx.value, continue: true })
        }
      }
    })
    .exactOptional(),
  tag: z
    .any()
    .check((ctx) => {
      const val = ctx.value
      if (typeof val !== 'object' || val === null || globalThis.Array.isArray(val)) return
      const result = z
        .looseObject({})
        .check((ctx) => {
          const val = ctx.value
          if (!(globalThis.Object.keys(val).length >= 1)) {
            ctx.issues.push({
              code: 'too_small',
              origin: 'object',
              minimum: 1,
              inclusive: true,
              input: val,
              continue: true,
            })
          }
        })
        .safeParse(val)
      if (!result.success) {
        for (const issue of result.error.issues) {
          ctx.issues.push({ ...issue, input: ctx.value, continue: true })
        }
      }
    })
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
    .check((ctx) => {
      const val = ctx.value
      if (typeof val !== 'number') return
      const result = z.number().max(5).safeParse(val)
      if (!result.success) {
        for (const issue of result.error.issues) {
          ctx.issues.push({ ...issue, input: ctx.value, continue: true })
        }
      }
    })
    .exactOptional(),
  rule: z
    .any()
    .check((ctx) => {
      const val = ctx.value
      if (!globalThis.Array.isArray(val)) return
      const result = z.array(z.any()).min(1).safeParse(val)
      if (!result.success) {
        for (const issue of result.error.issues) {
          ctx.issues.push({ ...issue, input: ctx.value, continue: true })
        }
      }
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
              .refine((val) => ['a'].every((key) => globalThis.Object.hasOwn(val, key)))
              .safeParse(val)
            if (!result.success) {
              for (const issue of result.error.issues) {
                ctx.issues.push({ ...issue, input: ctx.value, continue: true })
              }
            }
          })
          .safeParse(val).success ||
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

export type Batch = z.infer<typeof BatchSchema>
