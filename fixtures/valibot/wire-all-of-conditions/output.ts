import * as v from 'valibot'

export const FilterSchema = v.object({
  page: v.exactOptional(
    v.pipe(
      v.string(),
      v.metadata({ allOf: [{ type: 'integer' }, { not: { const: 3 } }] }),
      v.pipe(
        v.string(),
        v.regex(/^-?(?:0|[1-9]\d*)$/),
        v.metadata({ type: 'integer' }),
        v.transform((input) => globalThis.Number(input)),
        v.number(),
        v.safeInteger(),
        v.check((input) => input !== 3),
      ),
    ),
  ),
  size: v.exactOptional(
    v.pipe(
      v.string(),
      v.metadata({
        allOf: [
          { not: { const: 3 } },
          { type: 'integer' },
          { if: { minimum: 10 }, then: { multipleOf: 5 } },
        ],
      }),
      v.pipe(
        v.string(),
        v.regex(/^-?(?:0|[1-9]\d*)$/),
        v.metadata({ type: 'integer' }),
        v.transform((input) => globalThis.Number(input)),
        v.number(),
        v.safeInteger(),
        v.check((input) => input !== 3),
        v.check(
          (input) =>
            !v.safeParse(v.pipe(v.number(), v.integer(), v.minValue(10)), input).success ||
            v.safeParse(v.pipe(v.number(), v.integer(), v.multipleOf(5)), input).success,
        ),
      ),
    ),
  ),
  from: v.exactOptional(
    v.pipe(
      v.string(),
      v.metadata({
        allOf: [
          { type: 'integer' },
          { if: { minimum: 10 }, then: { multipleOf: 5 } },
          { minimum: 2, not: { const: 5 } },
        ],
      }),
      v.pipe(
        v.string(),
        v.regex(/^-?(?:0|[1-9]\d*)$/),
        v.metadata({ type: 'integer', minimum: 2 }),
        v.transform((input) => globalThis.Number(input)),
        v.number(),
        v.safeInteger(),
        v.minValue(2),
        v.check((input) => input !== 5),
        v.check(
          (input) =>
            !v.safeParse(v.pipe(v.number(), v.integer(), v.minValue(10)), input).success ||
            v.safeParse(v.pipe(v.number(), v.integer(), v.multipleOf(5)), input).success,
        ),
      ),
    ),
  ),
  id: v.exactOptional(
    v.pipe(
      v.string(),
      v.metadata({ allOf: [{ type: 'integer', format: 'int64' }, { not: { maximum: 2 } }] }),
      v.pipe(
        v.string(),
        v.metadata({ type: 'integer', format: 'int64' }),
        v.pipe(
          v.string(),
          v.regex(/^-?\d+$/),
          v.transform((input) => globalThis.BigInt(input)),
          v.minValue(-9223372036854775808n),
          v.maxValue(9223372036854775807n),
        ),
        v.check(
          (input) =>
            !v.safeParse(v.pipe(v.bigint(), v.maxValue(globalThis.BigInt(2))), input).success,
        ),
      ),
    ),
  ),
  level: v.exactOptional(
    v.pipe(
      v.union([
        v.pipe(
          v.string(),
          v.regex(/^-?(?:0|[1-9]\d*)$/),
          v.metadata({ type: 'integer' }),
          v.transform((input) => globalThis.Number(input)),
          v.number(),
          v.safeInteger(),
        ),
        v.pipe(
          v.string(),
          v.metadata({ type: 'boolean' }),
          v.pipe(
            v.string(),
            v.regex(/^(?:true|1|yes|on|y|enabled|false|0|no|off|n|disabled)$/i),
            v.transform((input) => /^(?:true|1|yes|on|y|enabled)$/i.test(input)),
          ),
        ),
      ]),
      v.check(
        (input) =>
          !v.safeParse(
            v.intersect([
              v.custom<unknown>(
                (input) =>
                  !v.safeParse(
                    v.pipe(
                      v.any(),
                      v.check(
                        (input) =>
                          typeof input !== 'number' ||
                          v.safeParse(v.pipe(v.number(), v.multipleOf(5)), input).success,
                      ),
                    ),
                    input,
                  ).success,
              ),
              v.pipe(
                v.unknown(),
                v.check(
                  (input) =>
                    (typeof input !== 'number' && typeof input !== 'bigint') || input >= 10,
                ),
              ),
            ]),
            input,
          ).success,
      ),
    ),
  ),
  tags: v.exactOptional(
    v.pipe(
      v.unknown(),
      v.metadata({ type: 'array', items: { type: 'integer' } }),
      v.transform((input) =>
        input === undefined || globalThis.Array.isArray(input) ? input : [input],
      ),
      v.array(
        v.pipe(
          v.string(),
          v.regex(/^-?(?:0|[1-9]\d*)$/),
          v.metadata({ type: 'integer' }),
          v.transform((input) => globalThis.Number(input)),
          v.number(),
          v.safeInteger(),
        ),
      ),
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
                        input.some((item) => v.safeParse(v.literal(3), item).success),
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

export type Filter = v.InferOutput<typeof FilterSchema>
