import { scope } from 'arktype'

const types = scope({
  Count: 'number.integer >= 1',
  List: ['number.integer[]', '&', 'unknown[] <= 3'],
  Batch: [
    { ids: [['List & Count[]', '@', 'The ids to read'], '=', () => [1]] },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
}).export()

export const Batch = types.Batch

export type Batch = typeof Batch.infer
