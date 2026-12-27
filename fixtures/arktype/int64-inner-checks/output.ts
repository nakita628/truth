import { type } from 'arktype'

export const OrderSchema = type({
  'id?': type('bigint | number.integer')
    .or(/^-?\d+$/)
    .pipe((data) => globalThis.BigInt(data))
    .narrow((data) => data >= -9223372036854775808n && data <= 9223372036854775807n)
    .narrow(
      (data: unknown) =>
        !type('bigint')
          .narrow(
            (data, ctx) => data <= globalThis.BigInt(2) || ctx.reject({ code: 'max', rule: 2 }),
          )
          .allows(data),
    ),
  'size?': type('bigint | number.integer')
    .or(/^-?\d+$/)
    .pipe((data) => globalThis.BigInt(data))
    .narrow((data) => data >= -9223372036854775808n && data <= 9223372036854775807n)
    .narrow(
      (data: unknown) =>
        !type('bigint')
          .narrow(
            (data, ctx) => data >= globalThis.BigInt(3) || ctx.reject({ code: 'min', rule: 3 }),
          )
          .allows(data) ||
        type('bigint')
          .narrow(
            (data, ctx) => data <= globalThis.BigInt(10) || ctx.reject({ code: 'max', rule: 10 }),
          )
          .allows(data),
    ),
  'parent?': type(
    type('bigint | number.integer')
      .or(/^-?\d+$/)
      .pipe((data) => globalThis.BigInt(data))
      .narrow((data) => data >= -9223372036854775808n && data <= 9223372036854775807n),
  )
    .or('null')
    .narrow(
      (data: unknown) =>
        !type('bigint')
          .narrow(
            (data, ctx) =>
              data % globalThis.BigInt(3) === 0n || ctx.reject({ code: 'divisor', rule: 3 }),
          )
          .allows(data),
    ),
  'items?': type(
    type('bigint | number.integer')
      .or(/^-?\d+$/)
      .pipe((data) => globalThis.BigInt(data))
      .narrow((data) => data >= -9223372036854775808n && data <= 9223372036854775807n),
  )
    .array()
    .narrow((data: unknown[]) =>
      data.some((item) =>
        type('bigint')
          .narrow(
            (data, ctx) => data >= globalThis.BigInt(3) || ctx.reject({ code: 'min', rule: 3 }),
          )
          .allows(item),
      ),
    ),
  'owner?': type({
    'id?': type('bigint | number.integer')
      .or(/^-?\d+$/)
      .pipe((data) => globalThis.BigInt(data))
      .narrow((data) => data >= -9223372036854775808n && data <= 9223372036854775807n),
    'name?': 'string',
  })
    .narrow(
      (data) =>
        !type({
          id: type('bigint')
            .narrow(
              (data, ctx) => data >= globalThis.BigInt(3) || ctx.reject({ code: 'min', rule: 3 }),
            )
            .narrow(
              (data, ctx) => data <= globalThis.BigInt(3) || ctx.reject({ code: 'max', rule: 3 }),
            ),
        }).allows(data) ||
        type('unknown')
          .narrow(
            (data) =>
              typeof data !== 'object' ||
              data === null ||
              globalThis.Array.isArray(data) ||
              type({ name: 'unknown' })
                .and(
                  type('object').narrow(
                    (data, ctx) =>
                      (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
                      ctx.mustBe('an object'),
                  ),
                )
                .allows(data),
          )
          .allows(data),
    )
    .and(
      type('object').narrow(
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
          ctx.mustBe('an object'),
      ),
    ),
}).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type Order = typeof OrderSchema.infer
