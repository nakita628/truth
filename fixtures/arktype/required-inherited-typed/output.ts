import { type } from 'arktype'

export const TypedInheritedSchema = type({ toString: 'string', count: 'number.integer' }).narrow(
  (data) => globalThis.Object.hasOwn(data, 'toString'),
)

export type TypedInherited = typeof TypedInheritedSchema.infer
