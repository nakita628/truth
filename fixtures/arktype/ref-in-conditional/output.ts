import { scope, type } from 'arktype'

const $ = scope({
  ShortSchema: type('string').narrow(
    (data, ctx) =>
      globalThis.Array.from(data).length <= 2 ||
      ctx.reject({
        code: 'maxLength',
        rule: 2,
        actual: globalThis.String(globalThis.Array.from(data).length),
      }),
  ),
  ParcelSchema: [
    {
      'code?': [
        type(
          type('string').narrow(
            (data, ctx) =>
              globalThis.Array.from(data).length >= 1 ||
              ctx.reject({
                code: 'minLength',
                rule: 1,
                actual: globalThis.String(globalThis.Array.from(data).length),
              }),
          ),
        ).or('null'),
        ':',
        (data: unknown): boolean =>
          !$.type('ShortSchema').allows(data) ||
          type('unknown')
            .narrow((data) => typeof data !== 'string' || type('string').and(/^x/).allows(data))
            .allows(data),
      ],
      'size?': [
        type.enumerated("child's", 'xs', 's', 'large'),
        ':',
        (data: unknown): boolean =>
          !$.type('ShortSchema').allows(data) || type('string').and(/^x/).allows(data),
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

export const ParcelSchema = types.ParcelSchema

export type Parcel = typeof ParcelSchema.infer
