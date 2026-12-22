import { Schema } from 'effect'

export const ConfigSchema = Schema.Record(Schema.String, Schema.String)

export type Config = typeof ConfigSchema.Type
