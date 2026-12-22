import { type } from 'arktype'

export const UnevaluatedSchema = type({
  'either?': type(type(type({ a: 'string' })).or(type({ d: 'number' }))).and({
    '[/^(?!(?:a|d)$)/]': 'never',
  }),
  'mixed?': type(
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
    type({ '[/^(?!(?:a)$)/]': 'never' }).or(
      'string | number | boolean | null | unknown[] | bigint',
    ),
  ),
  'beside?': type(
    type(
      type(
        type(type(type(type('string').or('number')).or('boolean')).or('null')).or('unknown[]'),
      ).or('bigint'),
    ).or(type({ b: 'string' })),
  ).and(
    type(type(type({ a: 'string' })).or(type({ c: 'string' }))).and({
      '[/^(?!(?:b|a|c)$)/]': 'never',
    }),
  ),
}).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type Unevaluated = typeof UnevaluatedSchema.infer
