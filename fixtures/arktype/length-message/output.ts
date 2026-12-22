import { type } from 'arktype'

export const CodeSchema = type({
  code: type('string').narrow(
    (data, ctx) =>
      globalThis.Array.from(data).length === 6 || ctx.mustBe('Code must be exactly 6 characters'),
  ),
})

export type Code = typeof CodeSchema.infer
