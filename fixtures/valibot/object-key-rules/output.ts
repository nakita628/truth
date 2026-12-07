import * as v from 'valibot'

export const KeyRules = v.pipe(
  v.looseObject({ a: v.string() }),
  v.check((input) =>
    ((re0) =>
      Object.entries(input).every(
        ([key, value]) => !re0.test(key) || v.safeParse(v.string(), value).success,
      ))(new RegExp('^x-')),
  ),
  v.check((input) => ['kind'].every((key) => Object.hasOwn(input, key))),
  v.check((input) =>
    ((re0) =>
      Object.entries(input).every(
        ([key, value]) =>
          ['a'].includes(key) ||
          re0.test(key) ||
          v.safeParse(v.pipe(v.number(), v.integer()), value).success,
      ))(new RegExp('^x-')),
  ),
)

export type KeyRulesOutput = v.InferOutput<typeof KeyRules>
