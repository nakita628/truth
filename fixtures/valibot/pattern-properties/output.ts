import * as v from 'valibot'

export const PatternMap = v.pipe(
  v.record(v.string(), v.unknown()),
  v.check((input) =>
    ((__re0: RegExp | undefined) =>
      Object.entries(input).every(
        ([key, value]) =>
          !(__re0 ??= new RegExp('^S')).test(key) || v.safeParse(v.string(), value).success,
      ))(undefined),
  ),
  v.check((input) =>
    ((__re0: RegExp | undefined) =>
      Object.entries(input).every(
        ([key, value]) =>
          !(__re0 ??= new RegExp('^I')).test(key) ||
          v.safeParse(v.pipe(v.number(), v.integer()), value).success,
      ))(undefined),
  ),
)

export type PatternMapOutput = v.InferOutput<typeof PatternMap>
