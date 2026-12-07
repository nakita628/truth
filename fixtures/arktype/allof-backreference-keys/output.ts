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
      ((re0, re1, re2, re3) =>
        Object.entries(data).every(
          ([key, value]) =>
            re0.test(key) ||
            re1.test(key) ||
            re2.test(key) ||
            re3.test(key) ||
            ctx.reject({ relativePath: [key], expected: 'removed', actual: '' }),
        ))(
        new RegExp('^(a)\\1$'),
        new RegExp('^(b)\\1$'),
        new RegExp('^(?<x>c)\\k<x>$'),
        new RegExp('^(?<x>d)\\k<x>$'),
      ),
    ),
  ),
})

export type Backref = typeof Backref.infer
