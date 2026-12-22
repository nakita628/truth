import * as v from 'valibot'

export const MetadataSchema = v.pipe(v.string(), v.regex(/^[\x00-\uFFFF]*$/))

export type Metadata = v.InferOutput<typeof MetadataSchema>
