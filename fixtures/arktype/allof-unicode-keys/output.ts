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
        (($re0: RegExp | undefined) =>
          globalThis.Object.entries(data).every(
            ([key, value]) =>
              !($re0 ??= new RegExp('^\\p{L}+$', 'u')).test(key) ||
              type('number').allows(value) ||
              ctx.reject({ relativePath: [key], expected: type('number').description, actual: '' }),
          ))(undefined),
      ),
    ),
  ).and({ '[/^a\\/b$/]': 'string' }),
).and(
  type('object').narrow((data, ctx) =>
    (($re0: RegExp | undefined, $re1: RegExp | undefined) =>
      globalThis.Object.entries(data).every(
        ([key, value]) =>
          ($re0 ??= new RegExp('^\\p{L}+$', 'u')).test(key) ||
          ($re1 ??= new RegExp('^a\\/b$')).test(key) ||
          ctx.reject({ relativePath: [key], expected: 'removed', actual: '' }),
      ))(undefined, undefined),
  ),
)

export type Keys = typeof Keys.infer
