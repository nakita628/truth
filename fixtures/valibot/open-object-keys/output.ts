import * as v from 'valibot'

export const Open = v.partial(
  v.object({
    open: v.partial(v.looseObject({ a: v.string() })),
    counted: v.pipe(
      v.partial(v.looseObject({})),
      v.check((input) => globalThis.Object.keys(input).length >= 2),
    ),
    merged: v.intersect([v.object({ a: v.string() }), v.looseObject({ b: v.string() })]),
    cond: v.pipe(
      v.partial(v.looseObject({ a: v.string(), b: v.string() })),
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
  }),
)

export type OpenOutput = v.InferOutput<typeof Open>
