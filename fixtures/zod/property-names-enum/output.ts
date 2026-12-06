import * as z from 'zod'

export const Schema = z.object({
  none: z
    .unknown()
    .refine(
      (raw) =>
        typeof raw !== 'object' ||
        raw === null ||
        ((val: Record<string, unknown>) => Object.keys(val).length === 0)(
          raw as Record<string, unknown>,
        ),
    )
    .pipe(z.looseObject({ a: z.string().exactOptional() }))
    .exactOptional(),
  mixed: z
    .unknown()
    .refine(
      (raw) =>
        typeof raw !== 'object' ||
        raw === null ||
        ((val: Record<string, unknown>) => Object.keys(val).every((key) => ['a'].includes(key)))(
          raw as Record<string, unknown>,
        ),
    )
    .pipe(z.looseObject({ a: z.string().exactOptional() }))
    .exactOptional(),
  record: z
    .unknown()
    .refine(
      (raw) =>
        typeof raw !== 'object' ||
        raw === null ||
        ((val: Record<string, unknown>) => Object.keys(val).length === 0)(
          raw as Record<string, unknown>,
        ),
    )
    .pipe(z.record(z.string(), z.string()))
    .exactOptional(),
  bare: z
    .unknown()
    .refine(
      (raw) =>
        typeof raw !== 'object' ||
        raw === null ||
        ((val: Record<string, unknown>) => Object.keys(val).length === 0)(
          raw as Record<string, unknown>,
        ),
    )
    .pipe(z.looseObject({}))
    .exactOptional(),
  pattern: z
    .unknown()
    .refine(
      (raw) =>
        typeof raw !== 'object' ||
        raw === null ||
        ((val: Record<string, unknown>) =>
          ((re) => Object.keys(val).every((key) => re.test(key)))(new RegExp('^a')))(
          raw as Record<string, unknown>,
        ),
    )
    .pipe(z.looseObject({}))
    .exactOptional(),
  open: z
    .unknown()
    .refine(
      (raw) =>
        typeof raw !== 'object' ||
        raw === null ||
        ((val: Record<string, unknown>) =>
          ((re) => Object.keys(val).every((key) => re.test(key)))(new RegExp('^a')))(
          raw as Record<string, unknown>,
        ),
    )
    .pipe(z.looseObject({}))
    .exactOptional(),
  both: z
    .unknown()
    .refine(
      (raw) =>
        typeof raw !== 'object' ||
        raw === null ||
        ((val: Record<string, unknown>) =>
          ((re) => Object.keys(val).every((key) => re.test(key)))(new RegExp('^[a-z]+$')) &&
          Object.keys(val).every((key) => ['a', 'B'].includes(key)))(
          raw as Record<string, unknown>,
        ),
    )
    .pipe(z.looseObject({}))
    .exactOptional(),
  closed: z
    .unknown()
    .refine(
      (raw) =>
        typeof raw !== 'object' ||
        raw === null ||
        ((val: Record<string, unknown>) => Object.keys(val).length === 0)(
          raw as Record<string, unknown>,
        ),
    )
    .pipe(z.looseObject({}))
    .exactOptional(),
  single: z
    .unknown()
    .refine(
      (raw) =>
        typeof raw !== 'object' ||
        raw === null ||
        ((val: Record<string, unknown>) => Object.keys(val).every((key) => ['a'].includes(key)))(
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
          ((re) => Object.keys(val).every((key) => re.test(key)))(new RegExp('^\\p{L}+$', 'u')))(
          raw as Record<string, unknown>,
        ),
    )
    .pipe(z.looseObject({}))
    .exactOptional(),
  short: z
    .unknown()
    .refine(
      (raw) =>
        typeof raw !== 'object' ||
        raw === null ||
        ((val: Record<string, unknown>) =>
          Object.keys(val).every((key) => Array.from(key).length >= 1) &&
          Object.keys(val).every((key) => Array.from(key).length <= 2))(
          raw as Record<string, unknown>,
        ),
    )
    .pipe(z.looseObject({}))
    .exactOptional(),
})

export type Schema = z.infer<typeof Schema>
