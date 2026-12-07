import { type } from 'arktype'

export const Named = type({ toString: 'unknown' })
  .narrow((data, ctx) =>
    Object.hasOwn(data, 'toString')
      ? type('string').allows(data['toString']) ||
        ctx.reject({ relativePath: ['toString'], expected: type('string').description, actual: '' })
      : ctx.reject({ relativePath: ['toString'], expected: 'present', actual: '' }),
  )
  .and(
    type('object').narrow(
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ),
  )

export type Named = typeof Named.infer
