import { Schema } from 'effect'

const FileSchema = Schema.Struct({ name: Schema.optionalKey(Schema.String) })

export const UploadSchema = Schema.Struct({
  blob: Schema.optionalKey(Schema.instanceOf(globalThis.File)),
  meta: Schema.optionalKey(FileSchema),
})

export type Upload = typeof UploadSchema.Type
