import { scope } from 'arktype'

const types = scope({
  Node: [
    { 'children?': 'Node[]' },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
  Tag: [
    { 'label?': 'string' },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
  Api: [
    {
      name: 'string',
      'spec?': [
        { 'tags?': 'Tag[]', 'root?': 'Node' },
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
}).export()

export const Api = types.Api

export type Api = typeof Api.infer
