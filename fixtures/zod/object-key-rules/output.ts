import * as z from 'zod'

export const KeyRules = z
  .looseObject({ a: z.string() })
  .refine((val) =>
    (($re0: RegExp | undefined) =>
      Object.entries(val).every(
        ([key, value]) =>
          !($re0 ??= new RegExp('^x-')).test(key) || z.string().safeParse(value).success,
      ))(undefined),
  )
  .refine((val) => ['kind'].every((key) => Object.hasOwn(val, key)))
  .refine((val) =>
    (($re0: RegExp | undefined) =>
      Object.entries(val).every(
        ([key, value]) =>
          ['a'].includes(key) ||
          ($re0 ??= new RegExp('^x-')).test(key) ||
          z.int().safeParse(value).success,
      ))(undefined),
  )

export type KeyRules = z.infer<typeof KeyRules>
