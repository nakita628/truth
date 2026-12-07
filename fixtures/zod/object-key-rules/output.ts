import * as z from 'zod'

export const KeyRules = z
  .looseObject({ a: z.string() })
  .refine((val) =>
    ((__re0: RegExp | undefined) =>
      Object.entries(val).every(
        ([key, value]) =>
          !(__re0 ??= new RegExp('^x-')).test(key) || z.string().safeParse(value).success,
      ))(undefined),
  )
  .refine((val) => ['kind'].every((key) => Object.hasOwn(val, key)))
  .refine((val) =>
    ((__re0: RegExp | undefined) =>
      Object.entries(val).every(
        ([key, value]) =>
          ['a'].includes(key) ||
          (__re0 ??= new RegExp('^x-')).test(key) ||
          z.int().safeParse(value).success,
      ))(undefined),
  )

export type KeyRules = z.infer<typeof KeyRules>
