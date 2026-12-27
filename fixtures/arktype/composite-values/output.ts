import { type } from 'arktype'

export const SettingSchema = type({
  'point?': type('unknown').narrow(
    (data: unknown): data is { x: 1; y: 2 } =>
      typeof data === 'object' &&
      data !== null &&
      !globalThis.Array.isArray(data) &&
      globalThis.Object.keys(data).length === 2 &&
      globalThis.Object.hasOwn(data, 'x') &&
      globalThis.Reflect.get(data, 'x') === 1 &&
      globalThis.Object.hasOwn(data, 'y') &&
      globalThis.Reflect.get(data, 'y') === 2,
  ),
  'pair?': type('unknown').narrow(
    (data: unknown): data is [1, 2] =>
      globalThis.Array.isArray(data) && data.length === 2 && data[0] === 1 && data[1] === 2,
  ),
  'either?': type('unknown').narrow(
    (data: unknown): data is { a: 1 } | 'off' =>
      (typeof data === 'object' &&
        data !== null &&
        !globalThis.Array.isArray(data) &&
        globalThis.Object.keys(data).length === 1 &&
        globalThis.Object.hasOwn(data, 'a') &&
        globalThis.Reflect.get(data, 'a') === 1) ||
      data === 'off',
  ),
  'other?': type('unknown').narrow(
    (data: unknown) =>
      !type('unknown')
        .narrow(
          (data: unknown): data is { a: 1 } =>
            typeof data === 'object' &&
            data !== null &&
            !globalThis.Array.isArray(data) &&
            globalThis.Object.keys(data).length === 1 &&
            globalThis.Object.hasOwn(data, 'a') &&
            globalThis.Reflect.get(data, 'a') === 1,
        )
        .allows(data),
  ),
  'others?': type('unknown').narrow(
    (data: unknown) =>
      !type('unknown')
        .narrow(
          (data: unknown): data is [1] | 'x' =>
            (globalThis.Array.isArray(data) && data.length === 1 && data[0] === 1) || data === 'x',
        )
        .allows(data),
  ),
}).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type Setting = typeof SettingSchema.infer
