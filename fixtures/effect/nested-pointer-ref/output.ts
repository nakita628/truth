import { Schema } from 'effect'

type Node = { readonly children?: readonly Node[] }

const NodeSchema: Schema.Schema<Node> = Schema.Struct({
  children: Schema.optionalKey(Schema.Array(Schema.suspend(() => NodeSchema))),
})

const TagSchema = Schema.Struct({ label: Schema.optionalKey(Schema.String) })

export const ApiSchema = Schema.Struct({
  name: Schema.String,
  spec: Schema.optionalKey(
    Schema.Struct({
      tags: Schema.optionalKey(Schema.Array(TagSchema)),
      root: Schema.optionalKey(NodeSchema),
    }),
  ),
})

export type Api = typeof ApiSchema.Type
