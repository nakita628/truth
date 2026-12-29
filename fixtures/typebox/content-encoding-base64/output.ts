import { Type, type Static } from 'typebox'

export const BlobSchema = Type.String()

export type BlobType = Static<typeof BlobSchema>
