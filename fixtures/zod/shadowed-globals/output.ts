import * as z from 'zod'

export const ObjectSchema = z
  .looseObject({ a: z.string().exactOptional(), b: z.int().exactOptional() })
  .check((ctx) => {
    const val = ctx.value
    if (!(globalThis.Object.keys(val).length >= 1)) {
      ctx.issues.push({
        code: 'too_small',
        origin: 'object',
        minimum: 1,
        inclusive: true,
        input: val,
        continue: true,
      })
    }
  })
  .refine((val) => !globalThis.Object.hasOwn(val, 'a') || globalThis.Object.hasOwn(val, 'b'))

export type ObjectType = z.infer<typeof ObjectSchema>
