import * as v from 'valibot'

const IdSchema = v.pipe(
  v.union([v.bigint(), v.pipe(v.number(), v.integer()), v.pipe(v.string(), v.regex(/^-?\d+$/))]),
  v.transform((input) => globalThis.BigInt(input)),
  v.minValue(-9223372036854775808n),
  v.maxValue(9223372036854775807n),
)

const NameSchema = v.string()

export const ProfileSchema = v.object({
  nickname: v.exactOptional(
    v.intersect([
      NameSchema,
      v.pipe(
        v.unknown(),
        v.check((input) => typeof input !== 'string' || globalThis.Array.from(input).length <= 3),
      ),
    ]),
  ),
  code: v.exactOptional(
    v.intersect([
      v.union([v.string(), v.null()]),
      v.pipe(
        v.unknown(),
        v.check((input) => typeof input !== 'string' || globalThis.Array.from(input).length >= 3),
      ),
    ]),
  ),
  count: v.exactOptional(
    v.intersect([
      v.union([v.number(), v.null()]),
      v.pipe(
        v.unknown(),
        v.check((input) => (typeof input !== 'number' && typeof input !== 'bigint') || input <= 3),
      ),
    ]),
  ),
  list: v.exactOptional(
    v.intersect([
      v.union([v.array(v.any()), v.null()]),
      v.pipe(
        v.unknown(),
        v.check(
          (input) =>
            !globalThis.Array.isArray(input) ||
            v.safeParse(v.pipe(v.array(v.string()), v.minLength(2)), input).success,
        ),
      ),
    ]),
  ),
  unit: v.exactOptional(
    v.intersect([
      v.string(),
      v.picklist(['a', 'b']),
      v.union([
        v.pipe(
          v.any(),
          v.check(
            (input) =>
              typeof input !== 'string' ||
              v.safeParse(v.pipe(v.string(), v.minCodePoints(1)), input).success,
          ),
        ),
        v.pipe(
          v.any(),
          v.check(
            (input) =>
              typeof input !== 'string' ||
              v.safeParse(v.pipe(v.string(), v.maxCodePoints(0)), input).success,
          ),
        ),
      ]) as v.GenericSchema<unknown>,
    ]),
  ),
  kind: v.exactOptional(v.intersect([v.literal('a'), v.string()])),
  owner: v.exactOptional(
    v.pipe(
      v.unknown(),
      v.check(
        (input) =>
          !v.safeParse(
            v.custom<unknown>(
              (input) =>
                !v.safeParse(
                  v.pipe(
                    v.any(),
                    v.check(
                      (input) =>
                        !globalThis.Array.isArray(input) ||
                        v.safeParse(v.pipe(v.array(v.any()), v.minLength(2)), input).success,
                    ),
                  ),
                  input,
                ).success,
            ),
            input,
          ).success,
      ),
      v.union([IdSchema, v.array(v.any())]),
    ),
  ),
})

export type Profile = v.InferOutput<typeof ProfileSchema>
