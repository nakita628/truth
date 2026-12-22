import * as v from 'valibot'

const BigSchema = v.bigint()

export const LimitsSchema = v.object({
  between: v.exactOptional(
    v.pipe(
      v.bigint(),
      v.minValue(globalThis.BigInt(1)),
      v.gtValue(globalThis.BigInt(5)),
      v.maxValue(globalThis.BigInt(10)),
      v.ltValue(globalThis.BigInt(8)),
    ),
  ),
  large: v.optional(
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
    9007199254740992n,
  ),
  level: v.exactOptional(
    v.pipe(
      v.union([
        v.bigint(),
        v.pipe(v.number(), v.integer()),
        v.pipe(v.string(), v.regex(/^-?\d+$/)),
      ]),
      v.transform((input) => globalThis.BigInt(input)),
      v.union([v.literal(9007199254740992n), v.literal(2n)]),
    ),
  ),
  big: v.optional(BigSchema, globalThis.BigInt(5)),
  maybe: v.optional(v.union([BigSchema, v.null()]), globalThis.BigInt(6)),
})

export type Limits = v.InferOutput<typeof LimitsSchema>
