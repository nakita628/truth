import * as z from 'zod'

export const Fallbacks = z.object({
  tags: z
    .array(z.string(), { error: 'bad tags' })
    .min(1)
    .max(2, { error: 'too many tags' })
    .refine((val) => new globalThis.Set(val).size === val.length)
    .exactOptional(),
  name: z
    .string({ error: 'bad name' })
    .check((ctx) => {
      if ([...ctx.value].length < 2)
        ctx.issues.push({
          code: 'too_small',
          minimum: 2,
          origin: 'string',
          inclusive: true,
          input: ctx.value,
        })
    })
    .exactOptional(),
  code: z
    .string()
    .check((ctx) => {
      if ([...ctx.value].length < 2)
        ctx.issues.push({
          code: 'too_small',
          minimum: 2,
          origin: 'string',
          inclusive: true,
          input: ctx.value,
        })
    })
    .exactOptional(),
})

export type Fallbacks = z.infer<typeof Fallbacks>
