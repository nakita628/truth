import * as z from 'zod'

type _Upload = { blob?: globalThis.File; meta?: _File }

type _File = { name?: string }

const File: z.ZodType<_File> = z.object({ name: z.string().exactOptional() })

export const Upload: z.ZodType<_Upload> = z.object({
  blob: z.file().exactOptional(),
  meta: z.lazy(() => File).exactOptional(),
})

export type Upload = z.infer<typeof Upload>
