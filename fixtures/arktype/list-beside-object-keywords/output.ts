import { type } from 'arktype'

export const BatchSchema = type({
  'payload?': type('unknown')
    .narrow(
      (data) =>
        typeof data !== 'object' ||
        data === null ||
        globalThis.Array.isArray(data) ||
        type({ id: 'unknown' }).allows(data),
    )
    .narrow(
      (data) =>
        !globalThis.Array.isArray(data) ||
        type(type({ id: 'number.integer' }))
          .array()
          .allows(data),
    ),
  'tag?': type('unknown')
    .narrow(
      (data) =>
        typeof data !== 'object' ||
        data === null ||
        globalThis.Array.isArray(data) ||
        type({})
          .narrow((data) => globalThis.Object.keys(data).length >= 1)
          .and(
            type('object').narrow(
              (data, ctx) =>
                (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
                ctx.mustBe('an object'),
            ),
          )
          .allows(data),
    )
    .narrow(
      (data) =>
        (typeof data !== 'string' ||
          type('string')
            .narrow(
              (data, ctx) =>
                globalThis.Array.from(data).length >= 2 ||
                ctx.reject({
                  code: 'minLength',
                  rule: 2,
                  actual: globalThis.String(globalThis.Array.from(data).length),
                }),
            )
            .allows(data)) &&
        (typeof data !== 'number' || type('number <= 5').allows(data)),
    ),
  'rule?': type('unknown')
    .narrow(
      (data) =>
        !globalThis.Array.isArray(data) ||
        type('unknown[]').and(type('unknown[] >= 1')).allows(data),
    )
    .narrow(
      (data: unknown) =>
        !type('unknown')
          .narrow(
            (data) =>
              typeof data !== 'object' ||
              data === null ||
              globalThis.Array.isArray(data) ||
              type({ a: 'unknown' }).allows(data),
          )
          .allows(data) ||
        type('unknown')
          .narrow(
            (data) =>
              typeof data !== 'object' ||
              data === null ||
              globalThis.Array.isArray(data) ||
              type({ b: 'unknown' }).allows(data),
          )
          .allows(data),
    ),
}).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type Batch = typeof BatchSchema.infer
