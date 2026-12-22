import { scope, type } from 'arktype'

const types = scope({
  CodeSchema: type('string').narrow(
    (data, ctx) =>
      globalThis.Array.from(data).length >= 1 ||
      ctx.reject({
        code: 'minLength',
        rule: 1,
        actual: globalThis.String(globalThis.Array.from(data).length),
      }),
  ),
  PersonSchema: [
    { name: 'string' },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
  TagsSchema: ['string[]', '&', 'unknown[] <= 3'],
  RefSiblingsSchema: [
    {
      'tags?': ['TagsSchema', '&', ['unknown[]', '&', 'unknown[] >= 1']],
      'code?': [
        'CodeSchema',
        '&',
        type('unknown').narrow(
          (data, ctx) =>
            typeof data !== 'string' ||
            globalThis.Array.from(data).length <= 3 ||
            ctx.mustBe('At most 3 characters'),
        ),
      ],
      'owner?': ['PersonSchema', '&', { email: 'string' }],
      'leaves?': ['TagsSchema', '&', ['CodeSchema[]', '&', 'unknown[] <= 2']],
      'plain?': ['CodeSchema', '@', 'A type alone is not read as a keyword beside the reference'],
      'optionalOwner?': ['PersonSchema | null', '@', 'Described and nullable only'],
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

export const RefSiblingsSchema = types.RefSiblingsSchema

export type RefSiblings = typeof RefSiblingsSchema.infer
