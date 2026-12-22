import { Schema } from 'effect'

export const MetadataSchema = Schema.String.check(Schema.isPattern(/^[\x00-\uFFFF]*$/))

export type Metadata = typeof MetadataSchema.Type
