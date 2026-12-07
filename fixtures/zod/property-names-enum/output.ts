import * as z from 'zod'

export const Schema = z.object({
  none: z
    .looseObject({ a: z.string().exactOptional() })
    .refine((val) => globalThis.Object.keys(val).length === 0)
    .exactOptional(),
  mixed: z
    .looseObject({ a: z.string().exactOptional() })
    .refine((val) => globalThis.Object.keys(val).every((key) => ['a'].includes(key)))
    .exactOptional(),
  record: z
    .record(z.string(), z.string())
    .refine((val) => globalThis.Object.keys(val).length === 0)
    .exactOptional(),
  bare: z
    .looseObject({})
    .refine((val) => globalThis.Object.keys(val).length === 0)
    .exactOptional(),
  pattern: z
    .looseObject({})
    .refine((val) =>
      ((re) => globalThis.Object.keys(val).every((key) => re.test(key)))(
        new globalThis.RegExp('^a'),
      ),
    )
    .exactOptional(),
  open: z
    .looseObject({})
    .refine((val) =>
      ((re) => globalThis.Object.keys(val).every((key) => re.test(key)))(
        new globalThis.RegExp('^a'),
      ),
    )
    .exactOptional(),
  both: z
    .looseObject({})
    .refine(
      (val) =>
        ((re) => globalThis.Object.keys(val).every((key) => re.test(key)))(
          new globalThis.RegExp('^[a-z]+$'),
        ) && globalThis.Object.keys(val).every((key) => ['a', 'B'].includes(key)),
    )
    .exactOptional(),
  closed: z
    .looseObject({})
    .refine((val) => globalThis.Object.keys(val).length === 0)
    .exactOptional(),
  single: z
    .looseObject({})
    .refine((val) => globalThis.Object.keys(val).every((key) => ['a'].includes(key)))
    .exactOptional(),
  letters: z
    .looseObject({})
    .refine((val) =>
      ((re) => globalThis.Object.keys(val).every((key) => re.test(key)))(
        new globalThis.RegExp('^\\p{L}+$', 'u'),
      ),
    )
    .exactOptional(),
  short: z
    .looseObject({})
    .refine(
      (val) =>
        globalThis.Object.keys(val).every((key) => globalThis.Array.from(key).length >= 1) &&
        globalThis.Object.keys(val).every((key) => globalThis.Array.from(key).length <= 2),
    )
    .exactOptional(),
})

export type Schema = z.infer<typeof Schema>
