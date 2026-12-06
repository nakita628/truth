import { type } from 'arktype'

export const ImageBag = type({ 'image?': 'string' }).narrow(
  (data, ctx) => (!Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
)

export type ImageBag = typeof ImageBag.infer
