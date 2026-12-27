import { scope, type } from 'arktype'

const $ = scope({
  TagSchema: type('string').narrow(
    (data, ctx) =>
      globalThis.Array.from(data).length >= 1 ||
      ctx.reject({
        code: 'minLength',
        rule: 1,
        actual: globalThis.String(globalThis.Array.from(data).length),
      }),
  ),
  TagsSchema: [() => $.type('TagSchema[]').readonly(), '|', 'never'],
  AuthorSchema: [
    () =>
      $.type([
        { name: 'string', 'tags?': 'TagsSchema' },
        '&',
        [
          'object',
          ':',
          (data, ctx) =>
            (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
            ctx.mustBe('an object'),
        ],
      ])
        .readonly()
        .brand('Author'),
    '|',
    'never',
  ],
  PostIdSchema: [() => $.type('number.integer').brand('PostId'), '|', 'never'],
  PostSchema: [
    { 'tags?': 'TagsSchema', 'author?': 'AuthorSchema', 'related?': 'PostIdSchema[]' },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
})

const types = $.export()

export const PostSchema = types.PostSchema

export type Post = typeof PostSchema.infer
