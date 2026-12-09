import { scope, type } from 'arktype'

const types = scope({
  Mode: "'fast' | 'safe'",
  Settings: {
    page: ['number.integer >= 1', '=', 1],
    size: ['number.integer <= 100', '=', 20],
    name: [
      type('string')
        .narrow((data, ctx) => [...data].length >= 1 || ctx.mustBe('at least 1 character'))
        .narrow((data, ctx) => [...data].length <= 8 || ctx.mustBe('at most 8 characters')),
      '=',
      'guest',
    ],
    active: ['boolean', '=', false],
    mode: ['Mode', '=', 'fast'],
    tags: [['string[]', '&', 'unknown[] <= 3'], '=', () => ['a']],
    limits: [
      [
        { max: ['number.integer', '=', 9] },
        '&',
        [
          'object',
          ':',
          (data, ctx) =>
            (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
            ctx.mustBe('an object'),
        ],
      ],
      '=',
      () => ({}),
    ],
    note: ['string | null', '=', null],
    total: [
      type('bigint | number.integer')
        .or(/^-?\d+$/)
        .pipe((data) => globalThis.BigInt(data))
        .narrow(
          (data, ctx) =>
            (data >= -9223372036854775808n && data <= 9223372036854775807n) ||
            ctx.mustBe('an int64'),
        ),
      '=',
      5,
    ],
    'tooSmall?': 'number.integer >= 5',
    'tooShort?': type('string').narrow(
      (data, ctx) => [...data].length >= 3 || ctx.mustBe('at least 3 characters'),
    ),
    'matched?': type('string').and(/^[a-z]+$/),
    'mail?': 'string.email',
    'either?': 'string | number.integer',
  },
}).export()

export const Settings = types.Settings

export type Settings = typeof Settings.infer
