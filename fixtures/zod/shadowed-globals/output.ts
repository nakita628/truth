import * as z from 'zod'

export const ObjectSchema = z
  .looseObject({ a: z.string().exactOptional(), b: z.int().exactOptional() })
  .refine((val) => globalThis.Object.keys(val).length >= 1)
  .refine((val) => !globalThis.Object.hasOwn(val, 'a') || globalThis.Object.hasOwn(val, 'b'))

export type Object = z.infer<typeof ObjectSchema>
