import { type } from 'arktype'

export const Backref = type(
  type(type(type({})).and({ '[/^(a)\\1$/]': 'number' })).and({ '[/^(b)\\1$/]': 'number' }),
).and(
  type('object').narrow((data, ctx) =>
    Object.entries(data).every(
      ([key, value]) =>
        new RegExp('^(a)\\1$').test(key) ||
        new RegExp('^(b)\\1$').test(key) ||
        ctx.reject({ path: [key], expected: 'removed', actual: '' }),
    ),
  ),
)

export type Backref = typeof Backref.infer
