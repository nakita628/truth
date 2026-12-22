import { type } from 'arktype'

export const ConditionalSchema = type({
  'one?': type(
    type({}).and(
      type('object').narrow(
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
          ctx.mustBe('an object'),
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
  'all?': type(
    type({ 'a?': 'string', 'b?': 'number.integer', 'c?': 'number.integer' }).and(
      type('object').narrow(
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
          ctx.mustBe('an object'),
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
          )
          .narrow(
            (data) =>
              type('unknown')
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
                    type({ c: 'unknown' }).allows(data),
                )
                .allows(data),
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
  'bare?': type('unknown').narrow(
    (data) =>
      typeof data !== 'object' ||
      data === null ||
      globalThis.Array.isArray(data) ||
      type({})
        .narrow(
          (data) =>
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
}).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type Conditional = typeof ConditionalSchema.infer
