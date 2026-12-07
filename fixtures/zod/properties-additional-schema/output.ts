import * as z from 'zod'

export const Tagged = z
  .looseObject({ name: z.string() })
  .refine((val) =>
    (($re0: RegExp | undefined) =>
      Object.entries(val).every(
        ([key, value]) =>
          !($re0 ??= new RegExp('^x-')).test(key) || z.string().safeParse(value).success,
      ))(undefined),
  )
  .refine((val) =>
    (($re0: RegExp | undefined) =>
      Object.entries(val).every(
        ([key, value]) =>
          ['name'].includes(key) ||
          ($re0 ??= new RegExp('^x-')).test(key) ||
          z.int().safeParse(value).success,
      ))(undefined),
  )

export type Tagged = z.infer<typeof Tagged>
