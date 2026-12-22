import { Schema } from 'effect'

const CSchema = Schema.String

const BSchema = Schema.Struct({ c: Schema.optionalKey(CSchema) })

export const ASchema = Schema.Struct({ b: Schema.optionalKey(BSchema) })

export type A = typeof ASchema.Type
