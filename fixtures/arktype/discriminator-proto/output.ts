import { scope } from 'arktype'

const $ = scope({
  A: [
    [
      { '__proto__?': 'unknown', 'x?': 'string', '+': 'reject' },
      ':',
      (data, ctx): boolean =>
        !Object.hasOwn(data, '__proto__') ||
        $.type("'A'").allows(data['__proto__']) ||
        ctx.reject({
          relativePath: ['__proto__'],
          expected: $.type("'A'").description,
          actual: '',
        }),
    ],
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
  B: [
    { 'y?': 'number' },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
  Tagged: [
    { 'byRef?': [['A', '&', { ['__proto__']: "'A'" }], '|', ['B', '&', { ['__proto__']: "'B'" }]] },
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

export const Tagged = types.Tagged

export type Tagged = typeof Tagged.infer
