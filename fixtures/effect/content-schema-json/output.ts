import { Schema } from 'effect'

export const PayloadSchema = Schema.String

export type Payload = typeof PayloadSchema.Type
