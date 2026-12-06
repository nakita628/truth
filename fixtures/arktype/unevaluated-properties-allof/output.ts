import { scope } from 'arktype'

const types = scope({
  Base: [
    { 'meta?': 'string' },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
  Bucket: [
    ['Base', '&', { doc_count: 'number.integer' }],
    '&',
    { '[/^(?!(?:meta|doc_count)$)/]': 'Base' },
  ],
}).export()

export const Bucket = types.Bucket

export type Bucket = typeof Bucket.infer
