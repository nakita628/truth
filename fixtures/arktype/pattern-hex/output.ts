import { type } from 'arktype'

export const MetadataSchema = type('string').and(/^[\x00-\uFFFF]*$/)

export type Metadata = typeof MetadataSchema.infer
