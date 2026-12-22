import { scope } from 'arktype'

const types = scope({
  BaseSchema: [
    { 'meta?': 'string' },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
  BucketSchema: [
    ['BaseSchema', '&', { doc_count: 'number.integer' }],
    '&',
    { '[/^(?!(?:meta|doc_count)$)/]': 'BaseSchema' },
  ],
}).export()

export const BucketSchema = types.BucketSchema

export type Bucket = typeof BucketSchema.infer
