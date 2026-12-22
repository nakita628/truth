import * as v from 'valibot'

export const KeyRulesSchema = v.pipe(
  v.looseObject({ a: v.string() }),
  v.check((input) =>
    (($re0: globalThis.RegExp | undefined) =>
      globalThis.Object.entries(input).every(
        ([key, value]) =>
          !($re0 ??= new globalThis.RegExp('^x-')).test(key) ||
          v.safeParse(v.string(), value).success,
      ))(undefined),
  ),
  v.check((input) => ['kind'].every((key) => globalThis.Object.hasOwn(input, key))),
  v.check((input) =>
    (($re0: globalThis.RegExp | undefined) =>
      globalThis.Object.entries(input).every(
        ([key, value]) =>
          ['a'].includes(key) ||
          ($re0 ??= new globalThis.RegExp('^x-')).test(key) ||
          v.safeParse(v.pipe(v.number(), v.integer()), value).success,
      ))(undefined),
  ),
)

export type KeyRules = v.InferOutput<typeof KeyRulesSchema>
