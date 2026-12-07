import * as v from 'valibot'

type _Upload = { blob?: globalThis.File; meta?: _File }

type _File = { name?: string }

const File: v.GenericSchema<unknown, _File> = v.partial(v.object({ name: v.string() }))

export const Upload: v.GenericSchema<unknown, _Upload> = v.partial(
  v.object({ blob: v.file(), meta: v.lazy(() => File) }),
)

export type UploadOutput = v.InferOutput<typeof Upload>
