import { type } from 'arktype'

export const OptionalSchema = type({
  'toString?': 'unknown',
  'valueOf?': 'unknown',
  'name?': 'string',
})
  .narrow(
    (data, ctx) =>
      !globalThis.Object.hasOwn(data, 'toString') ||
      type('string').allows(data['toString']) ||
      ctx.reject({ relativePath: ['toString'], expected: type('string').description, actual: '' }),
  )
  .narrow(
    (data, ctx) =>
      !globalThis.Object.hasOwn(data, 'valueOf') ||
      type('number').allows(data['valueOf']) ||
      ctx.reject({ relativePath: ['valueOf'], expected: type('number').description, actual: '' }),
  )
  .and(
    type('object').narrow(
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ),
  )

export type Optional = typeof OptionalSchema.infer
