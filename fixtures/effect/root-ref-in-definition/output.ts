import { Schema } from 'effect'

const LeafSchema = Schema.Struct({
  kind: Schema.Literal('leaf'),
  value: Schema.optionalKey(Schema.Number),
})

type Branch = { readonly kind: 'branch'; readonly children: readonly Node[] }

const BranchSchema: Schema.Schema<Branch> = Schema.Struct({
  kind: Schema.Literal('branch'),
  children: Schema.Array(Schema.suspend(() => NodeSchema)),
})

export type Node = Branch | typeof LeafSchema.Type

export const NodeSchema: Schema.Schema<Node> = Schema.Union([BranchSchema, LeafSchema])
