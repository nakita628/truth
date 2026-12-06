import { type } from 'arktype'

export const Closed = type({
  'box?': type(
    type(
      type({ 'a?': 'string' }).and(
        type('object').narrow(
          (data, ctx) =>
            (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
            ctx.mustBe('an object'),
        ),
      ),
    ).and(
      type({ 'b?': 'string' }).and(
        type('object').narrow(
          (data, ctx) =>
            (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
            ctx.mustBe('an object'),
        ),
      ),
    ),
  ).and(
    type(
      type('unknown').narrow(
        (data: unknown) => typeof data !== 'object' || data === null || Array.isArray(data),
      ),
    ).or(
      type(
        type({}).and(
          type('object').narrow(
            (data, ctx) =>
              (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
              ctx.mustBe('an object'),
          ),
        ),
      ).and({ '[/^(?!(?:a|b)$)/]': 'never' }),
    ),
  ),
  'either?': type(
    type('string').or(
      type({ 'a?': 'number' }).and(
        type('object').narrow(
          (data, ctx) =>
            (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
            ctx.mustBe('an object'),
        ),
      ),
    ),
  ).and(
    type(
      type('unknown').narrow(
        (data: unknown) => typeof data !== 'object' || data === null || Array.isArray(data),
      ),
    ).or(
      type(
        type({}).and(
          type('object').narrow(
            (data, ctx) =>
              (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
              ctx.mustBe('an object'),
          ),
        ),
      ).and({ '[/^(?!(?:a)$)/]': 'never' }),
    ),
  ),
  filled: type(
    type({}).and(
      type('object').narrow(
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
          ctx.mustBe('an object'),
      ),
    ),
  ).and(
    type(
      type('unknown').narrow(
        (data: unknown) => typeof data !== 'object' || data === null || Array.isArray(data),
      ),
    ).or(
      type(
        type({}).and(
          type('object').narrow(
            (data, ctx) =>
              (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
              ctx.mustBe('an object'),
          ),
        ),
      ).and({ '[/^/]': 'never' }),
    ),
  ),
})

export type Closed = typeof Closed.infer
