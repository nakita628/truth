import * as z from 'zod'

export const Astral = z.object({
  text: z
    .string()
    .regex(/^[😀-😂]+$/u)
    .exactOptional(),
  keys: z
    .looseObject({})
    .refine((val) =>
      ((re) => Object.keys(val).every((key) => re.test(key)))(new RegExp('^[😀-😂]+$', 'u')),
    )
    .exactOptional(),
})

export type Astral = z.infer<typeof Astral>
