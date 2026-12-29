import * as v from 'valibot'

const PetSchema = v.object({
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
  name: v.exactOptional(v.string()),
})

export const RequestSchema = v.object({
  first: v.exactOptional(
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
                        typeof input !== 'object' ||
                        input === null ||
                        globalThis.Array.isArray(input) ||
                        v.safeParse(
                          v.pipe(
                            v.looseObject({}),
                            v.check((input) =>
                              ['id'].every((key) => globalThis.Object.hasOwn(input, key)),
                            ),
                          ),
                          input,
                        ).success,
                    ),
                  ),
                  input,
                ).success,
            ),
            input,
          ).success,
      ),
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
        name: v.exactOptional(v.string()),
      }),
    ),
  ),
  last: v.exactOptional(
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
                        typeof input !== 'object' ||
                        input === null ||
                        globalThis.Array.isArray(input) ||
                        v.safeParse(
                          v.pipe(
                            v.looseObject({}),
                            v.check((input) =>
                              ['id'].every((key) => globalThis.Object.hasOwn(input, key)),
                            ),
                          ),
                          input,
                        ).success,
                    ),
                  ),
                  input,
                ).success,
            ),
            input,
          ).success,
      ),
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
        name: v.exactOptional(v.string()),
      }),
    ),
  ),
  named: v.exactOptional(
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
                        typeof input !== 'object' ||
                        input === null ||
                        globalThis.Array.isArray(input) ||
                        v.safeParse(
                          v.pipe(
                            v.looseObject({}),
                            v.check((input) =>
                              ['id'].every((key) => globalThis.Object.hasOwn(input, key)),
                            ),
                          ),
                          input,
                        ).success,
                    ),
                  ),
                  input,
                ).success,
            ),
            input,
          ).success,
      ),
      PetSchema,
    ),
  ),
  count: v.exactOptional(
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
                        typeof input !== 'object' ||
                        input === null ||
                        globalThis.Array.isArray(input) ||
                        v.safeParse(
                          v.pipe(
                            v.looseObject({}),
                            v.check((input) => globalThis.Object.keys(input).length >= 2),
                          ),
                          input,
                        ).success,
                    ),
                  ),
                  input,
                ).success,
            ),
            input,
          ).success,
      ),
      PetSchema,
    ),
  ),
  either: v.exactOptional(
    v.pipe(
      v.unknown(),
      v.check(
        (input) =>
          !v.safeParse(
            v.custom<unknown>(
              (input) =>
                !v.safeParse(
                  v.union([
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
                                ['id'].every((key) => globalThis.Object.hasOwn(input, key)),
                              ),
                            ),
                            input,
                          ).success,
                      ),
                    ),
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
                  ]),
                  input,
                ).success,
            ),
            input,
          ).success,
      ),
      PetSchema,
    ),
  ),
  nested: v.exactOptional(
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
            input,
          ).success,
      ),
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
                        typeof input !== 'object' ||
                        input === null ||
                        globalThis.Array.isArray(input) ||
                        v.safeParse(
                          v.pipe(
                            v.looseObject({}),
                            v.check((input) =>
                              ['id'].every((key) => globalThis.Object.hasOwn(input, key)),
                            ),
                          ),
                          input,
                        ).success,
                    ),
                  ),
                  input,
                ).success,
            ),
            input,
          ).success,
      ),
      PetSchema,
    ),
  ),
})

export type RequestType = v.InferOutput<typeof RequestSchema>
