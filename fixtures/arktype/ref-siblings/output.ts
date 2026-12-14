import { scope, type } from 'arktype'

const types = scope({
  Code: type('string').narrow(
    (data, ctx) =>
      globalThis.Array.from(data).length >= 1 ||
      ctx.reject({
        code: 'minLength',
        rule: 1,
        actual: globalThis.String(globalThis.Array.from(data).length),
      }),
  ),
  Person: [
    { name: 'string' },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
  Tags: ['string[]', '&', 'unknown[] <= 3'],
  RefSiblings: [
    {
      'tags?': ['Tags', '&', ['unknown[]', '&', 'unknown[] >= 1']],
      'code?': [
        'Code',
        '&',
        type('unknown').narrow(
          (data, ctx) =>
            typeof data !== 'string' ||
            globalThis.Array.from(data).length <= 3 ||
            ctx.mustBe('At most 3 characters'),
        ),
      ],
      'owner?': ['Person', '&', { email: 'string' }],
      'leaves?': ['Tags', '&', ['Code[]', '&', 'unknown[] <= 2']],
      'plain?': ['Code', '@', 'A type alone is not read as a keyword beside the reference'],
      'optionalOwner?': ['Person | null', '@', 'Described and nullable only'],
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

export const RefSiblings = types.RefSiblings

export type RefSiblings = typeof RefSiblings.infer
