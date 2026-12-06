import { type } from 'arktype'

export const Keys = type(
  type(
    type(
      type({}).and(
        type('object').narrow(
          (data, ctx) =>
            (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
            ctx.mustBe('an object'),
        ),
      ),
    ).and(
      type('object').narrow((data, ctx) =>
        Object.entries(data).every(
          ([key, value]) =>
            !new RegExp('^\\p{L}+$', 'u').test(key) ||
            type('number').allows(value) ||
            ctx.reject({ relativePath: [key], expected: type('number').description, actual: '' }),
        ),
      ),
    ),
  ).and({ '[/^a\\/b$/]': 'string' }),
).and(
  type('object').narrow((data, ctx) =>
    Object.entries(data).every(
      ([key, value]) =>
        new RegExp('^\\p{L}+$', 'u').test(key) ||
        new RegExp('^a\\/b$').test(key) ||
        ctx.reject({ relativePath: [key], expected: 'removed', actual: '' }),
    ),
  ),
)

export type Keys = typeof Keys.infer
