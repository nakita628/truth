import { Schema } from 'effect'

type _Upload = { readonly blob?: globalThis.File; readonly meta?: _File }

type _File = { readonly name?: string }

const File: Schema.Schema<_File> = Schema.Struct({ name: Schema.optionalKey(Schema.String) })

export const Upload: Schema.Schema<_Upload> = Schema.Struct({
  blob: Schema.optionalKey(Schema.instanceOf(globalThis.File)),
  meta: Schema.optionalKey(Schema.suspend(() => File)),
})

export type Upload = typeof Upload.Type
