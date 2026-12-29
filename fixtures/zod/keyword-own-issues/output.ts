import * as z from 'zod'

const TextSchema = z.string()

export const RequestSchema = z.object({
  text: z
    .any()
    .check((ctx) => {
      const val = ctx.value
      if (typeof val !== 'string') return
      const result = z.string().min(3).safeParse(val)
      if (!result.success) {
        for (const issue of result.error.issues) {
          ctx.issues.push({ ...issue, input: ctx.value, continue: true })
        }
      }
    })
    .exactOptional(),
  ref: z
    .intersection(
      TextSchema,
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
  pattern: z
    .any()
    .check((ctx) => {
      const val = ctx.value
      if (typeof val !== 'string') return
      const result = z.string().regex(/^b/).safeParse(val)
      if (!result.success) {
        for (const issue of result.error.issues) {
          ctx.issues.push({ ...issue, input: ctx.value, continue: true })
        }
      }
    })
    .exactOptional(),
  most: z
    .any()
    .check((ctx) => {
      const val = ctx.value
      if (typeof val !== 'number') return
      const result = z.number().max(10).safeParse(val)
      if (!result.success) {
        for (const issue of result.error.issues) {
          ctx.issues.push({ ...issue, input: ctx.value, continue: true })
        }
      }
    })
    .exactOptional(),
  above: z
    .intersection(
      z.union([z.string(), z.number()]),
      z.any().check((ctx) => {
        const val = ctx.value
        if (!((typeof val !== 'number' && typeof val !== 'bigint') || val > 0)) {
          ctx.issues.push({
            code: 'too_small',
            origin: typeof val,
            minimum: 0,
            inclusive: false,
            input: val,
            continue: true,
          })
        }
      }) as z.ZodType<unknown>,
    )
    .exactOptional(),
  step: z
    .any()
    .check((ctx) => {
      const val = ctx.value
      if (typeof val !== 'number') return
      const result = z.number().multipleOf(2).safeParse(val)
      if (!result.success) {
        for (const issue of result.error.issues) {
          ctx.issues.push({ ...issue, input: ctx.value, continue: true })
        }
      }
    })
    .exactOptional(),
  list: z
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
    .exactOptional(),
  items: z
    .any()
    .check((ctx) => {
      const val = ctx.value
      if (!globalThis.Array.isArray(val)) return
      const result = z.array(z.string()).safeParse(val)
      if (!result.success) {
        for (const issue of result.error.issues) {
          ctx.issues.push({ ...issue, input: ctx.value, continue: true })
        }
      }
    })
    .exactOptional(),
  keys: z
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
    .exactOptional(),
  pair: z
    .tuple([z.string()], z.unknown())
    .check((ctx) => {
      const val = ctx.value
      if (!(val.length >= 2)) {
        ctx.issues.push({
          code: 'too_small',
          origin: 'array',
          minimum: 2,
          inclusive: true,
          input: val,
          continue: true,
        })
      }
    })
    .exactOptional(),
  worded: z
    .any()
    .refine((val) => typeof val !== 'string' || z.string().min(3).safeParse(val).success, {
      error: 'too short',
    })
    .exactOptional(),
})

export type RequestType = z.infer<typeof RequestSchema>
