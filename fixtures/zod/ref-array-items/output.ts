import * as z from 'zod'

type _Batch = { ids?: _List & _Count[] }

type _Count = number

type _List = number[]

const Count: z.ZodType<_Count> = z.int().min(1)

const List: z.ZodType<_List> = z.array(z.int()).max(3)

export const Batch: z.ZodType<_Batch> = z.object({
  ids: z
    .intersection(
      z.lazy(() => List),
      z.array(z.lazy(() => Count)),
    )
    .default([1])
    .meta({ description: 'The ids to read' })
    .exactOptional(),
})

export type Batch = z.infer<typeof Batch>
