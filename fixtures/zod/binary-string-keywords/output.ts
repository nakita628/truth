import * as z from 'zod'

export const UploadSchema = z.object({ file: z.file({ error: 'a file' }) })

export type Upload = z.infer<typeof UploadSchema>
