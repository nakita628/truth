import { type } from 'arktype'

export const MaybeStringSchema = type('string | null')

export type MaybeString = typeof MaybeStringSchema.infer
