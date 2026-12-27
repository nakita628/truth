import { Schema } from 'effect'

export const SettingSchema = Schema.Struct({
  point: Schema.optionalKey(
    Schema.declare(
      (input: unknown): input is { x: 1; y: 2 } =>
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
  pair: Schema.optionalKey(
    Schema.declare(
      (input: unknown): input is [1, 2] =>
        globalThis.Array.isArray(input) && input.length === 2 && input[0] === 1 && input[1] === 2,
    ),
  ),
  either: Schema.optionalKey(
    Schema.declare(
      (input: unknown): input is { a: 1 } | 'off' =>
        (typeof input === 'object' &&
          input !== null &&
          !globalThis.Array.isArray(input) &&
          globalThis.Object.keys(input).length === 1 &&
          globalThis.Object.hasOwn(input, 'a') &&
          globalThis.Reflect.get(input, 'a') === 1) ||
        input === 'off',
    ),
  ),
  other: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter(
        (input) =>
          !Schema.is(
            Schema.declare(
              (input: unknown): input is { a: 1 } =>
                typeof input === 'object' &&
                input !== null &&
                !globalThis.Array.isArray(input) &&
                globalThis.Object.keys(input).length === 1 &&
                globalThis.Object.hasOwn(input, 'a') &&
                globalThis.Reflect.get(input, 'a') === 1,
            ),
          )(input),
      ),
    ),
  ),
  others: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter(
        (input) =>
          !Schema.is(
            Schema.declare(
              (input: unknown): input is [1] | 'x' =>
                (globalThis.Array.isArray(input) && input.length === 1 && input[0] === 1) ||
                input === 'x',
            ),
          )(input),
      ),
    ),
  ),
})

export type Setting = typeof SettingSchema.Type
