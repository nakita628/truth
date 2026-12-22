import { type } from 'arktype'

export const StringOrNumberSchema = type('string | number').describe('Must be string or number')

export type StringOrNumber = typeof StringOrNumberSchema.infer
