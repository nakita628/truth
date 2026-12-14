import { scope, type } from 'arktype'

const $ = scope({
  Tags: 'string[]',
  Untyped: [
    {
      'sized?': type('unknown').narrow(
        (data): boolean =>
          !globalThis.Array.isArray(data) ||
          $.type([
            ['unknown[]', '&', '1 <= unknown[] <= 2'],
            ':',
            (data: unknown[], ctx) => new globalThis.Set(data).size === data.length,
          ]).allows(data),
      ),
      'listed?': type('unknown').narrow(
        (data): boolean => !globalThis.Array.isArray(data) || $.type('string[]').allows(data),
      ),
      'short?': type('unknown').narrow(
        (data) =>
          typeof data !== 'string' ||
          type('string')
            .narrow(
              (data, ctx) =>
                globalThis.Array.from(data).length <= 3 ||
                ctx.reject({
                  code: 'maxLength',
                  rule: 3,
                  actual: globalThis.String(globalThis.Array.from(data).length),
                }),
            )
            .allows(data),
      ),
      'positive?': type('unknown').narrow(
        (data): boolean => typeof data !== 'number' || $.type('number > 0').allows(data),
      ),
      'mixed?': type('unknown').narrow(
        (data, ctx): boolean =>
          ((!globalThis.Array.isArray(data) ||
            $.type(['unknown[]', '&', 'unknown[] >= 1']).allows(data)) &&
            (typeof data !== 'string' ||
              type('string')
                .narrow(
                  (data, ctx) =>
                    globalThis.Array.from(data).length >= 2 ||
                    ctx.reject({
                      code: 'minLength',
                      rule: 2,
                      actual: globalThis.String(globalThis.Array.from(data).length),
                    }),
                )
                .allows(data))) ||
          ctx.mustBe('Too small'),
      ),
      'refSized?': [
        'Tags',
        '&',
        type('unknown').narrow(
          (data): boolean =>
            !globalThis.Array.isArray(data) ||
            $.type(['unknown[]', '&', 'unknown[] >= 1']).allows(data),
        ),
      ],
      'bounded?': [
        'string[]',
        '&',
        type('unknown').narrow(
          (data): boolean =>
            !globalThis.Array.isArray(data) ||
            $.type(['unknown[]', '&', 'unknown[] <= 1']).allows(data),
        ),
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

export const Untyped = types.Untyped

export type Untyped = typeof Untyped.infer
