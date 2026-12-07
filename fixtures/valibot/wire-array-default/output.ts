// ⚠️ enum member 1 is never read from the wire: its text "1" reads as the string member
// ⚠️ union member 1 is never read from the wire: its text "1" reads as the earlier member "1"
// ⚠️ enum member true is never read from the wire: its text "true" reads as the string member

import * as v from 'valibot'

type _Query = {
  levels?: ('1' | 1 | 2)[]
  flags?: ('true' | true | 'a')[]
  refs?: _Level[]
  pair?: unknown[]
}

type _Level = '1' | 1 | 2

const Level: v.GenericSchema<unknown, _Level> = v.pipe(
  v.unknown(),
  v.metadata({ type: 'string', enum: ['1', 1, 2] }),
  v.transform((input) => (input === '2' ? 2 : input)),
  v.union([v.literal('1'), v.literal(1), v.literal(2)]),
)

export const Query: v.GenericSchema<unknown, _Query> = v.object({
  levels: v.pipe(
    v.optional(
      v.pipe(
        v.unknown(),
        v.metadata({
          type: 'array',
          items: { anyOf: [{ const: '1' }, { const: 1 }, { const: 2 }] },
        }),
        v.transform((input) =>
          input === undefined || globalThis.Array.isArray(input) ? input : [input],
        ),
        v.array(
          v.pipe(
            v.unknown(),
            v.metadata({ anyOf: [{ const: '1' }, { const: 1 }, { const: 2 }] }),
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
              v.pipe(
                v.string(),
                v.regex(/^-?(?:0|[1-9]\d*)$/),
                v.metadata({ type: 'integer', enum: [2] }),
                v.transform((input) => globalThis.Number(input)),
                v.literal(2),
              ),
            ]),
          ),
        ),
      ),
      [1, '2'],
    ),
    v.metadata({ default: [1, 2] }),
  ),
  flags: v.pipe(
    v.optional(
      v.pipe(
        v.unknown(),
        v.metadata({ type: 'array', items: { enum: ['true', true, 'a'] } }),
        v.transform((input) =>
          input === undefined || globalThis.Array.isArray(input) ? input : [input],
        ),
        v.array(v.union([v.literal('true'), v.literal(true), v.literal('a')])),
      ),
      [true, 'a'],
    ),
    v.metadata({ default: [true, 'a'] }),
  ),
  refs: v.pipe(
    v.optional(
      v.pipe(
        v.unknown(),
        v.transform((input) =>
          input === undefined || globalThis.Array.isArray(input) ? input : [input],
        ),
        v.array(v.lazy(() => Level)),
      ),
      [1],
    ),
    v.metadata({ default: [1] }),
  ),
  pair: v.pipe(
    v.optional(
      v.pipe(
        v.unknown(),
        v.metadata({ type: 'array', prefixItems: [{ enum: ['1', 1] }, { type: 'integer' }] }),
        v.transform((input) =>
          input === undefined || globalThis.Array.isArray(input) ? input : [input],
        ),
        v.tuple([
          v.union([v.literal('1'), v.literal(1)]),
          v.pipe(
            v.string(),
            v.regex(/^-?(?:0|[1-9]\d*)$/),
            v.metadata({ type: 'integer' }),
            v.transform((input) => globalThis.Number(input)),
            v.number(),
            v.safeInteger(),
          ),
        ]),
      ),
      [1, '1'],
    ),
    v.metadata({ default: [1, 1] }),
  ),
})

export type QueryOutput = v.InferOutput<typeof Query>
