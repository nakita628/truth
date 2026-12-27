import * as z from 'zod'

export const GlyphSchema = z.object({
  one: z.string().regex(/^.$/u).exactOptional(),
  few: z
    .string()
    .regex(/^.{1,3}$/u)
    .exactOptional(),
  other: z
    .string()
    .regex(/^[^a]$/u)
    .exactOptional(),
  solid: z.string().regex(/^\S$/u).exactOptional(),
  names: z
    .looseObject({})
    .refine((val) =>
      ((re) => globalThis.Object.keys(val).every((key) => re.test(key)))(
        new globalThis.RegExp('^.$', 'u'),
      ),
    )
    .exactOptional(),
  fields: z
    .looseObject({})
    .refine((val) =>
      (($re0: globalThis.RegExp | undefined) =>
        globalThis.Object.entries(val).every(
          ([key, value]) =>
            !($re0 ??= new globalThis.RegExp('^.$', 'u')).test(key) ||
            z.string().safeParse(value).success,
        ))(undefined),
    )
    .exactOptional(),
})

export type Glyph = z.infer<typeof GlyphSchema>
