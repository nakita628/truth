import { type } from 'arktype'

export const Optional = type('object')
  .pipe(
    (data) =>
      typeof data === 'object' && data !== null && !Array.isArray(data)
        ? Object.assign(Object.create(null), data)
        : data,
    type({
      'toString?': 'string',
      'valueOf?': type('bigint | number.integer')
        .or(/^-?\d+$/)
        .pipe((data) => BigInt(data))
        .narrow(
          (data, ctx) =>
            (data >= -9223372036854775808n && data <= 9223372036854775807n) ||
            ctx.mustBe('an int64'),
        ),
      'name?': 'string',
    }),
  )
  .pipe((data) => ({ ...data }))

export type Optional = typeof Optional.infer
