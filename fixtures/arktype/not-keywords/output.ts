import { type } from 'arktype'

export const NotsSchema = type({
  'short?': type('unknown').narrow(
    (data: unknown) =>
      !type('string')
        .narrow(
          (data, ctx) =>
            globalThis.Array.from(data).length <= 1 ||
            ctx.reject({
              code: 'maxLength',
              rule: 1,
              actual: globalThis.String(globalThis.Array.from(data).length),
            }),
        )
        .allows(data),
  ),
  'name?': type('string').narrow((data: unknown) => !type("'root'").allows(data)),
  'small?': type('unknown').narrow((data: unknown) => !type('number >= 0').allows(data)),
}).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type Nots = typeof NotsSchema.infer
