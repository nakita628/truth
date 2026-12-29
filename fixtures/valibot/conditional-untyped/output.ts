import * as v from 'valibot'

export const LimitsSchema = v.object({
  amount: v.exactOptional(
    v.intersect([
      v.union([v.string(), v.number()]),
      v.pipe(
        v.unknown(),
        v.check(
          (input) =>
            !v.safeParse(v.string(), input).success ||
            v.safeParse(
              v.pipe(
                v.any(),
                v.check(
                  (input) =>
                    typeof input !== 'string' ||
                    v.safeParse(v.pipe(v.string(), v.regex(/^[0-9]+$/)), input).success,
                ),
              ),
              input,
            ).success,
          'digits only',
        ),
        v.check(
          (input) =>
            v.safeParse(v.string(), input).success ||
            v.safeParse(
              v.pipe(
                v.any(),
                v.check(
                  (input) =>
                    typeof input !== 'number' ||
                    v.safeParse(v.pipe(v.number(), v.minValue(0)), input).success,
                ),
              ),
              input,
            ).success,
          'not below zero',
        ),
      ),
    ]),
  ),
  size: v.exactOptional(
    v.pipe(
      v.union([v.literal('s'), v.literal('xl'), v.literal(1), v.literal(20)]),
      v.check(
        (input) =>
          !v.safeParse(v.number(), input).success ||
          v.safeParse(
            v.pipe(
              v.any(),
              v.check(
                (input) =>
                  typeof input !== 'number' ||
                  v.safeParse(v.pipe(v.number(), v.maxValue(9)), input).success,
              ),
            ),
            input,
          ).success,
      ),
    ),
  ),
  note: v.exactOptional(
    v.pipe(
      v.any(),
      v.check(
        (input) =>
          !v.safeParse(v.string(), input).success ||
          v.safeParse(
            v.pipe(
              v.any(),
              v.check(
                (input) =>
                  typeof input !== 'string' ||
                  v.safeParse(v.pipe(v.string(), v.minCodePoints(2)), input).success,
              ),
            ),
            input,
          ).success,
      ),
    ),
  ),
  contact: v.exactOptional(
    v.intersect([
      v.union([v.string(), v.object({ phone: v.exactOptional(v.string()) })]),
      v.pipe(
        v.unknown(),
        v.check(
          (input) =>
            typeof input !== 'object' ||
            input === null ||
            globalThis.Array.isArray(input) ||
            v.safeParse(
              v.pipe(
                v.looseObject({}),
                v.check(
                  (input) =>
                    !v.safeParse(v.object({}), input).success ||
                    v.safeParse(
                      v.object({
                        phone: v.pipe(
                          v.any(),
                          v.check(
                            (input) =>
                              typeof input !== 'string' ||
                              v.safeParse(v.pipe(v.string(), v.minCodePoints(3)), input).success,
                          ),
                        ),
                      }),
                      input,
                    ).success,
                ),
              ),
              input,
            ).success,
        ),
      ),
    ]),
  ),
})

export type Limits = v.InferOutput<typeof LimitsSchema>
