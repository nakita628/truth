import * as z from 'zod'

type _Tuples = {
  open?: [(string | undefined)?, (number | undefined)?, ...unknown[]]
  rest?: [(string | undefined)?, ...boolean[]]
  closed?: [(string | undefined)?, (number | undefined)?]
  pair?: [string, number]
  atLeast?: [string, (number | undefined)?, ...unknown[]]
  long?: [string, ...unknown[]]
  tree?: _Node
}

type _Node = [(string | undefined)?, (_Node | undefined)?]

const Node: z.ZodType<_Node> = z.tuple([z.string().optional(), z.lazy(() => Node).optional()])

export const Tuples: z.ZodType<_Tuples> = z.object({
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
  tree: z.lazy(() => Node).exactOptional(),
})

export type Tuples = z.infer<typeof Tuples>
