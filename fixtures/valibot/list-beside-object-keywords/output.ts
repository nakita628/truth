import * as v from 'valibot'

export const BatchSchema = v.object({
  payload: v.exactOptional(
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
              v.check((input) => ['id'].every((key) => globalThis.Object.hasOwn(input, key))),
            ),
            input,
          ).success,
      ),
      v.check(
        (input) =>
          !globalThis.Array.isArray(input) ||
          v.safeParse(v.array(v.object({ id: v.pipe(v.number(), v.integer()) })), input).success,
      ),
    ),
  ),
  tag: v.exactOptional(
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
              v.check((input) => globalThis.Object.keys(input).length >= 1),
            ),
            input,
          ).success,
      ),
      v.check(
        (input) =>
          (typeof input !== 'string' ||
            v.safeParse(v.pipe(v.string(), v.minCodePoints(2)), input).success) &&
          (typeof input !== 'number' ||
            v.safeParse(v.pipe(v.number(), v.maxValue(5)), input).success),
      ),
    ),
  ),
  rule: v.exactOptional(
    v.pipe(
      v.any(),
      v.check(
        (input) =>
          !globalThis.Array.isArray(input) ||
          v.safeParse(v.pipe(v.array(v.any()), v.minLength(1)), input).success,
      ),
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
                        ['a'].every((key) => globalThis.Object.hasOwn(input, key)),
                      ),
                    ),
                    input,
                  ).success,
              ),
            ),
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
                        ['b'].every((key) => globalThis.Object.hasOwn(input, key)),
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
