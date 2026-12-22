import * as z from 'zod'

export const MaybeStringSchema = z.string().nullable().default('unknown')

export type MaybeString = z.infer<typeof MaybeStringSchema>
