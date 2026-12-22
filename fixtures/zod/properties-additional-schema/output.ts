import * as z from 'zod'

export const TaggedSchema = z
  .looseObject({ name: z.string() })
  .refine((val) =>
    (($re0: globalThis.RegExp | undefined) =>
      globalThis.Object.entries(val).every(
        ([key, value]) =>
          !($re0 ??= new globalThis.RegExp('^x-')).test(key) || z.string().safeParse(value).success,
      ))(undefined),
  )
  .refine((val) =>
    (($re0: globalThis.RegExp | undefined) =>
      globalThis.Object.entries(val).every(
        ([key, value]) =>
          ['name'].includes(key) ||
          ($re0 ??= new globalThis.RegExp('^x-')).test(key) ||
          z.int().safeParse(value).success,
      ))(undefined),
  )

export type Tagged = z.infer<typeof TaggedSchema>
