import { scope, type } from 'arktype'

const types = scope({
  Text: 'string',
  Lengths: [
    {
      'max?': type('string').narrow(
        (data, ctx) => globalThis.Array.from(data).length <= 1 || ctx.mustBe('at most 1 character'),
      ),
      'min?': type('string').narrow(
        (data, ctx) =>
          globalThis.Array.from(data).length >= 2 || ctx.mustBe('at least 2 characters'),
      ),
      'nonEmpty?': type('string').narrow(
        (data, ctx) =>
          globalThis.Array.from(data).length >= 1 || ctx.mustBe('at least 1 character'),
      ),
      'empty?': type('string').narrow(
        (data, ctx) =>
          globalThis.Array.from(data).length <= 0 || ctx.mustBe('at most 0 characters'),
      ),
      'exact?': type('string').narrow(
        (data, ctx) =>
          globalThis.Array.from(data).length === 2 || ctx.mustBe('exactly 2 characters'),
      ),
      'messages?': type('string')
        .narrow((data, ctx) => globalThis.Array.from(data).length >= 2 || ctx.mustBe('too short'))
        .narrow((data, ctx) => globalThis.Array.from(data).length <= 3 || ctx.mustBe('too long')),
      'member?': [
        'Text',
        '&',
        type('unknown').narrow(
          (data) => typeof data !== 'string' || globalThis.Array.from(data).length <= 1,
        ),
      ],
    },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
}).export()

export const Lengths = types.Lengths

export type Lengths = typeof Lengths.infer
