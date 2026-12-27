import * as z from 'zod'

export const BatchSchema = z.object({
  empty: z.array(z.union([z.object({ id: z.int() }), z.never()])).exactOptional(),
  always: z.array(z.union([z.object({ id: z.int() }), z.never()])).exactOptional(),
  gone: z.never({ error: 'gone' }).exactOptional(),
  both: z.never().exactOptional(),
  kept: z.any().exactOptional(),
})

export type Batch = z.infer<typeof BatchSchema>
