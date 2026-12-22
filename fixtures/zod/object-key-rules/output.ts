import * as z from 'zod'

export const KeyRulesSchema = z
  .looseObject({ a: z.string() })
  .refine((val) =>
    (($re0: globalThis.RegExp | undefined) =>
      globalThis.Object.entries(val).every(
        ([key, value]) =>
          !($re0 ??= new globalThis.RegExp('^x-')).test(key) || z.string().safeParse(value).success,
      ))(undefined),
  )
  .refine((val) => ['kind'].every((key) => globalThis.Object.hasOwn(val, key)))
  .refine((val) =>
    (($re0: globalThis.RegExp | undefined) =>
      globalThis.Object.entries(val).every(
        ([key, value]) =>
          ['a'].includes(key) ||
          ($re0 ??= new globalThis.RegExp('^x-')).test(key) ||
          z.int().safeParse(value).success,
      ))(undefined),
  )

export type KeyRules = z.infer<typeof KeyRulesSchema>
