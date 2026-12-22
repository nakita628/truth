import * as v from 'valibot'

export const IdsSchema = v.object({
  ids: v.optional(
    v.array(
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
    [4n, 5n],
  ),
  nullable: v.optional(
    v.union([
      v.array(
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
      v.null(),
    ]),
    [7n],
  ),
  rows: v.optional(
    v.array(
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
    ),
    [{ id: 1n }],
  ),
})

export type Ids = v.InferOutput<typeof IdsSchema>
