import * as v from 'valibot'

type _Amounts = { inline?: bigint; ref?: _Int64; plain?: _Int64 }

type _Int64 = bigint

const Int64: v.GenericSchema<unknown, _Int64> = v.pipe(
  v.union([v.bigint(), v.pipe(v.number(), v.integer()), v.pipe(v.string(), v.regex(/^-?\d+$/))]),
  v.transform((input) => globalThis.BigInt(input)),
  v.minValue(-9223372036854775808n),
  v.maxValue(9223372036854775807n),
)

export const Amounts: v.GenericSchema<unknown, _Amounts> = v.object({
  inline: v.optional(
    v.pipe(
      v.union([
        v.bigint(),
        v.pipe(v.number(), v.integer()),
        v.pipe(v.string(), v.regex(/^-?\d+$/)),
      ]),
      v.transform((input) => globalThis.BigInt(input)),
      v.minValue(-9223372036854775808n),
      v.maxValue(9223372036854775807n),
      v.minValue(0n),
    ),
    3n,
  ),
  ref: v.exactOptional(
    v.pipe(
      v.lazy(() => Int64),
      v.check((input) => (typeof input !== 'number' && typeof input !== 'bigint') || input >= 0),
    ),
  ),
  plain: v.exactOptional(v.lazy(() => Int64)),
})

export type AmountsOutput = v.InferOutput<typeof Amounts>
