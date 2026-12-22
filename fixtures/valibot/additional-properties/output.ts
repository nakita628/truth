import * as v from 'valibot'

export const ConfigSchema = v.record(v.string(), v.string())

export type Config = v.InferOutput<typeof ConfigSchema>
