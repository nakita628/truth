import { type } from 'arktype'

export const Messaged = type({
  'n?': type('unknown')
    .narrow(
      (data, ctx) =>
        (typeof data !== 'number' && typeof data !== 'bigint') || data >= 5 || ctx.mustBe('low'),
    )
    .narrow(
      (data, ctx) =>
        (typeof data !== 'number' && typeof data !== 'bigint') || data <= 9 || ctx.mustBe('high'),
    ),
  'decimal?': type('unknown').narrow(
    (data) =>
      (typeof data !== 'number' && typeof data !== 'bigint') ||
      (typeof data === 'bigint'
        ? data % 7n === 0n
        : Number.isFinite(data) &&
          (() => {
            const [mantissa = '', exponent = '0'] = Math.abs(data).toExponential().split('e')
            const digits = mantissa.replace('.', '')
            const scale = Number(exponent) - digits.length + 1 - -2
            return scale >= 0
              ? (BigInt(digits) * 10n ** BigInt(scale)) % 35n === 0n
              : BigInt(digits) % (35n * 10n ** BigInt(-scale)) === 0n
          })()),
  ),
  'line?': type('unknown').narrow(
    (data) => typeof data !== 'string' || new RegExp('^a\nb$').test(data),
  ),
  's?': type('unknown').narrow(
    (data, ctx) =>
      ((typeof data !== 'string' || [...data].length >= 3) &&
        (typeof data !== 'string' || new RegExp('^a').test(data))) ||
      ctx.mustBe('bad'),
  ),
})

export type Messaged = typeof Messaged.infer
