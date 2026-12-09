import { Schema } from 'effect'

type _Node = _Branch | _Leaf

type _Leaf = { readonly kind: 'leaf'; readonly value?: number }

type _Branch = { readonly kind: 'branch'; readonly children: readonly _Node[] }

const Leaf: Schema.Schema<_Leaf> = Schema.Struct({
  kind: Schema.Literal('leaf'),
  value: Schema.optionalKey(Schema.Number),
})

const Branch: Schema.Schema<_Branch> = Schema.Struct({
  kind: Schema.Literal('branch'),
  children: Schema.Array(Schema.suspend(() => Node)),
})

export const Node: Schema.Schema<_Node> = Schema.Union([
  Schema.suspend(() => Branch),
  Schema.suspend(() => Leaf),
])

export type Node = typeof Node.Type
