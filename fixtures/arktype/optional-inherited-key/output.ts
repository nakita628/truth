import { type } from 'arktype'

export const Optional = type({ 'toString?': 'unknown', 'valueOf?': 'unknown', 'name?': 'string' })
  .narrow((data) => !Object.hasOwn(data, 'toString') || type('string').allows(data['toString']))
  .narrow((data) => !Object.hasOwn(data, 'valueOf') || type('number').allows(data['valueOf']))

export type Optional = typeof Optional.infer
