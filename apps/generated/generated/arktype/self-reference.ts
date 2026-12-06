import { scope } from 'arktype'

const types = scope({
  Node: [
    { name: 'string', 'children?': 'Node[]', '+': 'reject' },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
  Schema: 'Node',
}).export()

export const Schema = types.Schema
