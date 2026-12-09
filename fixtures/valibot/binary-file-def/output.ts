import * as v from 'valibot'

type _Upload = { blob?: globalThis.File; meta?: _File }

type _File = { name?: string }

const File: v.GenericSchema<unknown, _File> = v.object({ name: v.exactOptional(v.string()) })

export const Upload: v.GenericSchema<unknown, _Upload> = v.object({
  blob: v.exactOptional(v.file()),
  meta: v.exactOptional(v.lazy(() => File)),
})

export type UploadOutput = v.InferOutput<typeof Upload>
