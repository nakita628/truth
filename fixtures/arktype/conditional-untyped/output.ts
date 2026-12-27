import { type } from 'arktype'

export const LimitsSchema = type({
  'amount?': type('string | number').and(
    type('unknown')
      .narrow(
        (data: unknown, ctx) =>
          !type('string').allows(data) ||
          type('unknown')
            .narrow(
              (data) =>
                typeof data !== 'string' ||
                type('string')
                  .and(/^[0-9]+$/)
                  .allows(data),
            )
            .allows(data) ||
          ctx.mustBe('digits only'),
      )
      .narrow(
        (data: unknown, ctx) =>
          type('string').allows(data) ||
          type('unknown')
            .narrow((data) => typeof data !== 'number' || type('number >= 0').allows(data))
            .allows(data) ||
          ctx.mustBe('not below zero'),
      ),
  ),
  'size?': type("'s' | 'xl' | 1 | 20").narrow(
    (data: unknown) =>
      !type('number').allows(data) ||
      type('unknown')
        .narrow((data) => typeof data !== 'number' || type('number <= 9').allows(data))
        .allows(data),
  ),
  'note?': type('unknown').narrow(
    (data: unknown) =>
      !type('string').allows(data) ||
      type('unknown')
        .narrow(
          (data) =>
            typeof data !== 'string' ||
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
              .allows(data),
        )
        .allows(data),
  ),
  'contact?': type(
    type('string').or(
      type({ 'phone?': 'string' }).and(
        type('object').narrow(
          (data, ctx) =>
            (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
            ctx.mustBe('an object'),
        ),
      ),
    ),
  ).and(
    type('unknown').narrow(
      (data) =>
        typeof data !== 'object' ||
        data === null ||
        globalThis.Array.isArray(data) ||
        type({})
          .narrow(
            (data) =>
              !type({})
                .and(
                  type('object').narrow(
                    (data, ctx) =>
                      (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
                      ctx.mustBe('an object'),
                  ),
                )
                .allows(data) ||
              type({
                phone: type('unknown').narrow(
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
              }).allows(data),
          )
          .and(
            type('object').narrow(
              (data, ctx) =>
                (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
                ctx.mustBe('an object'),
            ),
          )
          .allows(data),
    ),
  ),
}).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type Limits = typeof LimitsSchema.infer
