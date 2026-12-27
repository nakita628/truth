import { type } from 'arktype'

export const BatchSchema = type({
  'empty?': type(type(type({ id: 'number.integer' })).or('never')).array(),
  'always?': type(type(type({ id: 'number.integer' })).or('never')).array(),
  'gone?': type('never').describe('gone'),
  'both?': 'never',
  'kept?': 'unknown',
}).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type Batch = typeof BatchSchema.infer
