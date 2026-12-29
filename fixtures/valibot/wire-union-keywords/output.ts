import * as v from 'valibot'

export const QuerySchema = v.object({
  count: v.exactOptional(
    v.pipe(
      v.union([
        v.pipe(
          v.string(),
          v.regex(/^-?(?:0|[1-9]\d*)$/),
          v.metadata({ type: 'integer', minimum: 1 }),
          v.transform((input) => globalThis.Number(input)),
          v.number(),
          v.safeInteger(),
          v.minValue(1),
        ),
      ]),
      v.check((input) => (typeof input !== 'number' && typeof input !== 'bigint') || input <= 5),
    ),
  ),
  rank: v.exactOptional(
    v.pipe(
      v.union([
        v.pipe(
          v.string(),
          v.regex(/^-?(?:0|[1-9]\d*)$/),
          v.metadata({ type: 'integer', minimum: 1 }),
          v.transform((input) => globalThis.Number(input)),
          v.number(),
          v.safeInteger(),
          v.minValue(1),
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
        (input) => (typeof input !== 'number' && typeof input !== 'bigint') || input <= 5,
        'five at most',
      ),
    ),
  ),
  code: v.exactOptional(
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
        v.string(),
      ]),
      v.check((input) => typeof input !== 'string' || globalThis.Array.from(input).length <= 3),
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
        v.string(),
      ]),
      v.check((input) => (typeof input !== 'number' && typeof input !== 'bigint') || input <= 5),
    ),
  ),
})

export type Query = v.InferOutput<typeof QuerySchema>
