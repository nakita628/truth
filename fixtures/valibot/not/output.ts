import * as v from 'valibot'

export const NotStringSchema = v.custom<unknown>(
  (input) => typeof input !== 'string',
  'Must not be a string',
)

export type NotString = v.InferOutput<typeof NotStringSchema>
