import { Schema } from 'effect'

export const NotStringSchema = Schema.Unknown.check(
  Schema.makeFilter((input) => typeof input !== 'string', { message: 'Must not be a string' }),
)

export type NotString = typeof NotStringSchema.Type
