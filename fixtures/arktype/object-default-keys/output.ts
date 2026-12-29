import { type } from 'arktype'

export const RequestSchema = type({
  'paging?': type(type({ page: 'number.integer' })).and(
    type(type({ limit: 'number.integer' })).or(type({ cursor: 'string' })),
  ),
  'all?': type(type({ page: 'number.integer' })).and(type({ limit: 'number.integer' })),
  'members?': type(type({ page: 'number.integer' })).and(type({ limit: 'number.integer' })),
  'short?': type(type({ page: 'number.integer' })).and(type({ limit: 'number.integer' })),
}).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type RequestType = typeof RequestSchema.infer
