import { type } from 'arktype'

export const BesideSchema = type({
  'batch?': type(type(type(type({ sku: 'string' })).array()).and(type('unknown[] >= 1'))).and(
    type(
      type('unknown').narrow(
        (data) =>
          !globalThis.Array.isArray(data) ||
          type('unknown[]').and(type('unknown[] <= 1')).allows(data),
      ),
    ).or(
      type('unknown').narrow(
        (data) =>
          !globalThis.Array.isArray(data) ||
          type('unknown[]').and(type('unknown[] >= 3')).allows(data),
      ),
    ),
  ),
  'code?': type(type('string').describe('a code')).and(
    type(
      type('unknown').narrow(
        (data) =>
          typeof data !== 'string' ||
          type('string')
            .narrow(
              (data, ctx) =>
                globalThis.Array.from(data).length <= 1 ||
                ctx.reject({
                  code: 'maxLength',
                  rule: 1,
                  actual: globalThis.String(globalThis.Array.from(data).length),
                }),
            )
            .allows(data),
      ),
    )
      .or(
        type('unknown').narrow(
          (data) =>
            typeof data !== 'string' ||
            type('string')
              .narrow(
                (data, ctx) =>
                  globalThis.Array.from(data).length >= 3 ||
                  ctx.reject({
                    code: 'minLength',
                    rule: 3,
                    actual: globalThis.String(globalThis.Array.from(data).length),
                  }),
              )
              .allows(data),
        ),
      )
      .describe('a code'),
  ),
  'level?': type('number.integer').and(
    type(
      type('unknown').narrow(
        (data) => typeof data !== 'number' || type('number >= 10').allows(data),
      ),
    ).or(
      type('unknown').narrow(
        (data) => typeof data !== 'number' || type('number <= 0').allows(data),
      ),
    ),
  ),
  'label?': type("'cover' | boolean").and('string'),
  'kind?': "'a' | 'b'",
}).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type Beside = typeof BesideSchema.infer
