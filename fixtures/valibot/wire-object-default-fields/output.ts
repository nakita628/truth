import * as v from 'valibot'

export const QuerySchema = v.object({
  filter: v.pipe(
    v.optional(
      v.object({
        a: v.exactOptional(
          v.pipe(
            v.string(),
            v.regex(/^-?(?:0|[1-9]\d*)$/),
            v.metadata({ type: 'integer' }),
            v.transform((input) => globalThis.Number(input)),
            v.number(),
            v.safeInteger(),
          ),
        ),
        on: v.exactOptional(
          v.pipe(
            v.string(),
            v.metadata({ type: 'boolean' }),
            v.pipe(
              v.string(),
              v.regex(/^(?:true|1|yes|on|y|enabled|false|0|no|off|n|disabled)$/i),
              v.transform((input) => /^(?:true|1|yes|on|y|enabled)$/i.test(input)),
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
          ),
        ),
      }),
      { a: '1', on: 'true', tags: ['1', '2'] },
    ),
    v.metadata({ default: { a: 1, on: true, tags: [1, 2] } }),
  ),
  member: v.pipe(
    v.optional(
      v.object({
        a: v.exactOptional(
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
      { a: '1' },
    ),
    v.metadata({ default: { a: 1 } }),
  ),
  raw: v.pipe(
    v.optional(
      v.object({
        a: v.exactOptional(v.pipe(v.number(), v.integer())),
        b: v.exactOptional(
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
      { a: 1, b: '2' },
    ),
    v.metadata({ default: { a: 1, b: 2 } }),
  ),
})

export type Query = v.InferOutput<typeof QuerySchema>
