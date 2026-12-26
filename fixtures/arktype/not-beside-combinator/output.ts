import { type } from 'arktype'

export const ExclusionsSchema = type({
  'code?': type('string | number').narrow((data: unknown) => data !== 'root'),
  'name?': type('string')
    .narrow(
      (data, ctx) =>
        globalThis.Array.from(data).length >= 2 ||
        ctx.reject({
          code: 'minLength',
          rule: 2,
          actual: globalThis.String(globalThis.Array.from(data).length),
        }),
    )
    .narrow((data: unknown) => !type('string').and(/^x/).allows(data)),
  'pet?': type(type({ meow: 'string' }))
    .or(type({ bark: 'string' }))
    .narrow((data: unknown) => !type({ moo: 'unknown' }).allows(data))
    .describe('a cow is no pet'),
  'id?': type('unknown')
    .narrow((data: unknown) => ![0, false].includes(data as never))
    .pipe(
      type(
        type('bigint | number.integer')
          .or(/^-?\d+$/)
          .pipe((data) => globalThis.BigInt(data))
          .narrow((data) => data >= -9223372036854775808n && data <= 9223372036854775807n),
      ).or('boolean'),
    ),
}).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type Exclusions = typeof ExclusionsSchema.infer
