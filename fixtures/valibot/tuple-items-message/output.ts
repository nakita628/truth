import * as v from 'valibot'

export const RequestSchema = v.object({
  closed: v.exactOptional(
    v.pipe(
      v.unknown(),
      v.check((input) => !globalThis.Array.isArray(input) || input.length <= 1, 'extra'),
      v.union([v.strictTuple([v.string()]), v.strictTuple([])]),
    ),
  ),
  rest: v.exactOptional(
    v.pipe(
      v.unknown(),
      v.check(
        (input) =>
          !globalThis.Array.isArray(input) ||
          input.slice(1).every((item) => v.safeParse(v.number(), item).success),
        'extra',
      ),
      v.union([v.tupleWithRest([v.string()], v.number()), v.strictTuple([])]),
    ),
  ),
  unevaluated: v.exactOptional(
    v.pipe(
      v.unknown(),
      v.check((input) => !globalThis.Array.isArray(input) || input.length <= 1, 'extra'),
      v.union([v.strictTuple([v.string()]), v.strictTuple([])]),
    ),
  ),
  node: v.exactOptional(
    v.pipe(
      v.unknown(),
      v.check((input) => !globalThis.Array.isArray(input) || input.length <= 1, 'extra'),
      v.union([v.strictTuple([v.string()], 'extra'), v.strictTuple([])], 'extra'),
    ),
  ),
  most: v.exactOptional(
    v.pipe(
      v.unknown(),
      v.check((input) => !globalThis.Array.isArray(input) || input.length <= 1, 'extra'),
      v.union([v.strictTuple([v.string()]), v.strictTuple([])]),
    ),
  ),
})

export type RequestType = v.InferOutput<typeof RequestSchema>
