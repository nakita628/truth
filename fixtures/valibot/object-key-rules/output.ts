import * as v from 'valibot'

export const KeyRules = v.pipe(
  v.looseObject({ a: v.string() }),
  v.check((input) =>
    ((__re0: RegExp | undefined) =>
      Object.entries(input).every(
        ([key, value]) =>
          !(__re0 ??= new RegExp('^x-')).test(key) || v.safeParse(v.string(), value).success,
      ))(undefined),
  ),
  v.check((input) => ['kind'].every((key) => Object.hasOwn(input, key))),
  v.check((input) =>
    ((__re0: RegExp | undefined) =>
      Object.entries(input).every(
        ([key, value]) =>
          ['a'].includes(key) ||
          (__re0 ??= new RegExp('^x-')).test(key) ||
          v.safeParse(v.pipe(v.number(), v.integer()), value).success,
      ))(undefined),
  ),
)

export type KeyRulesOutput = v.InferOutput<typeof KeyRules>
