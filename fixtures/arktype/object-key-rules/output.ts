import { type } from 'arktype'

export const KeyRules = type({ a: 'string', kind: 'unknown' })
  .narrow((data) =>
    ((re0) =>
      Object.entries(data).every(([key, value]) => !re0.test(key) || type('string').allows(value)))(
      new RegExp('^x-'),
    ),
  )
  .narrow((data) =>
    ((re0) =>
      Object.entries(data).every(
        ([key, value]) =>
          ['a'].includes(key) || re0.test(key) || type('number.integer').allows(value),
      ))(new RegExp('^x-')),
  )

export type KeyRules = typeof KeyRules.infer
