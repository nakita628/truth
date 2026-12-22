import { type } from 'arktype'

export const BesideSchema = type({
  'closed?': type(
    type(
      type(
        type(type(type(type('string').or('number')).or('boolean')).or('null')).or('unknown[]'),
      ).or('bigint'),
    ).or(type({ b: 'string' })),
  ).and(
    type(
      type({ 'a?': 'string' }).and(
        type('object').narrow(
          (data, ctx) =>
            (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
            ctx.mustBe('an object'),
        ),
      ),
    ).and({ '[/^(?!(?:b|a)$)/]': 'never' }),
  ),
  'either?': type('string | number').describe('a string or a number'),
  'any?': type('string | boolean').describe('a string or a boolean'),
}).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type Beside = typeof BesideSchema.infer
