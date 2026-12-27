import { scope } from 'arktype'

const types = scope({
  OrderSchemaSchema: [
    { 'note?': 'string' },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
  OrderSchema: { order: 'OrderSchemaSchema' },
}).export()

export const OrderSchema = types.OrderSchema

export type Order = typeof OrderSchema.infer
