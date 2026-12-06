import { type } from 'arktype'

export const Siblings = type({
  'bare?': type('unknown')
    .narrow((data) =>
      type(
        type(
          type(type(type(type('string').or('number')).or('boolean')).or('null')).or('unknown[]'),
        ).or('bigint'),
      )
        .or(
          type({ 'a?': 'string' }).and(
            type('object').narrow(
              (data, ctx) =>
                (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
                ctx.mustBe('an object'),
            ),
          ),
        )
        .allows(data),
    )
    .pipe(
      type({}).and(
        type('object').narrow(
          (data, ctx) =>
            (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
            ctx.mustBe('an object'),
        ),
      ),
    ),
  'required?': type(type({ a: 'string' })).and(
    type({}).and(
      type('object').narrow(
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
          ctx.mustBe('an object'),
      ),
    ),
  ),
  'numberOrObject?': type('unknown')
    .narrow((data) =>
      type(
        type(
          type(type(type(type('string').or('number')).or('boolean')).or('null')).or('unknown[]'),
        ).or('bigint'),
      )
        .or(
          type({ 'a?': 'string' }).and(
            type('object').narrow(
              (data, ctx) =>
                (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
                ctx.mustBe('an object'),
            ),
          ),
        )
        .allows(data),
    )
    .pipe(
      type('number').or(
        type({}).and(
          type('object').narrow(
            (data, ctx) =>
              (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
              ctx.mustBe('an object'),
          ),
        ),
      ),
    ),
  'stringOrObject?': type('unknown')
    .narrow((data) =>
      type(
        type(
          type(type(type(type('string').or('number')).or('boolean')).or('null')).or('unknown[]'),
        ).or('bigint'),
      )
        .or(
          type({ 'a?': 'string' }).and(
            type('object').narrow(
              (data, ctx) =>
                (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
                ctx.mustBe('an object'),
            ),
          ),
        )
        .allows(data),
    )
    .pipe(
      type('string').or(
        type({}).and(
          type('object').narrow(
            (data, ctx) =>
              (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
              ctx.mustBe('an object'),
          ),
        ),
      ),
    ),
  'either?': type(type({ kind: 'unknown' })).and(
    type(type({ a: 'string' })).or(type({ b: 'string' })),
  ),
}).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type Siblings = typeof Siblings.infer
