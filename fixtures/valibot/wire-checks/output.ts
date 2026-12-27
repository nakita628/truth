import * as v from 'valibot'

export const QuerySchema = v.pipe(
  v.looseObject({
    page: v.exactOptional(
      v.pipe(
        v.string(),
        v.regex(/^-?(?:0|[1-9]\d*)$/),
        v.metadata({ type: 'integer' }),
        v.transform((input) => globalThis.Number(input)),
        v.number(),
        v.safeInteger(),
        v.check(
          (input) => !v.safeParse(v.pipe(v.number(), v.integer(), v.maxValue(2)), input).success,
        ),
      ),
    ),
    size: v.exactOptional(
      v.pipe(
        v.string(),
        v.regex(/^-?(?:0|[1-9]\d*)$/),
        v.metadata({ type: 'integer' }),
        v.transform((input) => globalThis.Number(input)),
        v.number(),
        v.safeInteger(),
        v.check(
          (input) =>
            !v.safeParse(v.pipe(v.number(), v.integer(), v.minValue(10)), input).success ||
            v.safeParse(v.pipe(v.number(), v.integer(), v.multipleOf(5)), input).success,
          'step of 5',
        ),
      ),
    ),
    tags: v.exactOptional(
      v.pipe(
        v.unknown(),
        v.metadata({ type: 'array', items: { type: 'string' } }),
        v.transform((input) =>
          input === undefined || globalThis.Array.isArray(input) ? input : [input],
        ),
        v.array(v.string()),
        v.check((input) => !v.safeParse(v.pipe(v.array(v.any()), v.maxLength(1)), input).success),
      ),
    ),
    ids: v.exactOptional(
      v.pipe(
        v.unknown(),
        v.metadata({
          type: 'array',
          items: { type: 'integer' },
          contains: { type: 'integer', minimum: 5 },
        }),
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
        v.check((input) =>
          input.some(
            (item) => v.safeParse(v.pipe(v.number(), v.integer(), v.minValue(5)), item).success,
          ),
        ),
      ),
    ),
    limit: v.exactOptional(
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
        v.check((input) => (input as unknown) !== 0),
      ),
    ),
    from: v.exactOptional(
      v.pipe(
        v.string(),
        v.regex(/^-?(?:0|[1-9]\d*)$/),
        v.metadata({ type: 'integer' }),
        v.transform((input) => globalThis.Number(input)),
        v.number(),
        v.safeInteger(),
      ),
    ),
    to: v.exactOptional(
      v.pipe(
        v.string(),
        v.regex(/^-?(?:0|[1-9]\d*)$/),
        v.metadata({ type: 'integer' }),
        v.transform((input) => globalThis.Number(input)),
        v.number(),
        v.safeInteger(),
      ),
    ),
  }),
  v.check(
    (input) =>
      !globalThis.Object.hasOwn(input, 'from') ||
      v.safeParse(
        v.object({ to: v.exactOptional(v.pipe(v.number(), v.integer(), v.minValue(5))) }),
        input,
      ).success,
  ),
)

export type Query = v.InferOutput<typeof QuerySchema>
