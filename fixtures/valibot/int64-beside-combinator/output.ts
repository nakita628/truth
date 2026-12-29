import * as v from 'valibot'

export const RequestSchema = v.object({
  all: v.exactOptional(
    v.intersect([
      v.object({
        id: v.pipe(
          v.union([
            v.bigint(),
            v.pipe(v.number(), v.integer()),
            v.pipe(v.string(), v.regex(/^-?\d+$/)),
          ]),
          v.transform((input) => globalThis.BigInt(input)),
          v.minValue(-9223372036854775808n),
          v.maxValue(9223372036854775807n),
        ),
      }),
      v.object({ limit: v.pipe(v.number(), v.integer()) }),
    ]),
  ),
  any: v.exactOptional(
    v.intersect([
      v.object({
        id: v.pipe(
          v.union([
            v.bigint(),
            v.pipe(v.number(), v.integer()),
            v.pipe(v.string(), v.regex(/^-?\d+$/)),
          ]),
          v.transform((input) => globalThis.BigInt(input)),
          v.minValue(-9223372036854775808n),
          v.maxValue(9223372036854775807n),
        ),
      }),
      v.union([
        v.object({ limit: v.pipe(v.number(), v.integer()) }),
        v.object({ cursor: v.string() }),
      ]),
    ]),
  ),
  one: v.exactOptional(
    v.intersect([
      v.object({
        id: v.pipe(
          v.union([
            v.bigint(),
            v.pipe(v.number(), v.integer()),
            v.pipe(v.string(), v.regex(/^-?\d+$/)),
          ]),
          v.transform((input) => globalThis.BigInt(input)),
          v.minValue(-9223372036854775808n),
          v.maxValue(9223372036854775807n),
        ),
      }),
      v.union([
        v.object({ limit: v.pipe(v.number(), v.integer()) }),
        v.object({ cursor: v.string() }),
      ]),
    ]),
  ),
  member: v.exactOptional(
    v.intersect([
      v.object({ limit: v.pipe(v.number(), v.integer()) }),
      v.object({
        id: v.pipe(
          v.union([
            v.bigint(),
            v.pipe(v.number(), v.integer()),
            v.pipe(v.string(), v.regex(/^-?\d+$/)),
          ]),
          v.transform((input) => globalThis.BigInt(input)),
          v.minValue(-9223372036854775808n),
          v.maxValue(9223372036854775807n),
        ),
      }),
    ]),
  ),
  filled: v.optional(
    v.intersect([
      v.object({
        id: v.pipe(
          v.union([
            v.bigint(),
            v.pipe(v.number(), v.integer()),
            v.pipe(v.string(), v.regex(/^-?\d+$/)),
          ]),
          v.transform((input) => globalThis.BigInt(input)),
          v.minValue(-9223372036854775808n),
          v.maxValue(9223372036854775807n),
        ),
      }),
      v.object({ limit: v.pipe(v.number(), v.integer()) }),
    ]),
    { id: 1n, limit: 2 },
  ),
})

export type RequestType = v.InferOutput<typeof RequestSchema>
