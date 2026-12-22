import * as z from 'zod'

const ComparisonSchema = z.object({ type: z.enum(['eq', 'ne']), key: z.string() })

const CompoundSchema = z.object({ type: z.enum(['and', 'or']) })

export const FilterSchema = z.xor([
  z.intersection(ComparisonSchema, z.object({ type: z.enum(['eq', 'ne']) })),
  z.intersection(CompoundSchema, z.object({ type: z.enum(['and', 'or']) })),
])

export type Filter = z.infer<typeof FilterSchema>
