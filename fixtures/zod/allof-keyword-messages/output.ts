import * as z from 'zod'

export const MessagedSchema = z.object({
  n: z
    .any()
    .refine((val) => (typeof val !== 'number' && typeof val !== 'bigint') || val >= 5, {
      error: 'low',
    })
    .refine((val) => (typeof val !== 'number' && typeof val !== 'bigint') || val <= 9, {
      error: 'high',
    })
    .exactOptional(),
  s: z
    .any()
    .refine(
      (val) =>
        (typeof val !== 'string' || globalThis.Array.from(val).length >= 3) &&
        (typeof val !== 'string' || new globalThis.RegExp('^a').test(val)),
      { error: 'bad' },
    )
    .exactOptional(),
})

export type Messaged = z.infer<typeof MessagedSchema>
