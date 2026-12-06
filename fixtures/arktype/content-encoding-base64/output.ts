import { type } from 'arktype'

export const ImageBag = type({ 'image?': 'string' }).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type ImageBag = typeof ImageBag.infer
