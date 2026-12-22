import { type } from 'arktype'

export const NotStringSchema = type('unknown')
  .narrow((data: unknown) => typeof data !== 'string')
  .describe('Must not be a string')

export type NotString = typeof NotStringSchema.infer
