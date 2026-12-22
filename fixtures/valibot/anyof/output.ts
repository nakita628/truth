import * as v from 'valibot'

export const StringOrNumberSchema = v.union([v.string(), v.number()], 'Must be string or number')

export type StringOrNumber = v.InferOutput<typeof StringOrNumberSchema>
