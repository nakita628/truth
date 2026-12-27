import { type } from 'arktype'

export const RowSchema = type({
  'open?': type([['number.integer', '?'], '...', 'unknown[]']).narrow((data: unknown[]) =>
    data.some((item) => type('3').allows(item)),
  ),
  'rest?': type([['number.integer', '?'], '...', 'number.integer[]']).narrow(
    (data: unknown[]) =>
      data.filter((item) =>
        type('unknown')
          .narrow((data) => typeof data !== 'number' || type('number >= 5').allows(data))
          .allows(item),
      ).length >= 2,
  ),
  'closed?': type(
    type([
      ['number.integer', '?'],
      ['number.integer', '?'],
    ]),
  )
    .and(type('unknown[] >= 2'))
    .narrow((data: unknown[]) => data.filter((item) => type('0').allows(item)).length >= 1)
    .narrow((data: unknown[]) => data.filter((item) => type('0').allows(item)).length <= 1),
  'ids?': type([
    [
      type('bigint | number.integer')
        .or(/^-?\d+$/)
        .pipe((data) => globalThis.BigInt(data))
        .narrow((data) => data >= -9223372036854775808n && data <= 9223372036854775807n),
      '?',
    ],
    '...',
    type('bigint | number.integer')
      .or(/^-?\d+$/)
      .pipe((data) => globalThis.BigInt(data))
      .narrow((data) => data >= -9223372036854775808n && data <= 9223372036854775807n)
      .array(),
  ]).narrow((data: unknown[]) =>
    data.some((item) =>
      type('bigint')
        .narrow((data, ctx) => data >= globalThis.BigInt(3) || ctx.reject({ code: 'min', rule: 3 }))
        .narrow((data, ctx) => data <= globalThis.BigInt(3) || ctx.reject({ code: 'max', rule: 3 }))
        .allows(item),
    ),
  ),
}).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type Row = typeof RowSchema.infer
