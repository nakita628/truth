import { scope } from 'arktype'

const types = scope({
  ESchema: [
    {
      'label?': 'string',
      'reference?': 'ESchema',
      'flags?': [
        'string[]',
        ':',
        (data: unknown[]) => new globalThis.Set(data).size === data.length,
      ],
      'meta?': [
        { '[string]': 'string' },
        '&',
        [
          'object',
          ':',
          (data, ctx) =>
            (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
            ctx.mustBe('an object'),
        ],
      ],
    },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
  DSchema: { score: 'number.integer >= 0 & number.integer <= 100', 'extra?': 'null | ESchema' },
  BSchema: {
    type: "'B'",
    name: 'string',
    detail: [
      'DSchema',
      '&',
      [
        { 'comment?': 'string' },
        '&',
        [
          'object',
          ':',
          (data, ctx) =>
            (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
            ctx.mustBe('an object'),
        ],
      ],
    ],
  },
  CSchema: { type: "'C'", entries: ['ESchema[]', '&', 'unknown[] >= 1'] },
  ASchema: { id: 'string.uuid', type: "'B' | 'C'", payload: 'BSchema | CSchema' },
}).export()

export const ASchema = types.ASchema
