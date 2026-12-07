import * as z from 'zod'

export const PatternBag = z
  .looseObject({})
  .refine((val) =>
    ((__re0: RegExp | undefined) =>
      Object.entries(val).every(
        ([key, value]) =>
          !(__re0 ??= new RegExp('^S:')).test(key) || z.string().safeParse(value).success,
      ))(undefined),
  )
  .refine((val) =>
    ((__re0: RegExp | undefined) =>
      Object.entries(val).every(
        ([key, value]) =>
          !(__re0 ??= new RegExp('^I:')).test(key) || z.int().safeParse(value).success,
      ))(undefined),
  )

export type PatternBag = z.infer<typeof PatternBag>
