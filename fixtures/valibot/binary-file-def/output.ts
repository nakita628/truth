import * as v from 'valibot'

const FileSchema = v.object({ name: v.exactOptional(v.string()) })

export const UploadSchema = v.object({
  blob: v.exactOptional(v.file()),
  meta: v.exactOptional(FileSchema),
})

export type Upload = v.InferOutput<typeof UploadSchema>
