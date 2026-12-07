import { scope } from 'arktype'

const types = scope({
  File: [
    { 'name?': 'string' },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
  Upload: [
    { 'blob?': ['instanceof', globalThis.File], 'meta?': 'File' },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
}).export()

export const Upload = types.Upload

export type Upload = typeof Upload.infer
