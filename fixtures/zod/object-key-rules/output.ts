import * as z from 'zod'

export const KeyRules = z
  .unknown()
  .refine(
    (raw) =>
      typeof raw !== 'object' ||
      raw === null ||
      ((val: Record<string, unknown>) =>
        Object.entries(val).every(
          ([key, value]) => !new RegExp('^x-').test(key) || z.string().safeParse(value).success,
        ))(raw as Record<string, unknown>),
  )
  .refine(
    (raw) =>
      typeof raw !== 'object' ||
      raw === null ||
      ((val: Record<string, unknown>) =>
        Object.entries(val).every(
          ([key, value]) =>
            ['a'].includes(key) || new RegExp('^x-').test(key) || z.int().safeParse(value).success,
        ))(raw as Record<string, unknown>),
  )
  .pipe(
    z
      .looseObject({ a: z.string() })
      .refine((val) => ['kind'].every((key) => Object.hasOwn(val, key))),
  )

export type KeyRules = z.infer<typeof KeyRules>
