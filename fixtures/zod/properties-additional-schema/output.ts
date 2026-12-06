import * as z from 'zod'

export const Tagged = z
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
            ['name'].includes(key) ||
            new RegExp('^x-').test(key) ||
            z.int().safeParse(value).success,
        ))(raw as Record<string, unknown>),
  )
  .pipe(z.looseObject({ name: z.string() }))

export type Tagged = z.infer<typeof Tagged>
