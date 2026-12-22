import { scope } from 'arktype'

const types = scope({
  CountSchema: 'number.integer >= 1',
  ListSchema: ['number.integer[]', '&', 'unknown[] <= 3'],
  BatchSchema: [
    { 'ids?': ['ListSchema & CountSchema[]', '@', 'The ids to read'] },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
}).export()

export const BatchSchema = types.BatchSchema

export type Batch = typeof BatchSchema.infer
