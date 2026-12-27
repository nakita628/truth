import * as v from 'valibot'

const LegacySchema = v.pipe(
  v.any(),
  v.check(
    (input) =>
      typeof input !== 'object' ||
      input === null ||
      globalThis.Array.isArray(input) ||
      v.safeParse(
        v.pipe(
          v.looseObject({}),
          v.check((input) => ['legacy'].every((key) => globalThis.Object.hasOwn(input, key))),
        ),
        input,
      ).success,
  ),
)

export const UploadSchema = v.pipe(
  v.looseObject({
    file: v.exactOptional(
      v.pipe(
        v.looseObject({ path: v.exactOptional(v.string()) }),
        v.check(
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
                          ['url'].every((key) => globalThis.Object.hasOwn(input, key)),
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
    range: v.exactOptional(
      v.pipe(
        v.looseObject({
          from: v.exactOptional(v.pipe(v.number(), v.integer())),
          to: v.exactOptional(v.pipe(v.number(), v.integer())),
        }),
        v.check(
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
                        v.check((input) => globalThis.Object.keys(input).length >= 3),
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
        v.looseObject({ id: v.exactOptional(v.pipe(v.number(), v.integer())) }),
        v.check(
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
                            ['name'].every((key) => globalThis.Object.hasOwn(input, key)),
                          ),
                        ),
                        input,
                      ).success,
                  ),
                ),
                v.object({ id: v.literal(0) }),
              ]),
              input,
            ).success,
        ),
      ),
    ),
  }),
  v.check((input) => !v.safeParse(LegacySchema, input).success),
)

export type Upload = v.InferOutput<typeof UploadSchema>
