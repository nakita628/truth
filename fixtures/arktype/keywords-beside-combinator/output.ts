import { scope, type } from 'arktype'

const $ = scope({
  IdSchema: type('bigint | number.integer')
    .or(/^-?\d+$/)
    .pipe((data) => globalThis.BigInt(data))
    .narrow((data) => data >= -9223372036854775808n && data <= 9223372036854775807n),
  NameSchema: 'string',
  ProfileSchema: [
    {
      'nickname?': [
        'NameSchema',
        '&',
        type('unknown').narrow(
          (data) => typeof data !== 'string' || globalThis.Array.from(data).length <= 3,
        ),
      ],
      'code?': [
        'string | null',
        '&',
        type('unknown').narrow(
          (data) => typeof data !== 'string' || globalThis.Array.from(data).length >= 3,
        ),
      ],
      'count?': [
        'number | null',
        '&',
        type('unknown').narrow(
          (data) => (typeof data !== 'number' && typeof data !== 'bigint') || data <= 3,
        ),
      ],
      'list?': [
        'unknown[] | null',
        '&',
        type('unknown').narrow(
          (data): boolean =>
            !globalThis.Array.isArray(data) ||
            $.type(['string[]', '&', 'unknown[] >= 2']).allows(data),
        ),
      ],
      'unit?': [
        ['string', '&', "'a' | 'b'"],
        '&',
        [
          type('unknown').narrow(
            (data) =>
              typeof data !== 'string' ||
              type('string')
                .narrow(
                  (data, ctx) =>
                    globalThis.Array.from(data).length >= 1 ||
                    ctx.reject({
                      code: 'minLength',
                      rule: 1,
                      actual: globalThis.String(globalThis.Array.from(data).length),
                    }),
                )
                .allows(data),
          ),
          '|',
          type('unknown').narrow(
            (data) =>
              typeof data !== 'string' ||
              type('string')
                .narrow(
                  (data, ctx) =>
                    globalThis.Array.from(data).length <= 0 ||
                    ctx.reject({
                      code: 'maxLength',
                      rule: 0,
                      actual: globalThis.String(globalThis.Array.from(data).length),
                    }),
                )
                .allows(data),
          ),
        ],
      ],
      'kind?': "'a' & string",
      'owner?': [
        [
          'unknown',
          ':',
          (data: unknown): boolean =>
            !type('unknown')
              .narrow(
                (data: unknown): boolean =>
                  !type('unknown')
                    .narrow(
                      (data): boolean =>
                        !globalThis.Array.isArray(data) ||
                        $.type(['unknown[]', '&', 'unknown[] >= 2']).allows(data),
                    )
                    .allows(data),
              )
              .allows(data),
        ],
        '|>',
        'IdSchema | unknown[]',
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

export const ProfileSchema = types.ProfileSchema

export type Profile = typeof ProfileSchema.infer
