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
  TeamSchema: "'core' | 'docs'",
  TicketSchema: [
    {
      'owner?': type('unknown').narrow(
        (data: unknown): boolean => !$.type({ team: 'TeamSchema' }).allows(data),
      ),
      'reviewer?': [
        [
          type('unknown'),
          ':',
          (data: unknown): boolean => !$.type({ team: 'TeamSchema' }).allows(data),
        ],
        '|',
        'null',
      ],
      'title?': [
        type.enumerated("it's open", 'closed', 'ab'),
        ':',
        (data: unknown): boolean => !$.type('ShortSchema').allows(data),
      ],
      'labels?': () =>
        $.type('string[]')
          .brand('Labels')
          .narrow(
            (data: unknown): boolean =>
              !$.type(['ShortSchema[]', '&', 'unknown[] >= 1']).allows(data),
          ),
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

export const TicketSchema = types.TicketSchema

export type Ticket = typeof TicketSchema.infer
