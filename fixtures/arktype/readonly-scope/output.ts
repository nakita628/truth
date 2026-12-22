import { scope } from 'arktype'

const $ = scope({
  LabelSchema: 'string',
  BoxSchema: () =>
    $.type([
      { 'label?': 'LabelSchema', 'tags?': [() => $.type('string[]').readonly(), '|', 'null'] },
      '&',
      [
        'object',
        ':',
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
          ctx.mustBe('an object'),
      ],
    ]).readonly(),
})

const types = $.export()

export const BoxSchema = types.BoxSchema

export type Box = typeof BoxSchema.infer
