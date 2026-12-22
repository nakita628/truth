import { type } from 'arktype'

export const TuplesSchema = type({
  'open?': type([['string', '?'], ['number.integer', '?'], '...', 'unknown[]']),
  'rest?': type([['string', '?'], '...', 'boolean[]']),
  'closed?': type([
    ['string', '?'],
    ['number.integer', '?'],
  ]),
  'pair?': type(type([['string', '?'], ['number.integer', '?'], '...', 'unknown[]'])).and(
    type('unknown[] == 2'),
  ),
  'atLeast?': type(type([['string', '?'], ['number.integer', '?'], '...', 'unknown[]'])).and(
    type('unknown[] >= 1'),
  ),
  'long?': type(type([['string', '?'], '...', 'unknown[]'])).and(type('2 <= unknown[] <= 3')),
}).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type Tuples = typeof TuplesSchema.infer
