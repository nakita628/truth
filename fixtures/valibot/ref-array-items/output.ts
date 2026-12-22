import * as v from 'valibot'

const CountSchema = v.pipe(v.number(), v.integer(), v.minValue(1))

const ListSchema = v.pipe(v.array(v.pipe(v.number(), v.integer())), v.maxLength(3))

export const BatchSchema = v.object({
  ids: v.pipe(
    v.optional(v.intersect([ListSchema, v.array(CountSchema)]), [1]),
    v.description('The ids to read'),
  ),
})

export type Batch = v.InferOutput<typeof BatchSchema>
