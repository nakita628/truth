import { scope, type } from 'arktype'

const types = scope({
  TextSchema: 'string',
  LengthsSchema: [
    {
      'max?': type('string').narrow(
        (data, ctx) =>
          globalThis.Array.from(data).length <= 1 ||
          ctx.reject({
            code: 'maxLength',
            rule: 1,
            actual: globalThis.String(globalThis.Array.from(data).length),
          }),
      ),
      'min?': type('string').narrow(
        (data, ctx) =>
          globalThis.Array.from(data).length >= 2 ||
          ctx.reject({
            code: 'minLength',
            rule: 2,
            actual: globalThis.String(globalThis.Array.from(data).length),
          }),
      ),
      'nonEmpty?': type('string').narrow(
        (data, ctx) =>
          globalThis.Array.from(data).length >= 1 ||
          ctx.reject({
            code: 'minLength',
            rule: 1,
            actual: globalThis.String(globalThis.Array.from(data).length),
          }),
      ),
      'empty?': type('string').narrow(
        (data, ctx) =>
          globalThis.Array.from(data).length <= 0 ||
          ctx.reject({
            code: 'maxLength',
            rule: 0,
            actual: globalThis.String(globalThis.Array.from(data).length),
          }),
      ),
      'exact?': type('string').narrow(
        (data, ctx) =>
          globalThis.Array.from(data).length === 2 ||
          ctx.reject({
            code: 'exactLength',
            rule: 2,
            actual: globalThis.String(globalThis.Array.from(data).length),
          }),
      ),
      'messages?': type('string')
        .narrow((data, ctx) => globalThis.Array.from(data).length >= 2 || ctx.mustBe('too short'))
        .narrow((data, ctx) => globalThis.Array.from(data).length <= 3 || ctx.mustBe('too long')),
      'member?': [
        'TextSchema',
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

export const LengthsSchema = types.LengthsSchema

export type Lengths = typeof LengthsSchema.infer
