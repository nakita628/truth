import { scope } from 'arktype'

const types = scope({
  Node: [
    { 'children?': 'Node[]' },
    ':',
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ],
  Tag: [
    { 'label?': 'string' },
    ':',
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ],
  Api: [
    {
      name: 'string',
      'spec?': [
        { 'tags?': 'Tag[]', 'root?': 'Node' },
        ':',
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
          ctx.mustBe('an object'),
      ],
    },
    ':',
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ],
}).export()

export const Api = types.Api

export type Api = typeof Api.infer
