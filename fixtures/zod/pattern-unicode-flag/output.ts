import * as z from 'zod'

export const PatternSchema = z.object({
  word: z
    .string()
    .regex(/^(pay|details)$/i)
    .exactOptional(),
  phone: z
    .string()
    .regex(/^\d{3}\-\d{4}$/)
    .exactOptional(),
  snake: z
    .string()
    .regex(/^[a-z]+\_[a-z]+$/)
    .exactOptional(),
  mail: z
    .string()
    .regex(/^\w+\@\w+$/)
    .exactOptional(),
  brace: z.string().regex(/^{a}$/).exactOptional(),
  square: z.string().regex(/^a]$/).exactOptional(),
  headers: z
    .looseObject({})
    .refine((val) =>
      ((re) => globalThis.Object.keys(val).every((key) => re.test(key)))(
        new globalThis.RegExp('^x-', 'i'),
      ),
    )
    .exactOptional(),
  fields: z
    .looseObject({})
    .refine((val) =>
      (($re0: globalThis.RegExp | undefined) =>
        globalThis.Object.entries(val).every(
          ([key, value]) =>
            !($re0 ??= new globalThis.RegExp('^x\\_')).test(key) ||
            z.string().safeParse(value).success,
        ))(undefined),
    )
    .exactOptional(),
})

export type Pattern = z.infer<typeof PatternSchema>
