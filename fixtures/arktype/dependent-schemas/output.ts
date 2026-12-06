import { type } from 'arktype'

export const DependentRequired = type({ 'kind?': 'string', 'feature?': 'string' })
  .narrow((data) => !Object.hasOwn(data, 'kind') || Object.hasOwn(data, 'feature'))
  .narrow(
    (data, ctx) => (!Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  )

export type DependentRequired = typeof DependentRequired.infer
