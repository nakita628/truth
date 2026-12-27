import * as v from 'valibot'

const ReservedSchema = v.pipe(v.string(), v.maxCodePoints(2))

const OwnerSchema = v.object({
  nick: v.pipe(
    v.nullable(v.string()),
    v.check((input) => !v.safeParse(ReservedSchema, input).success),
  ),
})

const SmallSchema = v.pipe(v.number(), v.integer(), v.maxValue(2))

export const AccountSchema = v.object({
  name: v.exactOptional(
    v.pipe(
      v.string(),
      v.check((input) => !v.safeParse(ReservedSchema, input).success, 'reserved'),
    ),
  ),
  level: v.exactOptional(
    v.pipe(
      v.picklist(['a', 'abc']),
      v.check((input) => !v.safeParse(ReservedSchema, input).success),
    ),
  ),
  size: v.exactOptional(v.custom<unknown>((input) => !v.safeParse(SmallSchema, input).success)),
  owner: v.exactOptional(OwnerSchema),
})

export type Account = v.InferOutput<typeof AccountSchema>
