import * as v from 'valibot'

export const SearchSchema = v.pipe(
  v.looseObject({
    page: v.exactOptional(
      v.pipe(
        v.string(),
        v.regex(/^-?(?:0|[1-9]\d*)$/),
        v.metadata({ type: 'integer' }),
        v.transform((input) => globalThis.Number(input)),
        v.number(),
        v.safeInteger(),
      ),
    ),
    sort: v.exactOptional(v.string()),
  }),
  v.check(
    (input) =>
      !v.safeParse(
        v.object({
          page: v.pipe(
            v.any(),
            v.check(
              (input) =>
                typeof input !== 'number' ||
                v.safeParse(v.pipe(v.number(), v.minValue(2)), input).success,
            ),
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
                  v.check((input) => ['sort'].every((key) => globalThis.Object.hasOwn(input, key))),
                ),
                input,
              ).success,
          ),
        ),
        input,
      ).success,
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
                    ['cursor', 'page'].every((key) => globalThis.Object.hasOwn(input, key)),
                  ),
                ),
                input,
              ).success,
          ),
        ),
        input,
      ).success,
  ),
)

export type Search = v.InferOutput<typeof SearchSchema>
