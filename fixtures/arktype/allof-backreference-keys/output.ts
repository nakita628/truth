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
      ((
        $re0: RegExp | undefined,
        $re1: RegExp | undefined,
        $re2: RegExp | undefined,
        $re3: RegExp | undefined,
      ) =>
        globalThis.Object.entries(data).every(
          ([key, value]) =>
            ($re0 ??= new RegExp('^(a)\\1$')).test(key) ||
            ($re1 ??= new RegExp('^(b)\\1$')).test(key) ||
            ($re2 ??= new RegExp('^(?<x>c)\\k<x>$')).test(key) ||
            ($re3 ??= new RegExp('^(?<x>d)\\k<x>$')).test(key) ||
            ctx.reject({ relativePath: [key], expected: 'removed', actual: '' }),
        ))(undefined, undefined, undefined, undefined),
    ),
  ),
})

export type Backref = typeof Backref.infer
