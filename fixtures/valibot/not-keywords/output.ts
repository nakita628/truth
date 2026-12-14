import * as v from 'valibot'

export const Nots = v.object({
  short: v.exactOptional(
    v.custom<unknown>(
      (input) => !v.safeParse(v.pipe(v.string(), v.maxCodePoints(1)), input).success,
    ),
  ),
  name: v.exactOptional(
    v.pipe(
      v.string(),
      v.check((input) => !v.safeParse(v.literal('root'), input).success),
    ),
  ),
  small: v.exactOptional(
    v.custom<unknown>((input) => !v.safeParse(v.pipe(v.number(), v.minValue(0)), input).success),
  ),
})

export type NotsOutput = v.InferOutput<typeof Nots>
