import { scope } from 'arktype'

const types = scope({
  CircleSchema: [
    { 'radius?': 'number' },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
  SquareSchema: [
    { 'side?': 'number' },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
  RequestSchema: [
    { 'page?': 'number.integer >= 1', 'shape?': 'CircleSchema | SquareSchema' },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
}).export()

export const RequestSchema = types.RequestSchema

export type RequestType = typeof RequestSchema.infer
