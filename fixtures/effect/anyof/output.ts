import { Schema } from 'effect'

export const StringOrNumberSchema = Schema.Union([Schema.String, Schema.Number]).annotate({
  message: 'Must be string or number',
})

export type StringOrNumber = typeof StringOrNumberSchema.Type
