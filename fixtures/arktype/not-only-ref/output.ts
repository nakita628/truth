import { scope, type } from 'arktype'

const $ = scope({
  ReservedSchema: type('string').narrow(
    (data, ctx) =>
      globalThis.Array.from(data).length <= 2 ||
      ctx.reject({
        code: 'maxLength',
        rule: 2,
        actual: globalThis.String(globalThis.Array.from(data).length),
      }),
  ),
  OwnerSchema: {
    nick: [
      'string | null',
      ':',
      (data: unknown): boolean => !$.type('ReservedSchema').allows(data),
    ],
  },
  SmallSchema: 'number.integer <= 2',
  AccountSchema: [
    {
      'name?': [
        ['string', ':', (data: unknown): boolean => !$.type('ReservedSchema').allows(data)],
        '@',
        'reserved',
      ],
      'level?': [
        "'a' | 'abc'",
        ':',
        (data: unknown): boolean => !$.type('ReservedSchema').allows(data),
      ],
      'size?': type('unknown').narrow(
        (data: unknown): boolean => !$.type('SmallSchema').allows(data),
      ),
      'owner?': 'OwnerSchema',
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

export const AccountSchema = types.AccountSchema

export type Account = typeof AccountSchema.infer
