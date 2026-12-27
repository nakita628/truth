import { type } from 'arktype'

export const Schema = type({
  'review_target?': type(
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
      .narrow(
        (data, ctx) =>
          globalThis.Array.from(data).length <= 96 ||
          ctx.reject({
            code: 'maxLength',
            rule: 96,
            actual: globalThis.String(globalThis.Array.from(data).length),
          }),
      )
      .narrow(
        (data: unknown) =>
          !type('unknown')
            .narrow(
              (data) =>
                typeof data !== 'string' ||
                type('string')
                  .and(/[^A-Za-z0-9_]/u)
                  .allows(data),
            )
            .allows(data),
      ),
  ).or('null'),
  id: type('string | null').narrow((data: unknown) => !['root'].includes(data as never)),
})

export type Schema = typeof Schema.infer
