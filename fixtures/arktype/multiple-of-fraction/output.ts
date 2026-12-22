import { type } from 'arktype'

export const StepsSchema = type({
  price: type('number').narrow(
    (data, ctx) =>
      ((q) =>
        globalThis.Math.abs(q - globalThis.Math.round(q)) <
        4 * globalThis.Number.EPSILON * globalThis.Math.max(globalThis.Math.abs(q), 1))(
        data / 0.01,
      ) || ctx.reject({ code: 'divisor', rule: 0.01 }),
  ),
  half: type('number').narrow(
    (data, ctx) =>
      ((q) =>
        globalThis.Math.abs(q - globalThis.Math.round(q)) <
        4 * globalThis.Number.EPSILON * globalThis.Math.max(globalThis.Math.abs(q), 1))(
        data / 0.5,
      ) || ctx.mustBe('half steps'),
  ),
  tenth: type('number.integer').narrow(
    (data, ctx) =>
      ((q) =>
        globalThis.Math.abs(q - globalThis.Math.round(q)) <
        4 * globalThis.Number.EPSILON * globalThis.Math.max(globalThis.Math.abs(q), 1))(
        data / 0.1,
      ) || ctx.reject({ code: 'divisor', rule: 0.1 }),
  ),
  count: 'number.integer % 2',
})

export type Steps = typeof StepsSchema.infer
