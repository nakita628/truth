import { type } from 'arktype'

export const Proto = type({ ['__proto__']: type({ a: 'string' }), 'opts?': type({}) }).narrow(
  (data) => Object.hasOwn(data, '__proto__'),
)

export type Proto = typeof Proto.infer
