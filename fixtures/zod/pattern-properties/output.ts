import * as z from 'zod'

export const PatternBagSchema = z
  .looseObject({})
  .refine((val) =>
    (($re0: globalThis.RegExp | undefined) =>
      globalThis.Object.entries(val).every(
        ([key, value]) =>
          !($re0 ??= new globalThis.RegExp('^S:')).test(key) || z.string().safeParse(value).success,
      ))(undefined),
  )
  .refine((val) =>
    (($re0: globalThis.RegExp | undefined) =>
      globalThis.Object.entries(val).every(
        ([key, value]) =>
          !($re0 ??= new globalThis.RegExp('^I:')).test(key) || z.int().safeParse(value).success,
      ))(undefined),
  )

export type PatternBag = z.infer<typeof PatternBagSchema>
