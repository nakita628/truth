import * as v from 'valibot'

export const TransformedSchema = v.intersect([
  v.object({ a: v.string() }),
  v.union([
    v.object({
      id: v.exactOptional(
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
      ),
    }),
  ]),
])

export type Transformed = v.InferOutput<typeof TransformedSchema>
