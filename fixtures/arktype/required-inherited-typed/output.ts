import { type } from 'arktype'

export const TypedInherited = type({ toString: 'string', count: 'number.integer' }).narrow((data) =>
  globalThis.Object.hasOwn(data, 'toString'),
)

export type TypedInherited = typeof TypedInherited.infer
