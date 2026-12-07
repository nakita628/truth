import * as z from 'zod'

export const Tagged = z
  .looseObject({ name: z.string() })
  .refine((val) =>
    ((__re0: RegExp | undefined) =>
      Object.entries(val).every(
        ([key, value]) =>
          !(__re0 ??= new RegExp('^x-')).test(key) || z.string().safeParse(value).success,
      ))(undefined),
  )
  .refine((val) =>
    ((__re0: RegExp | undefined) =>
      Object.entries(val).every(
        ([key, value]) =>
          ['name'].includes(key) ||
          (__re0 ??= new RegExp('^x-')).test(key) ||
          z.int().safeParse(value).success,
      ))(undefined),
  )

export type Tagged = z.infer<typeof Tagged>
