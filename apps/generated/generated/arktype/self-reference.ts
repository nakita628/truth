import { scope } from 'arktype'

const types = scope({
  NodeSchema: [
    { name: 'string', 'children?': 'NodeSchema[]', '+': 'reject' },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
  Schema: 'NodeSchema',
}).export()

export const Schema = types.Schema
