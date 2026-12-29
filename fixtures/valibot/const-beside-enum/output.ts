import * as v from 'valibot'

export const PicksSchema = v.object({
  listed: v.exactOptional(v.literal(2)),
  unlisted: v.exactOptional(v.never()),
  reordered: v.exactOptional(
    v.custom<{ a: 1; b: 2 }>(
      (input) =>
        typeof input === 'object' &&
        input !== null &&
        !globalThis.Array.isArray(input) &&
        globalThis.Object.keys(input).length === 2 &&
        globalThis.Object.hasOwn(input, 'a') &&
        globalThis.Reflect.get(input, 'a') === 1 &&
        globalThis.Object.hasOwn(input, 'b') &&
        globalThis.Reflect.get(input, 'b') === 2,
    ),
  ),
})

export type Picks = v.InferOutput<typeof PicksSchema>
