import * as v from 'valibot'

export const OpenSchema = v.object({
  open: v.exactOptional(v.looseObject({ a: v.exactOptional(v.string()) })),
  counted: v.exactOptional(
    v.pipe(
      v.looseObject({}),
      v.check((input) => globalThis.Object.keys(input).length >= 2),
    ),
  ),
  merged: v.exactOptional(
    v.intersect([v.object({ a: v.string() }), v.looseObject({ b: v.string() })]),
  ),
  cond: v.exactOptional(
    v.pipe(
      v.looseObject({ a: v.exactOptional(v.string()), b: v.exactOptional(v.string()) }),
      v.check(
        (input) =>
          !v.safeParse(v.object({ a: v.literal('x') }), input).success ||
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

export type Open = v.InferOutput<typeof OpenSchema>
