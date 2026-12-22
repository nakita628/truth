// ⚠️ union member 1 is never read from the wire: its text "1" reads as the earlier member "1"
// ⚠️ enum member 1 is never read from the wire: its text "1" reads as the string member

import * as v from 'valibot'

export const QuerySchema = v.object({
  pair: v.pipe(
    v.optional(
      v.pipe(
        v.unknown(),
        v.metadata({ type: 'array', prefixItems: [{ type: 'integer' }, { type: 'integer' }] }),
        v.transform((input) =>
          input === undefined || globalThis.Array.isArray(input) ? input : [input],
        ),
        v.union([
          v.looseTuple([
            v.pipe(v.number(), v.integer()),
            v.pipe(
              v.string(),
              v.regex(/^-?(?:0|[1-9]\d*)$/),
              v.metadata({ type: 'integer' }),
              v.transform((input) => globalThis.Number(input)),
              v.number(),
              v.safeInteger(),
            ),
          ]),
          v.strictTuple([v.pipe(v.number(), v.integer())]),
          v.strictTuple([]),
        ]),
      ),
      [1, '2'],
    ),
    v.metadata({ default: [1, 2] }),
  ),
  mixed: v.pipe(
    v.optional(
      v.pipe(
        v.unknown(),
        v.metadata({ type: 'array', items: { anyOf: [{ type: 'integer' }, { type: 'boolean' }] } }),
        v.transform((input) =>
          input === undefined || globalThis.Array.isArray(input) ? input : [input],
        ),
        v.array(
          v.pipe(
            v.unknown(),
            v.metadata({ anyOf: [{ type: 'integer' }, { type: 'boolean' }] }),
            v.union([
              v.pipe(v.number(), v.integer()),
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
      ),
      [1, 'true'],
    ),
    v.metadata({ default: [1, true] }),
  ),
  members: v.optional(
    v.pipe(
      v.unknown(),
      v.metadata({ type: 'array', items: { anyOf: [{ const: '1' }, { const: 1 }] } }),
      v.transform((input) =>
        input === undefined || globalThis.Array.isArray(input) ? input : [input],
      ),
      v.array(
        v.pipe(
          v.unknown(),
          v.metadata({ anyOf: [{ const: '1' }, { const: 1 }] }),
          v.union([
            v.literal('1'),
            v.union([
              v.pipe(
                v.string(),
                v.regex(/^-?(?:0|[1-9]\d*)$/),
                v.metadata({ type: 'integer', enum: [1] }),
                v.transform((input) => globalThis.Number(input)),
                v.literal(1),
              ),
              v.literal(1),
            ]),
          ]),
        ),
      ),
    ),
    [1],
  ),
  listed: v.pipe(
    v.optional(
      v.pipe(
        v.unknown(),
        v.metadata({ type: 'array', items: { enum: ['1', 1, 2] } }),
        v.transform((input) =>
          input === undefined || globalThis.Array.isArray(input) ? input : [input],
        ),
        v.array(
          v.pipe(
            v.unknown(),
            v.metadata({ enum: ['1', 1, 2] }),
            v.transform((input) => (input === '2' ? 2 : input)),
            v.union([v.literal('1'), v.literal(1), v.literal(2)]),
          ),
        ),
      ),
      [1, '2'],
    ),
    v.metadata({ default: [1, 2] }),
  ),
  ids: v.pipe(
    v.optional(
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
      ['1', '2'],
    ),
    v.metadata({ default: [1, 2] }),
  ),
})

export type Query = v.InferOutput<typeof QuerySchema>
