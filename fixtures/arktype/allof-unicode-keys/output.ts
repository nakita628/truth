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
        ((re0) =>
          Object.entries(data).every(
            ([key, value]) =>
              !re0.test(key) ||
              type('number').allows(value) ||
              ctx.reject({ relativePath: [key], expected: type('number').description, actual: '' }),
          ))(new RegExp('^\\p{L}+$', 'u')),
      ),
    ),
  ).and({ '[/^a\\/b$/]': 'string' }),
).and(
  type('object').narrow((data, ctx) =>
    ((re0, re1) =>
      Object.entries(data).every(
        ([key, value]) =>
          re0.test(key) ||
          re1.test(key) ||
          ctx.reject({ relativePath: [key], expected: 'removed', actual: '' }),
      ))(new RegExp('^\\p{L}+$', 'u'), new RegExp('^a\\/b$')),
  ),
)

export type Keys = typeof Keys.infer
