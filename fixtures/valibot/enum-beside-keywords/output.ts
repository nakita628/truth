import * as v from 'valibot'

export const ChoiceSchema = v.object({
  pick: v.exactOptional(
    v.custom<{ id: 1 }>(
      (input) =>
        typeof input === 'object' &&
        input !== null &&
        !globalThis.Array.isArray(input) &&
        globalThis.Object.keys(input).length === 1 &&
        globalThis.Object.hasOwn(input, 'id') &&
        globalThis.Reflect.get(input, 'id') === 1,
    ),
  ),
  code: v.exactOptional(v.literal('abc')),
  level: v.exactOptional(v.union([v.literal(1), v.literal(5)])),
  none: v.exactOptional(v.never()),
  plain: v.exactOptional(
    v.union([
      v.custom<{}>(
        (input) =>
          typeof input === 'object' &&
          input !== null &&
          !globalThis.Array.isArray(input) &&
          globalThis.Object.keys(input).length === 0,
      ),
      v.custom<{ id: 1 }>(
        (input) =>
          typeof input === 'object' &&
          input !== null &&
          !globalThis.Array.isArray(input) &&
          globalThis.Object.keys(input).length === 1 &&
          globalThis.Object.hasOwn(input, 'id') &&
          globalThis.Reflect.get(input, 'id') === 1,
      ),
    ]),
  ),
})

export type Choice = v.InferOutput<typeof ChoiceSchema>
