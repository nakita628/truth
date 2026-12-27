import * as v from 'valibot'

export const SettingSchema = v.object({
  point: v.exactOptional(
    v.custom<{ x: 1; y: 2 }>(
      (input) =>
        typeof input === 'object' &&
        input !== null &&
        !globalThis.Array.isArray(input) &&
        globalThis.Object.keys(input).length === 2 &&
        globalThis.Object.hasOwn(input, 'x') &&
        globalThis.Reflect.get(input, 'x') === 1 &&
        globalThis.Object.hasOwn(input, 'y') &&
        globalThis.Reflect.get(input, 'y') === 2,
    ),
  ),
  pair: v.exactOptional(
    v.custom<[1, 2]>(
      (input) =>
        globalThis.Array.isArray(input) && input.length === 2 && input[0] === 1 && input[1] === 2,
    ),
  ),
  either: v.exactOptional(
    v.union([
      v.custom<{ a: 1 }>(
        (input) =>
          typeof input === 'object' &&
          input !== null &&
          !globalThis.Array.isArray(input) &&
          globalThis.Object.keys(input).length === 1 &&
          globalThis.Object.hasOwn(input, 'a') &&
          globalThis.Reflect.get(input, 'a') === 1,
      ),
      v.literal('off'),
    ]),
  ),
  other: v.exactOptional(
    v.custom<unknown>(
      (input) =>
        !v.safeParse(
          v.custom<{ a: 1 }>(
            (input) =>
              typeof input === 'object' &&
              input !== null &&
              !globalThis.Array.isArray(input) &&
              globalThis.Object.keys(input).length === 1 &&
              globalThis.Object.hasOwn(input, 'a') &&
              globalThis.Reflect.get(input, 'a') === 1,
          ),
          input,
        ).success,
    ),
  ),
  others: v.exactOptional(
    v.custom<unknown>(
      (input) =>
        !v.safeParse(
          v.union([
            v.custom<[1]>(
              (input) => globalThis.Array.isArray(input) && input.length === 1 && input[0] === 1,
            ),
            v.literal('x'),
          ]),
          input,
        ).success,
    ),
  ),
})

export type Setting = v.InferOutput<typeof SettingSchema>
