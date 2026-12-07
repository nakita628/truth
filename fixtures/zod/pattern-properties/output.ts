import * as z from 'zod'

export const PatternBag = z
  .looseObject({})
  .refine((val) =>
    ((re0) =>
      Object.entries(val).every(
        ([key, value]) => !re0.test(key) || z.string().safeParse(value).success,
      ))(new RegExp('^S:')),
  )
  .refine((val) =>
    ((re0) =>
      Object.entries(val).every(
        ([key, value]) => !re0.test(key) || z.int().safeParse(value).success,
      ))(new RegExp('^I:')),
  )

export type PatternBag = z.infer<typeof PatternBag>
