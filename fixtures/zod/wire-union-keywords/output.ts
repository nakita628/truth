import * as z from 'zod'

export const QuerySchema = z.object({
  count: z
    .union([
      z.preprocess(
        (val) =>
          typeof val === 'string' && /^-?(?:0|[1-9]\d*)$/.test(val) ? globalThis.Number(val) : val,
        z.number().int().min(1),
      ),
    ])
    .check((ctx) => {
      const val = ctx.value
      if (!((typeof val !== 'number' && typeof val !== 'bigint') || val <= 5)) {
        ctx.issues.push({
          code: 'too_big',
          origin: typeof val,
          maximum: 5,
          inclusive: true,
          input: val,
          continue: true,
        })
      }
    })
    .exactOptional(),
  rank: z
    .union([
      z.preprocess(
        (val) =>
          typeof val === 'string' && /^-?(?:0|[1-9]\d*)$/.test(val) ? globalThis.Number(val) : val,
        z.number().int().min(1),
      ),
      z.stringbool(),
    ])
    .refine((val) => (typeof val !== 'number' && typeof val !== 'bigint') || val <= 5, {
      error: 'five at most',
    })
    .exactOptional(),
  code: z
    .union([
      z.preprocess(
        (val) =>
          typeof val === 'string' && /^-?(?:0|[1-9]\d*)$/.test(val) ? globalThis.Number(val) : val,
        z.number().int(),
      ),
      z.string(),
    ])
    .check((ctx) => {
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
    })
    .exactOptional(),
  level: z
    .union([
      z.preprocess(
        (val) =>
          typeof val === 'string' && /^-?(?:0|[1-9]\d*)$/.test(val) ? globalThis.Number(val) : val,
        z.number().int(),
      ),
      z.string(),
    ])
    .check((ctx) => {
      const val = ctx.value
      if (!((typeof val !== 'number' && typeof val !== 'bigint') || val <= 5)) {
        ctx.issues.push({
          code: 'too_big',
          origin: typeof val,
          maximum: 5,
          inclusive: true,
          input: val,
          continue: true,
        })
      }
    })
    .exactOptional(),
})

export type Query = z.infer<typeof QuerySchema>
