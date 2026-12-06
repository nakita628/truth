import * as v from 'valibot'

export const PatternMap = v.pipe(
  v.unknown(),
  v.check(
    (raw) =>
      typeof raw !== 'object' ||
      raw === null ||
      ((input: Record<string, unknown>) =>
        Object.entries(input).every(
          ([key, value]) => !new RegExp('^S').test(key) || v.safeParse(v.string(), value).success,
        ))(raw as Record<string, unknown>),
  ),
  v.check(
    (raw) =>
      typeof raw !== 'object' ||
      raw === null ||
      ((input: Record<string, unknown>) =>
        Object.entries(input).every(
          ([key, value]) =>
            !new RegExp('^I').test(key) ||
            v.safeParse(v.pipe(v.number(), v.integer()), value).success,
        ))(raw as Record<string, unknown>),
  ),
  v.record(v.string(), v.unknown()),
)

export type PatternMapOutput = v.InferOutput<typeof PatternMap>
