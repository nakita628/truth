import * as v from 'valibot'

export const Names = v.partial(
  v.object({
    named: v.pipe(
      v.unknown(),
      v.transform((input) =>
        typeof input === 'object' && input !== null && !Array.isArray(input)
          ? Object.assign(Object.create(null), input)
          : input,
      ),
      v.partial(v.object({ constructor: v.string(), toString: v.string() })),
    ),
    closed: v.pipe(
      v.unknown(),
      v.transform((input) =>
        typeof input === 'object' && input !== null && !Array.isArray(input)
          ? Object.assign(
              Object.create(null),
              Object.fromEntries(Object.entries(input).filter(([key]) => key !== '__proto__')),
            )
          : input,
      ),
      v.partial(v.strictObject({ a: v.string() })),
    ),
  }),
)

export type NamesOutput = v.InferOutput<typeof Names>
