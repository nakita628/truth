import * as z from 'zod'

export const KeyChecks = z.object({
  counted: z
    .looseObject({})
    .refine((val) => Object.keys(val).length >= 2)
    .exactOptional(),
  loose: z
    .looseObject({})
    .refine((val) => Object.keys(val).length <= 1)
    .exactOptional(),
  dep: z
    .looseObject({})
    .refine((val) => !Object.hasOwn(val, 'a') || Object.hasOwn(val, 'b'))
    .exactOptional(),
  open: z.looseObject({}).exactOptional(),
  strings: z
    .looseObject({})
    .refine((val) => Object.keys(val).length >= 1)
    .refine((val) => Object.values(val).every((value) => z.string().safeParse(value).success))
    .exactOptional(),
  letters: z
    .looseObject({})
    .refine((val) =>
      ((__re0: RegExp | undefined) =>
        Object.entries(val).every(
          ([key, value]) =>
            !(__re0 ??= new RegExp('^\\p{L}+$', 'u')).test(key) ||
            z.string().safeParse(value).success,
        ))(undefined),
    )
    .refine((val) =>
      ((__re0: RegExp | undefined) =>
        Object.keys(val).every((key) => (__re0 ??= new RegExp('^\\p{L}+$', 'u')).test(key)))(
        undefined,
      ),
    )
    .exactOptional(),
})

export type KeyChecks = z.infer<typeof KeyChecks>
