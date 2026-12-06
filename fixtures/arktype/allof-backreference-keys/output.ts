import { type } from 'arktype'

export const Backref = type({
  foo: type(
    type(
      type(
        type(
          type(
            type({}).and(
              type('object').narrow(
                (data, ctx) =>
                  (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
                  ctx.mustBe('an object'),
              ),
            ),
          ).and({ '[/^(a)\\1$/]': 'number' }),
        ).and({ '[/^(b)\\1$/]': 'number' }),
      ).and({ '[/^(?<x>c)\\k<x>$/]': 'number' }),
    ).and({ '[/^(?<x>d)\\k<x>$/]': 'number' }),
  ).and(
    type('object').narrow((data, ctx) =>
      Object.entries(data).every(
        ([key, value]) =>
          new RegExp('^(a)\\1$').test(key) ||
          new RegExp('^(b)\\1$').test(key) ||
          new RegExp('^(?<x>c)\\k<x>$').test(key) ||
          new RegExp('^(?<x>d)\\k<x>$').test(key) ||
          ctx.reject({ relativePath: [key], expected: 'removed', actual: '' }),
      ),
    ),
  ),
})

export type Backref = typeof Backref.infer
