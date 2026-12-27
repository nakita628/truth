import { Schema } from 'effect'

export const ChoiceSchema = Schema.Struct({
  pick: Schema.optionalKey(
    Schema.declare(
      (input: unknown): input is { id: 1 } =>
        typeof input === 'object' &&
        input !== null &&
        !globalThis.Array.isArray(input) &&
        globalThis.Object.keys(input).length === 1 &&
        globalThis.Object.hasOwn(input, 'id') &&
        globalThis.Reflect.get(input, 'id') === 1,
    ),
  ),
  code: Schema.optionalKey(Schema.Literal('abc')),
  level: Schema.optionalKey(Schema.Literals([1, 5])),
  none: Schema.optionalKey(Schema.Never),
  plain: Schema.optionalKey(
    Schema.declare(
      (input: unknown): input is {} | { id: 1 } =>
        (typeof input === 'object' &&
          input !== null &&
          !globalThis.Array.isArray(input) &&
          globalThis.Object.keys(input).length === 0) ||
        (typeof input === 'object' &&
          input !== null &&
          !globalThis.Array.isArray(input) &&
          globalThis.Object.keys(input).length === 1 &&
          globalThis.Object.hasOwn(input, 'id') &&
          globalThis.Reflect.get(input, 'id') === 1),
    ),
  ),
})

export type Choice = typeof ChoiceSchema.Type
