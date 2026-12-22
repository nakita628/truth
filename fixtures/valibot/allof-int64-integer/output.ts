import * as v from 'valibot'

const Int64Schema = v.pipe(
  v.union([v.bigint(), v.pipe(v.number(), v.integer()), v.pipe(v.string(), v.regex(/^-?\d+$/))]),
  v.transform((input) => globalThis.BigInt(input)),
  v.minValue(-9223372036854775808n),
  v.maxValue(9223372036854775807n),
)

export const AmountsSchema = v.object({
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
      Int64Schema,
      v.check((input) => (typeof input !== 'number' && typeof input !== 'bigint') || input >= 0),
    ),
  ),
  plain: v.exactOptional(Int64Schema),
})

export type Amounts = v.InferOutput<typeof AmountsSchema>
