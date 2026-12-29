import { type } from 'arktype'

export const RequestSchema = type({
  'closed?': type([['string', '?']]).describe('extra'),
  'rest?': type([['string', '?'], '...', type('number').describe('extra').array()]).describe(
    'extra',
  ),
  'unevaluated?': type([['string', '?']]).configure({
    problem: (ctx) =>
      'must be ' +
      (ctx.code === 'maxLength' || ctx.code === 'exactLength' ? 'extra' : ctx.expected) +
      (ctx.actual ? ' (was ' + ctx.actual + ')' : ''),
  }),
  'node?': type([['string', '?']]).describe('extra'),
  'most?': type([['string', '?'], '...', 'unknown[]']).narrow(
    (data: unknown[], ctx) => data.length <= 1 || ctx.mustBe('extra'),
  ),
}).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type RequestType = typeof RequestSchema.infer
