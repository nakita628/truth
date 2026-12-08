import { scope, type } from 'arktype'

const types = scope({
  Attachment: ['instanceof', globalThis.File],
  Upload: {
    file: ['instanceof', globalThis.File],
    'named?': type(['instanceof', globalThis.File]).describe('Upload a file'),
    'attachment?': 'Attachment',
  },
}).export()

export const Upload = types.Upload

export type Upload = typeof Upload.infer
