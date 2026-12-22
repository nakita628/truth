import * as z from 'zod'

type Node = [(string | undefined)?, (Node | undefined)?]

const NodeSchema: z.ZodType<Node> = z.tuple([
  z.string().optional(),
  z.lazy(() => NodeSchema).optional(),
])

export const TuplesSchema = z.object({
  open: z.tuple([z.string().optional(), z.int().optional()], z.unknown()).exactOptional(),
  rest: z.tuple([z.string().optional()], z.boolean()).exactOptional(),
  closed: z.tuple([z.string().optional(), z.int().optional()]).exactOptional(),
  pair: z.tuple([z.string(), z.int()]).exactOptional(),
  atLeast: z.tuple([z.string(), z.int().optional()], z.unknown()).exactOptional(),
  long: z
    .tuple([z.string()], z.unknown())
    .refine((val) => val.length >= 2)
    .refine((val) => val.length <= 3)
    .exactOptional(),
  tree: NodeSchema.exactOptional(),
})

export type Tuples = z.infer<typeof TuplesSchema>
