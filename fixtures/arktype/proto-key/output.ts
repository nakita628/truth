import { type } from 'arktype'

export const Proto = type({
  ['__proto__']: 'unknown',
  'opts?': type({}).and(
    type('object').narrow(
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ),
  ),
})
  .narrow((data, ctx) =>
    Object.hasOwn(data, '__proto__')
      ? type({ a: 'string' }).allows(data['__proto__']) ||
        ctx.reject({
          relativePath: ['__proto__'],
          expected: type({ a: 'string' }).description,
          actual: '',
        })
      : ctx.reject({ relativePath: ['__proto__'], expected: 'present', actual: '' }),
  )
  .and(
    type('object').narrow(
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ),
  )

export type Proto = typeof Proto.infer
