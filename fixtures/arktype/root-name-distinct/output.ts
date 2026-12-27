import { scope } from 'arktype'

const types = scope({
  OrderSchema: [
    { 'note?': 'string' },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
  EnvelopeSchema: { order: 'OrderSchema' },
}).export()

export const EnvelopeSchema = types.EnvelopeSchema

export type Envelope = typeof EnvelopeSchema.infer
