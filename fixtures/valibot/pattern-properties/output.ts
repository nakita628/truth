import * as v from 'valibot'

export const PatternMap = v.pipe(
  v.record(v.string(), v.unknown()),
  v.check((input) =>
    ((re0) =>
      Object.entries(input).every(
        ([key, value]) => !re0.test(key) || v.safeParse(v.string(), value).success,
      ))(new RegExp('^S')),
  ),
  v.check((input) =>
    ((re0) =>
      Object.entries(input).every(
        ([key, value]) =>
          !re0.test(key) || v.safeParse(v.pipe(v.number(), v.integer()), value).success,
      ))(new RegExp('^I')),
  ),
)

export type PatternMapOutput = v.InferOutput<typeof PatternMap>
