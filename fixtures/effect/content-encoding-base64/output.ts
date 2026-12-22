import { Schema } from 'effect'

export const ImageSchema = Schema.String

export type Image = typeof ImageSchema.Type
