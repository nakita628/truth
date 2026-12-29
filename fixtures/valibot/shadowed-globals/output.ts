import * as v from 'valibot'

export const ObjectSchema = v.pipe(
  v.looseObject({
    a: v.exactOptional(v.string()),
    b: v.exactOptional(v.pipe(v.number(), v.integer())),
  }),
  v.check((input) => globalThis.Object.keys(input).length >= 1),
  v.check((input) => !globalThis.Object.hasOwn(input, 'a') || globalThis.Object.hasOwn(input, 'b')),
)

export type ObjectType = v.InferOutput<typeof ObjectSchema>
