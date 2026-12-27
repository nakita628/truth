import * as z from 'zod'

const Int64Schema = z
  .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
  .transform((val) => globalThis.BigInt(val))
  .pipe(z.int64())

export const AmountsSchema = z.object({
  inline: z
    .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
    .transform((val) => globalThis.BigInt(val))
    .pipe(z.int64().min(0n))
    .default(3n)
    .exactOptional(),
  ref: Int64Schema.check((ctx) => {
    const val = ctx.value
    if (!((typeof val !== 'number' && typeof val !== 'bigint') || val >= 0)) {
      ctx.issues.push({
        code: 'too_small',
        origin: typeof val,
        minimum: 0,
        inclusive: true,
        input: val,
        continue: true,
      })
    }
  }).exactOptional(),
  plain: Int64Schema.exactOptional(),
})

export type Amounts = z.infer<typeof AmountsSchema>
