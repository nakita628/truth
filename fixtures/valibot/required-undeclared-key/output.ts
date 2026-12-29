import * as v from 'valibot'

const CodeSchema = v.pipe(
  v.any(),
  v.check(
    (input) =>
      typeof input !== 'object' ||
      input === null ||
      globalThis.Array.isArray(input) ||
      v.safeParse(
        v.pipe(
          v.looseObject({}),
          v.check((input) => ['code'].every((key) => globalThis.Object.hasOwn(input, key))),
        ),
        input,
      ).success,
  ),
)

const SeqSchema = v.object({
  seq: v.exactOptional(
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
                              ['code'].every((key) => globalThis.Object.hasOwn(input, key)),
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
      v.intersect([
        v.object({
          seq: v.exactOptional(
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
        v.object({ code: v.exactOptional(v.any()) }),
      ]),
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
                              ['code'].every((key) => globalThis.Object.hasOwn(input, key)),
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
      v.intersect([
        v.object({
          seq: v.exactOptional(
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
        v.object({ code: v.exactOptional(v.any()) }),
      ]),
    ),
  ),
  named: v.exactOptional(
    v.pipe(
      v.unknown(),
      v.check(
        (input) =>
          !v.safeParse(
            v.custom<unknown>((input) => !v.safeParse(CodeSchema, input).success),
            input,
          ).success,
      ),
      v.intersect([SeqSchema, v.object({ code: v.exactOptional(v.any()) })]),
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
                                ['code'].every((key) => globalThis.Object.hasOwn(input, key)),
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
      v.intersect([
        v.object({
          seq: v.exactOptional(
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
        v.object({ code: v.exactOptional(v.any()), name: v.exactOptional(v.any()) }),
      ]),
    ),
  ),
})

export type RequestType = v.InferOutput<typeof RequestSchema>
