import { scope, type } from 'arktype'

const $ = scope({
  A: [
    { 'a?': 'string' },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
  B: [
    {
      'list?': () => $.type(['A | B', '[]']).readonly(),
      'one?': () => $.type('A[]').brand('Ids').describe('ids'),
      'tags?': [() => $.type('string').brand('Tag'), '[]'],
      'either?': [() => $.type('string').brand('Name'), '|', 'A'],
      'map?': [
        [
          {},
          ':',
          (data): boolean =>
            (($re0: globalThis.RegExp | undefined) =>
              globalThis.Object.entries(data).every(
                ([key, value]) =>
                  !($re0 ??= new globalThis.RegExp('^k')).test(key) ||
                  (() => $.type('string').brand('Val'))().allows(value),
              ))(undefined),
        ],
        '&',
        [
          'object',
          ':',
          (data, ctx) =>
            (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
            ctx.mustBe('an object'),
        ],
      ],
      'mixed?': [
        type('unknown').narrow((data: unknown) => typeof data !== 'string'),
        '|',
        [
          { 'n?': () => $.type('string').brand('N') },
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

export const B = types.B

export type B = typeof B.infer
