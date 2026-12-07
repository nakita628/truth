import * as z from 'zod'

export const Tagged = z
  .looseObject({ name: z.string() })
  .refine((val) =>
    ((re0) =>
      Object.entries(val).every(
        ([key, value]) => !re0.test(key) || z.string().safeParse(value).success,
      ))(new RegExp('^x-')),
  )
  .refine((val) =>
    ((re0) =>
      Object.entries(val).every(
        ([key, value]) =>
          ['name'].includes(key) || re0.test(key) || z.int().safeParse(value).success,
      ))(new RegExp('^x-')),
  )

export type Tagged = z.infer<typeof Tagged>
