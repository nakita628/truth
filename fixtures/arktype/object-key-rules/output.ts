import { type } from 'arktype'

export const KeyRules = type({ a: 'string', kind: 'unknown' })
  .narrow((data) =>
    ((__re0: RegExp | undefined) =>
      Object.entries(data).every(
        ([key, value]) => !(__re0 ??= new RegExp('^x-')).test(key) || type('string').allows(value),
      ))(undefined),
  )
  .narrow((data) =>
    ((__re0: RegExp | undefined) =>
      Object.entries(data).every(
        ([key, value]) =>
          ['a'].includes(key) ||
          (__re0 ??= new RegExp('^x-')).test(key) ||
          type('number.integer').allows(value),
      ))(undefined),
  )

export type KeyRules = typeof KeyRules.infer
