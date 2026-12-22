import * as v from 'valibot'

export const QuerySchema = v.pipe(
  v.unknown(),
  v.metadata({
    title: 'Query',
    type: 'object',
    properties: {
      page: { type: 'integer', minimum: 1, default: 1 },
      ids: { type: 'array', items: { type: 'integer' } },
      sort: { type: 'integer', enum: [1, -1] },
      level: { type: 'string', enum: ['none', 1, 2, 'latest', '3'] },
      active: { type: 'boolean', enum: [true] },
      limit: { type: ['integer', 'null'] },
      cursor: { type: 'integer', format: 'uint64' },
      offset: { minimum: 0 },
      skip: { type: 'integer', not: { const: 0 } },
      flag: { oneOf: [{ type: 'integer' }, { type: 'boolean' }] },
      constructor: { type: 'integer' },
      email: { type: 'string', format: 'email' },
    },
  }),
  v.transform((input) =>
    typeof input === 'object' && input !== null && !globalThis.Array.isArray(input)
      ? globalThis.Object.assign(globalThis.Object.create(null), input)
      : input,
  ),
  v.object({
    page: v.pipe(
      v.optional(
        v.pipe(
          v.string(),
          v.regex(/^-?(?:0|[1-9]\d*)$/),
          v.metadata({ type: 'integer', minimum: 1 }),
          v.transform((input) => globalThis.Number(input)),
          v.number(),
          v.safeInteger(),
          v.minValue(1),
        ),
        '1',
      ),
      v.metadata({ default: 1 }),
    ),
    ids: v.exactOptional(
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
    sort: v.exactOptional(
      v.pipe(
        v.string(),
        v.regex(/^-?(?:0|[1-9]\d*)$/),
        v.metadata({ type: 'integer', enum: [1, -1] }),
        v.transform((input) => globalThis.Number(input)),
        v.union([v.literal(1), v.literal(-1)]),
      ),
    ),
    level: v.exactOptional(
      v.pipe(
        v.string(),
        v.metadata({ type: 'string', enum: ['none', 1, 2, 'latest', '3'] }),
        v.pipe(
          v.string(),
          v.transform((input) => (input === '1' ? 1 : input === '2' ? 2 : input)),
          v.union([
            v.literal('none'),
            v.literal(1),
            v.literal(2),
            v.literal('latest'),
            v.literal('3'),
          ]),
        ),
      ),
    ),
    active: v.exactOptional(
      v.pipe(
        v.string(),
        v.metadata({ type: 'boolean', enum: [true] }),
        v.pipe(
          v.string(),
          v.regex(/^(?:true|1|yes|on|y|enabled|false|0|no|off|n|disabled)$/i),
          v.transform((input) => /^(?:true|1|yes|on|y|enabled)$/i.test(input)),
          v.literal(true),
        ),
      ),
    ),
    limit: v.exactOptional(
      v.pipe(
        v.unknown(),
        v.metadata({ type: ['integer', 'null'] }),
        v.transform((input) => (input === 'null' ? null : input)),
        v.nullable(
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
    cursor: v.exactOptional(
      v.pipe(
        v.string(),
        v.metadata({ type: 'integer', format: 'uint64' }),
        v.pipe(
          v.string(),
          v.regex(/^-?\d+$/),
          v.transform((input) => globalThis.BigInt(input)),
          v.minValue(0n),
          v.maxValue(18446744073709551615n),
        ),
      ),
    ),
    offset: v.exactOptional(
      v.pipe(
        v.string(),
        v.regex(/^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?$/),
        v.metadata({ type: 'number', minimum: 0 }),
        v.transform((input) => globalThis.Number(input)),
        v.number(),
        v.finite(),
        v.minValue(0),
      ),
    ),
    skip: v.exactOptional(
      v.pipe(
        v.string(),
        v.regex(/^-?(?:0|[1-9]\d*)$/),
        v.metadata({ type: 'integer' }),
        v.transform((input) => globalThis.Number(input)),
        v.number(),
        v.safeInteger(),
        v.check((input) => input !== 0),
      ),
    ),
    flag: v.exactOptional(
      v.pipe(
        v.unknown(),
        v.metadata({ oneOf: [{ type: 'integer' }, { type: 'boolean' }] }),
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
      ),
    ),
    constructor: v.exactOptional(
      v.pipe(
        v.string(),
        v.regex(/^-?(?:0|[1-9]\d*)$/),
        v.metadata({ type: 'integer' }),
        v.transform((input) => globalThis.Number(input)),
        v.number(),
        v.safeInteger(),
      ),
    ),
    email: v.exactOptional(v.pipe(v.string(), v.trim(), v.email())),
  }),
)

export type Query = v.InferOutput<typeof QuerySchema>
