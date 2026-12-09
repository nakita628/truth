import * as z from 'zod'

type _Node = _Branch | _Leaf

type _Leaf = { kind: 'leaf'; value?: number }

type _Branch = { kind: 'branch'; children: _Node[] }

const Leaf: z.ZodType<_Leaf> = z.object({
  kind: z.literal('leaf'),
  value: z.number().exactOptional(),
})

const Branch: z.ZodType<_Branch> = z.object({
  kind: z.literal('branch'),
  children: z.array(z.lazy(() => Node)),
})

export const Node: z.ZodType<_Node> = z.xor([z.lazy(() => Branch), z.lazy(() => Leaf)])

export type Node = z.infer<typeof Node>
