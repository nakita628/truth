import * as v from 'valibot'

export const RowSchema = v.object({
  open: v.exactOptional(
    v.pipe(
      v.union([v.looseTuple([v.pipe(v.number(), v.integer())]), v.strictTuple([])]),
      v.check((input) => input.some((item) => v.safeParse(v.literal(3), item).success)),
    ),
  ),
  rest: v.exactOptional(
    v.pipe(
      v.union([
        v.tupleWithRest([v.pipe(v.number(), v.integer())], v.pipe(v.number(), v.integer())),
        v.strictTuple([]),
      ]),
      v.check(
        (input) =>
          input.filter(
            (item) =>
              v.safeParse(
                v.pipe(
                  v.any(),
                  v.check(
                    (input) =>
                      typeof input !== 'number' ||
                      v.safeParse(v.pipe(v.number(), v.minValue(5)), input).success,
                  ),
                ),
                item,
              ).success,
          ).length >= 2,
      ),
    ),
  ),
  closed: v.exactOptional(
    v.pipe(
      v.strictTuple([v.pipe(v.number(), v.integer()), v.pipe(v.number(), v.integer())]),
      v.check(
        (input) => input.filter((item) => v.safeParse(v.literal(0), item).success).length >= 1,
      ),
      v.check(
        (input) => input.filter((item) => v.safeParse(v.literal(0), item).success).length <= 1,
      ),
    ),
  ),
  ids: v.exactOptional(
    v.pipe(
      v.union([
        v.tupleWithRest(
          [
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
          ],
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
        v.strictTuple([]),
      ]),
      v.check((input) =>
        input.some(
          (item) =>
            v.safeParse(
              v.pipe(
                v.bigint(),
                v.minValue(globalThis.BigInt(3)),
                v.maxValue(globalThis.BigInt(3)),
              ),
              item,
            ).success,
        ),
      ),
    ),
  ),
})

export type Row = v.InferOutput<typeof RowSchema>
