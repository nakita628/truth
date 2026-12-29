import { type } from 'arktype'

export const RequestSchema = type({
  'plain?': type({ 'a?': 'string' })
    .and(
      type('object').narrow(
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('bad'),
      ),
    )
    .describe('bad'),
  'open?': type({})
    .and(
      type('object').narrow(
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('bad'),
      ),
    )
    .describe('bad'),
  'record?': type({ '[string]': 'string' })
    .and(
      type('object').narrow(
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('bad'),
      ),
    )
    .describe('bad'),
  'least?': type({ 'a?': 'string' })
    .narrow((data, ctx) => globalThis.Object.keys(data).length >= 1 || ctx.mustBe('bad'))
    .and(
      type('object').narrow(
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('bad'),
      ),
    )
    .describe('bad'),
  'most?': type({})
    .narrow((data, ctx) => globalThis.Object.keys(data).length <= 1 || ctx.mustBe('bad'))
    .and(
      type('object').narrow(
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('bad'),
      ),
    )
    .describe('bad'),
  'names?': type({})
    .narrow(
      (data, ctx) =>
        globalThis.Object.keys(data).every((key) => globalThis.Array.from(key).length <= 1) ||
        ctx.mustBe('bad'),
    )
    .and(
      type('object').narrow(
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('bad'),
      ),
    )
    .describe('bad'),
  'patterns?': type({})
    .narrow(
      (data, ctx) =>
        (($re0: globalThis.RegExp | undefined) =>
          globalThis.Object.entries(data).every(
            ([key, value]) =>
              !($re0 ??= new globalThis.RegExp('^a')).test(key) || type('string').allows(value),
          ))(undefined) || ctx.mustBe('bad'),
    )
    .and(
      type('object').narrow(
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('bad'),
      ),
    )
    .describe('bad'),
  'closed?': type({ 'a?': 'string' })
    .and(
      type('object').narrow(
        (data, ctx) =>
          globalThis.Object.keys(data).every((key) => ['a'].includes(key)) || ctx.mustBe('extra'),
      ),
    )
    .and(
      type('object').narrow(
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('bad'),
      ),
    )
    .describe('bad'),
  'list?': type('string[]').describe('bad'),
  'nullable?': type(type('string').describe('bad'))
    .or('null')
    .configure({
      problem: (ctx) => 'must be bad' + (ctx.actual ? ' (was ' + ctx.actual + ')' : ''),
    }),
}).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type RequestType = typeof RequestSchema.infer
