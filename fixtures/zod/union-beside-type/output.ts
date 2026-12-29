import * as z from 'zod'

export const BesideSchema = z.object({
  batch: z
    .intersection(
      z.array(z.object({ sku: z.string() })).min(1),
      z.union([
        z.any().check((ctx) => {
          const val = ctx.value
          if (!globalThis.Array.isArray(val)) return
          const result = z.array(z.any()).max(1).safeParse(val)
          if (!result.success) {
            for (const issue of result.error.issues) {
              ctx.issues.push({ ...issue, input: ctx.value, continue: true })
            }
          }
        }),
        z.any().check((ctx) => {
          const val = ctx.value
          if (!globalThis.Array.isArray(val)) return
          const result = z.array(z.any()).min(3).safeParse(val)
          if (!result.success) {
            for (const issue of result.error.issues) {
              ctx.issues.push({ ...issue, input: ctx.value, continue: true })
            }
          }
        }),
      ]) as z.ZodType<unknown>,
    )
    .exactOptional(),
  code: z
    .intersection(
      z.string({ error: 'a code' }),
      z.xor(
        [
          z.any().check((ctx) => {
            const val = ctx.value
            if (typeof val !== 'string') return
            const result = z.string().max(1).safeParse(val)
            if (!result.success) {
              for (const issue of result.error.issues) {
                ctx.issues.push({ ...issue, input: ctx.value, continue: true })
              }
            }
          }),
          z.any().check((ctx) => {
            const val = ctx.value
            if (typeof val !== 'string') return
            const result = z.string().min(3).safeParse(val)
            if (!result.success) {
              for (const issue of result.error.issues) {
                ctx.issues.push({ ...issue, input: ctx.value, continue: true })
              }
            }
          }),
        ],
        { error: 'a code' },
      ) as z.ZodType<unknown>,
    )
    .exactOptional(),
  level: z
    .intersection(
      z.int(),
      z.union([
        z.any().check((ctx) => {
          const val = ctx.value
          if (typeof val !== 'number') return
          const result = z.number().min(10).safeParse(val)
          if (!result.success) {
            for (const issue of result.error.issues) {
              ctx.issues.push({ ...issue, input: ctx.value, continue: true })
            }
          }
        }),
        z.any().check((ctx) => {
          const val = ctx.value
          if (typeof val !== 'number') return
          const result = z.number().max(0).safeParse(val)
          if (!result.success) {
            for (const issue of result.error.issues) {
              ctx.issues.push({ ...issue, input: ctx.value, continue: true })
            }
          }
        }),
      ]) as z.ZodType<unknown>,
    )
    .exactOptional(),
  label: z.intersection(z.xor([z.literal('cover'), z.boolean()]), z.string()).exactOptional(),
  kind: z.xor([z.literal('a'), z.literal('b')]).exactOptional(),
})

export type Beside = z.infer<typeof BesideSchema>
