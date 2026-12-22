import { Type, type Static } from 'typebox'

export const ConfigSchema = Type.Record(Type.String(), Type.String())

export type Config = Static<typeof ConfigSchema>
