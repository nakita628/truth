import * as v from 'valibot'

export const Messaged = v.partial(
  v.object({
    n: v.pipe(
      v.any(),
      v.check(
        (input) => (typeof input !== 'number' && typeof input !== 'bigint') || input >= 5,
        'low',
      ),
      v.check(
        (input) => (typeof input !== 'number' && typeof input !== 'bigint') || input <= 9,
        'high',
      ),
    ),
    decimal: v.pipe(
      v.any(),
      v.check(
        (input) =>
          (typeof input !== 'number' && typeof input !== 'bigint') ||
          (typeof input === 'bigint'
            ? input % 7n === 0n
            : Number.isFinite(input) &&
              (() => {
                const [mantissa = '', exponent = '0'] = Math.abs(input).toExponential().split('e')
                const digits = mantissa.replace('.', '')
                const scale = Number(exponent) - digits.length + 1 - -2
                return scale >= 0
                  ? (BigInt(digits) * 10n ** BigInt(scale)) % 35n === 0n
                  : BigInt(digits) % (35n * 10n ** BigInt(-scale)) === 0n
              })()),
      ),
    ),
    line: v.pipe(
      v.any(),
      v.check((input) => typeof input !== 'string' || new RegExp('^a\nb$').test(input)),
    ),
    s: v.pipe(
      v.any(),
      v.check(
        (input) =>
          (typeof input !== 'string' || [...input].length >= 3) &&
          (typeof input !== 'string' || new RegExp('^a').test(input)),
        'bad',
      ),
    ),
  }),
)

export type MessagedOutput = v.InferOutput<typeof Messaged>
