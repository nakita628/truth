import * as v from 'valibot'

export const QuerySchema = v.object({
  level: v.optional(
    v.pipe(
      v.unknown(),
      v.metadata({ anyOf: [{ type: 'boolean' }, { type: 'integer' }] }),
      v.union([
        v.pipe(
          v.string(),
          v.metadata({ type: 'boolean' }),
          v.pipe(
            v.string(),
            v.regex(/^(?:true|1|yes|on|y|enabled|false|0|no|off|n|disabled)$/i),
            v.transform((input) => /^(?:true|1|yes|on|y|enabled)$/i.test(input)),
          ),
        ),
        v.union([
          v.pipe(
            v.string(),
            v.regex(/^-?(?:0|[1-9]\d*)$/),
            v.metadata({ type: 'integer' }),
            v.transform((input) => globalThis.Number(input)),
            v.number(),
            v.safeInteger(),
          ),
          v.literal(1),
        ]),
      ]),
    ),
    1,
  ),
  size: v.optional(
    v.pipe(
      v.unknown(),
      v.metadata({ anyOf: [{ type: 'string' }, { type: 'integer' }] }),
      v.union([
        v.string(),
        v.union([
          v.pipe(
            v.string(),
            v.regex(/^-?(?:0|[1-9]\d*)$/),
            v.metadata({ type: 'integer' }),
            v.transform((input) => globalThis.Number(input)),
            v.number(),
            v.safeInteger(),
          ),
          v.literal(5),
        ]),
      ]),
    ),
    5,
  ),
  flag: v.optional(
    v.pipe(
      v.unknown(),
      v.metadata({ anyOf: [{ type: 'string' }, { type: 'boolean' }] }),
      v.union([
        v.string(),
        v.union([
          v.pipe(
            v.string(),
            v.metadata({ type: 'boolean' }),
            v.pipe(
              v.string(),
              v.regex(/^(?:true|1|yes|on|y|enabled|false|0|no|off|n|disabled)$/i),
              v.transform((input) => /^(?:true|1|yes|on|y|enabled)$/i.test(input)),
            ),
          ),
          v.literal(false),
        ]),
      ]),
    ),
    false,
  ),
  page: v.optional(
    v.pipe(
      v.unknown(),
      v.metadata({ oneOf: [{ type: 'string' }, { type: 'integer', minimum: 1 }] }),
      v.union([
        v.string(),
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
          v.literal(5),
        ]),
      ]),
    ),
    5,
  ),
  plain: v.pipe(
    v.optional(
      v.pipe(
        v.unknown(),
        v.metadata({ anyOf: [{ type: 'integer' }, { type: 'string' }] }),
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
      ),
      '5',
    ),
    v.metadata({ default: 5 }),
  ),
})

export type Query = v.InferOutput<typeof QuerySchema>
