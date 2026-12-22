import { Type, type Static } from 'typebox'

export const MetadataSchema = Type.String({ pattern: '^[\\x00-\\uFFFF]*$' })

export type Metadata = Static<typeof MetadataSchema>
