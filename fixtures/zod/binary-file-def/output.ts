import * as z from 'zod'

const FileSchema = z.object({ name: z.string().exactOptional() })

export const UploadSchema = z.object({
  blob: z.file().exactOptional(),
  meta: FileSchema.exactOptional(),
})

export type Upload = z.infer<typeof UploadSchema>
