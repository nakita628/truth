import * as v from 'valibot'

export const Tagged = v.pipe(
  v.unknown(),
  v.check(
    (raw) =>
      typeof raw !== 'object' ||
      raw === null ||
      ((input: Record<string, unknown>) =>
        Object.entries(input).every(
          ([key, value]) => !new RegExp('^x-').test(key) || v.safeParse(v.string(), value).success,
        ))(raw as Record<string, unknown>),
  ),
  v.check(
    (raw) =>
      typeof raw !== 'object' ||
      raw === null ||
      ((input: Record<string, unknown>) =>
        Object.entries(input).every(
          ([key, value]) =>
            ['name'].includes(key) ||
            new RegExp('^x-').test(key) ||
            v.safeParse(v.pipe(v.number(), v.integer()), value).success,
        ))(raw as Record<string, unknown>),
  ),
  v.looseObject({ name: v.string() }),
)

export type TaggedOutput = v.InferOutput<typeof Tagged>
