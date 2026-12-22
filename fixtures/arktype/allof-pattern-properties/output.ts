import { type } from 'arktype'

export const ExtendedSchema = type(
  type(
    type({ 'a?': 'string' }).and(
      type('object').narrow(
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
          ctx.mustBe('an object'),
      ),
    ),
  ).and({ '[/^x-/]': 'string' }),
).and({ '[/^(?!(?:a)$)(?![\\s\\S]*?(?:^x-))/]': 'never' })

export type Extended = typeof ExtendedSchema.infer
