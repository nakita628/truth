import { type } from 'arktype'

const MergedSchemaInner = type(
  type({
    name: type('string').narrow(
      (data, ctx) =>
        globalThis.Array.from(data).length >= 3 ||
        ctx.reject({
          code: 'minLength',
          rule: 3,
          actual: globalThis.String(globalThis.Array.from(data).length),
        }),
    ),
  }).and(
    type('object').narrow(
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ),
  ),
).and(type({ age: 'number.integer >= 0' }))

export const MergedSchema = type('unknown').narrow((data, ctx) => {
  const result = MergedSchemaInner(data)
  if (result instanceof type.errors) {
    for (const issue of result)
      ctx.reject({ message: 'merged validation failed', path: issue.path })
    return false
  }
  return true
})

export type Merged = typeof MergedSchemaInner.infer
