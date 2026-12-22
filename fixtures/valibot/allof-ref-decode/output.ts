import * as v from 'valibot'

const DSchema = v.object({ text: v.exactOptional(v.string()) })

export const ItemSchema = v.object({
  detail: v.exactOptional(
    v.intersect([
      DSchema,
      v.object({
        comment: v.optional(v.string(), 'N/A'),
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
  ),
})

export type Item = v.InferOutput<typeof ItemSchema>
