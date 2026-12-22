import * as v from 'valibot'

export const AddressSchema = v.pipe(
  v.looseObject({ country: v.string(), postalCode: v.exactOptional(v.string()) }),
  v.check(
    (input) =>
      !v.safeParse(v.object({ country: v.literal('JP') }), input).success ||
      v.safeParse(v.object({ postalCode: v.pipe(v.string(), v.regex(/^\d{3}-\d{4}$/)) }), input)
        .success,
  ),
)

export type Address = v.InferOutput<typeof AddressSchema>
