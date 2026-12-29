import * as z from 'zod'

export const BesideSchema = z.object({
  union: z
    .intersection(
      z.union([z.int(), z.string()]),
      z.any().check((ctx) => {
        const val = ctx.value
        if (!((typeof val !== 'number' && typeof val !== 'bigint') || val >= 5)) {
          ctx.issues.push({
            code: 'too_small',
            origin: typeof val,
            minimum: 5,
            inclusive: true,
            input: val,
            continue: true,
          })
        }
      }) as z.ZodType<unknown>,
    )
    .exactOptional(),
  filled: z.xor([z.int(), z.string()]).default(1).exactOptional(),
  text: z.string().min(1).exactOptional(),
  list: z
    .intersection(
      z.array(z.int()),
      z.any().check((ctx) => {
        const val = ctx.value
        if (!globalThis.Array.isArray(val)) return
        const result = z.array(z.any()).min(1).safeParse(val)
        if (!result.success) {
          for (const issue of result.error.issues) {
            ctx.issues.push({ ...issue, input: ctx.value, continue: true })
          }
        }
      }) as z.ZodType<unknown>,
    )
    .exactOptional(),
})

export type Beside = z.infer<typeof BesideSchema>
