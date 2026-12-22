import * as v from 'valibot'

export const CounterSchema = v.object({
  mixed: v.optional(v.number(), 5),
  text: v.optional(v.number(), 7),
  big: v.optional(
    v.pipe(
      v.union([
        v.bigint(),
        v.pipe(v.number(), v.integer()),
        v.pipe(v.string(), v.regex(/^-?\d+$/)),
      ]),
      v.transform((input) => globalThis.BigInt(input)),
      v.minValue(-9223372036854775808n),
      v.maxValue(9223372036854775807n),
    ),
    5n,
  ),
})

export type Counter = v.InferOutput<typeof CounterSchema>
