import { scope, type } from 'arktype'

const types = scope({
  Doc: { id: 'string' },
  Prefix: type('string').and(/^A/),
  Entry: {
    'file?': [
      type('string').narrow(
        (data, ctx) => [...data].length <= 2 || ctx.mustBe('at most 2 characters'),
      ),
      '|',
      'Doc',
    ],
    'nested?': [
      type('string').narrow(
        (data, ctx) => [...data].length <= 2 || ctx.mustBe('at most 2 characters'),
      ),
      '|',
      { doc: 'Doc' },
    ],
    'name?': [
      type('string').narrow(
        (data, ctx) => [...data].length >= 3 || ctx.mustBe('at least 3 characters'),
      ),
      '&',
      'Prefix',
    ],
  },
}).export()

export const Entry = types.Entry

export type Entry = typeof Entry.infer
