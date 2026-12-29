import * as z from 'zod'

export const PicksSchema = z.object({
  listed: z.literal(2).exactOptional(),
  unlisted: z.never().exactOptional(),
  reordered: z
    .custom<{ a: 1; b: 2 }>(
      (input) =>
        typeof input === 'object' &&
        input !== null &&
        !globalThis.Array.isArray(input) &&
        globalThis.Object.keys(input).length === 2 &&
        globalThis.Object.hasOwn(input, 'a') &&
        globalThis.Reflect.get(input, 'a') === 1 &&
        globalThis.Object.hasOwn(input, 'b') &&
        globalThis.Reflect.get(input, 'b') === 2,
    )
    .exactOptional(),
})

export type Picks = z.infer<typeof PicksSchema>
