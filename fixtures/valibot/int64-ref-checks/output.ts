import * as v from 'valibot'

const OrderIdSchema = v.pipe(
  v.union([v.bigint(), v.pipe(v.number(), v.integer()), v.pipe(v.string(), v.regex(/^-?\d+$/))]),
  v.transform((input) => globalThis.BigInt(input)),
  v.minValue(-9223372036854775808n),
  v.maxValue(9223372036854775807n),
)

export const BatchSchema = v.object({
  ids: v.exactOptional(
    v.pipe(
      v.array(OrderIdSchema),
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
  others: v.exactOptional(
    v.pipe(
      v.array(OrderIdSchema),
      v.check(
        (input) =>
          !v.safeParse(
            v.pipe(
              v.any(),
              v.check(
                (input) =>
                  !globalThis.Array.isArray(input) ||
                  v.safeParse(
                    v.pipe(
                      v.array(v.any()),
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
                    input,
                  ).success,
              ),
            ),
            input,
          ).success,
      ),
    ),
  ),
  owner: v.exactOptional(
    v.pipe(
      v.looseObject({ id: v.exactOptional(OrderIdSchema), name: v.exactOptional(v.string()) }),
      v.check(
        (input) =>
          !v.safeParse(
            v.object({
              id: v.pipe(
                v.bigint(),
                v.minValue(globalThis.BigInt(3)),
                v.maxValue(globalThis.BigInt(3)),
              ),
            }),
            input,
          ).success ||
          v.safeParse(
            v.pipe(
              v.any(),
              v.check(
                (input) =>
                  typeof input !== 'object' ||
                  input === null ||
                  globalThis.Array.isArray(input) ||
                  v.safeParse(
                    v.pipe(
                      v.looseObject({}),
                      v.check((input) =>
                        ['name'].every((key) => globalThis.Object.hasOwn(input, key)),
                      ),
                    ),
                    input,
                  ).success,
              ),
            ),
            input,
          ).success,
      ),
    ),
  ),
})

export type Batch = v.InferOutput<typeof BatchSchema>
