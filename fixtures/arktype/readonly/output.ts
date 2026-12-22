import { type } from 'arktype'

export const ConfigSchema = type({
  name: 'string',
  tags: 'string[]',
  'count?': 'number.integer',
}).readonly()

export type Config = typeof ConfigSchema.infer
