import * as z from 'zod'

export const KeyRules = z
  .looseObject({ a: z.string() })
  .refine((val) =>
    ((re0) =>
      Object.entries(val).every(
        ([key, value]) => !re0.test(key) || z.string().safeParse(value).success,
      ))(new RegExp('^x-')),
  )
  .refine((val) => ['kind'].every((key) => Object.hasOwn(val, key)))
  .refine((val) =>
    ((re0) =>
      Object.entries(val).every(
        ([key, value]) => ['a'].includes(key) || re0.test(key) || z.int().safeParse(value).success,
      ))(new RegExp('^x-')),
  )

export type KeyRules = z.infer<typeof KeyRules>
