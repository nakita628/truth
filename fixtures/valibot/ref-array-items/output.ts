import * as v from 'valibot'

type _Batch = { ids?: _List & _Count[] }

type _Count = number

type _List = number[]

const Count: v.GenericSchema<unknown, _Count> = v.pipe(v.number(), v.integer(), v.minValue(1))

const List: v.GenericSchema<unknown, _List> = v.pipe(
  v.array(v.pipe(v.number(), v.integer())),
  v.maxLength(3),
)

export const Batch: v.GenericSchema<unknown, _Batch> = v.object({
  ids: v.pipe(
    v.optional(v.intersect([v.lazy(() => List), v.array(v.lazy(() => Count))]), [1]),
    v.description('The ids to read'),
  ),
})

export type BatchOutput = v.InferOutput<typeof Batch>
