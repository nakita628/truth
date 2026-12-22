import * as v from 'valibot'

export const StepsSchema = v.object({
  price: v.pipe(
    v.number(),
    v.check(
      (input) =>
        ((q) =>
          globalThis.Math.abs(q - globalThis.Math.round(q)) <
          4 * globalThis.Number.EPSILON * globalThis.Math.max(globalThis.Math.abs(q), 1))(
          input / 0.01,
        ),
      'Invalid multiple: Expected a multiple of 0.01',
    ),
  ),
  half: v.pipe(v.number(), v.multipleOf(0.5, 'half steps')),
  tenth: v.pipe(
    v.number(),
    v.integer(),
    v.check(
      (input) =>
        ((q) =>
          globalThis.Math.abs(q - globalThis.Math.round(q)) <
          4 * globalThis.Number.EPSILON * globalThis.Math.max(globalThis.Math.abs(q), 1))(
          input / 0.1,
        ),
      'Invalid multiple: Expected a multiple of 0.1',
    ),
  ),
  count: v.pipe(v.number(), v.integer(), v.multipleOf(2)),
})

export type Steps = v.InferOutput<typeof StepsSchema>
