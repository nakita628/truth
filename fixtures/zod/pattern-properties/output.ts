import * as z from 'zod'

export const PatternBag = z
  .unknown()
  .refine(
    (raw) =>
      typeof raw !== 'object' ||
      raw === null ||
      ((val: Record<string, unknown>) =>
        Object.entries(val).every(
          ([key, value]) => !new RegExp('^S:').test(key) || z.string().safeParse(value).success,
        ))(raw as Record<string, unknown>),
  )
  .refine(
    (raw) =>
      typeof raw !== 'object' ||
      raw === null ||
      ((val: Record<string, unknown>) =>
        Object.entries(val).every(
          ([key, value]) => !new RegExp('^I:').test(key) || z.int().safeParse(value).success,
        ))(raw as Record<string, unknown>),
  )
  .pipe(z.looseObject({}))

export type PatternBag = z.infer<typeof PatternBag>
