import * as v from 'valibot'

export const ShadowedSchema = v.object({
  typed: v.exactOptional(
    v.pipe(
      v.looseObject({ a: v.exactOptional(v.string()) }),
      v.check((input) =>
        globalThis.Object.entries(input).every(
          ([key, value]) => ['a'].includes(key) || v.safeParse(v.string(), value).success,
        ),
      ),
    ),
  ),
  open: v.exactOptional(v.looseObject({ a: v.exactOptional(v.string()) })),
})

export type Shadowed = v.InferOutput<typeof ShadowedSchema>
