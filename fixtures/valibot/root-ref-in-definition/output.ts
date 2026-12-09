import * as v from 'valibot'

type _Node = _Branch | _Leaf

type _Leaf = { kind: 'leaf'; value?: number }

type _Branch = { kind: 'branch'; children: _Node[] }

const Leaf: v.GenericSchema<unknown, _Leaf> = v.object({
  kind: v.literal('leaf'),
  value: v.exactOptional(v.number()),
})

const Branch: v.GenericSchema<unknown, _Branch> = v.object({
  kind: v.literal('branch'),
  children: v.array(v.lazy(() => Node)),
})

export const Node: v.GenericSchema<unknown, _Node> = v.union([
  v.lazy(() => Branch),
  v.lazy(() => Leaf),
])

export type NodeOutput = v.InferOutput<typeof Node>
