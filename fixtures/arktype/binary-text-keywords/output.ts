import { scope, type } from 'arktype'

const types = scope({
  AttachmentSchema: ['instanceof', globalThis.File],
  UploadSchema: {
    file: ['instanceof', globalThis.File],
    'named?': type(['instanceof', globalThis.File]).describe('Upload a file'),
    'attachment?': 'AttachmentSchema',
  },
}).export()

export const UploadSchema = types.UploadSchema

export type Upload = typeof UploadSchema.infer
