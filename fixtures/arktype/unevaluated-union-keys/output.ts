import { type } from 'arktype'

export const UnionKeysSchema = type({
  'mixed?': type(
    type(
      type(
        type(type(type(type('string').or('number')).or('boolean')).or('null')).or('unknown[]'),
      ).or('bigint'),
    ).or(type({ b: 'number' })),
  ).and(
    type(
      type('string').or(
        type({ 'a?': 'string' }).and(
          type('object').narrow(
            (data, ctx) =>
              (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
              ctx.mustBe('an object'),
          ),
        ),
      ),
    ).and(
      type({ '[/^(?!(?:b|a)$)/]': 'never' }).or(
        'string | number | boolean | null | unknown[] | bigint',
      ),
    ),
  ),
  'patterned?': type(type(type({ a: 'string' })).or(type({ d: 'number' }))).and(
    type({ '[/^x/]': 'string' }).and({ '[/^(?!(?:a|d)$)(?![\\s\\S]*?(?:^x))/]': 'never' }),
  ),
}).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type UnionKeys = typeof UnionKeysSchema.infer
