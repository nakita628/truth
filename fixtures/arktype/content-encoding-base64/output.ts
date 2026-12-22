import { type } from 'arktype'

export const ImageBagSchema = type({ 'image?': 'string' }).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type ImageBag = typeof ImageBagSchema.infer
