import { type } from 'arktype'

export const BesideSchema = type({
  'union?': type('number.integer | string').and(
    type('unknown').narrow(
      (data) => (typeof data !== 'number' && typeof data !== 'bigint') || data >= 5,
    ),
  ),
  'filled?': 'number.integer | string',
  'text?': type('string').narrow(
    (data, ctx) =>
      globalThis.Array.from(data).length >= 1 ||
      ctx.reject({
        code: 'minLength',
        rule: 1,
        actual: globalThis.String(globalThis.Array.from(data).length),
      }),
  ),
  'list?': type('number.integer[]').and(
    type('unknown').narrow(
      (data) =>
        !globalThis.Array.isArray(data) ||
        type('unknown[]').and(type('unknown[] >= 1')).allows(data),
    ),
  ),
}).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type Beside = typeof BesideSchema.infer
