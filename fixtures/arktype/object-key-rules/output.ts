import { type } from 'arktype'

export const KeyRulesSchema = type({ a: 'string', kind: 'unknown' })
  .narrow((data) =>
    (($re0: globalThis.RegExp | undefined) =>
      globalThis.Object.entries(data).every(
        ([key, value]) =>
          !($re0 ??= new globalThis.RegExp('^x-')).test(key) || type('string').allows(value),
      ))(undefined),
  )
  .narrow((data) =>
    (($re0: globalThis.RegExp | undefined) =>
      globalThis.Object.entries(data).every(
        ([key, value]) =>
          ['a'].includes(key) ||
          ($re0 ??= new globalThis.RegExp('^x-')).test(key) ||
          type('number.integer').allows(value),
      ))(undefined),
  )

export type KeyRules = typeof KeyRulesSchema.infer
