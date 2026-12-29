import { type } from 'arktype'

export const RequestSchema = type({
  'all?': type(
    type({
      id: type('bigint | number.integer')
        .or(/^-?\d+$/)
        .pipe((data) => globalThis.BigInt(data))
        .narrow((data) => data >= -9223372036854775808n && data <= 9223372036854775807n),
    }),
  ).and(type({ limit: 'number.integer' })),
  'any?': type(
    type({
      id: type('bigint | number.integer')
        .or(/^-?\d+$/)
        .pipe((data) => globalThis.BigInt(data))
        .narrow((data) => data >= -9223372036854775808n && data <= 9223372036854775807n),
    }),
  ).and(type(type({ limit: 'number.integer' })).or(type({ cursor: 'string' }))),
  'one?': type(
    type({
      id: type('bigint | number.integer')
        .or(/^-?\d+$/)
        .pipe((data) => globalThis.BigInt(data))
        .narrow((data) => data >= -9223372036854775808n && data <= 9223372036854775807n),
    }),
  ).and(type(type({ limit: 'number.integer' })).or(type({ cursor: 'string' }))),
  'member?': type(type({ limit: 'number.integer' })).and(
    type({
      id: type('bigint | number.integer')
        .or(/^-?\d+$/)
        .pipe((data) => globalThis.BigInt(data))
        .narrow((data) => data >= -9223372036854775808n && data <= 9223372036854775807n),
    }),
  ),
  'filled?': type(
    type({
      id: type('bigint | number.integer')
        .or(/^-?\d+$/)
        .pipe((data) => globalThis.BigInt(data))
        .narrow((data) => data >= -9223372036854775808n && data <= 9223372036854775807n),
    }),
  ).and(type({ limit: 'number.integer' })),
}).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type RequestType = typeof RequestSchema.infer
