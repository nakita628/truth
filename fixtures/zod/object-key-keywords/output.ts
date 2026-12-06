import * as z from 'zod'

export const KeyChecks = z.object({
  counted: z
    .unknown()
    .refine(
      (raw) =>
        typeof raw !== 'object' ||
        raw === null ||
        ((val: Record<string, unknown>) => Object.keys(val).length >= 2)(
          raw as Record<string, unknown>,
        ),
    )
    .pipe(z.looseObject({}))
    .exactOptional(),
  loose: z
    .unknown()
    .refine(
      (raw) =>
        typeof raw !== 'object' ||
        raw === null ||
        ((val: Record<string, unknown>) => Object.keys(val).length <= 1)(
          raw as Record<string, unknown>,
        ),
    )
    .pipe(z.looseObject({}))
    .exactOptional(),
  dep: z
    .looseObject({})
    .refine((val) => !Object.hasOwn(val, 'a') || Object.hasOwn(val, 'b'))
    .exactOptional(),
  open: z.looseObject({}).exactOptional(),
  strings: z
    .unknown()
    .refine(
      (raw) =>
        typeof raw !== 'object' ||
        raw === null ||
        ((val: Record<string, unknown>) => Object.keys(val).length >= 1)(
          raw as Record<string, unknown>,
        ),
    )
    .refine(
      (raw) =>
        typeof raw !== 'object' ||
        raw === null ||
        ((val: Record<string, unknown>) =>
          Object.values(val).every((value) => z.string().safeParse(value).success))(
          raw as Record<string, unknown>,
        ),
    )
    .pipe(z.looseObject({}))
    .exactOptional(),
  letters: z
    .unknown()
    .refine(
      (raw) =>
        typeof raw !== 'object' ||
        raw === null ||
        ((val: Record<string, unknown>) =>
          Object.entries(val).every(
            ([key, value]) =>
              !new RegExp('^\\p{L}+$', 'u').test(key) || z.string().safeParse(value).success,
          ))(raw as Record<string, unknown>),
    )
    .refine(
      (raw) =>
        typeof raw !== 'object' ||
        raw === null ||
        ((val: Record<string, unknown>) =>
          Object.keys(val).every((key) => new RegExp('^\\p{L}+$', 'u').test(key)))(
          raw as Record<string, unknown>,
        ),
    )
    .pipe(z.looseObject({}))
    .exactOptional(),
})

export type KeyChecks = z.infer<typeof KeyChecks>
