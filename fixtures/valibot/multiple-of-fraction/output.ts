import * as v from 'valibot'

export const Steps = v.object({
  price: v.pipe(
    v.number(),
    v.check((input) =>
      ((q) => Math.abs(q - Math.round(q)) < 4 * Number.EPSILON * Math.max(Math.abs(q), 1))(
        input / 0.01,
      ),
    ),
  ),
  half: v.pipe(
    v.number(),
    v.check(
      (input) =>
        ((q) => Math.abs(q - Math.round(q)) < 4 * Number.EPSILON * Math.max(Math.abs(q), 1))(
          input / 0.5,
        ),
      'half steps',
    ),
  ),
  tenth: v.pipe(
    v.number(),
    v.integer(),
    v.check((input) =>
      ((q) => Math.abs(q - Math.round(q)) < 4 * Number.EPSILON * Math.max(Math.abs(q), 1))(
        input / 0.1,
      ),
    ),
  ),
  count: v.pipe(v.number(), v.integer(), v.multipleOf(2)),
})

export type StepsOutput = v.InferOutput<typeof Steps>
