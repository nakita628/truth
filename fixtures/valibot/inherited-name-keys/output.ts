import * as v from 'valibot'

export const NamedSchema = v.object({
  named: v.exactOptional(
    v.pipe(
      v.object({
        constructor: v.optional(
          v.pipe(
            v.unknown(),
            v.transform((input) => (typeof input === 'function' ? undefined : input)),
            v.optional(v.string()),
          ),
        ),
        toString: v.optional(
          v.pipe(
            v.unknown(),
            v.transform((input) => (typeof input === 'function' ? undefined : input)),
            v.optional(v.string()),
          ),
        ),
        valueOf: v.optional(
          v.pipe(
            v.unknown(),
            v.transform((input) => (typeof input === 'function' ? undefined : input)),
            v.optional(v.number()),
          ),
        ),
      }),
      v.transform((input) => {
        if (input['constructor'] === undefined) delete input['constructor']
        if (input['toString'] === undefined) delete input['toString']
        if (input['valueOf'] === undefined) delete input['valueOf']
        return input
      }),
    ),
  ),
  required: v.exactOptional(
    v.object({
      constructor: v.pipe(
        v.unknown(),
        v.transform((input) => (typeof input === 'function' ? undefined : input)),
        v.string(),
      ),
    }),
  ),
  counted: v.exactOptional(
    v.pipe(
      v.looseObject({
        constructor: v.optional(
          v.pipe(
            v.unknown(),
            v.transform((input) => (typeof input === 'function' ? undefined : input)),
            v.optional(v.string()),
          ),
        ),
      }),
      v.transform((input) => {
        if (input['constructor'] === undefined) delete input['constructor']
        return input
      }),
      v.check((input) => globalThis.Object.keys(input).length >= 1),
    ),
  ),
  dependent: v.exactOptional(
    v.pipe(
      v.looseObject({
        a: v.exactOptional(v.any()),
        constructor: v.optional(
          v.pipe(
            v.unknown(),
            v.transform((input) => (typeof input === 'function' ? undefined : input)),
          ),
        ),
      }),
      v.transform((input) => {
        if (input['constructor'] === undefined) delete input['constructor']
        return input
      }),
      v.check(
        (input) =>
          !globalThis.Object.hasOwn(input, 'constructor') || globalThis.Object.hasOwn(input, 'a'),
      ),
    ),
  ),
  needsPrototype: v.exactOptional(
    v.pipe(
      v.looseObject({ prototype: v.optional(v.unknown()) }),
      v.check((input) => ['prototype'].every((key) => globalThis.Object.hasOwn(input, key))),
    ),
  ),
  variant: v.exactOptional(
    v.variant('kind', [
      v.pipe(
        v.object({
          kind: v.literal('a'),
          constructor: v.optional(
            v.pipe(
              v.unknown(),
              v.transform((input) => (typeof input === 'function' ? undefined : input)),
              v.optional(v.string()),
            ),
          ),
        }),
        v.transform((input) => {
          if (input['constructor'] === undefined) delete input['constructor']
          return input
        }),
      ),
      v.object({ kind: v.literal('b') }),
    ]),
  ),
})

export type Named = v.InferOutput<typeof NamedSchema>
