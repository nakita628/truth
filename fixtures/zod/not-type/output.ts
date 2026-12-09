import * as z from 'zod'

export const Schema = z.object({
  review_target: z
    .union([
      z
        .string()
        .min(1)
        .check((ctx) => {
          if ([...ctx.value].length > 96)
            ctx.issues.push({
              code: 'too_big',
              maximum: 96,
              origin: 'string',
              inclusive: true,
              input: ctx.value,
            })
        }),
      z.null(),
    ])
    .exactOptional(),
  id: z
    .string()
    .nullable()
    .refine((val) => val === null || !['root'].includes(val)),
})

export type Schema = z.infer<typeof Schema>
