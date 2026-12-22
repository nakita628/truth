import { type } from 'arktype'

export const ConditionalsSchema = type({
  'code?': type('string').narrow(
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
        .allows(data) || type('string').and(/^x$/).allows(data),
  ),
  'level?': type('number.integer')
    .narrow(
      (data: unknown) =>
        !type('number.integer >= 10').allows(data) || type('number.integer % 5').allows(data),
    )
    .narrow(
      (data: unknown) =>
        type('number.integer >= 10').allows(data) || type('number.integer <= 3').allows(data),
    ),
  'tags?': type('number[]').narrow(
    (data: unknown) =>
      !type('unknown[]').and(type('unknown[] <= 1')).allows(data) ||
      type('unknown[]').and(type('unknown[] >= 1')).allows(data),
  ),
}).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type Conditionals = typeof ConditionalsSchema.infer
