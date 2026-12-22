import * as z from 'zod'

export const KeyChecksSchema = z.object({
  counted: z
    .looseObject({})
    .refine((val) => globalThis.Object.keys(val).length >= 2)
    .exactOptional(),
  loose: z
    .looseObject({})
    .refine((val) => globalThis.Object.keys(val).length <= 1)
    .exactOptional(),
  dep: z
    .looseObject({})
    .refine((val) => !globalThis.Object.hasOwn(val, 'a') || globalThis.Object.hasOwn(val, 'b'))
    .exactOptional(),
  open: z.looseObject({}).exactOptional(),
  strings: z
    .looseObject({})
    .refine((val) => globalThis.Object.keys(val).length >= 1)
    .refine((val) =>
      globalThis.Object.values(val).every((value) => z.string().safeParse(value).success),
    )
    .exactOptional(),
  letters: z
    .looseObject({})
    .refine((val) =>
      (($re0: globalThis.RegExp | undefined) =>
        globalThis.Object.entries(val).every(
          ([key, value]) =>
            !($re0 ??= new globalThis.RegExp('^\\p{L}+$', 'u')).test(key) ||
            z.string().safeParse(value).success,
        ))(undefined),
    )
    .refine((val) =>
      (($re0: globalThis.RegExp | undefined) =>
        globalThis.Object.keys(val).every((key) =>
          ($re0 ??= new globalThis.RegExp('^\\p{L}+$', 'u')).test(key),
        ))(undefined),
    )
    .exactOptional(),
})

export type KeyChecks = z.infer<typeof KeyChecksSchema>
