import * as z from 'zod'

export const MetadataSchema = z.string().regex(/^[\x00-\uFFFF]*$/)

export type Metadata = z.infer<typeof MetadataSchema>
