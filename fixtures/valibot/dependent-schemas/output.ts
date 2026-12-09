import * as v from 'valibot'

export const Toggle = v.pipe(
  v.looseObject({ kind: v.string(), feature: v.exactOptional(v.string()) }),
  v.check(
    (input) =>
      !globalThis.Object.hasOwn(input, 'kind') || globalThis.Object.hasOwn(input, 'feature'),
    'feature is required when kind is set',
  ),
)

export type ToggleOutput = v.InferOutput<typeof Toggle>
