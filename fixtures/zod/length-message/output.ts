import * as z from 'zod'

export const Code = z.object({
  code: z
    .string()
    .check((ctx) => {
      if ([...ctx.value].length < 6)
        ctx.issues.push({
          code: 'too_small',
          minimum: 6,
          origin: 'string',
          inclusive: true,
          exact: true,
          input: ctx.value,
          message: 'Code must be exactly 6 characters',
        })
    })
    .check((ctx) => {
      if ([...ctx.value].length > 6)
        ctx.issues.push({
          code: 'too_big',
          maximum: 6,
          origin: 'string',
          inclusive: true,
          exact: true,
          input: ctx.value,
          message: 'Code must be exactly 6 characters',
        })
    }),
})

export type Code = z.infer<typeof Code>
