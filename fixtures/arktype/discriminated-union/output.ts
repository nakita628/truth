import { type } from 'arktype'

export const AnimalSchema = type(type({ kind: "'cat'", meow: 'boolean' })).or(
  type({ kind: "'dog'", bark: 'boolean' }),
)

export type Animal = typeof AnimalSchema.infer
