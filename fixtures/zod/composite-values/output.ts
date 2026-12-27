import * as z from 'zod'

export const SettingSchema = z.object({
  point: z
    .custom<{ x: 1; y: 2 }>(
      (input) =>
        typeof input === 'object' &&
        input !== null &&
        !globalThis.Array.isArray(input) &&
        globalThis.Object.keys(input).length === 2 &&
        globalThis.Object.hasOwn(input, 'x') &&
        globalThis.Reflect.get(input, 'x') === 1 &&
        globalThis.Object.hasOwn(input, 'y') &&
        globalThis.Reflect.get(input, 'y') === 2,
    )
    .exactOptional(),
  pair: z
    .custom<[1, 2]>(
      (input) =>
        globalThis.Array.isArray(input) && input.length === 2 && input[0] === 1 && input[1] === 2,
    )
    .exactOptional(),
  either: z.union([z.strictObject({ a: z.literal(1) }), z.literal('off')]).exactOptional(),
  other: z
    .any()
    .refine(
      (val) =>
        !z
          .custom<{ a: 1 }>(
            (input) =>
              typeof input === 'object' &&
              input !== null &&
              !globalThis.Array.isArray(input) &&
              globalThis.Object.keys(input).length === 1 &&
              globalThis.Object.hasOwn(input, 'a') &&
              globalThis.Reflect.get(input, 'a') === 1,
          )
          .safeParse(val).success,
    )
    .exactOptional(),
  others: z
    .any()
    .refine((val) => !z.union([z.tuple([z.literal(1)]), z.literal('x')]).safeParse(val).success)
    .exactOptional(),
})

export type Setting = z.infer<typeof SettingSchema>
