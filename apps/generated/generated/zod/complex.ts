import * as z from 'zod'

const ESchema = z.object({
  label: z.string().exactOptional(),
  get reference() {
    return ESchema.exactOptional()
  },
  flags: z
    .array(z.string())
    .refine((val) => new globalThis.Set(val).size === val.length)
    .exactOptional(),
  meta: z.record(z.string(), z.string()).exactOptional(),
})

const DSchema = z.object({
  score: z.int().min(0).max(100).default(50),
  extra: z.union([z.null(), ESchema]).exactOptional(),
})

const BSchema = z.object({
  type: z.literal('B'),
  name: z.string(),
  detail: z.intersection(DSchema, z.object({ comment: z.string().default('N/A').exactOptional() })),
})

const CSchema = z.object({ type: z.literal('C'), entries: z.array(ESchema).min(1) })

export const ASchema = z.object({
  id: z.uuid(),
  type: z.enum(['B', 'C']),
  payload: z.xor([BSchema, CSchema]),
})
