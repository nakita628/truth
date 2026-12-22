import { scope } from 'arktype'

const types = scope({
  FileSchema: [
    { 'name?': 'string' },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
  UploadSchema: [
    { 'blob?': ['instanceof', globalThis.File], 'meta?': 'FileSchema' },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
}).export()

export const UploadSchema = types.UploadSchema

export type Upload = typeof UploadSchema.infer
