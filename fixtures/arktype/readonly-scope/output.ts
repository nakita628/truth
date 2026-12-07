import { scope } from 'arktype'

const $ = scope({
  Label: 'string',
  Box: () =>
    $.type([
      { 'label?': 'Label', 'tags?': [() => $.type('string[]').readonly(), '|', 'null'] },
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

export const Box = types.Box

export type Box = typeof Box.infer
