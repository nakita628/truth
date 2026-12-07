import * as v from 'valibot'

export const Proto = v.pipe(
  v.unknown(),
  v.transform((input) =>
    typeof input === 'object' && input !== null && !Array.isArray(input)
      ? Object.assign(
          Object.create(null),
          Object.fromEntries(Object.entries(input).filter(([key]) => key !== '__proto__')),
        )
      : input,
  ),
  v.object({ opts: v.optional(v.looseObject({}), { ['__proto__']: { x: 1 } }) }),
)

export type ProtoOutput = v.InferOutput<typeof Proto>
