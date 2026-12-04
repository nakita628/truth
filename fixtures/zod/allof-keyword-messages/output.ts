import * as z from 'zod'

export const Messaged = z.object({
  n: z
    .any()
    .refine((val) => (typeof val !== 'number' && typeof val !== 'bigint') || val >= 5, {
      error: 'low',
    })
    .refine((val) => (typeof val !== 'number' && typeof val !== 'bigint') || val <= 9, {
      error: 'high',
    })
    .exactOptional(),
  decimal: z
    .any()
    .refine(
      (val) =>
        (typeof val !== 'number' && typeof val !== 'bigint') ||
        (typeof val === 'bigint'
          ? val % 7n === 0n
          : Number.isFinite(val) &&
            (() => {
              const [mantissa = '', exponent = '0'] = Math.abs(val).toExponential().split('e')
              const digits = mantissa.replace('.', '')
              const scale = Number(exponent) - digits.length + 1 - -2
              return scale >= 0
                ? (BigInt(digits) * 10n ** BigInt(scale)) % 35n === 0n
                : BigInt(digits) % (35n * 10n ** BigInt(-scale)) === 0n
            })()),
    )
    .exactOptional(),
  line: z
    .any()
    .refine((val) => typeof val !== 'string' || new RegExp('^a\nb$').test(val))
    .exactOptional(),
  s: z
    .any()
    .refine(
      (val) =>
        (typeof val !== 'string' || [...val].length >= 3) &&
        (typeof val !== 'string' || new RegExp('^a').test(val)),
      { error: 'bad' },
    )
    .exactOptional(),
})

export type Messaged = z.infer<typeof Messaged>
