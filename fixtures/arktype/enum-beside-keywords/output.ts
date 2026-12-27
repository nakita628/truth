import { type } from 'arktype'

export const ChoiceSchema = type({
  'pick?': type('unknown').narrow(
    (data: unknown): data is { id: 1 } =>
      typeof data === 'object' &&
      data !== null &&
      !globalThis.Array.isArray(data) &&
      globalThis.Object.keys(data).length === 1 &&
      globalThis.Object.hasOwn(data, 'id') &&
      globalThis.Reflect.get(data, 'id') === 1,
  ),
  'code?': "'abc'",
  'level?': '1 | 5',
  'none?': 'never',
  'plain?': type('unknown').narrow(
    (data: unknown): data is {} | { id: 1 } =>
      (typeof data === 'object' &&
        data !== null &&
        !globalThis.Array.isArray(data) &&
        globalThis.Object.keys(data).length === 0) ||
      (typeof data === 'object' &&
        data !== null &&
        !globalThis.Array.isArray(data) &&
        globalThis.Object.keys(data).length === 1 &&
        globalThis.Object.hasOwn(data, 'id') &&
        globalThis.Reflect.get(data, 'id') === 1),
  ),
}).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type Choice = typeof ChoiceSchema.infer
