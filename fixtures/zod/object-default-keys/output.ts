import * as z from 'zod'

export const RequestSchema = z.object({
  paging: z
    .intersection(
      z.looseObject({ page: z.int() }),
      z.union([z.object({ limit: z.int() }), z.object({ cursor: z.string() })]),
    )
    .default({ page: 1, limit: 10 })
    .exactOptional(),
  all: z
    .intersection(z.looseObject({ page: z.int() }), z.object({ limit: z.int() }))
    .default({ page: 1, limit: 10 })
    .exactOptional(),
  members: z
    .intersection(z.object({ page: z.int() }), z.object({ limit: z.int() }))
    .default({ page: 1, limit: 10 })
    .exactOptional(),
  short: z
    .intersection(z.looseObject({ page: z.int() }), z.object({ limit: z.int() }))
    .exactOptional(),
})

export type RequestType = z.infer<typeof RequestSchema>
