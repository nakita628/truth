import { scope, type } from 'arktype'

const types = scope({
  BigSchema: 'bigint',
  LimitsSchema: [
    {
      'between?': type('bigint')
        .narrow((data, ctx) => data >= globalThis.BigInt(1) || ctx.reject({ code: 'min', rule: 1 }))
        .narrow(
          (data, ctx) =>
            data > globalThis.BigInt(5) || ctx.reject({ code: 'min', rule: 5, exclusive: true }),
        )
        .narrow(
          (data, ctx) => data <= globalThis.BigInt(10) || ctx.reject({ code: 'max', rule: 10 }),
        )
        .narrow(
          (data, ctx) =>
            data < globalThis.BigInt(8) || ctx.reject({ code: 'max', rule: 8, exclusive: true }),
        ),
      'large?': type('bigint | number.integer')
        .or(/^-?\d+$/)
        .pipe((data) => globalThis.BigInt(data))
        .narrow((data) => data >= -9223372036854775808n && data <= 9223372036854775807n),
      'level?': type('bigint | number.integer')
        .or(/^-?\d+$/)
        .pipe((data) => globalThis.BigInt(data))
        .to('9007199254740992n | 2n'),
      'big?': 'BigSchema',
      'maybe?': 'BigSchema | null',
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

export const LimitsSchema = types.LimitsSchema

export type Limits = typeof LimitsSchema.infer
