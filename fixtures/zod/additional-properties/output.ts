import * as z from 'zod'

export const ConfigSchema = z.record(z.string(), z.string())

export type Config = z.infer<typeof ConfigSchema>
