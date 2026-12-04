import { Schema } from 'effect'

export const Messaged = Schema.Struct({
  n: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter(
        (input) => (typeof input !== 'number' && typeof input !== 'bigint') || input >= 5,
        { message: 'low' },
      ),
      Schema.makeFilter(
        (input) => (typeof input !== 'number' && typeof input !== 'bigint') || input <= 9,
        { message: 'high' },
      ),
    ),
  ),
  decimal: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter(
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
  ),
  line: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter((input) => typeof input !== 'string' || new RegExp('^a\nb$').test(input)),
    ),
  ),
  s: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter(
        (input) =>
          (typeof input !== 'string' || [...input].length >= 3) &&
          (typeof input !== 'string' || new RegExp('^a').test(input)),
        { message: 'bad' },
      ),
    ),
  ),
})

export type Messaged = typeof Messaged.Type
