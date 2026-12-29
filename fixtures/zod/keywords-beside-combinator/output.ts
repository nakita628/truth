import * as z from 'zod'

const IdSchema = z
  .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
  .transform((val) => globalThis.BigInt(val))
  .pipe(z.int64())

const NameSchema = z.string()

export const ProfileSchema = z.object({
  nickname: z
    .intersection(
      NameSchema,
      z.any().check((ctx) => {
        const val = ctx.value
        if (!(typeof val !== 'string' || globalThis.Array.from(val).length <= 3)) {
          ctx.issues.push({
            code: 'too_big',
            origin: 'string',
            maximum: 3,
            inclusive: true,
            input: val,
            continue: true,
          })
        }
      }) as z.ZodType<unknown>,
    )
    .exactOptional(),
  code: z
    .intersection(
      z.union([z.string(), z.null()]),
      z.any().check((ctx) => {
        const val = ctx.value
        if (!(typeof val !== 'string' || globalThis.Array.from(val).length >= 3)) {
          ctx.issues.push({
            code: 'too_small',
            origin: 'string',
            minimum: 3,
            inclusive: true,
            input: val,
            continue: true,
          })
        }
      }) as z.ZodType<unknown>,
    )
    .exactOptional(),
  count: z
    .intersection(
      z.xor([z.number(), z.null()]),
      z.any().check((ctx) => {
        const val = ctx.value
        if (!((typeof val !== 'number' && typeof val !== 'bigint') || val <= 3)) {
          ctx.issues.push({
            code: 'too_big',
            origin: typeof val,
            maximum: 3,
            inclusive: true,
            input: val,
            continue: true,
          })
        }
      }) as z.ZodType<unknown>,
    )
    .exactOptional(),
  list: z
    .intersection(
      z.union([z.array(z.any()), z.null()]),
      z.any().check((ctx) => {
        const val = ctx.value
        if (!globalThis.Array.isArray(val)) return
        const result = z.array(z.string()).min(2).safeParse(val)
        if (!result.success) {
          for (const issue of result.error.issues) {
            ctx.issues.push({ ...issue, input: ctx.value, continue: true })
          }
        }
      }) as z.ZodType<unknown>,
    )
    .exactOptional(),
  unit: z
    .intersection(
      z.intersection(z.string(), z.enum(['a', 'b'])),
      z.union([
        z.any().check((ctx) => {
          const val = ctx.value
          if (typeof val !== 'string') return
          const result = z.string().min(1).safeParse(val)
          if (!result.success) {
            for (const issue of result.error.issues) {
              ctx.issues.push({ ...issue, input: ctx.value, continue: true })
            }
          }
        }),
        z.any().check((ctx) => {
          const val = ctx.value
          if (typeof val !== 'string') return
          const result = z.string().max(0).safeParse(val)
          if (!result.success) {
            for (const issue of result.error.issues) {
              ctx.issues.push({ ...issue, input: ctx.value, continue: true })
            }
          }
        }),
      ]) as z.ZodType<unknown>,
    )
    .exactOptional(),
  kind: z.intersection(z.literal('a'), z.string()).exactOptional(),
  owner: z
    .unknown()
    .refine(
      (val) =>
        !z
          .any()
          .refine(
            (val) =>
              !z
                .any()
                .check((ctx) => {
                  const val = ctx.value
                  if (!globalThis.Array.isArray(val)) return
                  const result = z.array(z.any()).min(2).safeParse(val)
                  if (!result.success) {
                    for (const issue of result.error.issues) {
                      ctx.issues.push({ ...issue, input: ctx.value, continue: true })
                    }
                  }
                })
                .safeParse(val).success,
          )
          .safeParse(val).success,
    )
    .pipe(z.union([IdSchema, z.array(z.any())]))
    .exactOptional(),
})

export type Profile = z.infer<typeof ProfileSchema>
