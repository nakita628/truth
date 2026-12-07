import { type } from 'arktype'

export const Steps = type({
  price: type('number').narrow(
    (data, ctx) =>
      ((q) => Math.abs(q - Math.round(q)) < 4 * Number.EPSILON * Math.max(Math.abs(q), 1))(
        data / 0.01,
      ) || ctx.mustBe('a multiple of 0.01'),
  ),
  half: type('number').narrow(
    (data, ctx) =>
      ((q) => Math.abs(q - Math.round(q)) < 4 * Number.EPSILON * Math.max(Math.abs(q), 1))(
        data / 0.5,
      ) || ctx.mustBe('half steps'),
  ),
  tenth: type('number.integer').narrow(
    (data, ctx) =>
      ((q) => Math.abs(q - Math.round(q)) < 4 * Number.EPSILON * Math.max(Math.abs(q), 1))(
        data / 0.1,
      ) || ctx.mustBe('a multiple of 0.1'),
  ),
  count: 'number.integer % 2',
})

export type Steps = typeof Steps.infer
