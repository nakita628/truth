import { type } from 'arktype'

export const LookupSchema = type({
  'key?': type(
    type(
      type('unknown').narrow(
        (data) =>
          typeof data !== 'object' ||
          data === null ||
          globalThis.Array.isArray(data) ||
          type({ id: 'unknown' }).allows(data),
      ),
    ).or(
      type('unknown').narrow(
        (data) =>
          typeof data !== 'object' ||
          data === null ||
          globalThis.Array.isArray(data) ||
          type({ slug: 'unknown' }).allows(data),
      ),
    ),
  ).and(
    type('object').narrow(
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ),
  ),
  'maybe?': type(
    type(
      type(
        type('unknown').narrow(
          (data) =>
            typeof data !== 'object' ||
            data === null ||
            globalThis.Array.isArray(data) ||
            type({ id: 'unknown' }).allows(data),
        ),
      ).or(
        type('unknown').narrow(
          (data) =>
            typeof data !== 'object' ||
            data === null ||
            globalThis.Array.isArray(data) ||
            type({ slug: 'unknown' }).allows(data),
        ),
      ),
    ).and(
      type('object').narrow(
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
          ctx.mustBe('an object'),
      ),
    ),
  ).or('null'),
  'both?': type(
    type(
      type('unknown').narrow(
        (data) =>
          typeof data !== 'object' ||
          data === null ||
          globalThis.Array.isArray(data) ||
          type({ id: 'unknown' }).allows(data),
      ),
    ).and(
      type('unknown').narrow(
        (data) =>
          typeof data !== 'object' ||
          data === null ||
          globalThis.Array.isArray(data) ||
          type({ slug: 'unknown' }).allows(data),
      ),
    ),
  ).and(
    type('object').narrow(
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ),
  ),
}).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type Lookup = typeof LookupSchema.infer
