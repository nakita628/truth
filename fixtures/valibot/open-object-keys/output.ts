import * as v from 'valibot'

export const Open = v.partial(
  v.object({
    open: v.partial(v.looseObject({ a: v.string() })),
    counted: v.pipe(
      v.unknown(),
      v.check(
        (raw) =>
          typeof raw !== 'object' ||
          raw === null ||
          ((input: Record<string, unknown>) => Object.keys(input).length >= 2)(
            raw as Record<string, unknown>,
          ),
      ),
      v.partial(v.looseObject({})),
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
                  Array.isArray(input) ||
                  v.safeParse(
                    v.pipe(
                      v.looseObject({}),
                      v.check((input) => ['b'].every((key) => Object.hasOwn(input, key))),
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
