import { scope } from 'arktype'

const types = scope({
  Circle: [
    { 'radius?': 'number' },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
  Square: [
    { 'side?': 'number' },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
  Request: [
    { 'page?': 'number.integer >= 1', 'shape?': 'Circle | Square' },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
}).export()

export const Request = types.Request

export type Request = typeof Request.infer
