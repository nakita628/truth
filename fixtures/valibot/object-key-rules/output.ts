import * as v from 'valibot'

export const KeyRules = v.pipe(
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
            ['a'].includes(key) ||
            new RegExp('^x-').test(key) ||
            v.safeParse(v.pipe(v.number(), v.integer()), value).success,
        ))(raw as Record<string, unknown>),
  ),
  v.looseObject({ a: v.string() }),
  v.check((input) => ['kind'].every((key) => Object.hasOwn(input, key))),
)

export type KeyRulesOutput = v.InferOutput<typeof KeyRules>
