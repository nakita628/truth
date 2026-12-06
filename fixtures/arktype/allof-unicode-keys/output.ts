import { type } from 'arktype'

export const Keys = type(
  type(
    type(type({})).and(
      type('object').narrow((data) =>
        Object.entries(data).every(
          ([key, value]) => !new RegExp('^\\p{L}+$', 'u').test(key) || type('number').allows(value),
        ),
      ),
    ),
  ).and({ '[/^a\\/b$/]': 'string' }),
).and(
  type('object').narrow((data) =>
    Object.entries(data).every(
      ([key, value]) =>
        new RegExp('^\\p{L}+$', 'u').test(key) || new RegExp('^a\\/b$').test(key) || false,
    ),
  ),
)

export type Keys = typeof Keys.infer
