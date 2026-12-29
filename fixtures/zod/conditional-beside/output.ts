import * as z from 'zod'

export const ConditionalSchema = z.object({
  one: z
    .intersection(
      z.xor([z.object({})]),
      z.any().check((ctx) => {
        const val = ctx.value
        if (typeof val !== 'object' || val === null || globalThis.Array.isArray(val)) return
        const result = z
          .looseObject({})
          .refine(
            (val) =>
              !z
                .any()
                .check((ctx) => {
                  const val = ctx.value
                  if (typeof val !== 'object' || val === null || globalThis.Array.isArray(val))
                    return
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
                  if (typeof val !== 'object' || val === null || globalThis.Array.isArray(val))
                    return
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
          .safeParse(val)
        if (!result.success) {
          for (const issue of result.error.issues) {
            ctx.issues.push({ ...issue, input: ctx.value, continue: true })
          }
        }
      }) as z.ZodType<unknown>,
    )
    .exactOptional(),
  all: z
    .intersection(
      z.object({
        a: z.string().exactOptional(),
        b: z.int().exactOptional(),
        c: z.int().exactOptional(),
      }),
      z.any().check((ctx) => {
        const val = ctx.value
        if (typeof val !== 'object' || val === null || globalThis.Array.isArray(val)) return
        const result = z
          .looseObject({})
          .refine(
            (val) =>
              !z
                .any()
                .check((ctx) => {
                  const val = ctx.value
                  if (typeof val !== 'object' || val === null || globalThis.Array.isArray(val))
                    return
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
                  if (typeof val !== 'object' || val === null || globalThis.Array.isArray(val))
                    return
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
          .refine(
            (val) =>
              z
                .any()
                .check((ctx) => {
                  const val = ctx.value
                  if (typeof val !== 'object' || val === null || globalThis.Array.isArray(val))
                    return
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
                  if (typeof val !== 'object' || val === null || globalThis.Array.isArray(val))
                    return
                  const result = z
                    .looseObject({})
                    .refine((val) => ['c'].every((key) => globalThis.Object.hasOwn(val, key)))
                    .safeParse(val)
                  if (!result.success) {
                    for (const issue of result.error.issues) {
                      ctx.issues.push({ ...issue, input: ctx.value, continue: true })
                    }
                  }
                })
                .safeParse(val).success,
          )
          .safeParse(val)
        if (!result.success) {
          for (const issue of result.error.issues) {
            ctx.issues.push({ ...issue, input: ctx.value, continue: true })
          }
        }
      }) as z.ZodType<unknown>,
    )
    .exactOptional(),
  bare: z
    .any()
    .check((ctx) => {
      const val = ctx.value
      if (typeof val !== 'object' || val === null || globalThis.Array.isArray(val)) return
      const result = z
        .looseObject({})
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
        .safeParse(val)
      if (!result.success) {
        for (const issue of result.error.issues) {
          ctx.issues.push({ ...issue, input: ctx.value, continue: true })
        }
      }
    })
    .exactOptional(),
})

export type Conditional = z.infer<typeof ConditionalSchema>
