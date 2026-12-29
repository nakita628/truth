import * as v from 'valibot'

export const BesideSchema = v.object({
  union: v.exactOptional(
    v.intersect([
      v.union([v.pipe(v.number(), v.integer()), v.string()]),
      v.pipe(
        v.unknown(),
        v.check((input) => (typeof input !== 'number' && typeof input !== 'bigint') || input >= 5),
      ),
    ]),
  ),
  filled: v.optional(v.union([v.pipe(v.number(), v.integer()), v.string()]), 1),
  text: v.exactOptional(v.pipe(v.string(), v.minCodePoints(1))),
  list: v.exactOptional(
    v.intersect([
      v.array(v.pipe(v.number(), v.integer())),
      v.pipe(
        v.unknown(),
        v.check(
          (input) =>
            !globalThis.Array.isArray(input) ||
            v.safeParse(v.pipe(v.array(v.any()), v.minLength(1)), input).success,
        ),
      ),
    ]),
  ),
})

export type Beside = v.InferOutput<typeof BesideSchema>
